// dessins.ts — les éléments graphiques du Studio (v516).
//
// Jusqu'ici la scène ne connaissait que le texte, le rectangle, la photo et le
// QR. Un DESSIN est un tracé vectoriel tiré d'ICI et de nulle part ailleurs :
// pictogrammes (au trait), formes (pleines) et motifs (calculés). La scène ne
// reçoit qu'une désignation (« picto:verre », « eclat:12 », « points:6x4 ») ;
// une désignation inconnue ne dessine rien. Aucun tracé ne vient d'une saisie.
// Tous les tracés sont originaux. Module PUR.

import type { Usage } from "./changements"

export type Dessin = { vbW: number; vbH: number; chemin: string; /** Rempli (forme) ou tracé au trait (pictogramme). */ plein: boolean; /** Épaisseur du trait, dans l'unité du tracé. */ trait: number }

// ── Pictogrammes : grille de 24, trait rond ──────────────────────────────────
const PICTOS = {
  verre: "M4 4h16l-8 9z M12 13v7 M8 20h8",
  vin: "M8 3h8c0 5-1 9-4 9s-4-4-4-9z M12 12v8 M8.5 20h7",
  biere: "M6 6h10v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z M16 9h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2 M9.5 10v6 M12.5 10v6",
  cafe: "M5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z M17 10h1.5a2.5 2.5 0 0 1 0 5H17 M9 3v3 M13 3v3",
  couverts: "M7 3v7a2 2 0 0 0 4 0V3 M9 3v18 M16 21V3c-2 1.5-3 4-3 7 0 1.5 1 2.5 3 2.5",
  burger: "M4 11c0-4 3.5-6 8-6s8 2 8 6z M3.5 14.5h17 M4 17.5h16v.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
  pizza: "M12 21L4 6c5-3 11-3 16 0z M9.5 10h.01 M14 10.5h.01 M12 15h.01",
  note: "M9 18V5l10-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  micro: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M6 11a6 6 0 0 0 12 0 M12 17v4 M9 21h6",
  ballon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4z",
  horloge: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2",
  calendrier: "M5 6h14v14H5z M5 10h14 M9 3v4 M15 3v4",
  lune: "M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5z",
  equipe: "M12 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z M5 20c0-4 3-6 7-6s7 2 7 6",
  etoile: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7z",
  // v554 : huit de plus, pour les soirées qu'un programme annonce le plus souvent sans musique ni verre.
  trophee: "M8 4h8v5a4 4 0 0 1-8 0z M8 6H5a3 3 0 0 0 3 4 M16 6h3a3 3 0 0 1-3 4 M12 13v4 M8.5 20h7",
  de: "M5 5h14v14H5z M9 9h.01 M15 9h.01 M12 12h.01 M9 15h.01 M15 15h.01",
  cible: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 12h.01",
  gateau: "M5 12h14v8H5z M5 16c2.3 1.6 4.7 1.6 7 0s4.7-1.6 7 0 M12 12V8.5 M12 4.5c1 1 1 2 0 2.5c-1-.5-1-1.5 0-2.5z",
  coeur: "M12 20s-7-4.6-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4c0 5-7 9.6-7 9.6z",
  poisson: "M3 12c3-4.5 9-5.5 13 0c-4 5.5-10 4.5-13 0z M16 12l5-4v8z M7.5 11h.01",
  feuille: "M5 19C5 10 10 5 19 5c0 9-5 14-14 14z M5 19L14 10",
  sapin: "M12 3l5 6h-3l4 5h-4l4 5H6l4-5H6l4-5H7z M12 19v2",
  // v560 : sept de plus, pour les tables des styles de la v555 et les fêtes du calendrier.
  bol: "M4 12h16a8 8 0 0 1-16 0z M9 20.5h6 M8 9l7-6 M11.5 9l7-5",
  trefle: "M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M7.5 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M16.5 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M12 13v8",
  soleil: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4",
  glace: "M8 10a4 4 0 1 1 8 0z M7 10h10l-5 11z",
  cadeau: "M4 10h16v10H4z M3 7h18v3H3z M12 7v13 M12 7c-2-4-6-3-4 0z M12 7c2-4 6-3 4 0z",
  fantome: "M6 20V10a6 6 0 0 1 12 0v10l-2-2-2 2-2-2-2 2-2-2z M9.5 10h.01 M14.5 10h.01",
  feu: "M12 3v5 M12 16v5 M3 12h5 M16 12h5 M5.6 5.6l3.5 3.5 M14.9 14.9l3.5 3.5 M5.6 18.4l3.5-3.5 M14.9 9.1l3.5-3.5",
} as const
export type PictoId = keyof typeof PICTOS
export const PICTO_IDS = Object.keys(PICTOS) as PictoId[]

