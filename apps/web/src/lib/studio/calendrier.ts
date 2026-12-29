// calendrier.ts — le calendrier éditorial du Studio (v535). Module PUR.
//
// La vue du MOIS : chaque jour dit ce qui s'y passe (une soirée, un match, une
// fermeture) et ce qu'il y a à y publier (la story d'annonce prévue, le rappel
// du jour J) — et où en est chaque chose :
//   · « manque »    : la page annonce une soirée ou une fermeture, aucune
//                     annonce n'existe au Studio ;
//   · « bloque »    : une annonce existe, mais attend un geste (date à vérifier,
//                     relecture, désaccord avec la page, retirée de la page) ;
//   · « a_publier » : prête, pas encore publiée partout ;
//   · « publie »    : tout est publié.
// Rien n'est deviné : un jour illisible ne se place nulle part, et sans
// « aujourd'hui » du commerce le calendrier ne dit pas ce qui est passé.

import { isoDuJour, jourDecale } from "./jours"
import type { FaitsPublies } from "./faits"

export type EtatDuJour = "manque" | "bloque" | "a_publier" | "publie"
/** Du plus pressant au plus tranquille : c'est l'état que le jour affiche. */
export const ORDRE_DES_ETATS: readonly EtatDuJour[] = ["manque", "bloque", "a_publier", "publie"]

export type Manque = { pageId: string; quoi: "soirees" | "fermeture"; cle: string; titre: string; debut: string; fin: string }

export type EntreeDuJour = {
  /** Ce qui se passe ce jour-là, ce qu'il y a à publier ce jour-là, ou ce qui n'a pas d'annonce. */
  genre: "evenement" | "publication" | "manque"
  /** La création concernée ; null pour un manque. */
  id: string | null
  titre: string
  /** « Soirée », « Fermeture », « Story d'annonce à publier », « Rappel du jour J », « Sans annonce ». */
  detail: string
  etat: EtatDuJour
  /** Où ouvrir la création (sur le support à publier, pour une publication). */
  lien: string | null
  manque?: Manque
}

export type JourDuMois = { jour: string; numero: number; dansLeMois: boolean; aujourdhui: boolean; passe: boolean; entrees: EntreeDuJour[]; etat: EtatDuJour | null }
export type Compte = Record<EtatDuJour, number>
export type MoisDuCalendrier = { mois: string; titre: string; semaines: JourDuMois[][]; compte: Compte }

export type CreationDuCalendrier = { id: string; usage: string; titre: string; faits: Record<string, string | undefined>; etat: string; aFaire: readonly string[] }
/** Une publication datée encore à faire : la story d'annonce prévue, le rappel du jour J. */
export type EcheanceDuCalendrier = { projetId: string; support: "story" | "rappel"; jour: string }

const ISO = /^\d{4}-\d{2}-\d{2}$/
const MOIS_ISO = /^(\d{4})-(\d{2})$/
const NOMS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"]
const jour = (v: unknown) => (typeof v === "string" && ISO.test(v) ? v : null)
const LIBELLE: Record<string, string> = { soiree: "Soirée", match: "Match retransmis", fermeture: "Fermeture" }
/** Une fermeture se dessine jour par jour ; au-delà, ce n'est plus une fermeture exceptionnelle. */
const JOURS_DE_FERMETURE_MAX = 62

