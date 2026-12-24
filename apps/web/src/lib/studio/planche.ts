// L1 — Voir tous les visuels d'un coup : la planche.
//
// Story, post, carré, affiche, écran : côte à côte, À LA MÊME HAUTEUR, en grand.
// C'est le moment où le gérant voit ce qu'il a fabriqué. Avant, des vignettes de
// 40 à 56 px et une fenêtre qui montrait un format à la fois.
//
// Pur : des rapports largeur/hauteur, une largeur disponible, une hauteur visée →
// des rangées de largeurs entières. Une rangée trop large se resserre ; un visuel
// seul plus large que la place (l'écran 16:9 sur un téléphone) prend toute la largeur.

export type CaseDeLaPlanche<F extends string = string> = { format: F; largeur: number; hauteur: number }

export function rangeesDeLaPlanche<F extends string>(
  formats: readonly { format: F; w: number; h: number }[],
  largeurDispo: number,
  hauteurVisee: number,
  ecart = 12,
): CaseDeLaPlanche<F>[][] {
  const W = Math.max(1, Math.floor(largeurDispo))
  const H = Math.max(1, hauteurVisee)
  const rangees: { format: F; r: number }[][] = []
  let courante: { format: F; r: number }[] = []
  let large = 0
  for (const f of formats) {
    const r = f.w / f.h
    const l = r * H
    if (courante.length && large + ecart + l > W) { rangees.push(courante); courante = []; large = 0 }
    courante.push({ format: f.format, r })
    large += (courante.length > 1 ? ecart : 0) + l
  }
  if (courante.length) rangees.push(courante)
  return rangees.map(rangee => {
    const somme = rangee.reduce((s, x) => s + x.r, 0)
    // La hauteur commune de la rangée : la visée, ou moins pour tenir dans la largeur (écarts compris).
    const h = Math.min(H, (W - ecart * (rangee.length - 1)) / somme)
    return rangee.map(x => ({ format: x.format, largeur: Math.max(1, Math.floor(x.r * h)), hauteur: Math.max(1, Math.floor(h)) }))
  })
}
