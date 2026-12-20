// Les réglages d'une liste (menu, horaires, programme) posée sur l'écran 16:9 — sortis de composition.ts (v588),
// qui touchait son plafond de lignes. Chacun est mesuré sur les 80 styles ; le pourquoi est dit à côté.

/** De combien la liste d'un menu déborde de chaque côté du carré posé dans l'écran 16:9, en fraction du carré. */
export const DEBORD_DU_MENU = 0.3
/** À partir de combien de plats le menu de l'écran passe sur deux colonnes. */
export const MENU_EN_DEUX = 4
/** Sur deux colonnes, la part de la ligne que les noms des plats gardent au moins, quel que soit le prix. */
export const PART_MIN_DES_PLATS = 0.62
/**
 * Sur deux colonnes, les plats prennent un peu plus que leur part : c'est eux qu'on lit depuis la salle. Mesuré sur
 * les 80 styles : à 1,15, un plat gagne près d'un quart de son corps et le titre grandit aussi ; au-delà, le titre recule.
 */
export const ELAN_DU_MENU = 1.15
/** Sur deux colonnes, un nom de plat peut tenir sur trois lignes : la hauteur ne manque plus, la largeur si. */
export const LIGNES_DU_PLAT = 3
/** Côte à côte, l'heure d'une soirée s'écrit plus gros que dans la liste : elle a sa ligne et toute la colonne. */
export const HEURE_COTE_A_COTE = 1.15
