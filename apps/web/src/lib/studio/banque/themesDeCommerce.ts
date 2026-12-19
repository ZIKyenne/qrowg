// themesDeCommerce.ts — six styles de plus dans la banque du Studio (v572).
//
// Six commerces de bouche et de quartier qui n'avaient pas le leur : le poissonnier,
// le boucher, le chocolatier, le primeur, le fleuriste, le fromager.
// Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles
// de couleur seulement, aucune voix écrite dans la couleur du fond. Module PUR.

import type { Element, Role } from "../scene"
import type { Theme } from "./composition"
import { A, X, U, D, rond, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

const enStory = (f: string) => f === "story" || f === "rappel"

// ── 75. Marée ────────────────────────────────────────────────────────────────
const maree: Theme = {
  id: "maree", nom: "Marée", ambiance: "Minimal",
  description: "L'étal du poissonnier : un bleu d'océan, trois lignes de vagues au pied de l'image, quelques bulles qui remontent.",
  pourQui: "Poissonneries, écaillers, bancs de fruits de mer, arrivages du jour, bars à huîtres",
  palette: { fond: "#0A6C8F", surface: "#085A78", texte: "#FFFFFF", primaire: "#FFE08A", accent: "#A8F0E6", discret: "#CFE6EE" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.26, poids: 600 }),
    hero: ST("titre", 0.132, "texte", { majuscules: true, interligne: 1.02 }),
    titre: ST("titre", 0.068, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    sous: ST("accent", 0.054, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.023, "primaire", { majuscules: true, espacement: 0.22, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.11, y: 0.05 }, decorEcran: true,
  reserve: f => ({ bas: enStory(f) ? 0.07 : 0.1 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    const u = U(f), a = u * A(f)
    // Sur l'écran, deux longueurs de vague bout à bout : la houle garde sa taille et va d'un bord à l'autre.
    const vague = (i: number, o: number): Element[] => f === "paysage"
      ? [0.25, 0.75].map((cx, j) => dessin(`d_v${i}${j ? "b" : ""}`, f, cx, y1 - (0.012 + i * 0.022) * a, 0.5, "vague:9", "accent", { opacite: o }))
      : [dessin(`d_v${i}`, f, 0.5, y1 - (0.012 + i * 0.022) * a, 1.04, "vague:9", "accent", { opacite: o })]
    const bulles: readonly (readonly [x: number, dy: number, r: number])[] = [[0.9, 0.05, 0.016], [0.84, 0.1, 0.009], [0.93, 0.13, 0.007]]
    return [
      ...vague(0, 0.75), ...vague(1, 0.5), ...vague(2, 0.3),
      // Une photo prend la place des bulles.
      ...(c.photo ? [] : bulles.map(([x, dy, r], i) => rond(`d_b${i}`, f, X(f, x), y0 + dy * a, r * u, { bordure: "accent", epaisseur: 0.003 * u, opacite: 0.6 }))),
    ]
  },
}

// ── 76. Boucher ──────────────────────────────────────────────────────────────
const boucher: Theme = {
  id: "boucher", nom: "Boucher", ambiance: "Chaleureux",
  description: "Le papier du boucher : un rouge franc, un vichy crème en tête, des capitales de vitrine.",
  pourQui: "Boucheries, charcuteries, rôtisseries, traiteurs, grillades et tables à viande",
  palette: { fond: "#A3121C", surface: "#8A0E17", texte: "#FFF6EC", primaire: "#FFF6EC", accent: "#FFD08A", discret: "#F3C9C4" },
  polices: { titre: "archivo", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "accent"),
    hero: ST("titre", 0.09, "texte", { majuscules: true, interligne: 1.02, bloc: 1.4 }),
    titre: ST("titre", 0.048, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "accent", { majuscules: true, poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "texte", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  // Le vichy fait deux rangs d'un seizième de la LARGEUR : la réserve suit le format.
  reserve: f => ({ haut: Math.min(0.16, (2 / 16) * A(f) + 0.025), bas: 0.03 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Sur l'écran, le vichy aligne davantage de carreaux : ils restent carrés.
    const u = U(f), n = Math.round(16 / u), w = 1 / n, h = w * A(f), els: Element[] = []
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++)
      els.push(D({ id: `d_v${r}_${i}`, genre: "pastille", x: i * w, y: y0 + r * h, w: w * 1.01, h: h * 1.01, fond: "texte", opacite: (i + r) % 2 === 0 ? 1 : 0.45 }))
    return [...els, D({ id: "d_filet", genre: "trait", x: 0.08 * u, y: y1 - 0.012, w: 1 - 0.16 * u, h: 0.003, fond: "texte", opacite: 0.7 })]
  },
}

// ── 77. Cacao ────────────────────────────────────────────────────────────────
const cacao: Theme = {
  id: "cacao", nom: "Cacao", ambiance: "Élégant",
  description: "Une tablette de chocolat : un brun profond, des carrés en relief au pied de l'image, un doré de papier d'emballage.",
  pourQui: "Chocolatiers, confiseurs, pâtissiers, salons de chocolat, coffrets de fêtes",
  palette: { fond: "#3A2015", surface: "#4E2D1E", texte: "#FBEEDD", primaire: "#E8B86A", accent: "#F0C9A0", discret: "#D4BBA6" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("accent", 0.048, "primaire"),
    hero: ST("titre", 0.108, "texte", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("accent", 0.052, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.14, y: 0.05 }, decorEcran: true,
  // Les carrés font un huitième de la LARGEUR : la réserve suit le format.
  reserve: f => ({ bas: Math.min(0.13, 0.125 * A(f) + 0.015) }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Sur l'écran, la tablette aligne davantage de carrés : ils restent carrés.
    const u = U(f), n = Math.round(8 / u), w = 1 / n, h = w * A(f)
    return [
      D({ id: "d_filet", genre: "trait", x: 0.5 - 0.3 * u, y: y0 + 0.012, w: 0.6 * u, h: 0.0018, fond: "primaire", opacite: 0.7 }),
      // Un carré de tablette : un pavé plus clair, un liseré en creux.
      ...Array.from({ length: n }, (_, i) => [
        D({ id: `d_c${i}`, genre: "pastille", x: i * w + w * 0.04, y: y1 - h * 0.96, w: w * 0.92, h: h * 0.92, fond: "surface", rayon: 0.008 * u }),
        D({ id: `d_l${i}`, genre: "cadre", x: i * w + w * 0.2, y: y1 - h * 0.8, w: w * 0.6, h: h * 0.6, bordure: "fond", epaisseur: 0.003 * u, rayon: 0.004 * u, opacite: 0.6 }),
      ]).flat(),
    ]
  },
}

// ── 78. Cagette ──────────────────────────────────────────────────────────────
const FRUITS: readonly (readonly [x: number, r: number, couleur: Role])[] = [[0.1, 0.045, "primaire"], [0.2, 0.038, "accent"], [0.3, 0.048, "texte"], [0.7, 0.04, "accent"], [0.8, 0.05, "primaire"], [0.905, 0.04, "texte"]]
const cagette: Theme = {
  id: "cagette", nom: "Cagette", ambiance: "Chaleureux",
  description: "L'étal du primeur : un vert de feuille, des fruits ronds posés sur deux lattes de cagette.",
  pourQui: "Primeurs, maraîchers, magasins de producteurs, paniers de légumes, épiceries de quartier",
  palette: { fond: "#2F7A26", surface: "#235E1C", texte: "#FFFFFF", primaire: "#FFE45C", accent: "#FFC59A", discret: "#DDF0D2" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "primaire"),
    hero: ST("titre", 0.112, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "primaire"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  reserve: f => ({ bas: Math.min(0.16, 0.14 * A(f) + 0.03) }),
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02)
    const u = U(f), latte = 0.016, haut = y1 - 2 * latte - 0.008
    return [
      // Les fruits d'abord : les lattes passent devant.
      ...FRUITS.map(([x, r, couleur], i) => rond(`d_f${i}`, f, X(f, x), haut - r * u * A(f) * 0.8, r * u, { fond: couleur })),
      D({ id: "d_latte1", genre: "pastille", x: 0.03 * u, y: haut, w: 1 - 0.06 * u, h: latte, fond: "surface", rayon: 0.003 * u }),
      D({ id: "d_latte2", genre: "pastille", x: 0.03 * u, y: haut + latte + 0.006, w: 1 - 0.06 * u, h: latte, fond: "surface", rayon: 0.003 * u }),
    ]
  },
}

// ── 79. Pétale ───────────────────────────────────────────────────────────────
// Les six sommets d'un hexagone, écrits en dur : un cosinus calculé peut différer d'un chiffre
// entre le serveur et le navigateur, et le rendu ne se raccorderait plus.
const COURONNE: readonly (readonly [dx: number, dy: number])[] = [[1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0], [-0.5, -0.866], [0.5, -0.866]]
const petale: Theme = {
  id: "petale", nom: "Pétale", ambiance: "Élégant",
  description: "Le papier du fleuriste : un rose pêche, une grande fleur dans le coin, une écriture fine pour le mot doux.",
  pourQui: "Fleuristes, bouquets, ateliers floraux, fête des mères, mariages et compositions",
  palette: { fond: "#F2D0C0", surface: "#F9E4B5", texte: "#3A1F2B", primaire: "#A3264F", accent: "#27593F", discret: "#6A4A4A" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.022, "accent", { majuscules: true, espacement: 0.26, poids: 600 }),
    hero: ST("titre", 0.132, "primaire", { interligne: 1.02 }),
    titre: ST("titre", 0.068, "primaire"),
    cle: ST("corps", 0.034, "texte", { majuscules: true, espacement: 0.1, poids: 600 }),
    sous: ST("accent", 0.054, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.023, "primaire", { majuscules: true, espacement: 0.22, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.11, y: 0.05 }, decorEcran: true,
  reserve: f => ({ bas: enStory(f) ? 0.07 : 0.1 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Une fleur : six pétales en couronne, un cœur clair.
    const fleur = (p: string, cx: number, cy: number, r: number): Element[] => [
      ...COURONNE.map(([dx, dy], i) => rond(`d_${p}p${i}`, f, cx + dx * r * 0.62, cy + dy * r * 0.62 * A(f), r * 0.42, { fond: "primaire", opacite: 0.85 })),
      rond(`d_${p}c`, f, cx, cy, r * 0.3, { fond: "surface" }),
    ]
    const u = U(f), a = u * A(f)
    return [...fleur("b", X(f, 0.93), y1 - 0.02 * a, 0.17 * u), ...(c.photo ? [] : fleur("h", X(f, 0.95), y0 + 0.03 * a, 0.07 * u))]
  },
}

// ── 80. Fromager ─────────────────────────────────────────────────────────────
const TROUS: readonly (readonly [dx: number, dy: number, r: number])[] = [[-0.08, -0.1, 0.022], [-0.02, -0.055, 0.013], [-0.11, -0.03, 0.016], [-0.045, -0.125, 0.01], [0.01, -0.105, 0.017]]
const fromager: Theme = {
  id: "fromager", nom: "Fromager", ambiance: "Chaleureux",
  description: "La vitrine du fromager : un bleu ardoise, une meule dorée et ses trous dans le coin, une écriture d'étiquette.",
  pourQui: "Fromageries, crémeries, affineurs, plateaux de fromages, soirées raclette et dégustations",
  palette: { fond: "#34506B", surface: "#2A4159", texte: "#FFF8E1", primaire: "#FFD66B", accent: "#F9B872", discret: "#D3DEE8" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "primaire"),
    hero: ST("titre", 0.108, "texte"),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.11, y: 0.05 }, decorEcran: true,
  reserve: f => ({ bas: enStory(f) ? 0.07 : 0.1 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    const u = U(f), a = u * A(f), cx = X(f, 0.93), cy = y1 - 0.02 * a
    return [
      // La barre s'aligne sur le texte ; la meule tient le coin de la page.
      D({ id: "d_barre", genre: "pastille", x: c.zone.x, y: y0 + 0.004, w: 0.12 * u, h: 0.006, fond: "primaire" }),
      rond("d_meule", f, cx, cy, 0.17 * u, { fond: "primaire" }),
      ...TROUS.map(([dx, dy, r], i) => rond(`d_t${i}`, f, cx + dx * u, cy + dy * a, r * u, { fond: "accent" })),
    ]
  },
}

export const THEMES_DE_COMMERCE: readonly Theme[] = [maree, boucher, cacao, cagette, petale, fromager]
