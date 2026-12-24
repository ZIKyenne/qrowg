// saison.ts — le style de saison du moment (v565, dates mobiles en v567).
//
// Les styles de `themesDeSaison.ts` et de `themesDuCalendrier.ts` ne se devinent
// pas au nom du lieu : ils vont avec une DATE. Ce module dit lequel proposer un
// jour donné, et pourquoi, pour que la galerie et l'éditeur le mettent en tête
// pendant sa période.
// Décide en JOUR CIVIL (année, mois, jour) du commerce, jamais sur un délai entre instants. Module PUR.

import { champsDuCommerce } from "@/lib/jourDuCommerce"
import type { Conseil } from "./conseil"

type JourDeLAn = readonly [mois: number, jour: number]
export type Saison = { id: string; raison: string; du: JourDeLAn; au: JourDeLAn }

const JOUR = 86_400_000
/** Un jour civil décalé de `n` jours, calculé en UTC pour ne dépendre d'aucun fuseau. */
function decale(annee: number, [mois, jour]: JourDeLAn, n: number): JourDeLAn {
  const d = new Date(Date.UTC(annee, mois - 1, jour) + n * JOUR)
  return [d.getUTCMonth() + 1, d.getUTCDate()]
}

/** Le dimanche de Pâques (calendrier grégorien, algorithme de Meeus). */
export function paquesDe(annee: number): JourDeLAn {
  const a = annee % 19, b = Math.floor(annee / 100), c = annee % 100
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return [Math.floor(n / 31), (n % 31) + 1]
}

/** Le troisième jeudi de novembre : le beaujolais nouveau. */
export function troisiemeJeudiDeNovembre(annee: number): JourDeLAn {
  const premier = new Date(Date.UTC(annee, 10, 1)).getUTCDay() // 0 = dimanche, 4 = jeudi
  return [11, 1 + ((4 - premier + 7) % 7) + 14]
}

/** Le n-ième dimanche d'un mois (n = 1 pour le premier). */
export function nemeDimanche(annee: number, mois: number, n: number): JourDeLAn {
  const premier = new Date(Date.UTC(annee, mois - 1, 1)).getUTCDay() // 0 = dimanche
  return [mois, 1 + ((7 - premier) % 7) + (n - 1) * 7]
}

/** La fête des mères : le dernier dimanche de mai, sauf s'il tombe le jour de la Pentecôte (premier dimanche de juin). */
export function feteDesMeresDe(annee: number): JourDeLAn {
  const fin = new Date(Date.UTC(annee, 4, 31)).getUTCDay()
  const dernier: JourDeLAn = [5, 31 - fin]
  const pentecote = decale(annee, paquesDe(annee), 49)
  return dernier[0] === pentecote[0] && dernier[1] === pentecote[1] ? nemeDimanche(annee, 6, 1) : dernier
}

/** Le Black Friday : le lendemain du quatrième jeudi de novembre. */
export function blackFridayDe(annee: number): JourDeLAn {
  return decale(annee, troisiemeJeudiDeNovembre(annee), 8)
}

/**
 * Les périodes d'une année. L'ORDRE DÉCIDE : la première qui contient le jour l'emporte,
 * les rendez-vous d'un jour ou d'une semaine passent donc avant les longues saisons
 * (le 14 Juillet avant l'été, la Saint-Valentin avant le carnaval).
 */
