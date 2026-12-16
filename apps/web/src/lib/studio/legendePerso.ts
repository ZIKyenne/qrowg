// legendePerso.ts — la légende Instagram que le gérant écrit lui-même (v525).
//
// La légende proposée (`legende`, modeles.ts) ne dit que les faits de
// l'annonce. Le gérant peut maintenant écrire la sienne, partir d'une variante
// et ajouter des mots-dièse. Deux prudences :
//
//   1. PÉRIMÉE. Sa légende est rangée avec la légende proposée du moment où il
//      l'a écrite (`legende_source`). Si les faits changent ensuite — une date,
//      une heure, une soirée annulée —, la proposée change et la sienne n'est
//      plus utilisée telle quelle : sans cela, une soirée annulée partirait
//      avec l'ancien texte. L'éditeur le dit ; la retoucher la remet d'aplomb.
//   2. ALCOOL. La mention sanitaire revient au bas de sa légende s'il l'a
//      retirée, et aucune phrase d'invitation n'est proposée.
//
// Rien n'est inventé : les variantes ne redisent que les faits. Module PUR.

import { legende, type FaitsProjet } from "./modeles"
import type { Usage } from "./changements"

/** La limite d'Instagram pour une légende. */
export const LEGENDE_MAX = 2200

/**
 * Le texte tel qu'on le range : retours à la ligne unifiés, pas de caractère de
 * contrôle. Il n'est PAS rogné : l'éditeur et le serveur doivent garder le même
 * texte, sinon l'éditeur se croirait toujours « modifié ». Null si inacceptable.
 */
export function nettoyerLegende(v: unknown, max = LEGENDE_MAX): string | null {
  if (typeof v !== "string") return null
  // eslint-disable-next-line no-control-regex
  const t = v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
  return t.length > max ? null : t
}

export const CLES_DE_LEGENDE = ["legende", "legende_source"] as const

/**
 * Côté serveur : les faits une fois la légende demandée rangée. L'éditeur
 * renvoie TOUS les faits : pas de légende dans la demande = le gérant est revenu
 * à la proposée (ou a annulé), elle est retirée. La proposée « du moment » est
 * celle que l'éditeur a montrée ; une valeur fausse ne peut que périmer la
 * légende (la proposée part alors), jamais faire partir un texte non relu.
 */
export function rangerLaLegende(usage: Usage, faits: FaitsProjet, demandes: Record<string, unknown>, aConfirmer: readonly string[] = []): FaitsProjet | null {
  const { legende: _l, legende_source: _s, ...reste } = faits
  if (demandes.legende === undefined) return reste
  const texte = nettoyerLegende(demandes.legende)
  if (texte === null) return null
  if (!texte.trim()) return reste
  const vue = demandes.legende_source === undefined ? legende(usage, reste, aConfirmer) : nettoyerLegende(demandes.legende_source, LEGENDE_MAX * 2)
  return vue === null ? null : { ...reste, legende: texte, legende_source: vue }
}

/** Entre deux jeux de faits, seule la légende a changé : les fichiers de l'image restent bons. */
export function seuleLaLegendeChange(avant: FaitsProjet, apres: FaitsProjet): boolean {
  const sans = (f: FaitsProjet) => { const { legende: _l, legende_source: _s, ...r } = f; return JSON.stringify(Object.entries(r).sort(([a], [b]) => a < b ? -1 : 1)) }
  return sans(avant) === sans(apres) && ((avant.legende ?? "") !== (apres.legende ?? "") || (avant.legende_source ?? "") !== (apres.legende_source ?? ""))
}

export type LegendeFinale = {
  /** Ce qui part : copie, partage, pack, récapitulatif. */
  texte: string
  /** La légende proposée à partir des faits d'aujourd'hui. */
  proposee: string
  /** Le gérant a écrit la sienne. */
  personnalisee: boolean
  /** La sienne date d'avant un changement de l'annonce : elle n'est pas utilisée. */
  perimee: boolean
}

export function legendeFinale(usage: Usage, faits: FaitsProjet, aConfirmer: readonly string[] = []): LegendeFinale {
  const proposee = legende(usage, faits, aConfirmer)
  const perso = (faits.legende ?? "").trim()
  if (!perso) return { texte: proposee, proposee, personnalisee: false, perimee: false }
  if ((faits.legende_source ?? "") !== proposee) return { texte: proposee, proposee, personnalisee: true, perimee: true }
  const mention = (faits.mention ?? "").trim()
  return { texte: mention && !perso.includes(mention) ? `${perso}\n\n${mention}` : perso, proposee, personnalisee: true, perimee: false }
}

/** Les faits après que le gérant a écrit `texte` : sa légende et la proposée du moment ; ou plus rien s'il revient à la proposée. */
export function faitsAvecLegende(usage: Usage, faits: FaitsProjet, texte: string, aConfirmer: readonly string[] = []): Record<string, string> {
  const { legende: _l, legende_source: _s, ...reste } = faits as Record<string, string>
  const proposee = legende(usage, reste, aConfirmer)
  const propre = (nettoyerLegende(texte, Infinity) ?? "").slice(0, LEGENDE_MAX)
  if (!propre.trim() || propre.trim() === proposee) return reste
  return { ...reste, legende: propre, legende_source: proposee }
}

