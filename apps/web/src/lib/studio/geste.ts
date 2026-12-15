// geste.ts — ce qu'un doigt (ou une souris) fait à un élément de l'aperçu.
//
// Déplacer un élément de 10 % demandait dix touchers sur un bouton. Ici, le
// calcul d'un geste : glisser (avec des repères qui aimantent), agrandir,
// recadrer et zoomer la photo. Tout part de la retouche AU DÉBUT du geste et
// du déplacement total : rejouer le même mouvement donne le même résultat, et
// rien ne dérive. Les bornes sont celles que le serveur accepte (actions.ts).
// Module PUR — les distances sont en points du format (1080 de large).

import type { Retouche } from "./scene"

export type Boite = { x: number; y: number; w: number; h: number }
export type Repere = { axe: "x" | "y"; pos: number }
type Cadrage = NonNullable<Retouche["cadrage"]>

const borne = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const arrondi = (v: number, pas: number) => Math.round(v / pas) * pas || 0
const net = (v: number, decimales: number) => Number(v.toFixed(decimales))

/**
 * Le déplacement corrigé par les repères : le bord ou le milieu de l'élément
 * s'aligne sur le milieu de l'image, ou sur le même bord d'un autre élément,
 * s'il passe à moins de `seuil`. Rend le déplacement à appliquer et les
 * repères touchés (à dessiner).
 */
export function aimanter(boite: Boite, autres: readonly Boite[], format: { w: number; h: number }, dx: number, dy: number, seuil: number): { dx: number; dy: number; reperes: Repere[] } {
  const axe = (debut: number, taille: number, d: number, total: number, cibles: readonly (readonly [number, number, number])[]) => {
    // Les trois lignes de l'élément déplacé : début, milieu, fin.
    const lignes = [debut + d, debut + d + taille / 2, debut + d + taille]
    let mieux: { ecart: number; pos: number } | null = null
    const essayer = (ligne: number, pos: number) => { const ecart = pos - ligne; if (Math.abs(ecart) <= seuil && (!mieux || Math.abs(ecart) < Math.abs(mieux.ecart))) mieux = { ecart, pos } }
    essayer(lignes[1], total / 2)
    for (const c of cibles) for (let i = 0; i < 3; i++) essayer(lignes[i], c[i])
    return mieux as { ecart: number; pos: number } | null
  }
  const mx = axe(boite.x, boite.w, dx, format.w, autres.map(a => [a.x, a.x + a.w / 2, a.x + a.w] as const))
  const my = axe(boite.y, boite.h, dy, format.h, autres.map(a => [a.y, a.y + a.h / 2, a.y + a.h] as const))
  return {
    dx: dx + (mx?.ecart ?? 0), dy: dy + (my?.ecart ?? 0),
    reperes: [...(mx ? [{ axe: "x" as const, pos: mx.pos }] : []), ...(my ? [{ axe: "y" as const, pos: my.pos }] : [])],
  }
}

/** La retouche après un glissement de (dx, dy) points depuis le début du geste. */
export function deplacer(depart: Retouche, dx: number, dy: number, format: { w: number; h: number }): Retouche {
  return { ...depart, dx: net(borne((depart.dx ?? 0) + dx / format.w, -0.5, 0.5), 4), dy: net(borne((depart.dy ?? 0) + dy / format.h, -0.5, 0.5), 4) }
}

/** La retouche après un agrandissement de `rapport` (écart des doigts, ou tirage de la poignée). */
export function agrandir(depart: Retouche, rapport: number): Retouche {
  if (!(rapport > 0) || !Number.isFinite(rapport)) return depart
  return { ...depart, echelle: net(borne(arrondi((depart.echelle ?? 1) * rapport, 0.01), 0.5, 1.8), 2) }
}

/**
 * Recadrer la photo du doigt : l'image suit le doigt dans son cadre. `x`/`y`
 * désignent le point gardé visible ; glisser vers la droite montre donc ce qui
 * est plus à gauche. Plus la photo est zoomée, plus elle a de marge à parcourir.
 */
export function recadrer(depart: Retouche, dx: number, dy: number, cadre: { w: number; h: number }): Retouche {
  const c: Cadrage = depart.cadrage ?? { x: 0.5, y: 0.5 }
  const marge = Math.max(1, (c.zoom ?? 1) - 1)
  if (!(cadre.w > 0 && cadre.h > 0)) return depart
  return { ...depart, cadrage: { ...c, x: net(borne(c.x - dx / (cadre.w * marge), 0, 1), 3), y: net(borne(c.y - dy / (cadre.h * marge), 0, 1), 3) } }
}

/** Zoomer la photo dans son cadre (1 à 3), en écartant les doigts. */
export function zoomer(depart: Retouche, rapport: number): Retouche {
  if (!(rapport > 0) || !Number.isFinite(rapport)) return depart
  const c: Cadrage = depart.cadrage ?? { x: 0.5, y: 0.5 }
  const zoom = net(borne(arrondi((c.zoom ?? 1) * rapport, 0.01), 1, 3), 2)
  const { zoom: _ancien, ...point } = c
  return { ...depart, cadrage: zoom > 1 ? { ...point, zoom } : point }
}
