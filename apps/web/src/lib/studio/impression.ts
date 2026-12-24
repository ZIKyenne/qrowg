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
      // Un décor qui débordait déjà plus loin que le fond perdu garde sa taille (Swell, v754) : prolonger, jamais rétrécir.
      if (x + w >= W - e0) w = Math.max(w, W + b - x)
      if (y <= e0) { h += y + b; y = -b }
      if (y + h >= H - e0) h = Math.max(h, H + b - y)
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

// ── v532 : les textes en tracés ──────────────────────────────────────────────
//
// Le moteur de rendu sait donner le CONTOUR de chaque lettre (crénage et
// ligatures de la police compris). Le fichier d'imprimeur les redessine
// par-dessus l'image, comme le QR : un texte reste net à n'importe quelle
// échelle. L'image garde ses textes dessous — si un contour manquait, le texte
// serait toujours là, en pixels.

const seCroisent = (a: Boite, b: Boite) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/**
 * Un texte se redessine en tracés s'il est droit, opaque, d'une couleur pleine,
 * et si rien de ce qui reste dans l'image ne passe DEVANT lui : un tracé posé
 * par-dessus l'image passerait devant ce qui le recouvrait.
 */
export function idsDesTextesTraces(scene: Scene): Set<string> {
  const ids = new Set<string>()
  const devant: Boite[] = []
  for (let i = scene.elements.length - 1; i >= 0; i--) {
    const e = scene.elements[i]
    const ok = e.genre === "texte" && !e.rotation && (e.opacite === undefined || e.opacite >= 1) && rvb(e.couleur) !== null && !devant.some(d => seCroisent(d, e))
    if (ok) ids.add(e.id); else devant.push(e)
  }
  return ids
}

/**
 * La scène réduite à ses textes à tracer, sur fond transparent, sans halo ni
 * ombre (eux restent dans l'image) : ce que le moteur rend alors en tracés
 * n'est QUE du texte, placé exactement comme dans l'image.
 */
export function sceneDesTextes(scene: Scene): Scene {
  const ids = idsDesTextesTraces(scene)
  const elements = scene.elements.filter(e => ids.has(e.id)).map(e => {
    const { lueur: _l, ombre: _o, ...reste } = e
    return reste
  })
  return { ...scene, fond: "transparent", elements }
}

export type Trace = { couleur: [number, number, number]; segments: Segment[] }
/** Un pas de contour : aller, ligne, courbe de Bézier cubique, fermer. */
export type Segment = { op: "m" | "l"; c: [number, number] } | { op: "c"; c: [number, number, number, number, number, number] } | { op: "h" }

/** « M1 2L3 4Q5 6 7 8Z » → pas de contour (les courbes quadratiques deviennent cubiques) ; null si le tracé emploie autre chose. */
export function segmentsDuTrace(d: string): Segment[] | null {
  const jetons = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g)
  if (!jetons) return null
  const sortie: Segment[] = []
  let i = 0, x = 0, y = 0
  const n = () => { const v = Number(jetons[i++]); if (!Number.isFinite(v)) throw new Error("nombre"); return v }
  try {
    while (i < jetons.length) {
      const op = jetons[i++]
      if (op === "M" || op === "L") { x = n(); y = n(); sortie.push({ op: op === "M" ? "m" : "l", c: [x, y] }) }
      else if (op === "Q") {
        const qx = n(), qy = n(), fx = n(), fy = n()
        sortie.push({ op: "c", c: [x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), fx + (2 / 3) * (qx - fx), fy + (2 / 3) * (qy - fy), fx, fy] })
        x = fx; y = fy
      } else if (op === "C") {
        const c = [n(), n(), n(), n(), n(), n()] as [number, number, number, number, number, number]
        sortie.push({ op: "c", c }); x = c[4]; y = c[5]
      } else if (op === "Z" || op === "z") sortie.push({ op: "h" })
      else return null
    }
  } catch { return null }
  return sortie.length ? sortie : null
}

/**
 * Les tracés de texte d'un SVG du moteur. N'est retenu qu'un `<path>` qui porte
 * une couleur pleine et un tracé, rien d'autre : au moindre attribut de plus
 * (transformation, filtre, masque), ce texte reste à l'image.
 */
export function tracesDuSvg(svg: string): Trace[] {
  const sortie: Trace[] = []
  for (const m of svg.matchAll(/<path\b([^>]*?)\/?>/g)) {
    const attributs = [...m[1].matchAll(/([\w:-]+)="([^"]*)"/g)]
    if (attributs.length !== 2) continue
    const fill = attributs.find(a => a[1] === "fill")?.[2], d = attributs.find(a => a[1] === "d")?.[2]
    const couleur = fill ? rvb(fill) : null, segments = d ? segmentsDuTrace(d) : null
    if (couleur && segments) sortie.push({ couleur, segments })
  }
  return sortie
}
