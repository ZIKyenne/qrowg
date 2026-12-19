// themesDeSortie.ts — six styles de plus dans la banque du Studio (v566).
//
// Six lieux où l'on sort et que la banque ne servait pas encore : la piste de
// danse, le club de jazz, la crêperie bretonne, le bar à jeux, le barbier, la
// fête foraine et la kermesse.
// Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles
// de couleur seulement, aucune voix écrite dans la couleur du fond. Module PUR.

import type { Element, Role } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

const enStory = (f: string) => f === "story" || f === "rappel"

// ── 51. Disco ────────────────────────────────────────────────────────────────
const LUMIERES: readonly (readonly [x: number, y: number, r: number, couleur: Role, o: number])[] = [
  [0.07, 0.05, 0.022, "primaire", 0.9], [0.17, 0.12, 0.012, "texte", 0.6], [0.9, 0.04, 0.018, "texte", 0.7], [0.95, 0.13, 0.026, "primaire", 0.9], [0.82, 0.1, 0.01, "primaire", 0.6],
  [0.06, 0.93, 0.026, "primaire", 0.9], [0.15, 0.97, 0.012, "texte", 0.6], [0.93, 0.95, 0.02, "texte", 0.7], [0.84, 0.9, 0.012, "primaire", 0.7], [0.04, 0.83, 0.01, "texte", 0.5],
]
const disco: Theme = {
  id: "disco", nom: "Disco", ambiance: "Festif",
  description: "La piste de danse : un rose de néon, des faisceaux qui tombent du plafond, des points de lumière jaunes.",
  pourQui: "Discothèques, soirées dansantes, années 80, bals, karaokés, anniversaires",
  palette: { fond: "#B8105F", surface: "#8E0B49", texte: "#FFFFFF", primaire: "#FFE45C", accent: "#FFE45C", discret: "#FFD3EA" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "pacifico" },
  textes: {
    etiquette: ST("accent", 0.042, "primaire"),
    hero: ST("titre", 0.076, "texte", { majuscules: true, interligne: 1.04, bloc: 1.4 }),
    titre: ST("titre", 0.04, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, poids: 600 }),
    sous: ST("corps", 0.036, "primaire", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      // Sur l'écran, les faisceaux partent du milieu et couvrent toute la largeur.
      f === "paysage" ? D({ id: "d_faisceaux", genre: "dessin", dessin: "rayons:18", couleur: "texte", x: 0, y: -0.2, w: 1, h: 1.4, opacite: 0.08 })
        : dessin("d_faisceaux", f, 0.5, y0, 1.5, "rayons:18", "texte", { opacite: 0.08 }),
      ...LUMIERES.map(([x, y, r, couleur, o], i) => rond(`d_l${i}`, f, X(f, x), y0 + (y1 - y0) * y, r * u, { fond: couleur, opacite: o })),
    ]
  },
}

