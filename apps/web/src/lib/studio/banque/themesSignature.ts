// themesSignature.ts — la collection « Signature » : huit styles de plus dans la banque du Studio (v698).
//
// Huit directions d'agence plutôt que huit décors de métier : un monogramme doré, une affiche Bauhaus,
// une risographie, un velours de bar de nuit, une affiche brutaliste, une aurore en dégradé, un terrazzo,
// une ligne claire éditoriale. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en
// rôles de couleur seulement, dans les bords ou les coins, jamais sur la photo ; aucun sinus ni cosinus
// (le serveur et le navigateur doivent tomber sur le même chiffre). Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 81. Monogramme ───────────────────────────────────────────────────────────
// Le carton d'un grand hôtel : noir chaud, or, un double filet et un losange en tête.
const monogramme: Theme = {
  id: "monogramme", nom: "Monogramme", ambiance: "Élégant",
  description: "Le carton d'un grand hôtel : un noir chaud, un double filet d'or, un losange en tête et des capitales espacées.",
  pourQui: "Hôtels, tables gastronomiques, bars de palace, soirées privées, galas",
  palette: { fond: "#0E0D0B", surface: "#1C1A16", texte: "#F4ECDC", primaire: "#D4B26A", accent: "#E9D3A0", discret: "#B5AC9A" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.029, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { majuscules: true, espacement: 0.04, interligne: 1.04 }),
    titre: ST("titre", 0.062, "texte", { majuscules: true, espacement: 0.03 }),
    cle: ST("corps", 0.038, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.052, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.031, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.3, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  filet: { couleur: "primaire", largeur: 0.12 },
  marge: { x: 0.125, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const x1 = 0.05 * u, x2 = 0.068 * u
    const els: Element[] = [
      // Le double filet : un trait fin, un second plus fin à l'intérieur.
      D({ id: "d_filet1", genre: "cadre", x: x1, y: y0, w: 1 - 2 * x1, h: y1 - y0, bordure: "primaire", epaisseur: 0.0028 * u, opacite: 0.9 }),
      D({ id: "d_filet2", genre: "cadre", x: x2, y: y0 + (x2 - x1) * A(f), w: 1 - 2 * x2, h: y1 - y0 - 2 * (x2 - x1) * A(f), bordure: "primaire", epaisseur: 0.0012 * u, opacite: 0.6 }),
      // Quatre petits losanges aux coins du filet intérieur.
      ...([[x2, y0 + (x2 - x1) * A(f)], [1 - x2, y0 + (x2 - x1) * A(f)], [x2, y1 - (x2 - x1) * A(f)], [1 - x2, y1 - (x2 - x1) * A(f)]] as const)
        .map(([x, y], i) => losange(`d_coin${i}`, f, x, y, 0.016 * u, "primaire")),
    ]
    // Le monogramme : un losange creux en tête, sauf quand le médaillon de la photo prend sa place.
    if (!c.photo) els.push(
      D({ id: "d_mono", genre: "cadre", x: 0.5 - 0.022 * u, y: y0 + 0.045 * a - 0.022 * u * A(f), w: 0.044 * u, h: 0.044 * u * A(f), bordure: "primaire", epaisseur: 0.0024 * u, rotation: 45 }),
      losange("d_mono2", f, 0.5, y0 + 0.045 * a, 0.014 * u, "primaire"),
    )
    return els
  },
}

// ── 82. Bauhaus ──────────────────────────────────────────────────────────────
// Une affiche d'école d'art : un disque rouge, une barre bleue, un demi-disque noir, sur un crème.
const bauhaus: Theme = {
  id: "bauhaus", nom: "Bauhaus", ambiance: "Minimal",
  description: "Une affiche d'école d'art : un disque rouge, une barre bleue et un demi-disque noir aux bords d'un papier crème.",
  pourQui: "Galeries, bars à cocktails design, concept stores, librairies, ateliers et expositions",
  palette: { fond: "#F1EBDD", surface: "#E3DAC6", texte: "#141414", primaire: "#B8301D", accent: "#1F4E9A", discret: "#4F4A40" },
  polices: { titre: "archivo", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.028, "accent", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 1.0 }),
    titre: ST("titre", 0.056, "texte", { majuscules: true }),
    cle: ST("accent", 0.034, "accent", { majuscules: true }),
    sous: ST("corps", 0.038, "primaire", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.16 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "texte", photo: "haut",
  cle: { forme: "plein", fond: "accent", texte: "fond" },
  miseEnPage: "ecarte",
  marge: { x: 0.14, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.01), u = U(f)
    const els: Element[] = [
      // La barre bleue, debout contre le bord gauche.
      D({ id: "d_barre", genre: "pastille", x: X(f, 0.04), y: y0 + (y1 - y0) * 0.38, w: 0.03 * u, h: (y1 - y0) * 0.44, fond: "accent" }),
      // Le disque rouge, qui sort du coin bas droit.
      rond("d_disque", f, X(f, 0.96), y1 - 0.02 * u * A(f), 0.12 * u, { fond: "primaire" }),
    ]
    // Le demi-disque noir, en tête à droite : la photo prend le haut, il s'efface.
    if (!c.photo) els.push(dessin("d_demi", f, X(f, 0.86), y0 + 0.06 * u * A(f), 0.16 * u, "forme:demi", "texte", { rotation: 180 }))
    return els
  },
}

