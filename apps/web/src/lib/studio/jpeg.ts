// jpeg.ts — un PNG du moteur devient un JPEG (v543, publication directe).
//
// Instagram n'accepte que le JPEG ; le moteur du Studio produit des PNG. Le
// projet n'a pas d'encodeur JPEG et n'en ajoute pas : celui-ci est le JPEG de
// base de la norme (ISO 10918-1), rien de plus — un seul balayage, couleurs
// non sous-échantillonnées (4:4:4, pour que les textes fins restent nets),
// tables de Huffman de l'annexe K. Qualité 92 : une affiche est faite d'aplats
// et de lettres, où une compression plus forte se voit tout de suite.
// La transparence est posée sur du blanc (un JPEG n'en a pas).
// Module PUR : des octets entrent, des octets sortent.

import { pixelsDuPng } from "./pngTourne"

const ZIGZAG = [0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63]

// Tables de quantification de référence (annexe K.1), dans l'ordre naturel.
const Q_LUMA = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99]
const Q_CHROMA = [17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99]

// Tables de Huffman de référence (annexe K.3) : nombre de codes par longueur, puis symboles.
const DC_LUMA = { n: [0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0], s: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }
const DC_CHROMA = { n: [0, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0], s: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }
const AC_LUMA = {
  n: [0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 0x7d],
  s: [0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21, 0x31, 0x41, 0x06, 0x13, 0x51, 0x61, 0x07, 0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08, 0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0, 0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a, 0x16, 0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28, 0x29, 0x2a, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2, 0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8, 0xf9, 0xfa],
}
const AC_CHROMA = {
  n: [0, 2, 1, 2, 4, 4, 3, 4, 7, 5, 4, 4, 0, 1, 2, 0x77],
  s: [0x00, 0x01, 0x02, 0x03, 0x11, 0x04, 0x05, 0x21, 0x31, 0x06, 0x12, 0x41, 0x51, 0x07, 0x61, 0x71, 0x13, 0x22, 0x32, 0x81, 0x08, 0x14, 0x42, 0x91, 0xa1, 0xb1, 0xc1, 0x09, 0x23, 0x33, 0x52, 0xf0, 0x15, 0x62, 0x72, 0xd1, 0x0a, 0x16, 0x24, 0x34, 0xe1, 0x25, 0xf1, 0x17, 0x18, 0x19, 0x1a, 0x26, 0x27, 0x28, 0x29, 0x2a, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74, 0x75, 0x76, 0x77, 0x78, 0x79, 0x7a, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe2, 0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7, 0xf8, 0xf9, 0xfa],
}

type Table = { n: number[]; s: number[] }
type Codes = { code: Uint16Array; long: Uint8Array }

/** Les codes d'une table : chaque symbole reçoit le code suivant de sa longueur (codes canoniques). */
function codesDe(t: Table): Codes {
  const code = new Uint16Array(256), long = new Uint8Array(256)
  let c = 0, k = 0
  for (let l = 1; l <= 16; l++) {
    for (let i = 0; i < t.n[l - 1]; i++) { code[t.s[k]] = c; long[t.s[k]] = l; c++; k++ }
    c <<= 1
  }
  return { code, long }
}

/** Une table de référence ramenée à la qualité voulue (1 à 100), comme le fait la bibliothèque de l'IJG. */
function tableDeQualite(base: number[], qualite: number): number[] {
  const q = Math.max(1, Math.min(100, Math.round(qualite)))
  const echelle = q < 50 ? 5000 / q : 200 - q * 2
  return base.map(v => Math.max(1, Math.min(255, Math.floor((v * echelle + 50) / 100))))
}

const COS = (() => {
  const t = new Float64Array(64)
  for (let u = 0; u < 8; u++) for (let x = 0; x < 8; x++) t[u * 8 + x] = (u === 0 ? Math.SQRT1_2 : 1) * Math.cos(((2 * x + 1) * u * Math.PI) / 16) / 2
  return t
})()

/** Transformée en cosinus d'un bloc 8 × 8 (lignes puis colonnes). */
function dct(bloc: Float64Array, sortie: Float64Array, tmp: Float64Array): void {
  for (let y = 0; y < 8; y++) for (let u = 0; u < 8; u++) {
    let s = 0
    for (let x = 0; x < 8; x++) s += bloc[y * 8 + x] * COS[u * 8 + x]
    tmp[y * 8 + u] = s
  }
  for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) {
    let s = 0
    for (let y = 0; y < 8; y++) s += tmp[y * 8 + u] * COS[v * 8 + y]
    sortie[v * 8 + u] = s
  }
}

export const QUALITE_JPEG = 92

