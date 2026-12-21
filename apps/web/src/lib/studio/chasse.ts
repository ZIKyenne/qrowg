// chasse.ts — la largeur RÉELLE d'un texte, et sa coupe en lignes (v514).
//
// Jusqu'ici la composition comptait les signes et les multipliait par une largeur
// moyenne, prise large par prudence : un titre en Cormorant était cru 25 % plus
// large qu'il ne l'est, donc réduit ou coupé bien avant le bord. Les chasses
// viennent maintenant des fichiers de police (`metriques.ts`, généré).
//
// Trois règles de composition vivent ici, parce qu'elles dépendent de la mesure :
//   · la coupe se fait à la LARGEUR, plus au nombre de signes ;
//   · les lignes d'un même texte sont ÉQUILIBRÉES (pas un mot seul à la fin) ;
//   · les espaces que le français interdit de couper ne se coupent pas
//     (« 21 h », « 5 € », avant « : ; ! ? », dans les guillemets).
// Module PUR, lu par l'aperçu comme par le serveur.

import { FINE, INSECABLE } from "@/lib/typographieFr"
import { METRIQUES, type Metriques } from "./metriques"
import { POLICES, type PoliceId } from "./typo"

/** Le crénage n'est pas lu (il resserre, presque toujours) : cette marge couvre les rares paires qu'il écarte. */
export const MARGE_DE_MESURE = 1.015

const TAB = String.fromCharCode(9)

const tables = new Map<string, Map<string, number>>()
function table(fichier: string, m: Metriques): Map<string, number> {
  let t = tables.get(fichier)
  if (!t) { t = new Map([...m.signes].map((s, i) => [s, m.largeurs[i]])); tables.set(fichier, t) }
  return t
}

/** Le fichier réellement dessiné : DM Sans a deux graisses, les autres une seule. */
function fichierDe(id: PoliceId, poids: number): keyof typeof METRIQUES {
  if (id === "dmsans") return poids >= 600 ? "DMSans-600.woff" : "DMSans-400.woff"
  return POLICES[id].fichier as keyof typeof METRIQUES
}

/**
 * La chasse d'un texte dans un fichier de police, en millièmes de corps, et son nombre de signes.
 * Elle ne dépend pas du corps : une composition qui cherche son échelle remesure les mêmes
 * mots à dix corps différents — gardée, bornée (un cache plein repart de zéro).
 */
const CHASSES = new Map<string, Map<string, readonly [number, number]>>()
const CHASSES_MAX = 20_000
function chasseDe(f: keyof typeof METRIQUES, texte: string): readonly [number, number] {
  let parFichier = CHASSES.get(f)
  if (!parFichier) { parFichier = new Map(); CHASSES.set(f, parFichier) }
  const connue = parFichier.get(texte)
  if (connue) return connue
  const m = METRIQUES[f], t = table(f, m)
  let milliemes = 0, n = 0
  for (const s of texte) { milliemes += t.get(s === INSECABLE || s === FINE ? " " : s) ?? m.defaut; n++ }
  if (parFichier.size >= CHASSES_MAX) parFichier.clear()
  const r = [milliemes, n] as const
  parFichier.set(texte, r)
  return r
}

/** Largeur d'une ligne, en px. `espacementPx` : interlettrage ajouté après chaque signe. */
export function largeurDe(texte: string, police: PoliceId, poids: number, taillePx: number, espacementPx = 0): number {
  const [milliemes, n] = chasseDe(fichierDe(police, poids), texte)
  return ((milliemes * taillePx) / 1000) * MARGE_DE_MESURE + n * espacementPx
}

/**
 * Pose les espaces insécables du français. Le texte n'est pas réécrit pour le
 * lecteur : `couper` rend des espaces ordinaires, ceux-ci ne servent qu'à la coupe.
 */
