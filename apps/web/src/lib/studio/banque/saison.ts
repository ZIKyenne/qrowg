// saison.ts — le style de saison du moment (v565).
//
// Les six styles de `themesDeSaison.ts` ne se devinent pas au nom du lieu : ils
// vont avec une DATE. Ce module dit lequel proposer un jour donné, et pourquoi,
// pour que la galerie et l'éditeur le mettent en tête pendant sa période.
// Décide en JOUR CIVIL (mois, jour) du commerce, jamais sur un délai entre instants. Module PUR.

import { champsDuCommerce } from "@/lib/jourDuCommerce"
import type { Conseil } from "./conseil"

type JourDeLAn = readonly [mois: number, jour: number]
export type Saison = { id: string; raison: string; du: JourDeLAn; au: JourDeLAn }

/** Les périodes, dans l'ordre de l'année. Aucune ne chevauche l'autre. */
export const SAISONS: readonly Saison[] = [
  { id: "reveillon", raison: "De saison : bonne année", du: [1, 1], au: [1, 1] },
  { id: "billetdoux", raison: "De saison : la Saint-Valentin approche", du: [2, 1], au: [2, 14] },
  { id: "trefle", raison: "De saison : la Saint-Patrick approche", du: [3, 3], au: [3, 17] },
  { id: "plage", raison: "De saison : c'est l'été", du: [6, 21], au: [8, 31] },
  { id: "frisson", raison: "De saison : Halloween approche", du: [10, 15], au: [10, 31] },
  { id: "noel", raison: "De saison : Noël approche", du: [12, 1], au: [12, 25] },
  { id: "reveillon", raison: "De saison : le réveillon approche", du: [12, 26], au: [12, 31] },
]

const rang = ([mois, jour]: JourDeLAn) => mois * 100 + jour

/** Le style de saison d'un jour civil (mois de 1 à 12), ou `null` hors période. */
export function styleDeSaison(mois: number, jour: number): Conseil | null {
  const r = rang([mois, jour])
  const s = SAISONS.find(x => r >= rang(x.du) && r <= rang(x.au))
  return s ? { id: s.id, raison: s.raison } : null
}

/** Le même, pour un instant : le jour est celui du COMMERCE (son fuseau), pas celui de la machine qui calcule. */
export function styleDeSaisonLe(instant: number, fuseau?: string | null): Conseil | null {
  const c = champsDuCommerce(instant, fuseau)
  return c ? styleDeSaison(c.mois, c.jour) : null
}
