// retrouver.ts — retrouver une annonce parmi les siennes (E2).
//
// L'accueil des créations n'avait ni recherche, ni filtre : à trente annonces,
// la soirée cherchée se trouvait à l'œil, carte par carte. Ici, la décision :
// ce qu'une recherche trouve (le nom, le type, les textes écrits — jamais les
// liens de photo, de QR ou de logo), les états proposés en pastilles, et les
// types réellement présents. Module PUR.

import type { Usage } from "./changements"
import { LIBELLE_USAGE } from "./preferences"
import { titreDuProjet } from "./titres"
import { FAITS_DU_SERVEUR } from "./sauvegarde"

export type CreationARetrouver = { usage: Usage; etat: string; aFaire: readonly string[]; faits: Record<string, string> }
export type EtatCherche = "a_verifier" | "a_publier" | "publie" | "de_cote"
export type Recherche = { texte: string; usage: Usage | null; etat: EtatCherche | null }
export const RECHERCHE_VIDE: Recherche = { texte: "", usage: null, etat: null }

export const MOT_DE_L_ETAT: Record<EtatCherche, string> = { a_verifier: "À vérifier", a_publier: "À publier", publie: "Tout publié", de_cote: "Mises de côté" }
const ORDRE: readonly EtatCherche[] = ["a_verifier", "a_publier", "publie", "de_cote"]

/** Au-delà de ce nombre de créations, la recherche s'affiche (en deçà, tout tient sous les yeux). */
export const SEUIL_DE_RECHERCHE = 6

/** La place d'une création parmi les quatre états proposés. */
export function etatCherche(c: Pick<CreationARetrouver, "etat" | "aFaire">): EtatCherche {
  if (c.etat === "ecarte") return "de_cote"
  if (c.etat !== "pret") return "a_verifier"
  return c.aFaire.length ? "a_publier" : "publie"
}

/** Sans accents ni majuscules, espaces resserrés : « Soirée  ANNÉES 80 » = « soiree annees 80 ». */
export const sansAccents = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim()

const NON_CHERCHES = new Set<string>([...FAITS_DU_SERVEUR, "legende_source", "police_titre", "accent", "statut"])

/** Le texte dans lequel on cherche : le nom affiché, le type, les textes écrits. */
export function texteCherchable(c: CreationARetrouver): string {
  const ecrits = Object.entries(c.faits ?? {}).filter(([k, v]) => !NON_CHERCHES.has(k) && typeof v === "string").map(([, v]) => v)
  return sansAccents([titreDuProjet(c), LIBELLE_USAGE[c.usage] ?? "", ...ecrits].join(" "))
}

/** Une recherche est-elle en cours ? */
export const rechercheActive = (r: Recherche) => !!sansAccents(r.texte) || !!r.usage || !!r.etat

/** Les créations qui répondent à la recherche : tous les mots tapés, le type, l'état — dans l'ordre reçu. */
export function retrouver<T extends CreationARetrouver>(creations: readonly T[], r: Recherche): T[] {
  const mots = sansAccents(r.texte).split(" ").filter(Boolean)
  return creations.filter(c =>
    (!r.usage || c.usage === r.usage) &&
    (!r.etat || etatCherche(c) === r.etat) &&
    (!mots.length || (t => mots.every(m => t.includes(m)))(texteCherchable(c))))
}

/** Les pastilles : seulement les types et les états présents, avec leur nombre (dans l'ordre d'usage). */
export function pastilles(creations: readonly CreationARetrouver[]): { types: { usage: Usage; libelle: string; n: number }[]; etats: { etat: EtatCherche; libelle: string; n: number }[] } {
  const parType = new Map<Usage, number>()
  for (const c of creations) parType.set(c.usage, (parType.get(c.usage) ?? 0) + 1)
  const types = [...parType].map(([usage, n]) => ({ usage, libelle: LIBELLE_USAGE[usage] ?? usage, n })).sort((a, b) => b.n - a.n || a.libelle.localeCompare(b.libelle, "fr"))
  const etats = ORDRE.map(etat => ({ etat, libelle: MOT_DE_L_ETAT[etat], n: creations.filter(c => etatCherche(c) === etat).length })).filter(x => x.n > 0)
  return { types, etats }
}

/** Ce que l'on dit du résultat (lu à l'oreille à chaque frappe, sans voler le focus). */
export function phraseDuResultat(n: number, total: number): string {
  if (!n) return "Aucune création ne correspond. Effacez la recherche pour tout revoir."
  return n === total ? `${n} création${n > 1 ? "s" : ""}` : `${n} sur ${total}`
}
