// cmjn.ts — les couleurs d'écran converties en encres (v533). Module PUR.
//
// Un écran mélange trois lumières (rouge, vert, bleu) ; une presse superpose
// quatre encres (cyan, magenta, jaune, noir). Passer de l'un à l'autre dépend du
// papier et de la presse : la conversion est donc lue dans une TABLE calculée une
// fois pour toutes par un moteur de gestion des couleurs, avec le profil de
// l'offset européen sur papier couché (voir tableCmjn.ts et scripts/table-cmjn.py).
// Entre deux points de la table, la valeur est interpolée.
//
// Tout le fichier d'imprimeur passe par ICI — l'image, les textes, le QR : un
// texte redessiné par-dessus l'image a ainsi exactement la couleur du texte
// qu'il recouvre.

import { PAS_CMJN, TABLE_CMJN_B64 } from "./tableCmjn"

export type Cmjn = [number, number, number, number]

let table: Uint8Array | null = null
function laTable(): Uint8Array {
  if (!table) {
    table = new Uint8Array(Buffer.from(TABLE_CMJN_B64, "base64"))
    if (table.length !== PAS_CMJN ** 3 * 4) throw new Error("Table CMJN de taille inattendue.")
  }
  return table
}

/** Écrit dans `vers`, à partir de `o`, les quatre encres (0 à 255) d'une couleur RVB (0 à 255). */
function poser(t: Uint8Array, r: number, g: number, b: number, vers: Uint8Array, o: number): void {
  const N = PAS_CMJN, k = (N - 1) / 255
  const fr = r * k, fg = g * k, fb = b * k
  const ir = Math.min(fr | 0, N - 2), ig = Math.min(fg | 0, N - 2), ib = Math.min(fb | 0, N - 2)
  const dr = fr - ir, dg = fg - ig, db = fb - ib
  const p = ((ir * N + ig) * N + ib) * 4, R = N * N * 4, G = N * 4
  for (let c = 0; c < 4; c++) {
    const a = t[p + c] + (t[p + 4 + c] - t[p + c]) * db
    const b2 = t[p + G + c] + (t[p + G + 4 + c] - t[p + G + c]) * db
    const c2 = t[p + R + c] + (t[p + R + 4 + c] - t[p + R + c]) * db
    const d = t[p + R + G + c] + (t[p + R + G + 4 + c] - t[p + R + G + c]) * db
    const bas = a + (b2 - a) * dg, haut = c2 + (d - c2) * dg
    vers[o + c] = Math.round(bas + (haut - bas) * dr)
  }
}

/** Les quatre encres (0 à 255) d'une couleur d'écran (0 à 255 par canal). */
export function versCmjn(r: number, g: number, b: number): Cmjn {
  const s = new Uint8Array(4)
  poser(laTable(), r, g, b, s, 0)
  return [s[0], s[1], s[2], s[3]]
}

/** Les pixels RVB ou RVBA d'une image (opaque) convertis en CMJN, quatre octets par pixel. */
export function pixelsEnCmjn(pixels: Uint8Array, canaux: 3 | 4): Uint8Array {
  const t = laTable(), n = Math.floor(pixels.length / canaux), sortie = new Uint8Array(n * 4)
  let pr = -1, pg = -1, pb = -1
  for (let i = 0, e = 0, o = 0; i < n; i++, e += canaux, o += 4) {
    const r = pixels[e], g = pixels[e + 1], b = pixels[e + 2]
    // Un aplat répète la même couleur des milliers de fois : la précédente est reprise telle quelle.
    if (r === pr && g === pg && b === pb) { sortie[o] = sortie[o - 4]; sortie[o + 1] = sortie[o - 3]; sortie[o + 2] = sortie[o - 2]; sortie[o + 3] = sortie[o - 1] }
    else { poser(t, r, g, b, sortie, o); pr = r; pg = g; pb = b }
  }
  return sortie
}

/**
 * L'encre des modules sombres d'un QR. Un noir d'écran converti donne un noir
 * « soutenu », fait des quatre encres : sur de petits carrés, le moindre décalage
 * entre les encres les borde de couleur et gêne la lecture. Un sombre neutre est
 * donc imprimé au NOIR SEUL ; un sombre coloré garde sa conversion.
 */
export function encreDuQr(r: number, g: number, b: number): Cmjn {
  const haut = Math.max(r, g, b), bas = Math.min(r, g, b)
  return haut <= 64 && haut - bas <= 16 ? [0, 0, 0, 255] : versCmjn(r, g, b)
}

/** Une encre de 0 à 255 en part de 0 à 1, telle que le PDF l'écrit. */
export const part = (v: number): number => Math.round((v / 255) * 1000) / 1000
