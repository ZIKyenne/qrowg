// papier.ts — la palette d'une affiche A4 « papier » (fond blanc), tirée des
// couleurs du commerce. Module PUR et léger : chargé aussi par l'aperçu.

import { rapportContraste } from "@/lib/contrasteQr"
import type { Couleurs } from "./identite"

/** `couleur` assombrie (mêlée de noir) jusqu'à tenir `cible` sur `fond`. Garde la teinte. */
export function assombrirJusqua(couleur: string, fond: string, cible: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(couleur.length === 4 ? `#${[...couleur.slice(1)].map(x => x + x).join("")}` : couleur)
  if (!m) return "#111111"
  const rgb = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16))
  for (let k = 1; k >= 0; k -= 0.05) {
    const c = "#" + rgb.map(v => Math.round(v * k).toString(16).padStart(2, "0")).join("")
    if ((rapportContraste(c, fond) ?? 0) >= cible) return c
  }
  return "#111111"
}

export const PAPIER = "#FFFFFF"

/**
 * Les couleurs d'une affiche « papier » : fond blanc (l'imprimante n'y met pas
 * d'encre), texte dans la couleur sombre du commerce quand elle se lit, sinon
 * presque noir, couleurs de marque gardées mais assombries jusqu'à se lire sur
 * blanc — l'or d'un thème noir et or devient un bronze, pas un gris. Un aplat
 * plein fond de 21 × 29,7 cm vidait une cartouche et sortait strié sur une
 * imprimante de bureau. Module PUR.
 */
export function couleursPapier(c: Couleurs): Couleurs {
  const sombres = [c.fond, c.surface, c.texte].filter(x => (rapportContraste(x, PAPIER) ?? 0) >= 7)
  const texte = sombres[0] ?? "#111111"
  return {
    fond: PAPIER,
    surface: "#F4F2EE",
    texte,
    primaire: assombrirJusqua(c.primaire, PAPIER, 4.5), // porte le texte blanc des étiquettes
    accent: assombrirJusqua(c.accent, PAPIER, 3),
    discret: assombrirJusqua(c.discret, PAPIER, 4.5),
  }
}
