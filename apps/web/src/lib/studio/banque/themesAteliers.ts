// themesAteliers.ts — la collection « Ateliers » : huit styles de plus dans la banque du Studio (v707).
//
// Huit gestes d'atelier de plus : un carnet de collage scotché, une carte néo-brutaliste, une plaque de rue
// émaillée, une médaille de lauréat, des tirages instantanés, une image qui grésille, une grille de tuiles
// et des courbes de niveau. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de
// couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus
// (le serveur et le navigateur doivent tomber sur le même chiffre). Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, dessin, cadre, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 105. Scrapbook ───────────────────────────────────────────────────────────
// Un carnet de collage : une feuille posée de travers, quatre morceaux de ruban adhésif, une écriture à la main.
const scrapbook: Theme = {
  id: "scrapbook", nom: "Scrapbook", ambiance: "Chaleureux",
  description: "Un carnet de collage : une feuille posée de travers, retenue par quatre bouts de ruban adhésif, un titre écrit à la main.",
  pourQui: "Cafés-librairies, ateliers créatifs, crèches et écoles, boutiques de loisirs, goûters et fêtes de quartier",
  palette: { fond: "#E9E2D3", surface: "#FBF8F1", texte: "#2A2622", primaire: "#B5443F", accent: "#2F6E7C", discret: "#5B544B" },
  polices: { titre: "caveat", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.028, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.13, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.074, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("accent", 0.064, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.046, "accent"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.15, y: 0.07 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = 0.07 * u
    // Un bout de ruban : une bande translucide, inclinée, à cheval sur un coin de la feuille.
    const ruban = (id: string, cx: number, cy: number, r: number, role: "primaire" | "accent") =>
      D({ id, genre: "pastille", x: cx - 0.07 * u, y: cy - 0.016 * a, w: 0.14 * u, h: 0.032 * a, fond: role, opacite: 0.55, rotation: r })
    return [
      // La feuille, très légèrement de travers, posée sur le papier du fond.
      D({ id: "d_feuille", genre: "pastille", x, y: y0, w: 1 - 2 * x, h: y1 - y0, fond: "surface", rotation: -0.8 }),
      ruban("d_ruban1", x + 0.01 * u, y0 + 0.004, -38, "accent"),
      ruban("d_ruban2", 1 - x - 0.01 * u, y0 + 0.004, 36, "primaire"),
      ruban("d_ruban3", x + 0.01 * u, y1 - 0.004, 40, "primaire"),
      ruban("d_ruban4", 1 - x - 0.01 * u, y1 - 0.004, -34, "accent"),
    ]
  },
}

// ── 106. Néo-brut ────────────────────────────────────────────────────────────
// Le néo-brutalisme des écrans : une carte blanche à gros contour noir, son ombre décalée, des gommettes franches.
const neobrut: Theme = {
  id: "neobrut", nom: "Néo-brut", ambiance: "Brut",
  description: "Le néo-brutalisme des écrans : une carte blanche à gros contour noir, son ombre décalée, deux gommettes franches.",
  pourQui: "Concept stores, studios de création, coworkings, salles d'escalade, food trucks, start-up et boutiques de skate",
  palette: { fond: "#FFF1CC", surface: "#FFFFFF", texte: "#111111", primaire: "#4B2FE0", accent: "#FF5A36", discret: "#45433D" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.028, "primaire", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.088, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.05, "texte"),
    cle: ST("accent", 0.036, "texte", { majuscules: true }),
    sous: ST("corps", 0.04, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "texte", photo: "haut",
  cle: { forme: "plein", fond: "accent", texte: "texte" },
  marge: { x: 0.15, y: 0.08 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = X(f, 0.07), w = 1 - 2 * x, dx = 0.018 * u, dy = 0.018 * a
    const els: Element[] = [
      // L'ombre : un aplat noir, décalé vers le bas et la droite.
      D({ id: "d_ombre", genre: "pastille", x: x + dx, y: y0 + dy, w, h: y1 - y0, fond: "texte", rayon: 0.02 * u }),
      // La carte : blanche, cernée d'un trait noir épais.
      D({ id: "d_carte", genre: "pastille", x, y: y0, w, h: y1 - y0, fond: "surface", bordure: "texte", epaisseur: 0.007 * u, rayon: 0.02 * u }),
      // Une gommette orange à cheval sur le coin bas gauche.
      rond("d_gommette", f, x + 0.01 * u, y1 - 0.01 * a, 0.045 * u, { fond: "accent", bordure: "texte", epaisseur: 0.006 * u }),
    ]
    // Une étincelle violette au coin haut droit (la photo tient le haut).
    if (!c.photo) els.push(dessin("d_etincelle", f, x + w - 0.01 * u, y0 + 0.01 * a, 0.11 * u, "forme:etincelle", "primaire"))
    return els
  },
}

// ── 107. Plaque ──────────────────────────────────────────────────────────────
// Une plaque de rue émaillée : un bleu de cobalt, un double filet blanc aux coins arrondis, quatre rivets.
const plaque: Theme = {
  id: "plaque", nom: "Plaque", ambiance: "Rétro",
  description: "Une plaque de rue émaillée : un bleu de cobalt, un double filet blanc aux coins arrondis, quatre rivets et des capitales nettes.",
  pourQui: "Bistrots de quartier, bouquinistes, hôtels de ville, visites guidées, brocantes, boulangeries et caves à fromages",
  palette: { fond: "#1D3E8F", surface: "#27499C", texte: "#FFFFFF", primaire: "#FFFFFF", accent: "#F2D16B", discret: "#D3DCF1" },
  polices: { titre: "archivo", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.028, "accent", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.092, "texte", { majuscules: true, interligne: 1.02 }),
    titre: ST("titre", 0.054, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("corps", 0.04, "accent", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "texte", { majuscules: true, espacement: 0.2, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "accent" },
  filet: { couleur: "accent", largeur: 0.08 },
  marge: { x: 0.15, y: 0.07 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = X(f, 0.05), r = 0.035 * u
    const rivet = (id: string, cx: number, cy: number) => rond(id, f, cx, cy, 0.011 * u, { fond: "surface", bordure: "texte", epaisseur: 0.002 * u })
    const ix = x + 0.03 * u, iy0 = y0 + 0.03 * a, iy1 = y1 - 0.03 * a
    return [
      // Le bord de la plaque : un filet blanc épais, puis un filet fin en retrait.
      cadre("d_bord", x, y0, y1, { bordure: "texte", epaisseur: 0.008 * u, rayon: r }),
      cadre("d_filet", x + 0.018 * u, y0 + 0.018 * a, y1 - 0.018 * a, { bordure: "texte", epaisseur: 0.0025 * u, rayon: r * 0.7, opacite: 0.8 }),
      rivet("d_rivet1", ix + 0.005 * u, iy0 + 0.005 * a), rivet("d_rivet2", 1 - ix - 0.005 * u, iy0 + 0.005 * a),
      rivet("d_rivet3", ix + 0.005 * u, iy1 - 0.005 * a), rivet("d_rivet4", 1 - ix - 0.005 * u, iy1 - 0.005 * a),
    ]
  },
}

// ── 108. Lauréat ─────────────────────────────────────────────────────────────
// Un diplôme de concours : un bleu de nuit, une médaille d'or à rubans en tête, deux branches de laurier en pied.
const laureat: Theme = {
  id: "laureat", nom: "Lauréat", ambiance: "Élégant",
  description: "Un diplôme de concours : un bleu de nuit, une médaille d'or à rubans en tête, deux branches de laurier en pied.",
  pourQui: "Concours, remises de prix, meilleurs ouvriers, boulangeries primées, tournois, anniversaires de maison et galas",
  palette: { fond: "#121F42", surface: "#1D2E52", texte: "#F5EFE0", primaire: "#D9A93F", accent: "#E8D29B", discret: "#BBB6A8" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.11, "texte", { majuscules: true, espacement: 0.03, interligne: 1.04 }),
    titre: ST("titre", 0.062, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.054, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.24, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  filet: { couleur: "primaire", largeur: 0.1 },
  marge: { x: 0.14, y: 0.06 },
  // La médaille tient la tête : le texte commence sous ses rubans (en story, elle vit sous le bandeau d'Instagram).
  reserve: f => (f === "story" || f === "rappel" ? {} : { haut: 0.07 * A(f) }),
  decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = [
      // Un double filet d'or autour de la zone.
      D({ id: "d_cadre", genre: "cadre", x: 0.05 * u, y: y0, w: 1 - 0.1 * u, h: y1 - y0, bordure: "primaire", epaisseur: 0.0024 * u, opacite: 0.85 }),
      // Le laurier : deux feuilles de chaque côté du pied, tournées vers le centre.
      dessin("d_laurier1", f, X(f, 0.09), y1 - 0.05 * a, 0.1 * u, "picto:feuille", "primaire", { rotation: -20 }),
      dessin("d_laurier2", f, X(f, 0.91), y1 - 0.05 * a, 0.1 * u, "picto:feuille", "primaire", { rotation: 110 }),
    ]
    // La médaille en tête, à cheval sur le filet : la photo prend sa place.
    if (!c.photo) {
      const r = 0.045 * u
      els.push(
        D({ id: "d_ruban1", genre: "pastille", x: 0.5 - 0.034 * u, y: y0 + 0.01 * a, w: 0.026 * u, h: 0.06 * a, fond: "accent", rotation: 18 }),
        D({ id: "d_ruban2", genre: "pastille", x: 0.5 + 0.008 * u, y: y0 + 0.01 * a, w: 0.026 * u, h: 0.06 * a, fond: "primaire", rotation: -18 }),
        rond("d_medaille", f, 0.5, y0, r, { fond: "primaire" }),
        rond("d_medaille2", f, 0.5, y0, r * 0.7, { bordure: "fond", epaisseur: 0.003 * u }),
        dessin("d_etoile", f, 0.5, y0, r * 0.9, "picto:etoile", "fond"),
      )
    }
    return els
  },
}

// ── 109. Instantané ──────────────────────────────────────────────────────────
// Des tirages instantanés : deux cadres blancs posés de travers aux coins, un ruban adhésif, un titre franc.
const instantane: Theme = {
  id: "instantane", nom: "Instantané", ambiance: "Festif",
  description: "Des tirages instantanés : deux cadres blancs posés de travers aux coins, un ruban adhésif, un titre franc et une écriture à la main.",
  pourQui: "Photographes, anniversaires, mariages, soirées entre amis, salons de thé, boutiques de souvenirs et cafés de plage",
  palette: { fond: "#E6E2DB", surface: "#FFFFFF", texte: "#222222", primaire: "#B53A26", accent: "#24617F", discret: "#4F4B45" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.028, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("accent", 0.062, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.044, "accent"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "texte", texte: "surface" },
  marge: { x: 0.15, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    // Un tirage : un cadre blanc à la marge basse plus large, une image grise dedans, posé de travers.
    const tirage = (id: string, cx: number, cy: number, r: number): Element[] => {
      const w = 0.16 * u, h = 0.19 * a
      return [
        D({ id, genre: "pastille", x: cx - w / 2, y: cy - h / 2, w, h, fond: "surface", rotation: r, rayon: 0.004 * u }),
        D({ id: `${id}_img`, genre: "pastille", x: cx - w * 0.42, y: cy - h * 0.44, w: w * 0.84, h: h * 0.68, fond: "accent", opacite: 0.3, rotation: r }),
      ]
    }
    const els: Element[] = [...tirage("d_t1", X(f, 0.075), y1 - 0.1 * a, 12)]
    if (!c.photo) els.push(
      ...tirage("d_t2", X(f, 0.925), y0 + 0.1 * a, -9),
      D({ id: "d_scotch", genre: "pastille", x: X(f, 0.925) - 0.05 * u, y: y0 + 0.003 * a, w: 0.1 * u, h: 0.025 * a, fond: "primaire", opacite: 0.5, rotation: -10 }),
    )
    return els
  },
}

// ── 110. Glitch ──────────────────────────────────────────────────────────────
// Une image qui grésille : du noir, un titre doublé de magenta, des blocs cyan et magenta décalés dans les marges.
const BLOCS: readonly (readonly [x: number, y: number, w: number, h: number, role: "primaire" | "accent" | "texte"])[] = [
  [0.0, 0.06, 0.1, 0.012, "primaire"], [0.02, 0.09, 0.05, 0.008, "accent"], [0.9, 0.12, 0.1, 0.01, "accent"], [0.94, 0.15, 0.06, 0.006, "texte"],
  [0.0, 0.42, 0.06, 0.01, "accent"], [0.95, 0.55, 0.05, 0.012, "primaire"],
  [0.0, 0.86, 0.08, 0.01, "texte"], [0.03, 0.9, 0.09, 0.014, "primaire"], [0.88, 0.88, 0.12, 0.01, "accent"], [0.92, 0.92, 0.08, 0.008, "primaire"],
]
const glitch: Theme = {
  id: "glitch", nom: "Glitch", ambiance: "Festif",
  description: "Une image qui grésille : un noir profond, un titre doublé de magenta, des blocs cyan et magenta décalés dans les marges.",
  pourQui: "Clubs électro, salles d'arcade, boutiques de jeux vidéo, studios de son, soirées techno et festivals numériques",
  palette: { fond: "#0A0A0C", surface: "#17171C", texte: "#F5F5F7", primaire: "#00E1F0", accent: "#FF3D93", discret: "#B8B8C0" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.028, "primaire", { majuscules: true, espacement: 0.05 }),
    hero: ST("titre", 0.094, "texte", { majuscules: true, interligne: 1.0, ombre: "accent" }),
    titre: ST("titre", 0.052, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "primaire", { majuscules: true }),
    sous: ST("corps", 0.04, "accent", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  photoEffet: "nb",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.13, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.0), u = U(f), h = y1 - y0
    return BLOCS
      .filter(([, y]) => !(c.photo && y < 0.2))
      .map(([x, y, w, hh, role], i) => D({ id: `d_b${i}`, genre: "pastille", x: x < 0.5 ? X(f, x) : X(f, x + w) - w * u, y: y0 + y * h, w: w * u, h: hh * h, fond: role, opacite: role === "texte" ? 0.6 : 0.9 }))
  },
}

// ── 111. Bento ───────────────────────────────────────────────────────────────
// Une grille de tuiles arrondies : la grande tuile blanche porte l'annonce, trois petites la suivent en pied.
const bento: Theme = {
  id: "bento", nom: "Bento", ambiance: "Minimal",
  ecranEnDeux: false, // v725 : les tuiles du bas appartiennent à la carte, elles ne se recopient pas d'un panneau à l'autre
  description: "Une grille de tuiles arrondies, comme un écran bien rangé : la grande tuile blanche porte l'annonce, trois petites la suivent en pied.",
  pourQui: "Boutiques en ligne, cantines du midi, salles de sport, coworkings, opticiens, magasins high-tech et pharmacies",
  palette: { fond: "#ECEAE4", surface: "#FFFFFF", texte: "#17171A", primaire: "#3048C9", accent: "#F2A516", discret: "#55555C" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.094, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("corps", 0.04, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.024, "discret", { poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.14, y: 0.07 },
  // Les trois petites tuiles tiennent le pied : le texte s'arrête au-dessus (en story, elles vivent sous le bandeau).
  reserve: f => (f === "story" || f === "rappel" ? {} : { bas: 0.12 * A(f) + 0.02 }),
  decorEcran: true,
  decor: (f, c) => {
    const u = U(f), a = u * A(f), x = X(f, 0.06), w = 1 - 2 * x, g = 0.02 * u
    const yC0 = Math.max(0.02, c.zone.y - 0.035), yC1 = Math.min(0.97, c.zone.y + c.zone.h + 0.035)
    const els: Element[] = [D({ id: "d_tuile", genre: "pastille", x, y: yC0, w, h: yC1 - yC0, fond: "surface", rayon: 0.04 * u })]
    const hT = Math.min(0.11 * a, 0.985 - yC1 - g * A(f))
    if (hT > 0.04 * a) {
      const yT = yC1 + g * A(f), wP = (w - 2 * g) / 4
      els.push(
        D({ id: "d_t1", genre: "pastille", x, y: yT, w: wP, h: hT, fond: "primaire", rayon: 0.03 * u }),
        dessin("d_t1_picto", f, x + wP / 2, yT + hT / 2, Math.min(wP, hT / A(f)) * 0.5, "picto:etoile", "surface"),
        D({ id: "d_t2", genre: "pastille", x: x + wP + g, y: yT, w: 2 * wP, h: hT, fond: "accent", rayon: 0.03 * u }),
        D({ id: "d_t3", genre: "pastille", x: x + 3 * wP + 2 * g, y: yT, w: wP, h: hT, fond: "texte", rayon: 0.03 * u }),
        dessin("d_t3_picto", f, x + 3.5 * wP + 2 * g, yT + hT / 2, Math.min(wP, hT / A(f)) * 0.5, "picto:coeur", "surface"),
      )
    }
    return els
  },
}

// ── 112. Relief ──────────────────────────────────────────────────────────────
// Une carte de randonnée : un vert sauge pâle, des courbes de niveau dans deux coins, un point coté rouille.
const COURBES = [0.05, 0.09, 0.13, 0.17, 0.21] as const
const relief: Theme = {
  id: "relief", nom: "Relief", ambiance: "Minimal",
  description: "Une carte de randonnée : un vert sauge pâle, des courbes de niveau qui montent dans deux coins, un point coté rouille.",
  pourQui: "Randonnées, refuges, magasins de plein air, offices de tourisme, trails, vélo et gîtes de campagne",
  palette: { fond: "#E6ECE2", surface: "#D3DDCD", texte: "#1B2A21", primaire: "#2C5A43", accent: "#A84B24", discret: "#475850" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.026, "accent", { majuscules: true, espacement: 0.06 }),
    hero: ST("titre", 0.1, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("accent", 0.034, "primaire", { majuscules: true }),
    sous: ST("corps", 0.04, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.14, y: 0.07 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    // Les courbes : des anneaux de plus en plus grands, chacun un peu décalé, comme une pente qui s'adoucit.
    const bas = COURBES.map((r, i) => rond(`d_cb${i}`, f, X(f, 0.0) + i * 0.008 * u, Math.min(1, y1 + 0.02 * a) - i * 0.006 * a, r * u, { bordure: "primaire", epaisseur: 0.0022 * u, opacite: 0.55 - i * 0.07 }))
    const haut = c.photo ? [] : COURBES.slice(0, 3).map((r, i) => rond(`d_ch${i}`, f, X(f, 1.0) - i * 0.01 * u, Math.max(0, y0 - 0.02 * a) + i * 0.005 * a, r * u, { bordure: "accent", epaisseur: 0.0022 * u, opacite: 0.5 - i * 0.07 }))
    return [
      ...bas, ...haut,
      // Le point coté : un petit disque rouille cerclé, en marge.
      rond("d_point", f, X(f, 0.93), y1 - 0.04 * a, 0.012 * u, { fond: "accent" }),
      rond("d_point2", f, X(f, 0.93), y1 - 0.04 * a, 0.022 * u, { bordure: "accent", epaisseur: 0.002 * u }),
    ]
  },
}

export const THEMES_ATELIERS: readonly Theme[] = [scrapbook, neobrut, plaque, laureat, instantane, glitch, bento, relief]
