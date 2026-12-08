// horaires.ts — les horaires permanents, tels qu'une affiche de porte les dit.
//
// Deux règles :
//   · on compare des PLAGES, pas des textes : « 18h-23h » devenu « 18h – 23h »
//     ne change rien pour un client, et ne produit donc aucun pack ;
//   · on n'invente rien : l'affiche dit ce que la PAGE affiche. Saisi jour par
//     jour, un jour vide s'y lit « Fermé » (`horairesDuBloc` le reprend) ; en
//     mode « semaine / samedi / dimanche », un jour absent n'est pas affiché.
//     Le texte est gardé tel quel, sauf un jour fait de SYMBOLES de fermeture
//     (« ❌ », « ⛔ ») : l'affiche l'écrit « Fermé » — les pictogrammes ne
//     passent pas au rendu (voir `sansPictogrammes`), la ligne serait vide.
// Les jours identiques qui se suivent sont regroupés (« Du mardi au
// vendredi »), dans l'ordre d'une semaine française : lundi d'abord.
// Module PUR.

import { parseHourRanges } from "@/app/dashboard/builder/types"
import type { FaitsHoraires } from "./faits"

const NOMS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
const SEMAINE = [1, 2, 3, 4, 5, 6, 0]
const SYMBOLES_FERME = /^[❌✖✗✕⛔🚫\s-]+$/u
const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** Ce qu'un jour dit à un client : ses plages, « fermé », ou le texte normalisé s'il n'est pas lisible. */
export function empreinteDuJour(texte: string): string {
  const t = (texte ?? "").trim()
  if (!t) return ""
  const plages = parseHourRanges(t)
  if (plages.length) return plages.map(p => `${p.start}-${p.end}`).join(",")
  if (/(ferm|closed|repos)/i.test(t) || SYMBOLES_FERME.test(t)) return "ferme"
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "") || t.replace(/\s+/g, "")
}

/** L’empreinte d’une semaine : deux semaines de même empreinte disent la même chose. */
export const empreinteDesHoraires = (h: FaitsHoraires | null) => (h ? h.jours.map(j => empreinteDuJour(j.texte)).join("|") : "")

/** « Lundi », « Lundi et mardi », « Du mardi au vendredi ». */
function libelleDesJours(jours: number[]): string {
  const a = NOMS[jours[0]], z = NOMS[jours[jours.length - 1]]
  if (jours.length === 1) return maj(a)
  if (jours.length === 2) return `${maj(a)} et ${z}`
  return `Du ${a} au ${z}`
}

export type LigneHoraire = { jours: string; heures: string }

/** Les lignes de l'affiche : lundi → dimanche, jours identiques et consécutifs regroupés, jours muets omis. */
export function lignesHoraires(h: FaitsHoraires | null): LigneHoraire[] {
  if (!h) return []
  const lignes: LigneHoraire[] = []
  let groupe: number[] = [], sig = "", texte = ""
  const clore = () => { if (groupe.length && sig) lignes.push({ jours: libelleDesJours(groupe), heures: texte }); groupe = [] }
  for (const j of SEMAINE) {
    const t = (h.jours[j]?.texte ?? "").trim()
    const s = empreinteDuJour(t)
    if (s && s === sig && groupe.length) { groupe.push(j); continue }
    clore()
    sig = s; texte = s === "ferme" && SYMBOLES_FERME.test(t) ? "Fermé" : t
    if (s) groupe = [j]
  }
  clore()
  return lignes
}
