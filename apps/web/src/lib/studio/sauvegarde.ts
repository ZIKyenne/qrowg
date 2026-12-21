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

/** Ce que seul le serveur écrit, dit au gérant (les attestations suivent la photo, sans être nommées). */
const NOMS_DU_SERVEUR: Record<string, string> = { photo: "la photo", photo_place: "la photo", photo_effet: "la photo", qr: "le QR", logo: "le logo", papier: "le fond", couleurs: "les couleurs" }
const NOMS_HORS_CHAMPS: Record<string, string> = { intitule: "le nom de la création", legende: "la légende" }

/**
 * G8 — ce qui sépare un brouillon retrouvé (autre onglet, enregistrement refusé) de ce qui est à l'écran, nommé :
 * « Des changements non enregistrés existent » ne disait ni lesquels, ni ce que « Les reprendre » écrase.
 * `libelles` : le libellé de chaque champ du style. Une clé sans nom connu n'est pas montrée (jamais d'identifiant).
 */
export function ceQuiDiffere(brouillon: EtatEditable, ecran: EtatEditable, libelles: Readonly<Record<string, string>>): string[] {
  const noms: string[] = []
  const ajouter = (n: string | undefined) => { if (n && !noms.includes(n)) noms.push(n) }
  if (brouillon.modele_id && ecran.modele_id && brouillon.modele_id !== ecran.modele_id) ajouter("le style")
  const cles = [...new Set([...Object.keys(brouillon.faits), ...Object.keys(ecran.faits)])]
  for (const k of cles) {
    if ((brouillon.faits[k] ?? "") === (ecran.faits[k] ?? "")) continue
    ajouter(libelles[k] ? `« ${libelles[k]} »` : NOMS_HORS_CHAMPS[k] ?? NOMS_DU_SERVEUR[k])
  }
  if (JSON.stringify(brouillon.retouches ?? {}) !== JSON.stringify(ecran.retouches ?? {})) ajouter("la mise en page")
  return noms
}

/** La phrase du bandeau : ce qui diffère, et ce que « Les reprendre » fait de l'écran. */
export function phraseDuBrouillon(noms: readonly string[]): string {
  if (!noms.length) return "Des changements non enregistrés existent pour cette création."
  const liste = noms.length === 1 ? noms[0] : `${noms.slice(0, -1).join(", ")} et ${noms[noms.length - 1]}`
  return `Des changements non enregistrés existent pour cette création : ${liste}. « Les reprendre » remplace ce qui est à l'écran.`
}

/** La photo de cet état était-elle attestée ? (Annuler un retrait de photo la ramène avec son attestation.) */
export const photoAttestee = (faits: Record<string, string>) => !!faits.photo && faits.photo_droits === faits.photo

/**
 * Ce que l'on dit pendant qu'un changement attend (v611). Cinq phrases affirmaient « vos changements s'enregistrent »
 * même quand l'envoi venait d'échouer : on attendait alors quelque chose qui n'arrivait pas.
 * `suite` : ce qui se débloque une fois l'enregistrement fait.
 */
export function attenteDeLEnregistrement(enEchec: boolean, suite = ""): string {
  if (enEchec) return `Vos changements ne sont pas enregistrés${suite ? ` : une fois enregistrés, ${suite}` : ""}.`
  return `Un instant : vos changements s'enregistrent${suite ? `, puis ${suite}` : ""}.`
}

/** Après une panne de réseau, la reprise s'essaie seule, de plus en plus rarement (v611) : 8 s, 20 s, puis chaque minute. */
export const delaiDeReprise = (essai: number): number => [8000, 20000][essai] ?? 60000
