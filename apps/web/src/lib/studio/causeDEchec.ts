// causeDEchec.ts — ce qu'un échec de fichier dit au gérant (G1, G2).
//
// Le moteur garde dans `studio_exports.erreur` le message brut de l'échec
// (200 caractères au plus) : utile au suivi, illisible pour un gérant. Ce
// module le traduit en une phrase qui dit QUOI faire. Les phrases que le
// moteur écrit déjà en français (refus de formule, format absent) passent
// telles quelles ; tout le reste tombe dans quatre familles reconnues à leur
// forme, ou dans la phrase par défaut.
// Module PUR.

import { REFUS_IMPRIMEUR_EN_ESSAI } from "./acces"

/** G2 : la photo de l'annonce n'a pas pu être lue par le serveur. Le fichier échoue — il ne sort plus sans elle. */
export const PHOTO_ILLISIBLE = "La photo n'a pas pu être chargée : changez-la ou retirez-la, puis réessayez."

export class PhotoIllisible extends Error {
  constructor() { super(PHOTO_ILLISIBLE) }
}

/** Un échec qui tient à la création (sa photo, sa formule), pas au service : on ne le signale pas aux administrateurs. */
export function echecAttendu(erreur: string | null | undefined): boolean {
  return erreur === PHOTO_ILLISIBLE || erreur === REFUS_IMPRIMEUR_EN_ESSAI
}

const DEJA_DITES = new Set([
  PHOTO_ILLISIBLE,
  REFUS_IMPRIMEUR_EN_ESSAI,
  "Projet introuvable.",
  "Format indisponible pour ce style.",
  "Cet écran n'existe pas pour cette version.",
])

export const CAUSE_DELAI = "La préparation a pris trop de temps. Réessayez dans un instant."
export const CAUSE_RESEAU = "Le stockage des fichiers n'a pas répondu. Réessayez dans un instant."
export const CAUSE_POIDS = "Le fichier est trop lourd pour être enregistré. Essayez sans photo ; si cela se reproduit, écrivez-nous."
export const CAUSE_INCONNUE = "Cause inconnue : réessayez ; si cela se reproduit, écrivez-nous." // v846 : « La préparation a échoué » le dit déjà

/** La phrase à montrer sous la ligne d'un fichier en échec. */
export function causeDeLEchec(erreur: string | null | undefined): string {
  const e = String(erreur ?? "").trim()
  if (DEJA_DITES.has(e)) return e
  if (/time ?out|timed out|abort|ETIMEDOUT|\b504\b|deadline/i.test(e)) return CAUSE_DELAI
  if (/too large|payload|\b413\b|exceed|maximum allowed size/i.test(e)) return CAUSE_POIDS
  if (/fetch failed|network|ECONN|ENOTFOUND|EAI_AGAIN|socket|\b50[023]\b|unavailable/i.test(e)) return CAUSE_RESEAU
  return CAUSE_INCONNUE
}