const INVITATION: Partial<Record<Usage, string>> = {
  soiree: "On vous attend.", programme: "On vous attend.", plat: "À découvrir sur place.", cocktail: "À découvrir sur place.",
  recrutement: "Envoyez-nous votre candidature.", fermeture: "Merci de votre compréhension.", horaires: "À bientôt.",
  promo: "À découvrir sur place.", menu: "À découvrir sur place.", match: "On vous attend.", avis: "Merci à vous.", privatisation: "Parlons-en.",
}

export type Variante = { id: "complete" | "courte" | "invitation"; nom: string; texte: string }

/** Deux ou trois départs possibles, tirés des mêmes faits. `alcool` : pas de phrase d'invitation. */
export function variantes(usage: Usage, faits: FaitsProjet, aConfirmer: readonly string[] = [], alcool = false): Variante[] {
  const complete = legende(usage, faits, aConfirmer)
  const v: Variante[] = [{ id: "complete", nom: "Complète", texte: complete }]
  const mention = (faits.mention ?? "").trim()
  const pied = [faits.nom, faits.adresse].filter(Boolean).join(" · ")
  // Courte : les deux premières lignes de l'annonce, puis ce qui doit rester (mention, pied).
  // Un programme ou des horaires SONT leur liste : pas de version courte.
  if (usage !== "programme" && usage !== "horaires" && usage !== "menu") {
    const corps = complete.split("\n").map(l => l.trim()).filter(l => l && l !== mention && l !== pied)
    const courte = [corps.slice(0, 2).join("\n"), mention, pied].filter(Boolean).join("\n\n")
    if (corps.length > 2 && courte !== complete) v.push({ id: "courte", nom: "Courte", texte: courte })
  }
  const plusAnnoncee = faits.statut === "annulee" || faits.statut === "reportee"
  const phrase = INVITATION[usage]
  if (phrase && !alcool && !mention && !plusAnnoncee) {
    // La phrase vient avant la pied, pas après l'adresse.
    const lignes = complete.split("\n")
    const fin = pied && lignes[lignes.length - 1]?.trim() === pied ? lignes.pop() : ""
    v.push({ id: "invitation", nom: "Avec invitation", texte: [lignes.join("\n").trim(), phrase, fin].filter(Boolean).join("\n\n") })
  }
  return v
}

const MOTS: Record<Usage, string[]> = {
  soiree: ["#soirée", "#sortir", "#agenda"], programme: ["#programme", "#agenda", "#sortir"],
  plat: ["#platdujour", "#restaurant", "#carte"], cocktail: ["#cocktail", "#bar", "#carte"],
  recrutement: ["#recrutement", "#emploi", "#onrecrute"], fermeture: ["#fermeture", "#infospratiques"], horaires: ["#horaires", "#infospratiques"],
  promo: ["#bonplan", "#happyhour", "#offre"], menu: ["#menudujour", "#restaurant", "#faitmaison"], match: ["#match", "#sport", "#sortir"],
  avis: ["#avisclient", "#merci"], concours: ["#jeuconcours", "#concours"], privatisation: ["#privatisation", "#evenement"], annonce: ["#infospratiques"],
}

/** Les mots-dièse proposés : ceux de l'annonce, et le nom du commerce. Aucun n'est ajouté d'office. */
export function motsDiese(usage: Usage, faits: FaitsProjet): string[] {
  const nom = (faits.nom ?? "").normalize("NFC").split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(m => m[0].toUpperCase() + m.slice(1)).join("")
  return [...(MOTS[usage] ?? []), ...(nom.length >= 3 && nom.length <= 30 ? [`#${nom}`] : [])]
}

const motPresent = (texte: string, mot: string) => texte.split(/\s+/).some(m => m.toLowerCase() === mot.toLowerCase())

/** Ajoute le mot-dièse au bas de la légende, ou le retire s'il y est déjà. */
export function basculerMotDiese(texte: string, mot: string): string {
  if (motPresent(texte, mot)) return texte.split("\n").map(l => l.split(/[ \t]+/).filter(m => m.toLowerCase() !== mot.toLowerCase()).join(" ")).join("\n").replace(/\n{3,}/g, "\n\n").trim()
  const lignes = texte.trimEnd().split("\n")
  const derniere = lignes[lignes.length - 1] ?? ""
  // La dernière ligne est déjà une ligne de mots-dièse : on la prolonge ; sinon on en ouvre une.
  return /^(#[\p{L}\p{N}_]+\s*)+$/u.test(derniere.trim()) ? `${texte.trimEnd()} ${mot}` : `${texte.trimEnd()}\n\n${mot}`
}
export const aLeMotDiese = motPresent
