// sauvegarde.ts — ce que l'éditeur doit envoyer, et par quelle porte.
//
// L'éditeur enregistre tout seul (v523). Son état — textes, retouches, style —
// se compare à celui du serveur : rien à faire, une SAISIE (textes, retouches :
// `enregistrerProjet`), ou un retour à un ÉTAT (style, photo, QR, logo, fond,
// couleurs : ce que seul le serveur écrit, donc `restaurerEtat`, qui revalide
// tout). Module PUR.

/** Ce que seul le serveur écrit dans les faits : jamais repris tel quel d'un navigateur. */
export const FAITS_DU_SERVEUR = ["photo", "photo_droits", "photo_droits_le", "qr", "logo", "papier", "couleurs", "photo_place", "photo_effet"] as const

/** Après la dernière modification, le temps laissé avant d'enregistrer (ms). */
export const DELAI_AUTO = 2500

export type EtatEditable = { faits: Record<string, string>; retouches: unknown; modele_id?: string }

/** Ce qui sépare l'état de l'éditeur de celui du serveur. */
export function natureDuChangement(local: EtatEditable, serveur: Required<EtatEditable>): "rien" | "saisie" | "etat" {
  if ((local.modele_id ?? serveur.modele_id) !== serveur.modele_id) return "etat"
  if (FAITS_DU_SERVEUR.some(k => (local.faits[k] ?? "") !== (serveur.faits[k] ?? ""))) return "etat"
  const memes = JSON.stringify({ faits: local.faits, retouches: local.retouches }) === JSON.stringify({ faits: serveur.faits, retouches: serveur.retouches })
  return memes ? "rien" : "saisie"
}

/** La photo de cet état était-elle attestée ? (Annuler un retrait de photo la ramène avec son attestation.) */
export const photoAttestee = (faits: Record<string, string>) => !!faits.photo && faits.photo_droits === faits.photo
