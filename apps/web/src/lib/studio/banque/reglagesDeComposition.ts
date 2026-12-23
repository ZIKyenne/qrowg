// reglagesDeComposition.ts — les réglages de la composition d'une annonce (agrandissement maximal, remplissage,
// élan du titre, côté du logo, plancher des blocs). Sortis de composition.ts, qui passait 800 lignes (v707) : le
// calcul reste là-bas, les chiffres vivent ici. Module PUR.

import type { FormatId } from "../scene"

/** Agrandissement maximal d'une composition courte. */
export const ECHELLE_MAX = 1.55
/** La story est haute : sa composition peut grandir davantage, et remplir presque toute la zone sûre. */
export const ECHELLE_MAX_STORY = 2
export const REMPLISSAGE_STORY = 0.94
export const MARGE_Y_STORY = 0.012
/** Côté du logo dans le pied, en fraction de la largeur. */
export const COTE_DU_LOGO: Partial<Record<FormatId, number>> = { story: 0.13, rappel: 0.13, post: 0.11, a4: 0.1, carre: 0.11 }
/** Jusqu'où le titre seul peut grandir quand la composition laisse de la hauteur. */
export const ELAN_MAX = 1.8
/** Une mise en page écartée ne remplit pas tout : le vide sépare la tête du reste. */
export const REMPLISSAGE_ECARTE = 0.84
export const ECHELLE_MAX_COLONNES = 1.25
/**
 * Jusqu'où un bloc à taille propre (macaron, tuile, médaillon, pictogramme) suit la réduction
 * de la composition. Trop haut, il ne cède rien : c'est le titre qui rapetisse à sa place
 * (vu sur « Suisse » avec une photo de bord à bord, v518).
 */
export const PLANCHER_DES_BLOCS = 0.5
