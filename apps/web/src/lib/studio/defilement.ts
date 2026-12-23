// defilement.ts — D5 : une rangée qui défile dit qu'elle continue (v659).
//
// La rangée des formats de l'éditeur défile à l'horizontale sur un téléphone : sans indice, un format
// hors de vue n'existe pas. Le bord qui cache encore quelque chose s'estompe. Module PUR.

/** La marge sous laquelle un bord est considéré atteint (arrondis des navigateurs). */
export const BORD_ATTEINT_PX = 2

/** Les bords qui cachent encore une partie de la rangée. */
export function bordsCaches(defile: number, visible: number, totale: number): { gauche: boolean; droite: boolean } {
  if (!(totale > visible + BORD_ATTEINT_PX)) return { gauche: false, droite: false }
  return { gauche: defile > BORD_ATTEINT_PX, droite: defile + visible < totale - BORD_ATTEINT_PX }
}
