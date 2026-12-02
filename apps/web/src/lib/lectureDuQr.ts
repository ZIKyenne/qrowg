// À quelle taille imprimer ce QR, et jusqu'où se lit-il.
//
// Trois morceaux de ce raisonnement vivaient à trois endroits :
//
//   · `RAPPORT_DISTANCE = 10` était déclaré DEUX fois, même valeur, même sens
//     (`diagnosticQr.ts` et `outils/taille-qr-code/taille.ts`) ;
//   · la taille minimale d'impression selon le contraste (15 / 20 / 25 / 30 mm)
//     dormait dans `diagnosticQr.ts`, le moteur que plus personne n'appelait ;
//   · et la phrase honnête qui va avec — « validez en scannant le support
//     imprimé » — existait, en constante, utilisée nulle part. Pendant ce
//     temps l'écran affirmait « ce QR devrait se lire sans difficulté ».
//
// Une règle d'usage, mesurable, et c'est tout : un QR se lit jusqu'à environ
// dix fois son côté. Le reste — la définition minimale d'un module, le
// plancher de 20 mm — appartient à `outils/taille-qr-code/taille.ts`, qui
// calcule la taille d'un support ; ici on ne garde que ce que plusieurs écrans
// partagent.
//
// Pur -> testable (lectureDuQr.test.ts).

import { CONTRASTE_FAIBLE, CONTRASTE_FRANC, CONTRASTE_JUSTE } from "./contrasteQr"

/** Rapport côté / distance de lecture. Un code lu à 30 cm fait ~3 cm. */
export const RAPPORT_DISTANCE = 10

/** Jusqu'à quelle distance un code de ce côté se lit-il ? */
export function distanceMaximaleCm(coteMm: number): number {
  return Math.max(0, Math.round((Math.max(0, coteMm) * RAPPORT_DISTANCE) / 10))
}

/**
 * Le côté minimum à l'impression, en millimètres, selon le contraste.
 *
 * Moins de contraste demande plus de surface : le capteur a besoin de plus de
 * pixels par module pour trancher entre deux tons proches. Les seuils sont
 * ceux du contraste partagé (`lib/contrasteQr`), jamais des nombres réécrits.
 * `null` quand le contraste n'est pas mesurable — on ne devine pas une taille.
 */
export function coteMinimumMm(contraste: number | null | undefined): number | null {
  if (typeof contraste !== "number" || !Number.isFinite(contraste)) return null
  if (contraste >= CONTRASTE_FRANC) return 15
  if (contraste >= CONTRASTE_JUSTE) return 20
  if (contraste >= CONTRASTE_FAIBLE) return 25
  return 30
}

/** « 20 mm » quand on sait, « 30 mm au moins » quand le contraste est mauvais. */
export function coteMinimumLisible(contraste: number | null | undefined): string | null {
  const mm = coteMinimumMm(contraste)
  if (mm === null) return null
  return mm >= 30 ? "30 mm au moins" : `${mm} mm`
}

/**
 * Ce qui se MESURE, à la place d'une note sur 100.
 *
 * Audit du 14 novembre (C7) : le studio affichait « 94 » et « il se scanne sans
 * souci ». Un nombre sur 100 n'est pas une mesure, et aucune règle ne garantit
 * une lecture — seul un scan du support imprimé le fait. On montre donc le
 * contraste, la marge, la taille minimale, et la distance qui en découle.
 */
export function mesuresDeLecture(m: { contraste: number | null | undefined; silenceModules?: number | null }): string {
  const mm = coteMinimumMm(m.contraste)
  const bouts: string[] = []
  if (typeof m.contraste === "number" && Number.isFinite(m.contraste)) {
    bouts.push(`Contraste ${m.contraste.toFixed(1).replace(".", ",")}:1`)
  }
  if (typeof m.silenceModules === "number" && Number.isFinite(m.silenceModules)) {
    const s = Math.round(m.silenceModules)
    bouts.push(`marge ${s} module${s > 1 ? "s" : ""}`)
  }
  if (mm !== null) {
    bouts.push(`imprimé à ${mm} mm au moins, lu jusqu'à ~${distanceMaximaleCm(mm)} cm`)
  }
  return bouts.join(" · ")
}

/**
 * La phrase qui doit accompagner toute estimation de lisibilité.
 *
 * Elle existait déjà, dans un module dormant, et n'était affichée nulle part.
 */
export const VALIDER_PAR_UN_SCAN = "Estimation : validez en scannant le support imprimé, à sa taille réelle."
