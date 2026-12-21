// raccourcis.ts — les raccourcis clavier de l'éditeur du Studio (v528). Module
// PUR : une touche → une commande, ou rien. L'éditeur les exécute.
//
// Trois règles tiennent tout le reste :
//   · dans un champ de saisie, les touches appartiennent au champ (flèches,
//     Ctrl+Z du navigateur, Échap) — seul « enregistrer » passe ;
//   · une fenêtre ouverte garde le clavier pour elle ;
//   · les touches d'un élément (flèches, taille, Échap) ne valent que s'il y
//     en a un de choisi.

import { deplacer, agrandir, recadrer, zoomer } from "./geste"
import type { Retouche } from "./scene"

export type Touche = {
  key: string
  ctrl?: boolean; meta?: boolean; shift?: boolean; alt?: boolean
  /** Le focus est dans un champ où l'on écrit (input, textarea, select, contenu éditable). */
  dansUnChamp?: boolean
  /** Une fenêtre (dialog) est ouverte par-dessus l'éditeur. */
  fenetreOuverte?: boolean
  /** Un élément de l'aperçu est choisi. */
  selection?: boolean
}

export type Commande =
  | { quoi: "enregistrer" } | { quoi: "annuler" } | { quoi: "retablir" } | { quoi: "lacher" }
  /** Fractions du format (largeur, hauteur). */
  | { quoi: "deplacer"; fx: number; fy: number }
  | { quoi: "agrandir"; rapport: number }

/** Un pas de flèche : un demi pour cent du format ; avec Maj, dix fois plus. */
export const PAS = 0.005
export const GRAND_PAS = 0.05
/** Un cran de taille. */
export const CRAN = 1.05

const FLECHES: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

export function commandeDe(t: Touche): Commande | null {
  if (t.fenetreOuverte || t.alt) return null
  const commande = !!(t.ctrl || t.meta)
  const k = t.key.length === 1 ? t.key.toLowerCase() : t.key
  if (commande) {
    if (k === "s" && !t.shift) return { quoi: "enregistrer" }
    if (t.dansUnChamp) return null // le champ a son propre « annuler »
    if (k === "z") return { quoi: t.shift ? "retablir" : "annuler" }
    if (k === "y" && !t.shift) return { quoi: "retablir" }
    return null
  }
  if (t.dansUnChamp || !t.selection) return null
  const f = FLECHES[k]
  if (f) { const pas = t.shift ? GRAND_PAS : PAS; return { quoi: "deplacer", fx: f[0] * pas, fy: f[1] * pas } }
  if (k === "+" || k === "=") return { quoi: "agrandir", rapport: CRAN }
  if (k === "-" || k === "_") return { quoi: "agrandir", rapport: 1 / CRAN }
  if (k === "Escape") return { quoi: "lacher" }
  return null
}

/**
 * La retouche d'un élément après une commande de déplacement ou de taille ;
 * inchangée sinon. Mêmes bornes que le doigt. Pour la PHOTO (son cadre est
 * donné), comme au doigt : les flèches la recadrent, la taille la zoome.
 */
export function retoucheApres(depart: Retouche, c: Commande, format: { w: number; h: number }, cadreDeLaPhoto?: { w: number; h: number }): Retouche {
  if (c.quoi === "deplacer") return cadreDeLaPhoto ? recadrer(depart, c.fx * 4 * cadreDeLaPhoto.w, c.fy * 4 * cadreDeLaPhoto.h, cadreDeLaPhoto) : deplacer(depart, c.fx * format.w, c.fy * format.h, format)
  if (c.quoi === "agrandir") return cadreDeLaPhoto ? zoomer(depart, c.rapport) : agrandir(depart, c.rapport)
  return depart
}

/** Le focus est-il dans un champ où l'on écrit ? (Les boutons, liens et onglets ne comptent pas.) */
export function estUnChamp(el: { tagName?: string; isContentEditable?: boolean; getAttribute?: (n: string) => string | null } | null | undefined): boolean {
  if (!el) return false
  const tag = (el.tagName ?? "").toUpperCase()
  if (tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable) return true
  if (tag !== "INPUT") return false
  const type = (el.getAttribute?.("type") ?? "text").toLowerCase()
  return !["button", "submit", "reset", "checkbox", "radio", "file", "image"].includes(type)
}

/** Deux touches du même geste : la même commande sur le même élément, sans pause — un seul cran d'« Annuler ». */
export const SUITE_MS = 800
export function memeGeste(avant: { id: string; quoi: string; t: number } | null, id: string, quoi: string, t: number): boolean {
  return !!avant && avant.id === id && avant.quoi === quoi && t - avant.t < SUITE_MS
}

/**
 * Les frappes d'un même champ, sans pause : un seul cran d'« Annuler » (v610). Chaque lettre empilait un état
 * (50 au plus) : une phrase tapée chassait de l'historique le changement de style fait juste avant.
 */
export const SAISIE_MS = 2000
export function memeSaisie(avant: { id: string; t: number } | null, id: string, t: number): boolean {
  return !!avant && avant.id === id && t - avant.t < SAISIE_MS
}
