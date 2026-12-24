// serie.ts — L5 : « tous les jeudis, soirée quiz ». Module PUR (navigateur et serveur).
//
// Une annonce datée peut être « en série » : le lendemain de sa date, le passage
// quotidien du Studio en prépare la suivante, au même jour de la semaine, avec
// les mêmes textes et le même style. La date de la suivante est À CONFIRMER :
// le gérant la valide d'un toucher (le geste existant « Confirmer la date »),
// rien ne part sans lui.
//
// Le drapeau vit dans les faits (`serie`), comme le nom de l'annonce : aucune
// colonne de plus. Il ne change pas l'image. Il PASSE d'une annonce à la
// suivante (l'ancienne le perd au moment où la suivante naît) : une seule
// annonce de la série le porte, et deux passages ne préparent pas deux fois la
// même semaine.

import type { Usage } from "./changements"
import type { FaitsProjet } from "./modeles"
import { aUneDate, dateValide, memeJourApres } from "./gestion"

export const SERIE_HEBDO = "hebdo"

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"] as const

/** L'annonce porte-t-elle la série ? */
export function enSerie(faits: Readonly<Record<string, unknown>> | null | undefined): boolean {
  return faits?.serie === SERIE_HEBDO
}

/** Les faits avec, ou sans, le drapeau de série. */
export function faitsEnSerie(faits: FaitsProjet, oui: boolean): FaitsProjet {
  const { serie: _s, ...reste } = faits
  return oui ? { ...reste, serie: SERIE_HEBDO } : reste
}

/** Une annonce peut-elle être mise en série ? null : oui ; sinon, la phrase qui dit pourquoi. */
export function refusDeSerie(usage: Usage, faits: Readonly<Record<string, string>>): string | null {
  if (!aUneDate(usage)) return "Seule une annonce datée (une soirée, un match) peut revenir chaque semaine."
  if (!dateValide(faits.date)) return "Choisissez d'abord la date dans l'onglet « Texte »."
  return null
}

/** Le jour de la semaine d'une date AAAA-MM-JJ (« jeudi »), ou null. */
export function jourDeLaSemaine(date: string): string | null {
  if (!dateValide(date)) return null
  const [a, m, j] = date.split("-").map(Number)
  return JOURS[new Date(Date.UTC(a, m - 1, j)).getUTCDay()]
}

/**
 * La date de la suivante, ou null s'il n'y a rien à préparer : la date n'est
 * pas encore passée (on prépare le LENDEMAIN de la soirée, pour ne pas mêler
 * deux annonces vivantes du même jour), ou une date est illisible. Un passage
 * manqué plusieurs semaines rattrape au prochain jour à venir, pas à un jour passé.
 */
export function prochaineDeLaSerie(date: string | undefined, aujourdhui: string): string | null {
  if (!dateValide(date) || !dateValide(aujourdhui)) return null
  if (date >= aujourdhui) return null
  return memeJourApres(date, aujourdhui)
}

/**
 * Les faits de la suivante : la même annonce à la nouvelle date. Ce qui
 * appartenait à l'ancienne date s'en va (annulée, reportée, la date telle que la
 * page l'écrivait) ; le nom donné par le gérant et la série restent — ce n'est
 * pas une copie, c'est la même soirée, la semaine d'après.
 */
export function faitsDeLaSuivante(usage: Usage, faits: FaitsProjet, date: string): FaitsProjet | null {
  if (!aUneDate(usage) || !dateValide(date)) return null
  const { statut: _s, date_initiale: _i, date_source: _d, ...reste } = faits
  return faitsEnSerie({ ...reste, date }, true)
}

/** La phrase du réglage, dans « Gérer cette annonce ». */
export function phraseDeLaSerie(date: string | undefined, active: boolean): string {
  const jour = date ? jourDeLaSemaine(date) : null
  const quand = jour ? `chaque ${jour}` : "chaque semaine"
  return active
    ? `Elle revient ${quand} : le lendemain de la soirée, le Studio prépare la suivante avec les mêmes textes. Vous confirmez sa date d'un toucher, rien ne part sans vous.`
    : `Le lendemain de la soirée, le Studio prépare la suivante, ${quand}, avec les mêmes textes et le même style. Vous confirmez sa date d'un toucher.`
}
