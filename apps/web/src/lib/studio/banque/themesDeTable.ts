// themesDeTable.ts — six styles de plus dans la banque du Studio (v570).
//
// Six cuisines que la banque ne servait pas encore : le diner américain, la table
// indienne, la taverne grecque, le Pays basque, le bubble tea, la table africaine.
// Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles
// de couleur seulement, aucune voix écrite dans la couleur du fond. Module PUR.

import type { Element, Role } from "../scene"
import type { Theme } from "./composition"
import { A, D, rond, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

const enStory = (f: string) => f === "story" || f === "rappel"

// ── 63. Diner ────────────────────────────────────────────────────────────────
const diner: Theme = {
  id: "diner", nom: "Diner", ambiance: "Rétro",
  description: "Un diner des années 50 : turquoise, damier blanc au sol, deux filets dorés et une enseigne en script.",
  pourQui: "Diners, burgers à l'américaine, milkshakes, pancakes, hot-dogs, soirées rock",
  palette: { fond: "#0E7A80", surface: "#0A5F64", texte: "#FFFFFF", primaire: "#FFD166", accent: "#FFB3C1", discret: "#CFE9EA" },
  polices: { titre: "pacifico", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.16 }),
    hero: ST("titre", 0.094, "texte", { interligne: 1.22 }),
    titre: ST("titre", 0.05, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, poids: 600 }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.12 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.05 },
  // Le damier fait deux rangs d'un douzième de la LARGEUR : la réserve suit le format.
  reserve: f => ({ haut: 0.03, bas: Math.min(0.2, (2 / 12) * A(f) + 0.02) }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    const n = 12, w = 1 / n, h = w * A(f), els: Element[] = []
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++)
      els.push(D({ id: `d_d${r}${i}`, genre: "pastille", x: i * w, y: y1 - (2 - r) * h, w: w * 1.01, h: h * 1.01, fond: (i + r) % 2 === 0 ? "texte" : "surface" }))
    return [
      D({ id: "d_chrome1", genre: "trait", x: 0.08, y: y0 + 0.012, w: 0.84, h: 0.004, fond: "primaire" }),
      D({ id: "d_chrome2", genre: "trait", x: 0.08, y: y0 + 0.022, w: 0.84, h: 0.0018, fond: "primaire" }),
      ...els,
    ]
  },
}

// ── 64. Curry ────────────────────────────────────────────────────────────────
const curry: Theme = {
  id: "curry", nom: "Curry", ambiance: "Chaleureux",
  description: "Un safran chaud, deux rosaces dans les coins comme des mandalas, une aubergine profonde pour les mots.",
  pourQui: "Tables indiennes, pakistanaises et sri-lankaises, currys, tandoori, thalis, épiceries d'épices",
  palette: { fond: "#EBA427", surface: "#D98A12", texte: "#3A0F2B", primaire: "#3A0F2B", accent: "#7A1230", discret: "#5A3024" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("accent", 0.048, "accent"),
    hero: ST("titre", 0.108, "texte", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "texte", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("accent", 0.052, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "texte", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "texte", texte: "fond", pilule: true },
  marge: { x: 0.14, y: 0.05 },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Une rosace : un éclat à seize branches, un anneau, un cœur — à moitié sortie de la page.
    const rosace = (p: string, cx: number, cy: number): Element[] => [
      dessin(`d_${p}e`, f, cx, cy, 0.5, "eclat:16", "surface"),
      rond(`d_${p}a`, f, cx, cy, 0.13, { bordure: "fond", epaisseur: 0.008 }),
      rond(`d_${p}c`, f, cx, cy, 0.05, { fond: "fond" }),
    ]
    return [...rosace("h", 0.98, y0 + 0.01), ...rosace("b", 0.02, y1 - 0.01)]
  },
}

// ── 65. Égée ─────────────────────────────────────────────────────────────────
const egee: Theme = {
  id: "egee", nom: "Égée", ambiance: "Minimal",
  description: "Une île grecque : un blanc de chaux, trois coupoles bleues au pied de l'image, la mer en deux traits.",
  pourQui: "Tavernes grecques, gyros, mezzés, tables méditerranéennes, bars à ouzo",
  palette: { fond: "#F6FAFD", surface: "#DCEAF6", texte: "#0F2742", primaire: "#0D4FA0", accent: "#0D4FA0", discret: "#516579" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.26, poids: 600 }),
    hero: ST("titre", 0.132, "primaire", { majuscules: true, interligne: 1.02 }),
    titre: ST("titre", 0.068, "primaire", { majuscules: true }),
    cle: ST("corps", 0.034, "texte", { majuscules: true, espacement: 0.1, poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.023, "primaire", { majuscules: true, espacement: 0.22, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.11, y: 0.05 },
  reserve: f => ({ bas: enStory(f) ? 0.06 : 0.09 }),
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02)
    // Une coupole : un demi-disque posé sur le bas de la page.
    const coupole = (id: string, cx: number, cote: number, couleur: Role, o = 1): Element => dessin(id, f, cx, y1 - (cote / 2) * A(f), cote, "forme:demi", couleur, { opacite: o })
    return [
      coupole("d_c1", 0.86, 0.22, "primaire"), coupole("d_c2", 0.68, 0.13, "surface"), coupole("d_c3", 0.99, 0.12, "surface"),
      dessin("d_mer1", f, 0.24, y1 - 0.03 * A(f), 0.4, "vague:5", "primaire", { opacite: 0.6 }),
      dessin("d_mer2", f, 0.3, y1 - 0.012 * A(f), 0.4, "vague:5", "primaire", { opacite: 0.35 }),
    ]
  },
}

