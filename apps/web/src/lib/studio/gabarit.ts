// gabarit.ts — ce que partagent tous les modèles du Studio : leur contrat et
// la mise en page commune. Module PUR.

import { FORMATS, type Element, type FormatId } from "./scene"
import type { Usage } from "./changements"

export type Champ = { id: string; libelle: string; type: "texte" | "long" | "date"; facultatif?: boolean; aide?: string; max: number }

/**
 * Ce que la composition doit savoir des faits (une photo choisie change la mise
 * en page). Les modèles de la banque (v457) reçoivent aussi les TEXTES : ils
 * mesurent ce qui sera écrit et resserrent la composition autour, au lieu de
 * réserver une case vide pour chaque fait absent. Sans textes (liste des
 * éléments d'un modèle), ils posent tout.
 */
export type OptionsDeDisposition = { photo?: boolean; textes?: Record<string, string>; qr?: boolean; /** Le commerce a un logo affichable. */ logo?: boolean; /** Où le gérant veut sa photo, et dans quel rendu (v518) : ignorés s'ils ne valent pas pour le style. */ photoPlace?: string; photoEffet?: string }

export type Modele = {
  /** Banque de thèmes : le thème d'origine, sa palette et ses polices (absents = couleurs et police de la page). */
  theme?: string
  palette?: import("./identite").Couleurs
  polices?: import("./typo").JeuDePolices
  /** Le modèle pose lui-même le QR de l'affiche (sinon : pied QR commun, `avecPiedQr`). */
  qrInterne?: boolean
  /** Le modèle pose lui-même le logo (sinon : logo commun en tête, `avecLogo`). */
  logoInterne?: boolean
  id: string
  version: number
  nom: string
  usage: Usage
  /** graphique : cadre et typographie ; message : texte d'abord ; photo : la photo du commerce en grand. */
  famille: "graphique" | "message" | "photo"
  description: string
  formats: FormatId[]
  champs: Champ[]
  /** `lignes` : pour un programme, le nombre de soirées sur l'écran composé. */
  disposition: (format: FormatId, lignes?: number, opts?: OptionsDeDisposition) => Element[]
  /** Soirées par écran (programme seulement). */
  parEcran?: Partial<Record<FormatId, number>>
}

/** Bornes verticales utiles d'un format (hors zones masquées par Instagram). */
export const utile = (f: FormatId) => ({ haut: FORMATS[f].zoneHaut + 0.03, bas: 1 - FORMATS[f].zoneBas - 0.03 })

/**
 * Bornes verticales d'un CADRE ou d'un fond (v513). En story, il va de bord à
 * bord : seul le texte évite les bandeaux d'Instagram. Avant, le cadre s'arrêtait
 * lui aussi aux bandeaux, et l'annonce tenait dans une boîte au milieu d'un écran
 * resté nu sur un tiers de sa hauteur. `retrait` : écart au bord, celui des côtés.
 */
export const BORD_DE_STORY = 0.03
export function bornesDuCadre(f: FormatId, debord = 0.01): { y0: number; y1: number } {
  if (FORMATS[f].zoneHaut > 0) return { y0: BORD_DE_STORY, y1: 1 - BORD_DE_STORY }
  const { haut, bas } = utile(f)
  return { y0: haut - debord, y1: bas + debord }
}
/** Le cadre des modèles classiques, prêt à étaler dans un élément. */
export const cadreClassique = (f: FormatId, x = 0.06, retrait = 0) => {
  const { y0, y1 } = bornesDuCadre(f)
  const r = retrait * (FORMATS[f].w / FORMATS[f].h)
  return { x: x + retrait, y: y0 + r, w: 1 - 2 * (x + retrait), h: y1 - y0 - 2 * r }
}

export const joindre = (...t: (string | undefined)[]) => t.map(x => (x ?? "").trim()).filter(Boolean).join("  ·  ")

/**
 * Le logo du commerce sur un modèle classique (v514) : la composition se resserre
 * vers le bas et le logo prend la tête, juste au-dessus d'elle (donc à l'intérieur
 * du cadre), aligné comme le nom du commerce. Les décors ne bougent pas.
 */
export function avecLogo(elements: readonly Element[], format: FormatId): Element[] {
  const { haut, bas } = utile(format)
  const k = 0.84
  const cote = 0.12, hL = (cote * FORMATS[format].w) / FORMATS[format].h
  // Un grand cadre entoure l'annonce ET son logo : il reste en place, comme un décor.
  const fixe = (e: Element) => e.decor || (e.genre === "cadre" && e.h > 0.6)
  const ramene = elements.map(e => (fixe(e) ? e : { ...e, y: bas - (bas - e.y) * k, h: e.h * k }))
  const libre = (bas - haut) * (1 - k)
  const nom = elements.find(e => e.id === "nom" || e.id === "signature")
  const x = nom?.align === "left" ? nom.x : (1 - cote) / 2
  return [...ramene, { id: "logo", libelle: "Logo", genre: "photo", champ: "logo", siVide: "masquer", x, y: haut + Math.max(0, libre - hL - 0.006), w: cote, h: Math.min(hL, libre), rayon: cote / 2 }]
}

/**
 * Le pied QR d'une affiche A4 : la composition du modèle est ramenée dans les
 * 80 % du haut, le QR et sa phrase occupent la bande du bas. Même règle pour
 * tous les modèles — aucun ne pose le QR sur un texte.
 */
export function avecPiedQr(elements: readonly Element[], format: FormatId): Element[] {
  const { haut } = utile(format)
  const k = 0.8
  // Le logo reste un carré : il rétrécit des deux côtés, autour de son centre s'il est centré.
  const logo = (e: Element) => ({ w: e.w * k, x: Math.abs(e.x + e.w / 2 - 0.5) < 0.01 ? e.x + (e.w * (1 - k)) / 2 : e.x, rayon: (e.rayon ?? 0) * k })
  const ramene = elements.map(e => (e.decor ? e : { ...e, y: haut + (e.y - haut) * k, h: e.h * k, ...(e.id === "logo" ? logo(e) : {}) }))
  return [
    ...ramene,
    { id: "qr", libelle: "QR de votre page", genre: "qr", champ: "qr", siVide: "masquer", x: 0.1, y: 0.8, w: 0.16, h: 0.16 },
    { id: "qr_phrase", libelle: "Phrase du QR", genre: "texte", champ: "qr_phrase", siVide: "masquer", x: 0.3, y: 0.81, w: 0.6, h: 0.1, taille: 0.032, lignes: 3, couleur: "texte", align: "left" },
  ]
}