// ── Formes pleines : grille de 100 ───────────────────────────────────────────
const FORMES: Record<string, string> = {
  // L'étincelle à quatre branches.
  etincelle: "M50 0C55 35 65 45 100 50C65 55 55 65 50 100C45 65 35 55 0 50C35 45 45 35 50 0z",
  // Le demi-disque posé sur sa base.
  demi: "M0 100A50 50 0 0 1 100 100z",
}

const n2 = (v: number) => Math.round(v * 100) / 100
const entier = (t: string | undefined, min: number, max: number, defaut: number) => {
  const v = Number.parseInt(t ?? "", 10)
  return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : defaut
}

/** L'éclat (macaron dentelé) : `n` pointes. */
function eclat(n: number): string {
  const pts: string[] = []
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? 50 : 41, a = (Math.PI * i) / n - Math.PI / 2
    pts.push(`${n2(50 + r * Math.cos(a))} ${n2(50 + r * Math.sin(a))}`)
  }
  return `M${pts.join("L")}z`
}

/** Les rayons d'un soleil : `n` pointes fines partant du centre. */
function rayons(n: number): string {
  let d = ""
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n, o = (Math.PI / n) * 0.42
    d += `M50 50L${n2(50 + 50 * Math.cos(a - o))} ${n2(50 + 50 * Math.sin(a - o))}L${n2(50 + 50 * Math.cos(a + o))} ${n2(50 + 50 * Math.sin(a + o))}z`
  }
  return d
}

/** Une trame de points : `cols` × `rangs`, un point par case de 10. */
function points(cols: number, rangs: number): string {
  let d = ""
  for (let j = 0; j < rangs; j++) for (let i = 0; i < cols; i++) {
    const cx = i * 10 + 5, cy = j * 10 + 5
    d += `M${cx - 1.8} ${cy}a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0z`
  }
  return d
}

/** Une vague : `n` ondulations, au trait. */
function vague(n: number): string {
  let d = "M0 5"
  for (let i = 0; i < n; i++) d += `q5 -8 10 0t10 0`
  return d
}

/**
 * Le tracé d'une désignation, ou `null` si elle n'existe pas. Formes admises :
 * `picto:<id>`, `forme:<id>`, `eclat:<n>`, `rayons:<n>`, `points:<c>x<r>`, `vague:<n>`.
 */
export function dessinDe(designation: string | undefined): Dessin | null {
  const [genre, arg] = (designation ?? "").split(":")
  if (genre === "picto" && Object.hasOwn(PICTOS, arg ?? "")) return { vbW: 24, vbH: 24, chemin: PICTOS[arg as PictoId], plein: false, trait: 1.5 }
  if (genre === "forme" && Object.hasOwn(FORMES, arg ?? "")) return { vbW: 100, vbH: 100, chemin: FORMES[arg], plein: true, trait: 0 }
  if (genre === "eclat") return { vbW: 100, vbH: 100, chemin: eclat(entier(arg, 8, 32, 16)), plein: true, trait: 0 }
  if (genre === "rayons") return { vbW: 100, vbH: 100, chemin: rayons(entier(arg, 6, 36, 16)), plein: true, trait: 0 }
  if (genre === "points") {
    const [c, r] = (arg ?? "").split("x")
    const cols = entier(c, 1, 16, 5), rangs = entier(r, 1, 16, 5)
    return { vbW: cols * 10, vbH: rangs * 10, chemin: points(cols, rangs), plein: true, trait: 0 }
  }
  if (genre === "vague") {
    const n = entier(arg, 1, 12, 4)
    return { vbW: n * 20, vbH: 10, chemin: vague(n), plein: false, trait: 1.4 }
  }
  return null
}

// ── Quel pictogramme pour quelle annonce ─────────────────────────────────────