// ── 66. Basque ───────────────────────────────────────────────────────────────
const basque: Theme = {
  id: "basque", nom: "Basque", ambiance: "Chaleureux",
  description: "Le linge basque : une toile écrue, des rayures rouges et vertes sur les deux bords, des capitales franches.",
  pourQui: "Tables basques, bars à pintxos, tables du Sud-Ouest, fêtes de Bayonne, soirs de pelote et de rugby",
  palette: { fond: "#F8F4E8", surface: "#ECE5D2", texte: "#1D1D1B", primaire: "#B3141F", accent: "#1B6E38", discret: "#5C5850" },
  polices: { titre: "archivo", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "accent"),
    hero: ST("titre", 0.09, "primaire", { majuscules: true, interligne: 1.02, bloc: 1.4 }),
    titre: ST("titre", 0.048, "primaire", { majuscules: true }),
    cle: ST("corps", 0.036, "accent", { majuscules: true, poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "texte", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "accent", texte: "fond" },
  marge: { x: 0.16, y: 0.05 },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Sur chaque bord : une large rayure rouge, deux fines vertes, une rouge moyenne — et le miroir en face.
    const rayures: readonly (readonly [x: number, w: number, couleur: Role])[] = [[0.03, 0.022, "primaire"], [0.062, 0.005, "accent"], [0.074, 0.005, "accent"], [0.09, 0.01, "primaire"]]
    return rayures.flatMap(([x, w, couleur], i) => [
      D({ id: `d_g${i}`, genre: "trait", x, y: y0, w, h: y1 - y0, fond: couleur }),
      D({ id: `d_d${i}`, genre: "trait", x: 1 - x - w, y: y0, w, h: y1 - y0, fond: couleur }),
    ])
  },
}

// ── 67. Bubble ───────────────────────────────────────────────────────────────
const PERLES: readonly (readonly [x: number, r: number, o: number])[] = [[0.06, 0.03, 0.9], [0.14, 0.024, 0.7], [0.215, 0.03, 0.85], [0.3, 0.022, 0.6], [0.7, 0.022, 0.6], [0.785, 0.03, 0.85], [0.86, 0.024, 0.7], [0.94, 0.03, 0.9]]
const BULLES: readonly (readonly [x: number, y: number, r: number])[] = [[0.08, 0.78, 0.014], [0.16, 0.86, 0.009], [0.9, 0.74, 0.016], [0.84, 0.85, 0.01], [0.93, 0.1, 0.02], [0.84, 0.05, 0.011], [0.07, 0.07, 0.016], [0.15, 0.13, 0.009]]
const bubble: Theme = {
  id: "bubble", nom: "Bubble", ambiance: "Festif",
  description: "Un lilas de milk tea, des perles de tapioca au fond du verre, des bulles qui remontent.",
  pourQui: "Bubble tea, mochis, smoothies, bars à desserts, salons de thé asiatiques",
  palette: { fond: "#F1E7FF", surface: "#DCC6F7", texte: "#34224F", primaire: "#6E3FB8", accent: "#B92D6B", discret: "#63557A" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "accent"),
    hero: ST("titre", 0.112, "primaire", { interligne: 0.98 }),
    titre: ST("titre", 0.056, "primaire"),
    cle: ST("corps", 0.036, "accent", { poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 },
  reserve: f => ({ bas: enStory(f) ? 0.04 : 0.06 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    return [
      ...PERLES.map(([x, r, o], i) => rond(`d_p${i}`, f, x, y1 - r * A(f) * 0.9, r, { fond: "texte", opacite: o })),
      ...BULLES.map(([x, y, r], i) => rond(`d_b${i}`, f, x, y0 + (y1 - y0) * y, r, { bordure: "primaire", epaisseur: 0.003, opacite: 0.6 })),
    ]
  },
}

// ── 68. Wax ──────────────────────────────────────────────────────────────────
const wax: Theme = {
  id: "wax", nom: "Wax", ambiance: "Festif",
  description: "Un tissu wax : un jaune de soleil, de grands cercles indigo et brique dans les coins, des capitales pleines.",
  pourQui: "Tables africaines, maquis, tables sénégalaises et ivoiriennes, afro-food, soirées afrobeat",
  palette: { fond: "#F2B90F", surface: "#E09B00", texte: "#1B1F4B", primaire: "#1B1F4B", accent: "#8E1A08", discret: "#4A3A1A" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "accent"),
    hero: ST("titre", 0.074, "texte", { majuscules: true, interligne: 1.06, bloc: 1.3 }),
    titre: ST("titre", 0.04, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "texte", { majuscules: true, poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "texte", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "accent", texte: "fond" },
  marge: { x: 0.14, y: 0.05 },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Un motif : quatre cercles l'un dans l'autre, indigo, jaune, brique, jaune — à moitié sorti de la page.
    const motif = (p: string, cx: number, cy: number, r: number): Element[] => [
      rond(`d_${p}1`, f, cx, cy, r, { fond: "primaire" }), rond(`d_${p}2`, f, cx, cy, r * 0.74, { fond: "fond" }),
      rond(`d_${p}3`, f, cx, cy, r * 0.5, { fond: "accent" }), rond(`d_${p}4`, f, cx, cy, r * 0.22, { fond: "fond" }),
    ]
    // Une photo prend la place du motif du haut.
    return [...(c.photo ? [] : motif("h", 0.02, y0 + 0.01, 0.17)), ...motif("b", 0.98, y1 - 0.01, 0.17), ...(c.photo ? [] : motif("p", 0.93, y0 + 0.05 * A(f), 0.05)), ...motif("q", 0.07, y1 - 0.05 * A(f), 0.05)]
  },
}

export const THEMES_DE_TABLE: readonly Theme[] = [diner, curry, egee, basque, bubble, wax]