export function lierLesEspaces(texte: string): string {
  const connu = LIES.get(texte)
  if (connu !== undefined) return connu
  if (LIES.size >= 5_000) LIES.clear()
  const r = lierVraiment(texte)
  LIES.set(texte, r)
  return r
}
const LIES = new Map<string, string>()
function lierVraiment(texte: string): string {
  return texte
    .replace(/ +([:;!?»%€])/g, `${INSECABLE}$1`)
    .replace(/« +/g, `«${INSECABLE}`)
    .replace(/(\d) +(h|heures?|min|cl|ml|l|g|kg|ans?|€|euros?|pers\.?|personnes?)(?![\p{L}\d])/giu, `$1${INSECABLE}$2`)
    .replace(/(\d ?h) +(\d{2})(?!\d)/gi, `$1${INSECABLE}$2`)
    // « 26 décembre », « 1er mai » : le quantième ne quitte pas son mois.
    .replace(/(\d|\der) +(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)(?![\p{L}])/giu, `$1${INSECABLE}$2`)
    // Un mot d'une ou deux lettres ne reste pas seul en fin de ligne (« à », « le », « de »).
    .replace(/(^|[ \n])(\p{L}{1,2}) +(?=\S)/gu, `$1$2${INSECABLE}`)
}

type Mot = { mot: string; w: number }

/** Coupe gloutonne : chaque ligne prend autant de mots que la largeur `max` le permet. */
function remplir(paragraphes: Mot[][], espace: number, max: number): string[] {
  const lignes: string[] = []
  for (const mots of paragraphes) {
    let l = "", w = 0
    for (const m of mots) {
      if (!l) { l = m.mot; w = m.w; continue }
      if (w + espace + m.w <= max) { l += " " + m.mot; w += espace + m.w }
      else { lignes.push(l); l = m.mot; w = m.w }
    }
    lignes.push(l)
  }
  return lignes.filter((l, i, t) => l || (i > 0 && i < t.length - 1))
}

/** Le nombre de lignes que `remplir` rendrait, sans fabriquer les lignes : la recherche de l'équilibre l'appelle jusqu'à douze fois. */
function compter(paragraphes: Mot[][], espace: number, max: number): number {
  const vides: boolean[] = []
  for (const mots of paragraphes) {
    let w = -1
    for (const m of mots) {
      if (w < 0) { w = m.w; continue }
      if (w + espace + m.w <= max) w += espace + m.w
      else { vides.push(false); w = m.w }
    }
    vides.push(w < 0)
  }
  let n = 0
  vides.forEach((v, i) => { if (!v || (i > 0 && i < vides.length - 1)) n++ })
  return n
}

export type Coupe = { lignes: string[]; /** La ligne la plus large, en px. */ largeur: number; tient: boolean }

/**
 * Coupe `texte` dans `wPx`, puis équilibre : à nombre de lignes égal, la largeur
 * la plus étroite qui tient encore — les lignes sortent de longueurs voisines.
 * `mesure` est additive (la largeur d'une ligne est la somme de ses signes) :
 * chaque mot n'est mesuré qu'une fois.
 */
export function couperALaLargeur(texte: string, wPx: number, mesure: (ligne: string) => number): Coupe {
  const paragraphes = lierLesEspaces(texte.replaceAll(TAB, " ")).split("\n").map(p => p.split(" ").filter(Boolean).map(mot => ({ mot, w: mesure(mot) })))
  const espace = mesure(" ")
  let lignes = remplir(paragraphes, espace, wPx)
  if (lignes.length > 1 && paragraphes.length === 1) {
    let bas = Math.max(...paragraphes[0].map(m => m.w)), haut = wPx
    for (let i = 0; i < 12 && haut - bas > 1; i++) {
      const milieu = (bas + haut) / 2
      if (compter(paragraphes, espace, milieu) <= lignes.length) haut = milieu
      else bas = milieu
    }
    const equilibre = remplir(paragraphes, espace, haut)
    if (equilibre.length === lignes.length) lignes = equilibre
  }
  // Un séparateur (« · ») ne commence ni ne finit une ligne : la coupe le remplace.
  const propres = lignes.map(l => l.replaceAll(INSECABLE, " ").replace(/^[·•|] +| +[·•|]$/g, ""))
  const largeur = propres.reduce((m, l) => Math.max(m, mesure(l)), 0)
  return { lignes: propres, largeur, tient: largeur <= wPx + 0.5 }
}
