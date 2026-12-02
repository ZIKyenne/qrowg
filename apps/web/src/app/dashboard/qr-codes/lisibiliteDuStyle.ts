// Le juge de lisibilité, branché sur l'objet de style du produit.
//
// `qrScannability` ne connaît que des valeurs (couleurs, correction, marge en
// modules) : c'est ce qui le rend testable sans rien monter. Mais chaque écran
// qui l'appelle doit traduire son `QRStyleConfig` en entrée du juge, puis
// retraduire la correction en réglages. Cette traduction était écrite dans le
// composant, en vingt lignes, et elle allait l'être une deuxième fois dans
// l'atelier d'impression.
//
// Elle est ici, une fois, et elle est pure — donc jouée sans navigateur.
//
// Pur -> testable (lisibiliteDuStyle.test.ts).

import { qrScannability, correctionDeLisibilite, type Ecc, type QrScanResult } from "./qrScannability"
import type { QRStyleConfig } from "./styleQr"

/** Ce que le produit tient en main : deux couleurs, une correction, un style. */
export type ReglagesDuQr = { fg: string; bg: string; ecc: Ecc; style: QRStyleConfig }

/** La lisibilité de CES réglages. */
export function lisibiliteDuStyle(r: ReglagesDuQr): QrScanResult {
  return qrScannability({
    fg: r.fg || "#080808",
    bg: r.bg || "#FFFFFF",
    transparent: r.style.transparent,
    ecc: r.ecc,
    dotStyle: r.style.dotStyle,
    hasLogo: !!r.style.logoUrl,
    gradient: r.style.gradient,
    fg2: r.style.fg2,
    eyeColor: r.style.eyeColor,
    cornerColor: r.style.cornerColor,
    logoSize: r.style.logoSize,
    // La marge est réglée par l'écran (« Normale 4 / Large 6 ») et n'entrait pas
    // dans le jugement : le juge ne pouvait donc jamais la reprocher.
    margin: r.style.silence,
  })
}

/**
 * Les réglages réparés, ou `null` s'il n'y a rien à réparer.
 *
 * Deux choses à savoir, et elles viennent du défaut que ce lot corrige :
 *
 *   · on ne touche QUE ce que le juge nomme. L'ancien bouton « Corriger »
 *     posait du noir sur du blanc quoi qu'il arrive — inopérant quand le
 *     problème était ailleurs, et destructeur quand les couleurs allaient bien ;
 *   · les yeux pâles n'ont pas de valeur de remplacement à inventer : les
 *     vider, c'est leur rendre la couleur des modules. C'est le geste que le
 *     juge nomme, et il s'applique ici.
 */
export function reglagesRepares(r: ReglagesDuQr, lu?: QrScanResult): { reglages: ReglagesDuQr; gestes: string[] } | null {
  const scan = lu ?? lisibiliteDuStyle(r)
  const fix = correctionDeLisibilite(scan)
  if (!fix) return null
  const c = fix.correction
  const style: QRStyleConfig = { ...r.style }
  if (c.transparent !== undefined) style.transparent = c.transparent
  if (c.logoSize !== undefined) style.logoSize = c.logoSize
  if (c.margin !== undefined) style.silence = c.margin
  if (c.gradient !== undefined) style.gradient = c.gradient as QRStyleConfig["gradient"]
  if (c.fg2 !== undefined) style.fg2 = c.fg2
  if (scan.problemes.some(p => p.id === "yeux-pales" || p.id === "yeux-clairs")) {
    style.eyeColor = ""
    style.cornerColor = ""
  }
  return {
    reglages: { fg: c.fg ?? r.fg, bg: c.bg ?? r.bg, ecc: c.ecc ?? r.ecc, style },
    gestes: fix.gestes,
  }
}