const sansAccents = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/** Les mots qui désignent un pictogramme. L'ordre compte : le premier qui répond gagne. */
const MOTS: [PictoId, string[]][] = [
  ["micro", ["karaoke", "stand up", "scene ouverte", "open mic", "humour"]],
  ["ballon", ["match", "foot", "football", "rugby", "ligue", "coupe du monde"]],
  ["note", ["concert", "dj", "musique", "musical", "live", "jazz", "blind test", "acoustique", "dansante"]],
  ["biere", ["biere", "bieres", "pinte", "pintes", "pression", "ipa", "brasserie"]],
  ["vin", ["vin", "vins", "beaujolais", "champagne", "degustation", "oenologie"]],
  ["verre", ["cocktail", "cocktails", "spritz", "mojito", "happy hour", "apero", "aperitif", "gin", "rhum"]],
  ["cafe", ["cafe", "brunch", "petit dejeuner", "gouter", "expresso"]],
  ["pizza", ["pizza", "pizzas"]],
  ["burger", ["burger", "burgers", "tacos", "kebab", "frites"]],
  // v554 — après les premiers : « quiz musical » garde sa note, « champagne et huîtres » son verre de vin.
  ["trophee", ["quiz", "quizz", "tournoi", "concours", "loto", "bingo", "championnat"]],
  ["cible", ["flechettes", "billard", "petanque"]],
  ["de", ["jeux", "belote", "poker", "tarot"]],
  ["gateau", ["anniversaire", "anniversaires"]],
  ["coeur", ["saint valentin", "valentin", "speed dating", "amoureux"]],
  ["poisson", ["huitres", "huitre", "moules", "poisson", "poissons", "fruits de mer", "crevettes"]],
  ["feuille", ["vegetarien", "vegetarienne", "vegan", "vegetal", "salade", "salades"]],
  ["sapin", ["noel"]],
  // v560 — toujours après : « soirée sushis et saké » garde son bol, « concert en terrasse » sa note.
  ["bol", ["sushi", "sushis", "ramen", "ramens", "wok", "nems", "soupe", "bo bun", "pho", "poke"]],
  ["trefle", ["saint patrick", "st patrick", "irlandaise", "irlandais"]],
  ["glace", ["glace", "glaces", "sorbet", "sorbets", "milkshake", "milkshakes"]],
  ["cadeau", ["cadeau", "cadeaux", "tombola"]],
  ["fantome", ["halloween"]],
  ["feu", ["nouvel an", "reveillon", "saint sylvestre", "feu d artifice", "14 juillet", "fete nationale"]],
  ["soleil", ["terrasse", "d ete", "estivale", "plage", "barbecue", "guinguette"]],
]
const DEFAUT: Record<Usage, PictoId> = {
  soiree: "etoile", plat: "couverts", cocktail: "etoile", programme: "calendrier", horaires: "horloge", fermeture: "lune", recrutement: "equipe",
  promo: "etoile", menu: "couverts", match: "ballon", avis: "etoile", concours: "trophee", privatisation: "equipe", annonce: "etoile",
}

/**
 * Le pictogramme d'une annonce, choisi d'après SES mots (titre, étiquette,
 * description) et, à défaut, d'après son genre. Le nom du commerce n'est pas lu :
 * « Le Café des Sports » n'annonce pas un café à chaque soirée. Horaires,
 * fermeture et recrutement gardent le pictogramme de leur genre.
 */
/**
 * Le pictogramme d'UNE LIGNE de programme (v550), d'après le nom de la soirée. Aucun mot reconnu :
 * aucun pictogramme — une étoile par défaut sur chaque ligne ne dirait rien.
 */
export function pictoDeLigne(nom: string | undefined): PictoId | null {
  const lu = " " + sansAccents(nom ?? "").split(/[^a-z0-9]+/).filter(Boolean).join(" ") + " "
  for (const [id, mots] of MOTS) if (mots.some(m => lu.includes(` ${m} `))) return id
  return null
}

/** Les mots qui disent qu'une liste à prix se mange : sans eux, « Nos tarifs » ou « Nos bouquets » ne portent pas de couverts. */
const A_TABLE = ["menu", "menus", "carte", "plat", "plats", "midi", "dejeuner", "diner", "ardoise", "brunch", "gouter", "cuisine", "etal"]

export function pictoPour(usage: Usage, textes: Record<string, string> | undefined): PictoId {
  // UNE LISTE QUI NE SE MANGE PAS (v580) : l'annonce « menu » sert aussi de grille de tarifs. Son titre décide :
  // un mot de table garde les couverts, un mot reconnu donne son pictogramme, sinon une étoile.
  if (usage === "menu") {
    const titre = " " + sansAccents(textes?.surtitre ?? "").split(/[^a-z0-9]+/).filter(Boolean).join(" ") + " "
    if (titre.trim() === "" || A_TABLE.some(m => titre.includes(` ${m} `))) return "couverts"
    for (const [id, mots] of MOTS) if (mots.some(m => titre.includes(` ${m} `))) return id
    return "etoile"
  }
  if (usage === "horaires" || usage === "fermeture" || usage === "recrutement" || usage === "programme" || usage === "avis" || usage === "privatisation") return DEFAUT[usage]
  const lu = " " + sansAccents([textes?.titre, textes?.surtitre, textes?.etiquette, textes?.description].filter(Boolean).join(" ")).split(/[^a-z0-9]+/).filter(Boolean).join(" ") + " "
  for (const [id, mots] of MOTS) if (mots.some(m => lu.includes(` ${m} `))) return id
  return DEFAUT[usage]
}
