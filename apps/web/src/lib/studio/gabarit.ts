// gabarit.ts — ce que partagent tous les modèles du Studio : leur contrat et
// la mise en page commune. Module PUR.

import { FORMATS, type Element, type FormatId } from "./scene"
import type { Usage } from "./changements"

export type Champ = { id: string; libelle: string; type: "texte" | "long" | "date"; facultatif?: boolean; aide?: string; max: number; /** v848 : un champ retiré de la saisie, montré seulement s'il porte déjà un texte (rien ne devient invisible). */ ancien?: true }

/**
 * Ce que la composition doit savoir des faits (une photo choisie change la mise
 * en page). Les modèles de la banque (v457) reçoivent aussi les TEXTES : ils
 * mesurent ce qui sera écrit et resserrent la composition autour, au lieu de
 * réserver une case vide pour chaque fait absent. Sans textes (liste des
 * éléments d'un modèle), ils posent tout.
 */
export type OptionsDeDisposition = { /** La voix que le gérant donne au titre (v526, libertes.ts) : ignorée si elle ne vaut pas. */ policeTitre?: string; photo?: boolean; textes?: Record<string, string>; qr?: boolean; /** Le commerce a un logo affichable. */ logo?: boolean; /** Où le gérant veut sa photo, et dans quel rendu (v518) : ignorés s'ils ne valent pas pour le style. */ photoPlace?: string; photoEffet?: string; /** La police des titres de la page, pour un style qui la prend (« Encadrée », « Directe »). */ police?: "serif" | "sans"; /** Interne (v586, banque/platLisible.ts) : les plats d'un menu au moins au corps du texte courant. */ platLisible?: boolean; /** Interne (H5, banc) : composer sans le plancher de lisibilité, pour comparer. */ sansPlancher?: boolean; /** Interne (H2, écran en deux) : seulement la tête (surtitre, titre), ou tout sauf elle. */ partie?: "titre" | "reste" }

export type Modele = {
  /** Le style d'origine ; sa palette et ses polices (absentes = couleurs et police de la page). */
  theme: string
  palette?: import("./identite").Couleurs
  polices?: import("./typo").JeuDePolices
  id: string
  version: number
  nom: string
  usage: Usage
  /** graphique : décor et typographie ; photo : la photo du commerce en grand. */
  famille: "graphique" | "photo"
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
export const joindre = (...t: (string | undefined)[]) => t.map(x => (x ?? "").trim()).filter(Boolean).join("  ·  ")

