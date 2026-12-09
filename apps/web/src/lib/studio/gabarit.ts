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
export type OptionsDeDisposition = { photo?: boolean; textes?: Record<string, string>; qr?: boolean }

export type Modele = {
  /** Banque de thèmes : le thème d'origine, sa palette et ses polices (absents = couleurs et police de la page). */
  theme?: string
  palette?: import("./identite").Couleurs
  polices?: import("./typo").JeuDePolices
  /** Le modèle pose lui-même le QR de l'affiche (sinon : pied QR commun, `avecPiedQr`). */
  qrInterne?: boolean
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

export const joindre = (...t: (string | undefined)[]) => t.map(x => (x ?? "").trim()).filter(Boolean).join("  ·  ")

/**
 * Le pied QR d'une affiche A4 : la composition du modèle est ramenée dans les
 * 80 % du haut, le QR et sa phrase occupent la bande du bas. Même règle pour
 * tous les modèles — aucun ne pose le QR sur un texte.
 */
export function avecPiedQr(elements: readonly Element[], format: FormatId): Element[] {
  const { haut } = utile(format)
  const k = 0.8
  const ramene = elements.map(e => (e.decor ? e : { ...e, y: haut + (e.y - haut) * k, h: e.h * k }))
  return [
    ...ramene,
    { id: "qr", libelle: "QR de votre page", genre: "qr", champ: "qr", siVide: "masquer", x: 0.1, y: 0.8, w: 0.16, h: 0.16 },
    { id: "qr_phrase", libelle: "Phrase du QR", genre: "texte", champ: "qr_phrase", siVide: "masquer", x: 0.3, y: 0.81, w: 0.6, h: 0.1, taille: 0.032, lignes: 3, couleur: "texte", align: "left" },
  ]
}
