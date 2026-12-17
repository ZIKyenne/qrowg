import { describe, it, expect } from "vitest"
import { deflateSync } from "node:zlib"
import { jpegDesPixels, jpegDuPng } from "./jpeg"

// v543 — l'encodeur JPEG du Studio (Instagram refuse le PNG).
// La fidélité de l'image a été vérifiée le 17 décembre en la faisant décoder par un
// navigateur (affiche 1080 × 1350 : écart moyen de 0,3 niveau sur 255 avec le PNG ;
// image 37 × 21 : 0,7). Ici, on tient la FORME du fichier : un décodeur la refuse
// au premier octet de travers.

const degrade = (w: number, h: number) => { const p = Buffer.alloc(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { p[(y * w + x) * 3] = (x * 7) & 255; p[(y * w + x) * 3 + 1] = (y * 11) & 255; p[(y * w + x) * 3 + 2] = 255 - ((x * 7) & 255) } return p }

/** Les segments du fichier jusqu'au balayage, puis les données, puis la fin. */
function lire(j: Buffer) {
  const segments: { m: number; d: Buffer }[] = []
  let o = 2
  while (j[o] === 0xff && j[o + 1] !== 0xda) { const n = j.readUInt16BE(o + 2); segments.push({ m: j[o + 1], d: j.subarray(o + 4, o + 2 + n) }); o += 2 + n }
  const sos = j.readUInt16BE(o + 2)
  return { segments, donnees: j.subarray(o + 2 + sos, j.length - 2) }
}

describe("Studio — le JPEG du fichier publié", () => {
  it("commence et finit comme un JPEG, et déclare ses dimensions exactes", () => {
    for (const [w, h] of [[8, 8], [37, 21], [1, 1], [64, 40]] as const) {
      const j = jpegDesPixels(w, h, 3, degrade(w, h))
      expect([j[0], j[1]]).toEqual([0xff, 0xd8])
      expect([j[j.length - 2], j[j.length - 1]]).toEqual([0xff, 0xd9])
      const { segments } = lire(j)
      expect(segments.map(s => s.m)).toEqual([0xe0, 0xdb, 0xdb, 0xc0, 0xc4, 0xc4, 0xc4, 0xc4])
      const sof = segments.find(s => s.m === 0xc0)!.d
      expect(sof[0]).toBe(8)
      expect(sof.readUInt16BE(1)).toBe(h)
      expect(sof.readUInt16BE(3)).toBe(w)
      // Trois composantes, aucune sous-échantillonnée (les textes fins restent nets).
      expect([sof[5], sof[7], sof[10], sof[13]]).toEqual([3, 0x11, 0x11, 0x11])
    }
  })

  it("dans les données, tout octet 0xFF est suivi d'un zéro (sinon un décodeur y lirait une balise)", () => {
    // Du bruit : le flux contient forcément des 0xFF.
    const w = 96, h = 96, p = Buffer.alloc(w * h * 3)
    let g = 12345
    for (let i = 0; i < p.length; i++) { g = (g * 1103515245 + 12345) & 0x7fffffff; p[i] = g >> 16 }
    const { donnees } = lire(jpegDesPixels(w, h, 3, p, 100))
    let ff = 0
    for (let i = 0; i < donnees.length; i++) if (donnees[i] === 0xff) { ff++; expect(donnees[i + 1]).toBe(0) }
    expect(ff).toBeGreaterThan(0)
  })

  it("les tables de Huffman écrites sont celles de la norme : 12 codes de DC, 162 d'AC", () => {
    const { segments } = lire(jpegDesPixels(16, 16, 3, degrade(16, 16)))
    const tables = segments.filter(s => s.m === 0xc4).map(s => ({ classe: s.d[0], n: [...s.d.subarray(1, 17)].reduce((a, b) => a + b, 0), symboles: s.d.length - 17 }))
    expect(tables).toEqual([{ classe: 0x00, n: 12, symboles: 12 }, { classe: 0x10, n: 162, symboles: 162 }, { classe: 0x01, n: 12, symboles: 12 }, { classe: 0x11, n: 162, symboles: 162 }])
  })

  it("le même pixel donne le même fichier ; une meilleure qualité pèse plus lourd", () => {
    const p = degrade(64, 64)
    expect(jpegDesPixels(64, 64, 3, p).equals(jpegDesPixels(64, 64, 3, p))).toBe(true)
    expect(jpegDesPixels(64, 64, 3, p, 95).length).toBeGreaterThan(jpegDesPixels(64, 64, 3, p, 40).length)
  })

  it("un aplat pèse presque rien : un bloc uni se réduit à sa moyenne", () => {
    const uni = Buffer.alloc(160 * 160 * 3, 200)
    expect(jpegDesPixels(160, 160, 3, uni).length).toBeLessThan(1400)
  })

  it("la transparence est posée sur du blanc : un PNG transparent et un PNG blanc donnent le même JPEG", () => {
    const transparent = Buffer.alloc(16 * 16 * 4, 0), blanc = Buffer.alloc(16 * 16 * 3, 255)
    expect(jpegDesPixels(16, 16, 4, transparent).equals(jpegDesPixels(16, 16, 3, blanc))).toBe(true)
  })

  it("refuse des dimensions impossibles et des pixels incomplets, au lieu d'écrire un fichier faux", () => {
    expect(() => jpegDesPixels(0, 8, 3, Buffer.alloc(0))).toThrow()
    expect(() => jpegDesPixels(70000, 1, 3, Buffer.alloc(210000))).toThrow()
    expect(() => jpegDesPixels(8, 8, 3, Buffer.alloc(10))).toThrow()
  })

  it("lit un PNG du moteur (8 bits RVBA) et refuse ce qui n'en est pas un", () => {
    const w = 4, h = 2, lignes = Buffer.alloc((w * 4 + 1) * h, 255)
    for (let y = 0; y < h; y++) lignes[y * (w * 4 + 1)] = 0
    const crc = (b: Buffer) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)) } return ~c >>> 0 }
    const morceau = (t: string, d: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]) }
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6
    const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), morceau("IHDR", ihdr), morceau("IDAT", deflateSync(lignes)), morceau("IEND", Buffer.alloc(0))])
    const j = jpegDuPng(png)
    expect(lire(j).segments.find(s => s.m === 0xc0)!.d.readUInt16BE(3)).toBe(w)
    expect(() => jpegDuPng(Buffer.from("pas un png"))).toThrow()
  })
})