// ── 52. Jazz ─────────────────────────────────────────────────────────────────
const jazz: Theme = {
  id: "jazz", nom: "Jazz", ambiance: "Rétro",
  description: "Une pochette de disque des années 60 : bleu pétrole, deux disques orange dans le coin, un titre gras en bas de casse.",
  pourQui: "Clubs de jazz, caveaux, piano-bars, concerts, scènes ouvertes, bars à whisky",
  palette: { fond: "#0F4C5C", surface: "#0A3945", texte: "#FDF6E3", primaire: "#F4A259", accent: "#F4A259", discret: "#BCD3D6" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("accent", 0.046, "primaire"),
    hero: ST("titre", 0.118, "texte", { interligne: 0.96 }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("accent", 0.052, "primaire"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "bas", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.1, y: 0.06 }, decorEcran: true,
  reserve: f => ({ haut: enStory(f) ? 0.05 : 0.1 }),
  decor: (f, c) => {
    const { y0 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    // Une photo prend la place des disques.
    if (c.photo) return [D({ id: "d_filet", genre: "trait", x: c.zone.x, y: y0 + 0.012, w: c.zone.w, h: 0.004, fond: "primaire" })]
    return [
      rond("d_grand", f, X(f, 0.86), y0 + 0.04 * a, 0.2 * u, { fond: "surface" }),
      rond("d_disque", f, X(f, 0.7), y0 + 0.05 * a + 0.02, 0.085 * u, { fond: "primaire" }),
      rond("d_petit", f, X(f, 0.9), y0 + 0.17 * a + 0.02, 0.04 * u, { fond: "texte" }),
    ]
  },
}

// ── 53. Breizh ───────────────────────────────────────────────────────────────
const breizh: Theme = {
  id: "breizh", nom: "Breizh", ambiance: "Chaleureux",
  description: "Le noir et blanc d'un drapeau breton : des bandes en tête et au pied, un bleu de mer, une main qui écrit.",
  pourQui: "Crêperies, bars à cidre, tables bretonnes, festoù-noz, galettes et bolées",
  palette: { fond: "#F8F8F4", surface: "#E7E7E0", texte: "#141414", primaire: "#141414", accent: "#1B5C91", discret: "#5B5B57" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "accent"),
    hero: ST("titre", 0.104, "texte", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("corps", 0.036, "texte", { poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.036, "texte"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.12, y: 0.05 }, decorEcran: true,
  reserve: f => ({ haut: enStory(f) ? 0.05 : 0.07, bas: enStory(f) ? 0.05 : 0.07 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Quatre bandes noires en tête, quatre au pied : les neuf bandes du drapeau, coupées par la page.
    const e = 0.007 * U(f) * A(f) + 0.002, pas = e * 2
    const bandes = (p: string, y: number, sens: 1 | -1): Element[] => Array.from({ length: 4 }, (_, i) => D({ id: `d_${p}${i}`, genre: "trait", x: 0, y: y + sens * i * pas - (sens < 0 ? e : 0), w: 1, h: e, fond: "texte" }))
    return [...bandes("h", y0, 1), ...bandes("b", y1, -1)]
  },
}

// ── 54. Arcade ───────────────────────────────────────────────────────────────
const arcade: Theme = {
  id: "arcade", nom: "Arcade", ambiance: "Festif",
  description: "L'écran d'une borne d'arcade : bleu nuit, pixels turquoise et roses dans les coins, des lettres de machine.",
  pourQui: "Bars à jeux, salles d'arcade, soirées jeux vidéo, tournois, flippers, quiz",
  palette: { fond: "#101433", surface: "#1B2152", texte: "#F4F4FF", primaire: "#36E0C8", accent: "#FF5CA8", discret: "#A7ADD6" },
  polices: { titre: "spacemono", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.024, "accent", { majuscules: true, espacement: 0.14 }),
    hero: ST("titre", 0.084, "primaire", { majuscules: true, interligne: 1.04 }),
    titre: ST("titre", 0.044, "primaire", { majuscules: true }),
    cle: ST("accent", 0.034, "texte", { majuscules: true }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.021, "discret"),
    signature: ST("accent", 0.024, "accent", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "encadre", trait: "accent" },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Deux escaliers de pixels, en haut à gauche et en bas à droite.
    const u = 0.034 * U(f), uy = u * A(f), els: Element[] = []
    for (let i = 0; i < 4; i++) for (let j = 0; i + j < 4; j++) {
      const fond: Role = (i + j) % 2 === 0 ? "primaire" : "accent", opacite = 0.9 - 0.2 * (i + j)
      els.push(D({ id: `d_p${i}${j}`, genre: "pastille", x: i * u, y: y0 + j * uy, w: u * 0.86, h: uy * 0.86, fond, opacite }))
      els.push(D({ id: `d_q${i}${j}`, genre: "pastille", x: 1 - (i + 1) * u + u * 0.14, y: y1 - (j + 1) * uy + uy * 0.14, w: u * 0.86, h: uy * 0.86, fond, opacite }))
    }
    return els
  },
}

// ── 55. Barbier ──────────────────────────────────────────────────────────────
const barbier: Theme = {
  id: "barbier", nom: "Barbier", ambiance: "Rétro",
  description: "L'enseigne du barbier : un bleu ardoise, l'enseigne rayée rouge et crème sur le côté, un laiton de vieille boutique.",
  pourQui: "Barbiers, salons de tatouage, coiffeurs pour hommes, tailleurs, cordonniers",
  palette: { fond: "#1B2433", surface: "#2A3650", texte: "#F5EFE0", primaire: "#D9A441", accent: "#D4574C", discret: "#AEB6C6" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.24, poids: 600 }),
    hero: ST("titre", 0.108, "texte", { majuscules: true, interligne: 1.04 }),
    titre: ST("titre", 0.056, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("corps", 0.036, "primaire", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.18, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.16, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    // L'enseigne : une colonne de bandes rouge, crème, bleue, entre deux boules de laiton.
    const x = 0.06 * u, w = 0.036 * u, ya = y0 + 0.05 * a, yb = y1 - 0.05 * a, n = Math.max(6, Math.round((yb - ya) / (0.05 * a))), h = (yb - ya) / n
    const couleurs: Role[] = ["accent", "texte", "surface"]
    return [
      ...Array.from({ length: n }, (_, i) => D({ id: `d_b${i}`, genre: "pastille", x, y: ya + i * h, w, h: h * 1.01, fond: couleurs[i % 3] })),
      rond("d_haut", f, x + w / 2, ya, 0.026 * u, { fond: "primaire" }), rond("d_bas", f, x + w / 2, yb, 0.026 * u, { fond: "primaire" }),
    ]
  },
}

// ── 56. Forain ───────────────────────────────────────────────────────────────
const forain: Theme = {
  id: "forain", nom: "Forain", ambiance: "Festif",
  description: "Le auvent rayé d'un stand de fête : rouge et crème, des festons, un bleu marine de manège.",
  pourQui: "Kermesses, fêtes foraines, lotos, tombolas, comités des fêtes, associations",
  palette: { fond: "#FBEFD5", surface: "#F3D9A4", texte: "#1F2A44", primaire: "#BC2A1F", accent: "#BC2A1F", discret: "#5A5F70" },
  polices: { titre: "anton", corps: "dmsans", accent: "pacifico" },
  textes: {
    etiquette: ST("accent", 0.042, "primaire"),
    hero: ST("titre", 0.13, "texte", { majuscules: true, interligne: 1.0, bloc: 1.5 }),
    titre: ST("titre", 0.062, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, poids: 600 }),
    sous: ST("corps", 0.036, "primaire", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "texte", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.05 }, decorEcran: true,
  // L'auvent et ses festons font un dixième de la LARGEUR : la réserve suit le format.
  reserve: f => ({ haut: Math.min(0.13, 0.1 * A(f) + 0.02) }),
  decor: (f, c) => {
    const { y0 } = bornes(c, 0.02)
    // L'auvent : dix bandes, une sur deux rouge, chacune finie par un feston rond.
    // Sur l'écran, l'auvent aligne davantage de bandes : les festons gardent leur taille.
    const u = U(f), n = 2 * Math.round(5 / u), w = 1 / n, h = 0.05 * u * A(f) + 0.012
    return Array.from({ length: n }, (_, i) => i).flatMap(i => {
      const fond: Role = i % 2 === 0 ? "primaire" : "surface"
      return [D({ id: `d_a${i}`, genre: "pastille", x: i * w, y: y0, w: w * 1.01, h, fond }), rond(`d_f${i}`, f, (i + 0.5) * w, y0 + h, w / 2, { fond })]
    })
  },
}

export const THEMES_DE_SORTIE: readonly Theme[] = [disco, jazz, breizh, arcade, barbier, forain]
