// qr.ts — le DESSIN du QR posé sur une création du Studio.
//
// La destination est décidée ailleurs (`destination.ts`, côté serveur). Ici :
//   · une matrice vectorielle (chemin SVG), avec sa marge de silence de 4
//     modules — nette à toutes les tailles, identique dans l'aperçu, le PNG et
//     le PDF ;
//   · des couleurs lisibles : modules foncés sur fond clair (un QR inversé
//     n'est pas lu par tous les téléphones), contraste 7 au moins, sinon noir
//     sur blanc.
// Module PUR (chargé aussi par l'aperçu du navigateur).

import qrcode from "qrcode-generator"
import { rapportContraste } from "@/lib/contrasteQr"
import type { Couleurs } from "./identite"

/** Modules de silence autour du code (norme ISO 18004). */
export const SILENCE = 4

export type QrVectoriel = { modules: number; chemin: string }

/**
 * La matrice d'un texte en chemin SVG (unité = 1 module, silence compris).
 * Correction « M » : 15 % de redondance, le bon compromis pour une URL
 * imprimée sans logo au centre. null si le texte est vide ou trop long.
 */
export function qrVectoriel(texte: string, correction: "L" | "M" | "Q" | "H" = "M"): QrVectoriel | null {
  const t = (texte ?? "").trim()
  if (!t || t.length > 600) return null
  // Le même QR est redessiné à chaque scène d'une création (formats, écrans, aperçu) : la matrice est gardée.
  const cle = `${correction}|${t}`
  const connu = MATRICES.get(cle)
  if (connu !== undefined) return connu && { ...connu }
  if (MATRICES.size >= 200) MATRICES.clear()
  const r = matrice(t, correction)
  MATRICES.set(cle, r)
  return r && { ...r }
}
const MATRICES = new Map<string, QrVectoriel | null>()
function matrice(t: string, correction: "L" | "M" | "Q" | "H"): QrVectoriel | null {
  let q
  try {
    q = qrcode(0, correction)
    q.addData(t, "Byte")
    q.make()
  } catch {
    return null
  }
  const n = q.getModuleCount()
  const parts: string[] = []
  for (let y = 0; y < n; y++) {
    let x = 0
    while (x < n) {
      if (!q.isDark(y, x)) { x++; continue }
      let l = 1
      while (x + l < n && q.isDark(y, x + l)) l++
      parts.push(`M${x + SILENCE} ${y + SILENCE}h${l}v1h-${l}z`)
      x += l
    }
  }
  return { modules: n + 2 * SILENCE, chemin: parts.join("") }
}

const luminance = (hex: string): number => {
  const h = hex.replace("#", "")
  const v = h.length === 3 ? h.split("").map(c => c + c).join("") : h
  const c = [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16) / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

/** Les couleurs du QR : les plus contrastées de l'identité, foncé sur clair, sinon noir sur blanc. */
export function couleursDuQr(c: Pick<Couleurs, "fond" | "texte">): { sombre: string; clair: string } {
  const r = rapportContraste(c.fond, c.texte)
  if (r === null || r < 7) return { sombre: "#111111", clair: "#FFFFFF" }
  return luminance(c.fond) < luminance(c.texte) ? { sombre: c.fond, clair: c.texte } : { sombre: c.texte, clair: c.fond }
}

/** Côté minimal du QR, en fraction de la largeur du format (A4 : ≈ 3,2 cm). */
export const QR_COTE_MIN: Record<string, number> = { a4: 0.15, post: 0.16, story: 0.2, rappel: 0.2, carre: 0.16, paysage: 0.1 }