// ── 83. Riso ─────────────────────────────────────────────────────────────────
// Une risographie : papier, rose et bleu imprimés l'un sur l'autre, la trame en points dans les coins.
const riso: Theme = {
  id: "riso", nom: "Riso", ambiance: "Festif",
  description: "Une affiche en risographie : un papier clair, un titre bleu doublé de rose décalé, une trame de points dans les coins.",
  pourQui: "Cafés-concerts, disquaires, festivals, librairies, ateliers créatifs et fanzines",
  palette: { fond: "#F6F1E7", surface: "#EADFCB", texte: "#1D2A6B", primaire: "#C2185B", accent: "#08706B", discret: "#4A4F66" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.023, "primaire", { majuscules: true, espacement: 0.12 }),
    hero: ST("titre", 0.13, "texte", { majuscules: true, interligne: 0.98, ombre: "primaire", bloc: 1.4 }),
    titre: ST("titre", 0.064, "texte", { majuscules: true }),
    cle: ST("accent", 0.034, "primaire", { majuscules: true }),
    sous: ST("corps", 0.038, "primaire", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.024, "discret"),
    signature: ST("accent", 0.023, "texte", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  photoEffet: "teinte",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = [
      // La trame : deux carrés de points, en bas à gauche (rose) et en bas à droite (bleu).
      // Dans les marges seulement (0,13 de chaque côté) : la trame ne passe jamais sous un texte.
      dessin("d_trame1", f, X(f, 0.065), y1 - 0.07 * a, 0.1 * u, "points:4x6", "primaire", { opacite: 0.55 }),
      dessin("d_trame2", f, X(f, 0.935), y1 - 0.07 * a, 0.1 * u, "points:4x6", "texte", { opacite: 0.35 }),
      // Un disque rose à demi effacé, comme une encre mal calée, sous le coin bas gauche.
      rond("d_encre", f, X(f, 0.04), y1 - 0.02 * a, 0.12 * u, { fond: "primaire", opacite: 0.16 }),
    ]
    if (!c.photo) els.push(
      dessin("d_trame3", f, X(f, 0.935), y0 + 0.07 * a, 0.1 * u, "points:4x6", "accent", { opacite: 0.45 }),
      rond("d_encre2", f, X(f, 0.96), y0 + 0.02 * a, 0.1 * u, { fond: "texte", opacite: 0.12 }),
    )
    return els
  },
}

