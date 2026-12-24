// passageDuCron.ts — l'ordre et le budget du passage quotidien du Studio (J7).
//
// Tout tenait en série dans les 60 s de la fonction, le plus lourd d'abord :
// un arriéré de rendus coupait la fonction avant les e-mails groupés, la purge
// et la trace du passage. Désormais :
//
//   1. les étapes LÉGÈRES d'abord (récapitulatifs groupés, purge, jetons) ;
//   2. les étapes LOURDES (calendrier, reprise des rendus) dans un budget : on
//      ne commence plus rien passé la limite ; la reprise s'arrête entre deux
//      tâches (la tâche en cours finit) ;
//   3. une étape en panne n'empêche pas les suivantes ; le bilan est toujours
//      rendu, pour que la trace s'écrive.
//
// Les étapes sont passées en paramètre : le banc les remplace par des fausses.

/** Laisse ~15 s sur 60 à la tâche en cours et à la trace. */
export const BUDGET_DU_PASSAGE_MS = 45_000

export type EtapesDuPassage = {
  recaps: () => Promise<{ envoyes: number; remis: number }>
  purge: () => Promise<number>
  jetons: () => Promise<unknown>
  /** L5 : les annonces en série dont la soirée est passée — la suivante naît (légère : aucun rendu). */
  series?: () => Promise<number>
  calendrier: () => Promise<{ proposes: number; prepares: number }>
  /** `jusqua` : instant (ms, horloge réelle) après lequel la reprise ne commence plus de tâche. */
  reprise: (jusqua: number) => Promise<number>
  /** J9 : une étape en panne rejoint le suivi des erreurs (le nom de l'étape, jamais le contenu d'un commerce). */
  signaler?: (etape: string, e: unknown) => Promise<unknown>
}

export type BilanDuPassage = {
  groupes: number
  purges: number
  programmes: number
  /** L5 : annonces de série préparées. */
  series?: number
  reprises: number
  /** Étapes en panne (leur nom seul : jamais le contenu d'un commerce). */
  pannes: string[]
  /** Étapes lourdes non commencées faute de temps. */
  remises: string[]
}

export async function passerLeCron(etapes: EtapesDuPassage, debut: number, horloge: () => number = Date.now, budget = BUDGET_DU_PASSAGE_MS): Promise<BilanDuPassage> {
  const limite = debut + budget
  const b: BilanDuPassage = { groupes: 0, purges: 0, programmes: 0, reprises: 0, pannes: [], remises: [] }
  const tenter = async <T>(nom: string, f: () => Promise<T>): Promise<T | null> => {
    try { return await f() } catch (e) { b.pannes.push(nom); await etapes.signaler?.(nom, e).catch(() => {}); return null }
  }
  b.groupes = (await tenter("récapitulatifs", etapes.recaps))?.envoyes ?? 0
  b.purges = (await tenter("purge", etapes.purge)) ?? 0
  await tenter("jetons", etapes.jetons)
  if (etapes.series) b.series = (await tenter("séries", etapes.series)) ?? 0
  if (horloge() < limite) {
    const cal = await tenter("calendrier", etapes.calendrier)
    b.programmes = cal ? cal.proposes + cal.prepares : 0
  } else b.remises.push("calendrier")
  if (horloge() < limite) b.reprises = (await tenter("reprise", () => etapes.reprise(limite))) ?? 0
  else b.remises.push("reprise")
  return b
}

/** La phrase de la trace du passage. */
export function resumeDuPassage(b: BilanDuPassage): { statut: "ok" | "rien" | "erreur"; detail: string } {
  const fait = b.reprises > 0 || b.purges > 0 || b.programmes > 0 || b.groupes > 0 || (b.series ?? 0) > 0
  const detail = [
    `${b.reprises} préparation(s) reprise(s), ${b.purges} ancien(s) fichier(s) retiré(s), ${b.programmes} programme(s) du mois suivant, ${b.groupes} récapitulatif(s) groupé(s)`,
    b.series ? `${b.series} annonce(s) de la semaine suivante` : "",
    b.remises.length ? `remis au prochain passage : ${b.remises.join(", ")}` : "",
    b.pannes.length ? `en panne : ${b.pannes.join(", ")}` : "",
  ].filter(Boolean).join(" ; ")
  return { statut: b.pannes.length ? "erreur" : fait ? "ok" : "rien", detail }
}
