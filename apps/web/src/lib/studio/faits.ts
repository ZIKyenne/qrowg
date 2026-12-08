// faits.ts — ce que la page publique DIT, ramené à des faits comparables.
//
// Le Studio ne compare jamais deux états de blocs : un bloc déplacé, un emoji
// changé, une animation retouchée n'annoncent rien à personne. Il compare des
// FAITS MÉTIER normalisés — une fermeture (du, au, réouverture), des horaires
// par jour, des soirées datées. C'est leur différence, et elle seule, qui
// décide de préparer une affiche.
//
// Les lecteurs réutilisent ceux du produit, sans en écrire de seconds :
//   · fermeture : `periodeDeConges` (lib/congesDates), la même lecture que le
//     badge « Fermé · réouverture le … » de la page publique ;
//   · horaires  : `dayField` + `parseHourRanges` (builder/types) ;
//   · fuseau    : `fuseauDuBloc` + `dateChezLeCommerce` (lib/heureDuCommerce).
// Le produit se tait quand il n'est pas sûr : une date illisible ne devient
// pas une fermeture. Module PUR.

import { periodeDeConges } from "@/lib/congesDates"
import { dateChezLeCommerce, fuseauDuBloc, FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { DAY_KEYS, dayField, parseHourRanges } from "@/app/dashboard/builder/types"
import { FERME, modeJourParJour } from "@/app/dashboard/builder/shared-renderer/models/horairesGalerieReseaux"
import { soireesDeLaPage, type Soiree } from "./soirees"

export const TYPE_HORAIRES = "opening_hours"
const JOUR_MS = 86_400_000

/** « AAAA-MM-JJ » d'un jour ramené à minuit UTC. */
export const isoDuJour = (d: Date) =>
  `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`

export const jourDepuisIso = (iso: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return null
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return d.getUTCDate() === +m[3] ? d : null
}

export type FaitsFermeture = {
  /** Identité stable de cette fermeture, posée à sa première apparition. */
  cle?: string
  debut: string
  /** Dernier jour fermé (inclus). */
  fin: string
  /** Premier jour d'ouverture connu après la fermeture — null quand on ne le sait pas. */
  reouverture: string | null
  /** Le texte tel que la page l'affiche. */
  texte: string
}

export type JourHoraire = { jour: number; texte: string; ouvert: boolean }
export type FaitsHoraires = { jours: JourHoraire[]; note: string }

export type FaitsPublies = {
  v: 1
  fuseau: string
  fermeture: FaitsFermeture | null
  horaires: FaitsHoraires | null
  soirees: Soiree[]
  /** Soirées à venir retirées de la page récemment : reconnues si elles reviennent (voir `apparier`). */
  retirees?: Soiree[]
}

type BlocLu = { id?: string; type: string; content: Record<string, any> | null; is_visible?: boolean | null; visible?: boolean | null; position?: number | null }

const visible = (b: BlocLu) => b.is_visible !== false && b.visible !== false
const parPosition = (a: BlocLu, z: BlocLu) => (a.position ?? 0) - (z.position ?? 0)

/** Le bloc d'horaires que la page publique montre en premier. */
export function blocHoraires(blocs: readonly BlocLu[]): BlocLu | null {
  return [...blocs].filter(b => b.type === TYPE_HORAIRES && visible(b)).sort(parPosition)[0] ?? null
}

/** Les horaires jour par jour (0 = dimanche), ou null si la page n'en dit rien. */
export function horairesDuBloc(c: Record<string, any> | null | undefined): FaitsHoraires | null {
  if (!c) return null
  // Ce que la page AFFICHE : en mode jour par jour, un jour vide s'y lit
  // « Fermé » (le seul mot que le bloc ajoute) ; l'affiche dit la même chose.
  const parJour = modeJourParJour(c)
  const jours: JourHoraire[] = []
  let saisi = false
  for (let j = 0; j < 7; j++) {
    const brut = String((parJour ? c[DAY_KEYS[j]] : dayField(c, j)) ?? "").trim()
    if (brut) saisi = true
    const texte = brut || (parJour ? FERME : "")
    jours.push({ jour: j, texte, ouvert: parseHourRanges(texte).length > 0 })
  }
  if (!saisi) return null
  return { jours, note: String(c.note ?? "").trim() }
}

/**
 * Le premier jour d'ouverture après `fin`, d'après les horaires habituels.
 * null quand les horaires ne permettent pas de le dire : « réouverture le
 * mardi » imprimé sur une porte alors que le mardi est le jour de repos, c'est
 * pire que pas de date du tout.
 */
export function reouvertureApres(fin: Date, horaires: FaitsHoraires | null): Date | null {
  if (!horaires) return null
  for (let i = 1; i <= 7; i++) {
    const d = new Date(fin.getTime() + i * JOUR_MS)
    const h = horaires.jours[d.getUTCDay()]
    if (h?.ouvert) return d
    // Un jour sans aucune information ne prouve rien : on se tait.
    if (!h?.texte) return null
  }
  return null
}

/** La fermeture annoncée par la page, si elle est datée sans ambiguïté et pas terminée. */
export function fermetureDuBloc(c: Record<string, any> | null | undefined, now: Date): FaitsFermeture | null {
  if (!c) return null
  const texte = typeof c.exception === "string" ? c.exception.trim() : ""
  if (!texte) return null
  const aujourdhui = dateChezLeCommerce(now, fuseauDuBloc(c))
  const p = periodeDeConges(texte, aujourdhui)
  if (!p || p.fin.getTime() < aujourdhui.getTime()) return null
  const r = reouvertureApres(p.fin, horairesDuBloc(c))
  return { debut: isoDuJour(p.debut), fin: isoDuJour(p.fin), reouverture: r ? isoDuJour(r) : null, texte }
}

/** Tous les faits que le Studio sait lire sur la page publiée. */
export function faitsDeLaPage(blocs: readonly BlocLu[], now: Date): FaitsPublies {
  const h = blocHoraires(blocs)
  const c = h?.content ?? null
  return {
    v: 1,
    fuseau: c ? fuseauDuBloc(c) : FUSEAU_DEFAUT,
    fermeture: fermetureDuBloc(c, now),
    horaires: horairesDuBloc(c),
    soirees: soireesDeLaPage(blocs, now),
  }
}