// ── 84. Velours ──────────────────────────────────────────────────────────────
// Le rideau d'un bar de nuit : un bordeaux profond qui s'éclaire au centre, du champagne, une arche fine.
const velours: Theme = {
  id: "velours", nom: "Velours", ambiance: "Élégant",
  description: "Le rideau d'un bar de nuit : un bordeaux profond qui s'éclaire au centre, une arche fine et des lettres champagne.",
  pourQui: "Bars à vin, speakeasies, cabarets, restaurants romantiques, Saint-Valentin et soirées privées",
  palette: { fond: "#3B0A1A", surface: "#5A1428", texte: "#F8E9DE", primaire: "#E8B98A", accent: "#F2C6C2", discret: "#D9BFB6" },
  polices: { titre: "cormorant-leger", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.118, "texte", { interligne: 1.02, accentue: { police: "cormorant-i", ligne: "derniere" } }),
    titre: ST("titre", 0.064, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
    sous: ST("accent", 0.054, "accent"),
    texte: ST("corps", 0.031, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.26, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire", pilule: true },
  marge: { x: 0.15, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const x = 0.07 * u
    return [
      // La lumière : un halo plus clair au centre, qui retombe dans le bordeaux aux bords.
      D({ id: "d_halo", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "surface", degrade: { de: "surface", vers: "fond", radial: true, versOpacite: 1 } }),
      // Le miroir : un filet fin aux coins très arrondis, comme un miroir de bar.
      D({ id: "d_arche", genre: "cadre", x, y: y0, w: 1 - 2 * x, h: y1 - y0, rayon: 0.16 * u, bordure: "primaire", epaisseur: 0.0022 * u, opacite: c.photo ? 0.5 : 0.85 }),
    ]
  },
}

// ── 85. Béton ────────────────────────────────────────────────────────────────
// Une affiche brutaliste : du noir massif, une bande de titre, un rouge signal et une grille de chantier.
const beton: Theme = {
  id: "beton", nom: "Béton", ambiance: "Brut",
  description: "Une affiche brutaliste : le titre sur une bande noire, une grille de chantier, un rouge signal et des chiffres en machine à écrire.",
  pourQui: "Street food, salles de sport, friperies, skateshops, bars de quartier et soirées électro",
  palette: { fond: "#F2F2EC", surface: "#E4E4DD", texte: "#0A0A0A", primaire: "#0A0A0A", accent: "#C8231B", discret: "#45453F" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.024, "accent", { majuscules: true, espacement: 0.1 }),
    hero: ST("titre", 0.12, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.064, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "accent", { majuscules: true }),
    sous: ST("corps", 0.038, "texte", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.024, "discret"),
    signature: ST("accent", 0.023, "texte", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "texte", photo: "haut",
  photoEffet: "nb",
  bandeau: { fond: "texte", texte: "fond" },
  cle: { forme: "plein", fond: "accent", texte: "fond" },
  marge: { x: 0.1, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.01), u = U(f)
    // La grille : quatre verticales très fines, d'un bord à l'autre de la zone. Sur l'écran, autant de plus.
    const n = f === "paysage" ? 9 : 5
    const lignes: Element[] = Array.from({ length: n - 1 }, (_, i) => D({ id: `d_g${i}`, genre: "trait", x: (i + 1) / n, y: y0, w: 0.0015 * u, h: y1 - y0, fond: "texte", opacite: 0.08 }))
    return [
      ...lignes,
      // Le carré rouge, dans le coin bas droit, et un trait épais en pied.
      D({ id: "d_carre", genre: "pastille", x: X(f, 0.9), y: y1 - 0.1 * u * A(f), w: 0.1 * u, h: 0.1 * u * A(f), fond: "accent" }),
      D({ id: "d_pied", genre: "trait", x: 0, y: y1 - 0.006, w: 1, h: 0.006, fond: "texte" }),
      ...(c.photo ? [] : [D({ id: "d_tete", genre: "trait", x: 0, y: y0, w: 1, h: 0.006, fond: "texte" })]),
    ]
  },
}

// ── 86. Aurore ───────────────────────────────────────────────────────────────
// Un ciel de petit matin : un dégradé pêche et lilas, deux halos, un titre rond et doux.
const aurore: Theme = {
  id: "aurore", nom: "Aurore", ambiance: "Minimal",
  description: "Un ciel de petit matin : un dégradé pêche et lilas, deux halos de lumière, un titre rond et doux.",
  pourQui: "Instituts de beauté, studios de yoga, coffee shops, brunchs, salons de thé et bien-être",
  palette: { fond: "#FBE9E1", surface: "#E6DAF2", texte: "#2A1E3A", primaire: "#6B3FA0", accent: "#A63D39", discret: "#574B66" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.088, "texte", { interligne: 1.06 }),
    titre: ST("titre", 0.05, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.2, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "surface" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const u = U(f), a = u * A(f), { y0, y1 } = bornes(c, 0.02)
    return [
      D({ id: "d_ciel", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "fond", degrade: { de: "fond", vers: "surface", angle: 160 } }),
      // Deux halos dans les coins opposés : la lumière vient d'en haut à droite.
      rond("d_halo1", f, X(f, 0.92), y0 + 0.06 * a, 0.22 * u, { fond: "accent", opacite: 0.1 }),
      rond("d_halo2", f, X(f, 0.06), y1 - 0.06 * a, 0.26 * u, { fond: "primaire", opacite: 0.08 }),
    ]
  },
}

// ── 87. Terrazzo ─────────────────────────────────────────────────────────────
// Un sol de café italien : des éclats de couleur semés sur un crème, aux bords de l'image.
const ECLATS: readonly (readonly [x: number, y: number, c: number, r: number, role: "primaire" | "accent" | "discret" | "surface"])[] = [
  [0.05, 0.08, 0.034, 20, "primaire"], [0.13, 0.04, 0.02, 65, "accent"], [0.9, 0.05, 0.03, 35, "discret"], [0.96, 0.13, 0.022, 80, "primaire"],
  [0.04, 0.3, 0.018, 10, "surface"], [0.96, 0.4, 0.02, 50, "accent"], [0.03, 0.62, 0.026, 70, "accent"], [0.97, 0.7, 0.018, 15, "surface"],
  [0.07, 0.9, 0.03, 40, "discret"], [0.16, 0.96, 0.02, 75, "primaire"], [0.86, 0.95, 0.034, 25, "accent"], [0.95, 0.86, 0.02, 60, "primaire"],
]
const terrazzo: Theme = {
  id: "terrazzo", nom: "Terrazzo", ambiance: "Chaleureux",
  description: "Un sol de café italien : des éclats terracotta, vert d'eau et gris semés aux bords d'un crème, un titre à empattements.",
  pourQui: "Cafés, glaciers, pizzerias, épiceries italiennes, boutiques déco et salons de thé",
  palette: { fond: "#F5EFE6", surface: "#E8DCCB", texte: "#2B2420", primaire: "#A8432A", accent: "#2F6A64", discret: "#5D544C" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.028, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.11, "texte", { interligne: 1.02, accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.05, "primaire"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.034, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "macaron", fond: "primaire", texte: "fond" },
  marge: { x: 0.14, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.0), u = U(f)
    return ECLATS
      // En tête, la photo passe avant les éclats.
      .filter(([, y]) => !(c.photo && y < 0.2))
      .map(([x, y, cote, r, role], i) => D({ id: `d_e${i}`, genre: "pastille", x: X(f, x) - (cote * u) / 2, y: y0 + y * (y1 - y0) - (cote * u * A(f)) / 2, w: cote * u, h: cote * u * A(f) * 0.7, rayon: cote * u * 0.3, fond: role, rotation: r, opacite: role === "surface" ? 1 : 0.85 }))
  },
}

// ── 88. Ligne claire ─────────────────────────────────────────────────────────
// Une page de magazine : du blanc, un noir dense, un bleu franc en filet et en carré, tout à gauche.
const ligneClaire: Theme = {
  id: "ligne-claire", nom: "Ligne claire", ambiance: "Minimal",
  description: "Une page de magazine : un blanc d'atelier, un titre noir dense à gauche, un filet et un carré bleu franc.",
  pourQui: "Concept stores, agences, boutiques de créateurs, librairies, coworkings et cafés de designers",
  palette: { fond: "#F7F7F2", surface: "#E9E9E2", texte: "#111111", primaire: "#111111", accent: "#0040E0", discret: "#55554F" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.026, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.034, "accent", { poids: 600 }),
    sous: ST("corps", 0.04, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.022, "texte", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "texte", photo: "haut",
  filet: { couleur: "accent", largeur: 0.18, epaisseur: 0.008 },
  cle: { forme: "encadre", trait: "accent" },
  marge: { x: 0.14, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.01), u = U(f)
    return [
      // Le filet bleu debout contre la marge gauche, sur toute la hauteur utile.
      D({ id: "d_marge", genre: "trait", x: X(f, 0.07), y: y0 + 0.02, w: 0.006 * u, h: y1 - y0 - 0.04, fond: "accent" }),
      // Le carré bleu en pied, à droite ; un filet noir fin en tête quand la photo n'y est pas.
      D({ id: "d_carre", genre: "pastille", x: X(f, 0.88), y: y1 - 0.08 * u * A(f), w: 0.06 * u, h: 0.06 * u * A(f), fond: "accent" }),
      ...(c.photo ? [] : [D({ id: "d_tete", genre: "trait", x: X(f, 0.07), y: y0 + 0.02, w: 1 - 2 * 0.07 * u, h: 0.0016, fond: "texte" })]),
    ]
  },
}

export const THEMES_SIGNATURE: readonly Theme[] = [monogramme, bauhaus, riso, velours, beton, aurore, terrazzo, ligneClaire]
