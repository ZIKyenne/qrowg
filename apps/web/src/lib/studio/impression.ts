// impression.ts — le fichier pour l'imprimeur (v531). Module PUR.
//
// Un imprimeur coupe le papier APRÈS l'avoir imprimé : la lame ne tombe jamais
// au dixième de millimètre. Il lui faut donc :
//   · des FONDS PERDUS — l'image dépasse le format fini de 3 mm sur chaque
//     bord, pour qu'un coup de lame décalé ne laisse pas un liseré blanc ;
//   · des TRAITS DE COUPE — huit petits traits, hors de l'image, qui disent où
//     passer la lame ;
//   · une page plus grande que le format fini, qui porte les deux.
// Ici : la géométrie de cette page, et la scène étendue à ses fonds perdus.

import type { ElementPose, Scene } from "./scene"

/** Le débord de l'image au-delà du format fini, sur chaque bord. */
export const FOND_PERDU_MM = 3
/** Du bord du format fini au bord de la page : fond perdu, puis la place des traits. */
export const MARGE_TECHNIQUE_MM = 10
/** Longueur d'un trait de coupe ; il commence là où le fond perdu s'arrête. */
export const TRAIT_MM = 5

export type Boite = { x: number; y: number; w: number; h: number }
export type PlanImprimeur = {
  /** La page du PDF, en mm. */
  page: { w: number; h: number }
  /** Le format fini (là où la lame passe). */
  fini: Boite
  /** L'image, fonds perdus compris. */
  image: Boite
  /** Les huit traits de coupe : [x1, y1, x2, y2], en mm. */
  traits: [number, number, number, number][]
}

/** La page d'imprimeur d'un format fini donné (en mm). */
export function planImprimeur(mm: { w: number; h: number }): PlanImprimeur {
  const m = MARGE_TECHNIQUE_MM, b = FOND_PERDU_MM, t = TRAIT_MM
  const fini = { x: m, y: m, w: mm.w, h: mm.h }
  const g = fini.x, d = fini.x + fini.w, hh = fini.y, bb = fini.y + fini.h
  const traits: PlanImprimeur["traits"] = []
  for (const y of [hh, bb]) traits.push([g - b - t, y, g - b, y], [d + b, y, d + b + t, y])
  for (const x of [g, d]) traits.push([x, hh - b - t, x, hh - b], [x, bb + b, x, bb + b + t])
  return { page: { w: mm.w + 2 * m, h: mm.h + 2 * m }, fini, image: { x: m - b, y: m - b, w: mm.w + 2 * b, h: mm.h + 2 * b }, traits }
}

/** Ce qui s'étire jusqu'au fond perdu : un aplat, un cadre plein, une photo — droits, sans arrondi. */
const etirable = (e: ElementPose) => (e.genre === "cadre" || e.genre === "pastille" || e.genre === "photo" || e.genre === "trait") && !e.rayon && !e.rotation

/**
 * La scène avec ses fonds perdus : `b` pixels de plus sur chaque bord. Le fond
 * de la scène les remplit ; tout élément droit qui touchait un bord du format
 * (une photo de bord à bord, une bande, une barre) est prolongé jusqu'au nouveau
 * bord. Rien d'autre ne bouge : ce qui était à 2 cm du bord y reste.
 */
export function avecFondsPerdus(scene: Scene, b: number): Scene {
  const W = scene.w, H = scene.h, e0 = 0.5
  const elements = scene.elements.map(e => {
    let { x, y, w, h } = e
    if (etirable(e)) {
      if (x <= e0) { w += x + b; x = -b }
      if (x + w >= W - e0) w = W + b - x
      if (y <= e0) { h += y + b; y = -b }
      if (y + h >= H - e0) h = H + b - y
    }
    return { ...e, x: x + b, y: y + b, w, h }
  })
  return { ...scene, w: W + 2 * b, h: H + 2 * b, elements }
}

/** Les rectangles sombres d'un QR (unité : un module), tirés de son tracé « Mx yhLv1h-Lz ». */
export function modulesDuQr(chemin: string): { x: number; y: number; l: number }[] {
  const sortie: { x: number; y: number; l: number }[] = []
  for (const m of chemin.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) sortie.push({ x: +m[1], y: +m[2], l: +m[3] })
  return sortie
}

/** « #1a2b3c » → [26, 43, 60] ; null si ce n'est pas une couleur pleine en hexadécimal. */
export function rvb(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const v = m[1].length === 3 ? m[1].split("").map(c => c + c).join("") : m[1]
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)]
}
