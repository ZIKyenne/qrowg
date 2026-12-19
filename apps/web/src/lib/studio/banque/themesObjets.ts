// themesObjets.ts — six styles de plus dans la banque du Studio (v561).
//
// Chacun part d'un OBJET que tout le monde reconnaît plutôt que d'une palette :
// le ticket de caisse, le fronton d'un cinéma, la feuille d'un jardin, la page
// d'un calepin, le plan d'une ligne de métro, le bleu d'un plan d'atelier.
// Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles
// de couleur seulement, aucune voix écrite dans la couleur du fond. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, dessin, cadre, ST, bornes, type Textes } from "./outilsDeDecor"

const enStory = (f: string) => f === "story" || f === "rappel"

// ── 39. Ticket ───────────────────────────────────────────────────────────────
const ticket: Theme = {
  id: "ticket", nom: "Ticket", ambiance: "Rétro",
  description: "Un ticket de caisse : papier blanc cassé, encre noire, des pointillés et un code-barres au pied.",
  pourQui: "Épiceries, caves, friperies, bars de quartier, ventes et promotions",
  palette: { fond: "#F7F5EE", surface: "#ECE8DC", texte: "#1B1B1B", primaire: "#1B1B1B", accent: "#B3261E", discret: "#5E5B55" },
  polices: { titre: "spacemono", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.024, "accent", { majuscules: true, espacement: 0.12 }),
    hero: ST("titre", 0.08, "texte", { majuscules: true, interligne: 1.06 }),
    titre: ST("titre", 0.042, "texte", { majuscules: true }),
    cle: ST("accent", 0.034, "accent", { majuscules: true }),
    sous: ST("corps", 0.036, "texte", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.022, "discret"),
    signature: ST("accent", 0.024, "texte", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  photoEffet: "nb",
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.13, y: 0.04 }, decorEcran: true,
  reserve: f => ({ haut: 0.02, bas: enStory(f) ? 0.07 : 0.085 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Les pointillés de découpe, en haut et au-dessus du code-barres.
    // Sur l'écran, ils vont d'un bord à l'autre : plus de tirets, à la même taille.
    const e = U(f), n = Math.round((1 - 0.16 * e) / (0.84 / 26 * e)), pas = (1 - 0.16 * e) / n
    const tirets = (p: string, y: number): Element[] => Array.from({ length: n }, (_, i) => D({ id: `d_${p}${i}`, genre: "trait", x: 0.08 * e + i * pas, y, w: pas * 0.55, h: 0.0022, fond: "texte" }))
    // Le code-barres : des barres d'épaisseurs inégales, toujours les mêmes.
    const barres = [3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3]
    const u = 0.0045 * e, hB = 0.034 * e * A(f) + 0.012, yB = y1 - hB - 0.006
    let x = 0.5 - (barres.reduce((a, b) => a + b + 1.4, 0) * u) / 2
    const code: Element[] = barres.map((b, i) => { const e = D({ id: `d_barre${i}`, genre: "trait", x, y: yB, w: b * u, h: hB, fond: "texte" }); x += (b + 1.4) * u; return e })
    return [...tirets("h", y0 + 0.008), ...tirets("b", yB - 0.014), ...code]
  },
}

// ── 40. Cinéma ───────────────────────────────────────────────────────────────
const cinema: Theme = {
  id: "cinema", nom: "Cinéma", ambiance: "Festif",
  description: "Le fronton d'un cinéma de quartier : la nuit, un cadre d'ampoules dorées, des capitales d'affiche.",
  pourQui: "Ciné-clubs, théâtres, cabarets, spectacles, soirées projection",
  palette: { fond: "#14101A", surface: "#231B2E", texte: "#FFF3D6", primaire: "#F2B84B", accent: "#FF6B6B", discret: "#B9AFC4" },
  polices: { titre: "anton", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("accent", 0.023, "accent", { majuscules: true, espacement: 0.2, poids: 600 }),
    hero: ST("titre", 0.13, "texte", { majuscules: true, interligne: 1.0, bloc: 1.5 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("corps", 0.036, "primaire", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.17, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    // Le cadre d'ampoules : une rangée par côté, espacées pareil dans les deux sens. Sur l'écran, le fronton
    // prend toute la largeur : plus d'ampoules, au même écart.
    const r = 0.011 * u, x0 = 0.075 * u, x1 = 1 - 0.075 * u, nx = Math.round((x1 - x0) / (0.85 / 12 * u)), pas = (x1 - x0) / nx
    const ya = y0 + 0.02 * u * A(f), yb = y1 - 0.02 * u * A(f), ny = Math.max(2, Math.round((yb - ya) / (pas * A(f)))), pasY = (yb - ya) / ny
    const els: Element[] = [D({ id: "d_panneau", genre: "pastille", x: x0, y: ya, w: x1 - x0, h: yb - ya, fond: "surface", opacite: 0.55 })]
    for (let i = 0; i <= nx; i++) els.push(rond(`d_ah${i}`, f, x0 + i * pas, ya, r, { fond: "primaire" }), rond(`d_ab${i}`, f, x0 + i * pas, yb, r, { fond: "primaire" }))
    for (let j = 1; j < ny; j++) els.push(rond(`d_ag${j}`, f, x0, ya + j * pasY, r, { fond: "primaire" }), rond(`d_ad${j}`, f, x1, ya + j * pasY, r, { fond: "primaire" }))
    return els
  },
}

// ── 41. Jardin ───────────────────────────────────────────────────────────────
const jardin: Theme = {
  id: "jardin", nom: "Jardin", ambiance: "Chaleureux",
  description: "Des feuilles dans les coins d'une page claire : vert profond, terre cuite, un titre posé.",
  pourQui: "Tables végétariennes, bars à salades, fleuristes, terrasses, marchés de producteurs",
  palette: { fond: "#F3F1E4", surface: "#DFE7D0", texte: "#1F3327", primaire: "#2F6B45", accent: "#A04A24", discret: "#5C6B5E" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.05, "accent"),
    hero: ST("titre", 0.104, "primaire", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("accent", 0.05, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.036, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  ecran: "surface",
  marge: { x: 0.14, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const feuille = (id: string, cx: number, cy: number, cote: number, rotation: number, o: number): Element => dessin(id, f, X(f, cx), cy, cote * u, "picto:feuille", "primaire", { rotation, opacite: o })
    return [
      // Deux bouquets, en haut à gauche et en bas à droite, qui sortent de la page.
      feuille("d_f1", 0.06, y0 + 0.05 * u * A(f), 0.26, 100, 0.5), feuille("d_f2", 0.2, y0 + 0.01, 0.16, 150, 0.32), feuille("d_f3", 0.02, y0 + 0.17 * u * A(f), 0.14, 60, 0.32),
      feuille("d_f4", 0.94, y1 - 0.05 * u * A(f), 0.26, -80, 0.5), feuille("d_f5", 0.8, y1 - 0.01, 0.16, -30, 0.32), feuille("d_f6", 0.98, y1 - 0.17 * u * A(f), 0.14, -120, 0.32),
    ]
  },
}

// ── 42. Calepin ──────────────────────────────────────────────────────────────
const calepin: Theme = {
  id: "calepin", nom: "Calepin", ambiance: "Minimal",
  description: "La page d'un carnet : des lignes, une marge rouge, trois trous, et tout écrit à la main.",
  pourQui: "Cafés, cantines, plats du jour, ateliers, petites annonces du comptoir",
  palette: { fond: "#FDFCF7", surface: "#DCE6F2", texte: "#22304A", primaire: "#22304A", accent: "#B3261E", discret: "#5F6B80" },
  polices: { titre: "caveat", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.022, "accent", { majuscules: true, espacement: 0.16, poids: 600 }),
    hero: ST("titre", 0.15, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.078, "texte"),
    cle: ST("titre", 0.06, "accent"),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.05, "texte"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  cle: { forme: "encadre", trait: "accent" },
  marge: { x: 0.11, y: 0.045 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    // Les lignes du carnet, la marge rouge, les trous de la reliure.
    const pas = 0.046 * u * A(f) + 0.012, n = Math.floor((y1 - y0 - 0.02) / pas)
    const lignes: Element[] = Array.from({ length: n }, (_, i) => D({ id: `d_l${i}`, genre: "trait", x: 0, y: y0 + 0.02 + i * pas, w: 1, h: 0.0016, fond: "surface" }))
    const trous = [0.2, 0.5, 0.8].map((t, i) => rond(`d_trou${i}`, f, 0.04 * u, y0 + (y1 - y0) * t, 0.013 * u, { fond: "surface" }))
    return [...lignes, D({ id: "d_marge", genre: "trait", x: 0.082 * u, y: y0, w: 0.0025 * u, h: y1 - y0, fond: "accent", opacite: 0.7 }), ...trous]
  },
}

// ── 43. Métro ────────────────────────────────────────────────────────────────
const metro: Theme = {
  id: "metro", nom: "Métro", ambiance: "Brut",
  description: "Le plan d'une ligne : un trait bleu, ses stations, des capitales de signalétique.",
  pourQui: "Bars de gare, tiers-lieux, friches, food courts, événements de quartier",
  palette: { fond: "#F4F4F0", surface: "#E6E6E0", texte: "#111111", primaire: "#0B4EA2", accent: "#C2261E", discret: "#55554F" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("accent", 0.023, "fond", { majuscules: true, espacement: 0.12, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 1.0, bloc: 1.4 }),
    titre: ST("titre", 0.052, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, poids: 600 }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.15, y: 0.045 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    // La ligne, à gauche, de haut en bas ; quatre stations, le terminus en plein.
    const x = 0.065 * u, e = 0.02 * u, ya = y0 + 0.03, yb = y1 - 0.03
    const stations = [0, 0.3, 0.62, 1].map((t, i) => rond(`d_station${i}`, f, x, ya + (yb - ya) * t, 0.021 * u, i === 3 ? { fond: "primaire" } : { fond: "fond", bordure: "primaire", epaisseur: 0.007 * u }))
    return [D({ id: "d_ligne", genre: "pastille", x: x - e / 2, y: ya, w: e, h: yb - ya, fond: "primaire" }), ...stations]
  },
}

// ── 44. Atelier ──────────────────────────────────────────────────────────────
const atelier: Theme = {
  id: "atelier", nom: "Atelier", ambiance: "Brut",
  description: "Un plan d'atelier : bleu de tirage, quadrillage fin, repères aux coins, un jaune de chantier.",
  pourQui: "Ateliers, tiers-lieux, cafés-vélo, makers, brasseries en travaux, ouvertures",
  palette: { fond: "#123A6B", surface: "#1A4A85", texte: "#F2F6FB", primaire: "#FFD166", accent: "#9FD3FF", discret: "#B5C7DE" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.022, "accent", { majuscules: true, espacement: 0.14 }),
    hero: ST("titre", 0.086, "texte", { majuscules: true, interligne: 1.02, bloc: 1.4 }),
    titre: ST("titre", 0.046, "texte", { majuscules: true }),
    cle: ST("accent", 0.034, "primaire", { majuscules: true }),
    sous: ST("corps", 0.036, "primaire", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.021, "discret"),
    signature: ST("accent", 0.024, "primaire", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  photoEffet: "teinte",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    // Le quadrillage : douze colonnes, des lignes au même pas ; un cadre fin et quatre repères en croix.
    const n = Math.round(12 / u), pas = 1 / n, pasY = pas * A(f)
    const els: Element[] = []
    for (let i = 1; i < n; i++) els.push(D({ id: `d_v${i}`, genre: "trait", x: i * pas, y: y0, w: 0.0012, h: y1 - y0, fond: "texte", opacite: 0.1 }))
    for (let j = 1; y0 + j * pasY < y1; j++) els.push(D({ id: `d_h${j}`, genre: "trait", x: 0, y: y0 + j * pasY, w: 1, h: 0.0012, fond: "texte", opacite: 0.1 }))
    const m = 0.05 * u, my = m * A(f), b = 0.03 * u
    const croix = (id: string, cx: number, cy: number): Element[] => [
      D({ id: `${id}h`, genre: "trait", x: cx - b / 2, y: cy, w: b, h: 0.0025, fond: "primaire" }),
      D({ id: `${id}v`, genre: "trait", x: cx, y: cy - (b / 2) * A(f), w: 0.0025, h: b * A(f), fond: "primaire" }),
    ]
    return [...els, cadre("d_cadre", m, y0 + my, y1 - my, { bordure: "texte", epaisseur: 0.002 * u, opacite: 0.5 }),
      ...croix("d_c1", m, y0 + my), ...croix("d_c2", 1 - m, y0 + my), ...croix("d_c3", m, y1 - my), ...croix("d_c4", 1 - m, y1 - my)]
  },
}

export const THEMES_OBJETS: readonly Theme[] = [ticket, cinema, jardin, calepin, metro, atelier]