/** Un JPEG de base à partir de pixels RVB ou RVBA (la transparence est posée sur du blanc). */
export function jpegDesPixels(w: number, h: number, canaux: 3 | 4, pixels: Uint8Array, qualite = QUALITE_JPEG): Buffer {
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || w > 65535 || h > 65535) throw new Error("Dimensions hors du format JPEG.")
  if (pixels.length < w * h * canaux) throw new Error("Pixels incomplets.")
  const qY = tableDeQualite(Q_LUMA, qualite), qC = tableDeQualite(Q_CHROMA, qualite)
  const dcY = codesDe(DC_LUMA), acY = codesDe(AC_LUMA), dcC = codesDe(DC_CHROMA), acC = codesDe(AC_CHROMA)

  // ── En-têtes ──
  const tete: number[] = []
  const mot = (v: number) => { tete.push((v >> 8) & 255, v & 255) }
  tete.push(0xff, 0xd8)
  tete.push(0xff, 0xe0); mot(16); tete.push(0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0); mot(1); mot(1); tete.push(0, 0) // JFIF, pixels carrés
  for (const [id, t] of [[0, qY], [1, qC]] as const) { tete.push(0xff, 0xdb); mot(67); tete.push(id); for (let i = 0; i < 64; i++) tete.push(t[ZIGZAG[i]]) }
  tete.push(0xff, 0xc0); mot(17); tete.push(8); mot(h); mot(w); tete.push(3, 1, 0x11, 0, 2, 0x11, 1, 3, 0x11, 1)
  for (const [classe, t] of [[0x00, DC_LUMA], [0x10, AC_LUMA], [0x01, DC_CHROMA], [0x11, AC_CHROMA]] as const) {
    tete.push(0xff, 0xc4); mot(19 + t.s.length); tete.push(classe, ...t.n, ...t.s)
  }
  tete.push(0xff, 0xda); mot(12); tete.push(3, 1, 0x00, 2, 0x11, 3, 0x11, 0, 63, 0)

  // ── Données : un flux de bits, un octet nul après chaque 0xFF ──
  let sortie = Buffer.alloc(Math.max(4096, (w * h) >> 1)), n = 0, tampon = 0, bits = 0
  const octet = (v: number) => { if (n + 2 > sortie.length) { const plus = Buffer.alloc(sortie.length * 2); sortie.copy(plus, 0, 0, n); sortie = plus } sortie[n++] = v; if (v === 0xff) sortie[n++] = 0 }
  const ecrire = (code: number, long: number) => {
    tampon = (tampon << long) | (code & ((1 << long) - 1)); bits += long
    while (bits >= 8) { octet((tampon >> (bits - 8)) & 255); bits -= 8 }
    tampon &= (1 << bits) - 1
  }
  const taille = (v: number) => { let a = Math.abs(v), t = 0; while (a) { t++; a >>= 1 } return t }
  const valeur = (v: number, t: number) => (v < 0 ? v + (1 << t) - 1 : v)

  const Y = new Float64Array(64), Cb = new Float64Array(64), Cr = new Float64Array(64), F = new Float64Array(64), tmp = new Float64Array(64)
  const coef = new Int32Array(64)
  const dc = [0, 0, 0]
  const bloc = (source: Float64Array, q: number[], d: Codes, a: Codes, i: number) => {
    dct(source, F, tmp)
    for (let k = 0; k < 64; k++) coef[k] = Math.round(F[ZIGZAG[k]] / q[ZIGZAG[k]])
    const diff = coef[0] - dc[i]; dc[i] = coef[0]
    const t = taille(diff)
    ecrire(d.code[t], d.long[t]); if (t) ecrire(valeur(diff, t), t)
    let zeros = 0, dernier = 63
    while (dernier > 0 && coef[dernier] === 0) dernier--
    for (let k = 1; k <= dernier; k++) {
      if (coef[k] === 0) { zeros++; continue }
      while (zeros > 15) { ecrire(a.code[0xf0], a.long[0xf0]); zeros -= 16 }
      const s = taille(coef[k])
      ecrire(a.code[(zeros << 4) | s], a.long[(zeros << 4) | s]); ecrire(valeur(coef[k], s), s)
      zeros = 0
    }
    if (dernier < 63) ecrire(a.code[0], a.long[0]) // fin de bloc
  }

  for (let by = 0; by < h; by += 8) for (let bx = 0; bx < w; bx += 8) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      // Au bord, le dernier pixel est répété : pas de liseré.
      const p = (Math.min(h - 1, by + y) * w + Math.min(w - 1, bx + x)) * canaux
      let r = pixels[p], g = pixels[p + 1], b = pixels[p + 2]
      if (canaux === 4) { const al = pixels[p + 3] / 255; r = r * al + 255 * (1 - al); g = g * al + 255 * (1 - al); b = b * al + 255 * (1 - al) }
      const i = y * 8 + x
      Y[i] = 0.299 * r + 0.587 * g + 0.114 * b - 128
      Cb[i] = -0.168736 * r - 0.331264 * g + 0.5 * b
      Cr[i] = 0.5 * r - 0.418688 * g - 0.081312 * b
    }
    bloc(Y, qY, dcY, acY, 0); bloc(Cb, qC, dcC, acC, 1); bloc(Cr, qC, dcC, acC, 2)
  }
  if (bits) ecrire((1 << (8 - bits)) - 1, 8 - bits) // le dernier octet est complété par des 1
  return Buffer.concat([Buffer.from(tete), sortie.subarray(0, n), Buffer.from([0xff, 0xd9])])
}

/** Le PNG du moteur, en JPEG. */
export function jpegDuPng(png: Buffer, qualite = QUALITE_JPEG): Buffer {
  const { w, h, canaux, pixels } = pixelsDuPng(png)
  return jpegDesPixels(w, h, canaux, pixels, qualite)
}