export function saisonsDe(annee: number): readonly Saison[] {
  const paques = paquesDe(annee), mardiGras = decale(annee, paques, -47), beaujolais = troisiemeJeudiDeNovembre(annee)
  const meres = feteDesMeresDe(annee), peres = nemeDimanche(annee, 6, 3), patrimoine = nemeDimanche(annee, 9, 3), bf = blackFridayDe(annee)
  return [
    { id: "reveillon", raison: "De saison : bonne année", du: [1, 1], au: [1, 1] },
    { id: "galette", raison: "De saison : la galette des rois", du: [1, 2], au: [1, 15] },
    { id: "chandeleur", raison: "De saison : la Chandeleur approche", du: [1, 25], au: [2, 2] },
    { id: "billetdoux", raison: "De saison : la Saint-Valentin approche", du: [2, 1], au: [2, 14] },
    { id: "carnaval", raison: "De saison : Mardi gras approche", du: decale(annee, mardiGras, -10), au: mardiGras },
    { id: "trefle", raison: "De saison : la Saint-Patrick approche", du: [3, 3], au: [3, 17] },
    { id: "paques", raison: "De saison : Pâques approche", du: decale(annee, paques, -14), au: decale(annee, paques, 1) },
    { id: "muguet", raison: "De saison : le 1er Mai approche", du: [4, 24], au: [5, 1] },
    { id: "tendresse", raison: "De saison : la fête des mères approche", du: decale(annee, meres, -10), au: meres },
    // v758 : le jour même de la Fête de la musique reste à elle, même quand c'est aussi la fête des pères.
    { id: "fanfare", raison: "De saison : c'est la Fête de la musique", du: [6, 21], au: [6, 21] },
    { id: "cravate", raison: "De saison : la fête des pères approche", du: decale(annee, peres, -7), au: peres },
    { id: "fanfare", raison: "De saison : la Fête de la musique approche", du: [6, 10], au: [6, 21] },
    { id: "tricolore", raison: "De saison : le 14 Juillet approche", du: [7, 4], au: [7, 14] },
    { id: "rentree", raison: "De saison : c'est la rentrée", du: [8, 22], au: [9, 10] },
    { id: "plage", raison: "De saison : c'est l'été", du: [6, 22], au: [8, 31] },
    { id: "patrimoine", raison: "De saison : les Journées du patrimoine", du: decale(annee, patrimoine, -8), au: patrimoine },
    { id: "baviere", raison: "De saison : la fête de la bière", du: [9, 15], au: [10, 5] },
    { id: "frisson", raison: "De saison : Halloween approche", du: [10, 15], au: [10, 31] },
    { id: "primeur", raison: "De saison : le beaujolais nouveau arrive", du: decale(annee, beaujolais, -10), au: decale(annee, beaujolais, 3) },
    { id: "degriffe", raison: "De saison : le Black Friday approche", du: decale(annee, bf, -6), au: decale(annee, bf, 3) },
    { id: "noel", raison: "De saison : Noël approche", du: [12, 1], au: [12, 25] },
    { id: "reveillon", raison: "De saison : le réveillon approche", du: [12, 26], au: [12, 31] },
  ]
}

/** Un rendez-vous du calendrier : son jour (AAAA-MM-JJ), son nom, et le style de saison qui va avec. */
export type RendezVous = { jour: string; nom: string; style: string }

/** Les rendez-vous d'un mois (« 2026-12 »), dans l'ordre des jours (v569). Vide si le mois est illisible. */
export function rendezVousDuMois(mois: string): RendezVous[] {
  const m = /^(\d{4})-(\d{2})$/.exec(mois)
  if (!m) return []
  const annee = +m[1], paques = paquesDe(annee)
  const tous: readonly (readonly [JourDeLAn, string, string])[] = [
    [[1, 1], "Nouvel An", "reveillon"], [[2, 14], "Saint-Valentin", "billetdoux"], [decale(annee, paques, -47), "Mardi gras", "carnaval"],
    [[3, 17], "Saint-Patrick", "trefle"], [paques, "Pâques", "paques"], [[6, 21], "Fête de la musique", "fanfare"], [[7, 14], "14 Juillet", "tricolore"],
    [[10, 31], "Halloween", "frisson"], [troisiemeJeudiDeNovembre(annee), "Beaujolais nouveau", "primeur"], [[12, 25], "Noël", "noel"], [[12, 31], "Réveillon du Nouvel An", "reveillon"],
  ]
  const deux = (n: number) => String(n).padStart(2, "0")
  return tous.filter(([[mm]]) => mm === +m[2]).map(([[mm, jj], nom, style]) => ({ jour: `${annee}-${deux(mm)}-${deux(jj)}`, nom, style })).sort((a, b) => a.jour.localeCompare(b.jour))
}

const rang = ([mois, jour]: JourDeLAn) => mois * 100 + jour

/** Le style de saison d'un jour civil (mois de 1 à 12), ou `null` hors période. */
export function styleDeSaison(annee: number, mois: number, jour: number): Conseil | null {
  const r = rang([mois, jour])
  const s = saisonsDe(annee).find(x => r >= rang(x.du) && r <= rang(x.au))
  return s ? { id: s.id, raison: s.raison } : null
}

/** Le même, pour un instant : le jour est celui du COMMERCE (son fuseau), pas celui de la machine qui calcule. */
export function styleDeSaisonLe(instant: number, fuseau?: string | null): Conseil | null {
  const c = champsDuCommerce(instant, fuseau)
  return c ? styleDeSaison(c.annee, c.mois, c.jour) : null
}
