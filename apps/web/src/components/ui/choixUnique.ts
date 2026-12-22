// Primitive « choix unique » (I2, v636) : un groupe de boutons dont un seul est
// choisi — tuiles, pastilles, onglets. Le motif clavier commun (WAI-ARIA radio /
// tabs) : un seul arrêt de tabulation (le choix courant, sinon le premier), les
// flèches passent au voisin en tournant aux deux bouts, Début et Fin vont aux
// extrémités, et le choix suit le focus. Les options désactivées sont sautées :
// il suffit de ne pas les passer dans `ids`.
//
// Usage : sur le conteneur `onKeyDown={auClavierDuChoix(ids, courant, choisir)}`,
// sur chaque option `data-choix-id={id}` et `tabIndex={arretDuChoix(ids, courant, id)}`.

import type { KeyboardEvent } from "react"

/** « horizontal » : gauche/droite seulement (une barre d'onglets) ; « les-deux » : les quatre flèches (une grille de tuiles). */
export type SensDuChoix = "horizontal" | "les-deux"

const AVANT: Record<SensDuChoix, string[]> = { horizontal: ["ArrowRight"], "les-deux": ["ArrowRight", "ArrowDown"] }
const ARRIERE: Record<SensDuChoix, string[]> = { horizontal: ["ArrowLeft"], "les-deux": ["ArrowLeft", "ArrowUp"] }

/** L'option où mène une touche, ou null si la touche n'est pas un déplacement. */
export function toucheDuChoix(ids: readonly string[], courant: string, touche: string, sens: SensDuChoix = "les-deux"): string | null {
  const n = ids.length, i = ids.indexOf(courant)
  if (!n) return null
  if (touche === "Home") return ids[0]
  if (touche === "End") return ids[n - 1]
  if (AVANT[sens].includes(touche)) return ids[i < 0 ? 0 : (i + 1) % n]
  if (ARRIERE[sens].includes(touche)) return ids[i < 0 ? n - 1 : (i - 1 + n) % n]
  return null
}

/** L'arrêt de tabulation d'une option : 0 pour le choix courant (le premier s'il n'y en a pas parmi `ids`), -1 sinon. */
export const arretDuChoix = (ids: readonly string[], courant: string, id: string) =>
  (ids.includes(courant) ? id === courant : id === ids[0]) ? 0 : -1

/** Le gestionnaire clavier du conteneur : choisit l'option voisine et y met le focus (repère `data-choix-id`, ou l'attribut donné). */
export function auClavierDuChoix(ids: readonly string[], courant: string, choisir: (id: string) => void, o: { sens?: SensDuChoix; attribut?: string } = {}) {
  const attribut = o.attribut ?? "data-choix-id"
  return (e: KeyboardEvent<HTMLElement>) => {
    const suivant = toucheDuChoix(ids, courant, e.key, o.sens)
    if (!suivant) return
    e.preventDefault()
    if (suivant !== courant) choisir(suivant)
    // jsdom n'a pas CSS.escape : on compare l'attribut plutôt que de bâtir un sélecteur.
    Array.from(e.currentTarget.querySelectorAll<HTMLElement>(`[${attribut}]`)).find(x => x.getAttribute(attribut) === suivant)?.focus()
  }
}
