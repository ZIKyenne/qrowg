// pngTourne.ts — un PNG retourné d'un demi-tour (v530, chevalet de table).
//
// La face du haut d'un chevalet est imprimée tête en bas. Le moteur de rendu ne
// sait pas tourner une scène entière (le QR, vectoriel, en disparaît) : on
// retourne donc les PIXELS du fichier rendu. Un demi-tour = les mêmes pixels,
// lus à l'envers. Entrée : PNG 8 bits RVB ou RVBA non entrelacé (ce que produit
// le moteur) ; toute autre forme lève une erreur plutôt que de rendre une image
// fausse. Module PUR (zlib de Node).

import { deflateSync, inflateSync } from "node:zlib"

const TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 }
  return t
})()
function crc(b: Buffer): number {
  let c = 0xffffffff
  for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function morceau(type: string, donnees: Buffer): Buffer {
  const corps = Buffer.concat([Buffer.from(type, "latin1"), donnees])
  const tete = Buffer.alloc(4); tete.writeUInt32BE(donnees.length)
  const fin = Buffer.alloc(4); fin.writeUInt32BE(crc(corps))
  return Buffer.concat([tete, corps, fin])
}

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

/** Les pixels d'un PNG 8 bits RVB/RVBA non entrelacé. */
export function pixelsDuPng(png: Buffer): { w: number; h: number; canaux: 3 | 4; pixels: Buffer } {
  if (png.length < 33 || !png.subarray(0, 8).equals(SIGNATURE)) throw new Error("Ce fichier n'est pas un PNG.")
  let o = 8, w = 0, h = 0, canaux: 0 | 3 | 4 = 0
  const idat: Buffer[] = []
  while (o + 12 <= png.length) {
    const n = png.readUInt32BE(o), t = png.toString("latin1", o + 4, o + 8), d = png.subarray(o + 8, o + 8 + n)
    if (t === "IHDR") {
      w = d.readUInt32BE(0); h = d.readUInt32BE(4)
      if (d[8] !== 8 || d[12] !== 0 || (d[9] !== 2 && d[9] !== 6)) throw new Error("PNG non pris en charge (8 bits RVB ou RVBA, non entrelacé).")
      canaux = d[9] === 6 ? 4 : 3
    }
    if (t === "IDAT") idat.push(d)
    o += 12 + n
  }
  if (!canaux || !w || !h) throw new Error("PNG sans en-tête.")
  const brut = inflateSync(Buffer.concat(idat)), ligne = w * canaux
  if (brut.length < (ligne + 1) * h) throw new Error("PNG tronqué.")
  const pixels = Buffer.alloc(ligne * h)
  for (let y = 0; y < h; y++) {
    const f = brut[y * (ligne + 1)], d0 = y * (ligne + 1) + 1, p0 = y * ligne
    for (let x = 0; x < ligne; x++) {
      const a = x >= canaux ? pixels[p0 + x - canaux] : 0, b = y ? pixels[p0 - ligne + x] : 0, c = x >= canaux && y ? pixels[p0 - ligne + x - canaux] : 0
      let pred = 0
      if (f === 1) pred = a
      else if (f === 2) pred = b
      else if (f === 3) pred = (a + b) >> 1
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); pred = pa <= pb && pa <= pc ? a : pb <= pc ? b : c }
      pixels[p0 + x] = (brut[d0 + x] + pred) & 255
    }
  }
  return { w, h, canaux, pixels }
}

/** Le même PNG, retourné d'un demi-tour. */
export function pngRetourne(png: Buffer): Buffer {
  const { w, h, canaux, pixels } = pixelsDuPng(png)
  const ligne = w * canaux, n = w * h
  const brut = Buffer.alloc((ligne + 1) * h) // filtre 0 sur chaque ligne
  for (let i = 0; i < n; i++) {
    const j = n - 1 - i, y = Math.floor(i / w), d = y * (ligne + 1) + 1 + (i - y * w) * canaux, s = j * canaux
    for (let k = 0; k < canaux; k++) brut[d + k] = pixels[s + k]
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = canaux === 4 ? 6 : 2
  return Buffer.concat([SIGNATURE, morceau("IHDR", ihdr), morceau("IDAT", deflateSync(brut, { level: 6 })), morceau("IEND", Buffer.alloc(0))])
}
