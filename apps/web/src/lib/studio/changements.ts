// changements.ts — ce qu'une publication change POUR LES CLIENTS.
//
// Entrée : les faits de la révision traitée précédemment, et ceux de la page
// telle qu'elle vient d'être publiée. Sortie : les faits « identifiés » (chaque
// fermeture, chaque soirée garde sa clé d'une révision à l'autre) et la liste
// des changements qui méritent une création.
//
// Règles :
//  · première observation d'une page (aucune révision connue) : on enregistre
//    l'état, on ne produit RIEN — sinon l'activation du Studio inonderait le
//    commerçant d'annonces sur ce qu'il a publié il y a des semaines ;
//  · même dates, texte retouché (ponctuation, majuscule) : rien ;
//  · une fermeture dont les dates changent reste LA MÊME fermeture (la
//    correction actualise le pack au lieu d'en créer un second) ;
//  · une suppression est un changement à part entière, jamais une annonce
//    d'annulation automatique (elle peut être ambiguë : voir `ambigu`).
// Module PUR.

import type { FaitsFermeture, FaitsHoraires, FaitsPublies } from "./faits"
import { apparier, type Soiree } from "./soirees"

export type Usage = "fermeture" | "horaires" | "soiree" | "programme"
export type Genre = "ajout" | "modification" | "suppression"

export type Changement =
  | { usage: "fermeture"; cle: string; genre: Genre; avant: FaitsFermeture | null; apres: FaitsFermeture | null; champs: string[] }
  | { usage: "horaires"; cle: string; genre: Genre; avant: FaitsHoraires | null; apres: FaitsHoraires | null; champs: string[] }
  | { usage: "soiree"; cle: string; genre: Genre; avant: Soiree | null; apres: Soiree | null; champs: string[]; ambigu?: boolean }

export type Comparaison = { faits: FaitsPublies; changements: Changement[]; premiere: boolean }

const JOUR_MS = 86_400_000
const ms = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

/** Deux fermetures sont-elles la même ? Oui si leurs périodes se touchent ou se suivent de près. */
function memeFermeture(a: FaitsFermeture, b: FaitsFermeture): boolean {
  return ms(b.debut) <= ms(a.fin) + 7 * JOUR_MS && ms(a.debut) <= ms(b.fin) + 7 * JOUR_MS
}

function champsModifies<T extends Record<string, any>>(a: T, b: T, champs: (keyof T)[]): string[] {
  return champs.filter(k => JSON.stringify(a[k] ?? null) !== JSON.stringify(b[k] ?? null)) as string[]
}

function comparerFermeture(avant: FaitsFermeture | null, apres: FaitsFermeture | null, revision: number): { fermeture: FaitsFermeture | null; changements: Changement[] } {
  if (!avant && !apres) return { fermeture: null, changements: [] }
  if (avant && !apres) return { fermeture: null, changements: [{ usage: "fermeture", cle: avant.cle!, genre: "suppression", avant, apres: null, champs: [] }] }
  const nouvelle = { ...apres! }
  if (avant && memeFermeture(avant, nouvelle)) {
    nouvelle.cle = avant.cle
    const champs = champsModifies(avant, nouvelle, ["debut", "fin", "reouverture"])
    return { fermeture: nouvelle, changements: champs.length ? [{ usage: "fermeture", cle: nouvelle.cle!, genre: "modification", avant, apres: nouvelle, champs }] : [] }
  }
  nouvelle.cle = `fermeture-${nouvelle.debut}-r${revision}`
  const changements: Changement[] = [{ usage: "fermeture", cle: nouvelle.cle, genre: "ajout", avant: null, apres: nouvelle, champs: ["debut", "fin", "reouverture"] }]
  if (avant) changements.unshift({ usage: "fermeture", cle: avant.cle!, genre: "suppression", avant, apres: null, champs: [] })
  return { fermeture: nouvelle, changements }
}

function comparerHoraires(avant: FaitsHoraires | null, apres: FaitsHoraires | null): Changement[] {
  const cle = "horaires"
  const sig = (h: FaitsHoraires | null) => (h ? h.jours.map(j => `${j.jour}:${j.texte.replace(/\s+/g, "").toLowerCase()}`).join("|") : "")
  if (sig(avant) === sig(apres)) return []
  if (!apres) return [{ usage: "horaires", cle, genre: "suppression", avant, apres: null, champs: [] }]
  const champs = apres.jours.filter((j, i) => (avant?.jours[i]?.texte ?? "") !== j.texte).map(j => `jour${j.jour}`)
  return [{ usage: "horaires", cle, genre: avant ? "modification" : "ajout", avant, apres, champs }]
}

function comparerSoirees(avant: readonly Soiree[], apres: readonly Soiree[], revision: number): { soirees: Soiree[]; changements: Changement[] } {
  const soirees = apparier(avant, apres, revision)
  const changements: Changement[] = []
  const parCle = new Map(avant.map(s => [s.cle, s]))
  for (const s of soirees) {
    const a = parCle.get(s.cle)
    if (!a) { changements.push({ usage: "soiree", cle: s.cle!, genre: "ajout", avant: null, apres: s, champs: ["titre", "date", "heure", "description", "prix"] }); continue }
    parCle.delete(s.cle)
    const champs = champsModifies(a, s, ["titre", "date", "heure", "description", "prix", "lieu"])
    if (champs.length) changements.push({ usage: "soiree", cle: s.cle!, genre: "modification", avant: a, apres: s, champs })
  }
  // Une soirée disparue : passée (fin de vie normale) ou retirée. Seule la
  // seconde est un changement, et elle reste AMBIGUË (annulée ? déplacée hors
  // de la page ? erreur ?) : le gérant tranche avant toute annonce.
  for (const a of parCle.values()) changements.push({ usage: "soiree", cle: a.cle!, genre: "suppression", avant: a, apres: null, champs: [], ambigu: true })
  return { soirees, changements }
}

/**
 * Compare la révision traitée précédemment (`precedents`, null à la première
 * observation) à la page publiée maintenant.
 */
export function comparer(precedents: FaitsPublies | null, actuels: FaitsPublies, revision: number, aujourdhui: string): Comparaison {
  if (!precedents) {
    const soirees = apparier([], actuels.soirees, revision)
    const fermeture = actuels.fermeture ? { ...actuels.fermeture, cle: `fermeture-${actuels.fermeture.debut}-r${revision}` } : null
    return { faits: { ...actuels, fermeture, soirees }, changements: [], premiere: true }
  }
  const f = comparerFermeture(precedents.fermeture, actuels.fermeture, revision)
  const s = comparerSoirees(precedents.soirees ?? [], actuels.soirees, revision)
  const changements = [...f.changements, ...comparerHoraires(precedents.horaires, actuels.horaires), ...s.changements]
    // Une fermeture « supprimée » parce qu'elle est terminée n'est pas un changement.
    .filter(c => !(c.usage === "fermeture" && c.genre === "suppression" && c.avant && c.avant.fin < aujourdhui))
    .filter(c => !(c.usage === "soiree" && c.genre === "suppression" && c.avant?.date && c.avant.date < aujourdhui))
  return { faits: { ...actuels, fermeture: f.fermeture, soirees: s.soirees }, changements, premiere: false }
}

/** Les soirées dont la date tombe pendant une fermeture : le gérant doit trancher. */
export function soireesPendant(fermeture: FaitsFermeture, soirees: readonly Soiree[]): Soiree[] {
  return soirees.filter(s => s.date && s.date >= fermeture.debut && s.date <= fermeture.fin)
}