/** « 2026-12 » + 1 → « 2027-01 » ; null si le mois est illisible. */
export function moisVoisin(mois: string, pas: number): string | null {
  const m = MOIS_ISO.exec(mois)
  if (!m || +m[2] < 1 || +m[2] > 12) return null
  const d = new Date(Date.UTC(+m[1], +m[2] - 1 + pas, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`
}

/** Où en est une annonce, pour le calendrier. null : mise de côté, elle n'y figure pas. */
export function etatDeLaCreation(c: Pick<CreationDuCalendrier, "etat" | "aFaire">): EtatDuJour | null {
  if (c.etat === "ecarte") return null
  if (c.etat !== "pret") return "bloque"
  return c.aFaire.length ? "a_publier" : "publie"
}

/** Les jours qu'une annonce occupe : la soirée, le match, chaque jour de la fermeture. */
export function joursDeLaCreation(usage: string, faits: Record<string, string | undefined>): string[] {
  if (usage === "soiree" || usage === "match") { const d = jour(faits.date); return d ? [d] : [] }
  if (usage !== "fermeture") return []
  const debut = jour(faits.debut) ?? jour(faits.fin), fin = jour(faits.fin) ?? debut
  if (!debut || !fin || fin < debut) return debut ? [debut] : []
  const sortie: string[] = []
  for (let d: string | null = debut, n = 0; d && d <= fin && n < JOURS_DE_FERMETURE_MAX; d = jourDecale(d, 1), n++) sortie.push(d)
  return sortie
}

/**
 * Ce que les pages annoncent et que le Studio n'a pas : une soirée datée à venir
 * (pas annulée), une fermeture pas terminée, sans création à leur clé.
 * `clesDesProjets` : les `source_cle` des créations tirées d'une page.
 */
export function evenementsSansAnnonce(sources: readonly { pageId: string; faits: FaitsPublies | null }[], clesDesProjets: ReadonlySet<string>, aujourdhui: string | null | undefined): Manque[] {
  if (!aujourdhui || !ISO.test(aujourdhui)) return []
  const sortie: Manque[] = []
  for (const s of sources) {
    const f = s.faits
    if (!f) continue
    for (const x of f.soirees ?? []) {
      if (!x.cle || !x.date || !ISO.test(x.date) || x.date < aujourdhui || x.statut === "annulee") continue
      if (clesDesProjets.has(`${s.pageId}:${x.cle}`) || clesDesProjets.has(x.cle)) continue
      sortie.push({ pageId: s.pageId, quoi: "soirees", cle: x.cle, titre: x.titre || "Soirée", debut: x.date, fin: x.date })
    }
    const fe = f.fermeture
    if (fe?.cle && ISO.test(fe.debut) && ISO.test(fe.fin) && fe.fin >= aujourdhui && !clesDesProjets.has(`${s.pageId}:${fe.cle}`) && !clesDesProjets.has(fe.cle)) {
      sortie.push({ pageId: s.pageId, quoi: "fermeture", cle: fe.cle, titre: "Fermeture", debut: fe.debut, fin: fe.fin })
    }
  }
  return sortie.sort((a, b) => a.debut.localeCompare(b.debut))
}

/**
 * Le mois, en semaines du lundi au dimanche (les jours des mois voisins
 * complètent la grille, vides). null si le mois est illisible.
 */
export function moisDuCalendrier(mois: string, o: { creations: readonly CreationDuCalendrier[]; echeances?: readonly EcheanceDuCalendrier[]; manques?: readonly Manque[]; aujourdhui: string | null | undefined }): MoisDuCalendrier | null {
  const m = MOIS_ISO.exec(mois)
  if (!m || +m[2] < 1 || +m[2] > 12) return null
  const aujourdhui = o.aujourdhui && ISO.test(o.aujourdhui) ? o.aujourdhui : null
  const parJour = new Map<string, EntreeDuJour[]>()
  const poser = (j: string, e: EntreeDuJour) => { if (j.startsWith(mois)) parJour.set(j, [...(parJour.get(j) ?? []), e]) }
  const parId = new Map(o.creations.map(c => [c.id, c]))

  for (const c of o.creations) {
    const etat = etatDeLaCreation(c)
    if (!etat) continue
    for (const j of joursDeLaCreation(c.usage, c.faits)) poser(j, { genre: "evenement", id: c.id, titre: c.titre, detail: LIBELLE[c.usage] ?? "Annonce", etat, lien: `/dashboard/studio/${c.id}` })
  }
  for (const e of o.echeances ?? []) {
    const c = parId.get(e.projetId)
    if (!c || !ISO.test(e.jour) || etatDeLaCreation(c) === null) continue
    poser(e.jour, {
      genre: "publication", id: c.id, titre: c.titre, detail: e.support === "rappel" ? "Rappel du jour J à publier" : "Story d'annonce à publier",
      etat: c.etat !== "pret" ? "bloque" : "a_publier", lien: `/dashboard/studio/${c.id}?ouvrir=${encodeURIComponent(`format:${e.support}`)}`,
    })
  }
  for (const x of o.manques ?? []) {
    for (const j of joursDeLaCreation(x.quoi === "fermeture" ? "fermeture" : "soiree", { date: x.debut, debut: x.debut, fin: x.fin })) {
      poser(j, { genre: "manque", id: null, titre: x.titre, detail: "Sans annonce", etat: "manque", lien: null, manque: x })
    }
  }

  const premier = new Date(Date.UTC(+m[1], +m[2] - 1, 1))
  const debut = new Date(premier.getTime() - ((premier.getUTCDay() + 6) % 7) * 86_400_000)
  const semaines: JourDuMois[][] = []
  const compte: Compte = { manque: 0, bloque: 0, a_publier: 0, publie: 0 }
  const vus = new Set<string>()
  for (let s = 0; s < 6; s++) {
    const semaine: JourDuMois[] = []
    for (let k = 0; k < 7; k++) {
      const d = new Date(debut.getTime() + (s * 7 + k) * 86_400_000)
      const iso = isoDuJour(d)
      const dansLeMois = iso.startsWith(mois)
      const entrees = (dansLeMois ? parJour.get(iso) ?? [] : []).sort((a, b) => ORDRE_DES_ETATS.indexOf(a.etat) - ORDRE_DES_ETATS.indexOf(b.etat))
      // Le compte du mois : une fois par création (une fermeture de dix jours compte pour une), une fois par manque.
      for (const e of entrees) {
        if (e.genre === "publication") continue
        const cle = e.id ?? `manque:${e.manque?.pageId}:${e.manque?.cle}`
        if (!vus.has(cle)) { vus.add(cle); compte[e.etat]++ }
      }
      semaine.push({ jour: iso, numero: d.getUTCDate(), dansLeMois, aujourdhui: iso === aujourdhui, passe: !!aujourdhui && iso < aujourdhui, entrees, etat: entrees[0]?.etat ?? null })
    }
    // Une sixième semaine entièrement hors du mois ne s'affiche pas.
    if (s < 5 || semaine.some(j => j.dansLeMois)) semaines.push(semaine)
  }
  return { mois, titre: `${NOMS[+m[2] - 1]} ${m[1]}`, semaines, compte }
}

const MOTS_DU_COMPTE: Record<EtatDuJour, [string, string]> = { manque: ["sans annonce", "sans annonce"], bloque: ["à vérifier", "à vérifier"], a_publier: ["à publier", "à publier"], publie: ["publiée", "publiées"] }

/** « 3 à vérifier », « 4 publiées » — un état et son nombre, pour la légende du mois. */
export function compteDeLEtat(e: EtatDuJour, n: number): string {
  return `${n} ${MOTS_DU_COMPTE[e][n > 1 ? 1 : 0]}`
}

/** « 2 sans annonce · 1 à vérifier · 3 à publier · 4 publiées » — ce que le mois demande, le plus pressant d'abord. */
export function resumeDuMois(c: Compte): string {
  return (["manque", "bloque", "a_publier", "publie"] as const).filter(e => c[e]).map(e => compteDeLEtat(e, c[e])).join(" · ")
}
