// recherche.ts — chercher un style dans la banque (v556).
//
// Trente-huit styles ne se parcourent plus d'un coup d'œil. On cherche comme on
// parle : un nom (« ardoise »), un métier (« pizzeria »), une ambiance
// (« festif »). Deux sources, jamais plus : ce que la carte du style dit déjà
// (nom, ambiance, public, description), et les métiers que les conseils savent
// lire (`secteurLu`). Rien n'est rapproché « à peu près » : un mot qui ne se
// trouve nulle part ne trouve rien. Module PUR.

import { normaliser, secteurLu } from "./conseil"

export type StyleCherche = { id: string; nom: string; ambiance?: string; description?: string; pourQui?: string }

/** Les mots vides d'une recherche : « bar à vin » cherche « bar » et « vin ». */
const VIDES = new Set(["a", "au", "aux", "de", "des", "du", "d", "et", "en", "la", "le", "les", "l", "un", "une", "pour", "mon", "ma"])

const motsDe = (texte: string) => normaliser(texte).split(/[^a-z0-9]+/).filter(m => m && !VIDES.has(m))

/**
 * Les styles qui répondent à la recherche, du plus au moins indiqué : d'abord ceux
 * pensés pour le métier reconnu (dans l'ordre du conseil), puis ceux dont la carte
 * contient chaque mot cherché, dans l'ordre de la banque. Recherche vide : tous.
 */
export function stylesTrouves<T extends StyleCherche>(texte: string, styles: readonly T[]): T[] {
  const mots = motsDe(texte)
  if (!mots.length) return [...styles]
  const duMetier = secteurLu([texte])?.styles ?? []
  const carte = (s: T) => normaliser([s.nom, s.ambiance, s.pourQui, s.description].filter(Boolean).join(" "))
  const directs = styles.filter(s => { const c = carte(s); return mots.every(m => c.includes(m)) })
  const premiers = duMetier.map(id => styles.find(s => s.id === id)).filter((s): s is T => !!s)
  return [...premiers, ...directs.filter(s => !premiers.includes(s))]
}
