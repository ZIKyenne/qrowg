// outilsDeDecor.ts — les petits outils avec lesquels un style dessine son décor et déclare ses textes.
// Sortis de themes.ts en v553 pour que la banque tienne en deux fichiers de styles. Module PUR.

import { FORMATS, type Element, type FormatId, type Role } from "../scene"
import type { CtxDecor, StyleTexte, RoleTexte } from "./composition"

export const A = (f: FormatId) => FORMATS[f].w / FORMATS[f].h
/**
 * L'unité de l'écran (v573) : sur le 16:9, une fraction de la largeur vaut 16/9 de plus qu'au carré.
 * Un décor qui se dessine sur l'écran entier multiplie par `U(f)` ses mesures en largeur (rayons, côtés,
 * écarts au bord, épaisseurs) : elles gardent la taille qu'elles ont sur le carré. Vaut 1 ailleurs.
 */
export const U = (f: FormatId) => f === "paysage" ? FORMATS.paysage.h / FORMATS.paysage.w : 1
/** Une abscisse qui garde, sur l'écran, son écart au bord le plus proche : un motif de coin reste dans son coin. */
export const X = (f: FormatId, x: number) => x < 0.5 ? x * U(f) : x > 0.5 ? 1 - (1 - x) * U(f) : 0.5
export type Deco = Omit<Element, "libelle" | "decor" | "verrouille"> & { libelle?: string }
export const D = (e: Deco): Element => ({ libelle: "Décor", ...e, decor: true, verrouille: true })
/** Un disque : centre (cx, cy) et rayon en fraction de la LARGEUR. */
export const rond = (id: string, f: FormatId, cx: number, cy: number, r: number, o: Partial<Element>): Element =>
  D({ id, genre: "cadre", x: cx - r, y: cy - r * A(f), w: 2 * r, h: 2 * r * A(f), rayon: r, ...o })
/** Un losange (carré tourné), côté en fraction de la largeur. */
export const losange = (id: string, f: FormatId, cx: number, cy: number, c: number, fond: Role): Element =>
  D({ id, genre: "pastille", x: cx - c / 2, y: cy - (c / 2) * A(f), w: c, h: c * A(f), fond, rotation: 45 })
/** Un dessin de la bibliothèque (`dessins.ts`), dans un carré : centre (cx, cy), côté en fraction de la LARGEUR. */
export const dessin = (id: string, f: FormatId, cx: number, cy: number, cote: number, designation: string, couleur: Role, o: Partial<Element> = {}): Element =>
  D({ id, genre: "dessin", dessin: designation, couleur, x: cx - cote / 2, y: cy - (cote / 2) * A(f), w: cote, h: cote * A(f), ...o })
/** Un cadre rectangulaire entre les bornes verticales données. */
export const cadre = (id: string, x: number, y0: number, y1: number, o: Partial<Element>): Element =>
  D({ id, genre: "cadre", x, y: y0, w: 1 - 2 * x, h: y1 - y0, ...o })

export const ST = (police: StyleTexte["police"], taille: number, couleur: Role, o: Partial<StyleTexte> = {}): StyleTexte => ({ police, taille, couleur, ...o })
export type Textes = Record<RoleTexte, StyleTexte>

/** Les bornes d'un cadre plein format : la story garde ses bandeaux, l'A4 et le post leurs marges. */
export const bornes = (c: CtxDecor, marge: number) => c.plein ?? ({ y0: Math.max(0.025, c.haut - marge), y1: Math.min(0.975, c.bas + marge) })
