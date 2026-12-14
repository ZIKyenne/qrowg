// fermetureEnCours.ts — l'horaire d'un jour donné, et la fermeture datée du moment.
// Sorti de builder/types.ts (v510). Module PUR.
import { annonceUneOuverture, etatDesConges, phrasePendantConges, type Periode } from "./congesDates"
import { dateChezLeCommerce, fuseauDuBloc } from "./heureDuCommerce"

export const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const

// Horaires bruts d'un jour donné (0=dim). Priorité au mode jour-par-jour (mon/tue/…),
// repli sur le mode simple hérité (mon_fri / saturday / sunday). undefined = pas d'info.
export function dayField(c: any, day: number): string | undefined {
  const perDay = c?.[DAY_KEYS[day]]
  const hasAnyPerDay = DAY_KEYS.some(k => c?.[k] && String(c[k]).trim())
  if (hasAnyPerDay) return perDay && String(perDay).trim() ? String(perDay) : undefined
  if (day === 0) return c?.sunday
  if (day === 6) return c?.saturday
  return c?.mon_fri
}

/**
 * La fermeture datée qui court en ce moment, dite au client — ou null. Une seule
 * lecture pour le badge, le bandeau du haut de page et Ma carte.
 */
export function fermetureEnCours(c: any, now: Date, fuseau?: string): (Periode & { phrase: string }) | null {
  if (annonceUneOuverture(c?.exception)) return null
  const e = etatDesConges(c?.exception, dateChezLeCommerce(now, fuseau ?? fuseauDuBloc(c)))
  if (e.etat !== "pendant") return null
  const fermeLe = (j: number) => /^\s*(fermé|ferme|closed|repos)/i.test(dayField(c, j) ?? "")
  return { debut: e.debut, fin: e.fin, phrase: phrasePendantConges(e, fermeLe) }
}
