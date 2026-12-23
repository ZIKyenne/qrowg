// themesAvantGarde.ts — la collection « Avant-garde » : huit styles de plus dans la banque du Studio (v700).
//
// Après Signature, huit directions de plus, chacune tirée d'un geste d'imprimeur ou d'affichiste : un
// éventail Art déco, un sceau vermillon, un chrome en dégradé, une serre botanique, une linogravure,
// une constellation, un sorbet pastel, un manifeste rouge. Mêmes règles que themes.ts : contrastes
// vérifiés par le banc, décors en rôles de couleur seulement, dans les bords ou les coins, jamais sur
// la photo ; aucun sinus ni cosinus (le serveur et le navigateur doivent tomber sur le même chiffre).
// Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 89. Art déco ─────────────────────────────────────────────────────────────
// Le hall d'un paquebot : un bleu de nuit, deux éventails d'or aux coins, des gradins en pied.
const artDeco: Theme = {
  id: "art-deco", nom: "Art déco", ambiance: "Élégant",
  description: "Le hall d'un paquebot : un bleu de nuit, deux éventails d'or qui s'ouvrent aux coins, des gradins dorés en pied.",
  pourQui: "Brasseries de prestige, salles de bal, hôtels, soirées années folles, théâtres et cabarets",
  palette: { fond: "#0F1B2D", surface: "#1A2A42", texte: "#F3E9D2", primaire: "#D6B25E", accent: "#E8CF96", discret: "#BDB6A6" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.108, "texte", { majuscules: true, espacement: 0.05, interligne: 1.04 }),
    titre: ST("titre", 0.062, "texte", { majuscules: true, espacement: 0.03 }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.052, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.28, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  filet: { couleur: "primaire", largeur: 0.1 },
  marge: { x: 0.13, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = [
      // Un filet d'or fin, aux coins coupés par un losange.
      D({ id: "d_cadre", genre: "cadre", x: 0.05 * u, y: y0, w: 1 - 0.1 * u, h: y1 - y0, bordure: "primaire", epaisseur: 0.0022 * u, opacite: 0.8 }),
      ...([[0.05, y0], [0.95, y0], [0.05, y1], [0.95, y1]] as const).map(([x, y], i) => losange(`d_coin${i}`, f, X(f, x), y, 0.026 * u, "primaire")),
      // Les gradins : trois traits d'or qui s'élargissent vers le pied.
      ...[0.12, 0.2, 0.28].map((l, i) => D({ id: `d_gradin${i}`, genre: "trait", x: 0.5 - l * u, y: y1 - (0.05 - i * 0.012) * a, w: 2 * l * u, h: 0.003, fond: "primaire", opacite: 0.9 - i * 0.2 })),
    ]
    // Les éventails : des rayons d'or qui s'ouvrent depuis les deux coins hauts du filet, hors de la colonne du
    // texte ; la photo prend le haut, ils s'effacent.
    if (!c.photo) els.push(
      dessin("d_eventail", f, X(f, 0.05), y0, 0.16 * u, "rayons:14", "primaire", { opacite: 0.45 }),
      dessin("d_eventail2", f, X(f, 0.95), y0, 0.16 * u, "rayons:14", "primaire", { opacite: 0.45 }),
    )
    return els
  },
}

// ── 90. Sceau ────────────────────────────────────────────────────────────────
// Une estampe : un papier de riz, une encre noire dense, un sceau vermillon en pied, un cercle d'encre.
const sceau: Theme = {
  id: "sceau", nom: "Sceau", ambiance: "Minimal",
  description: "Une estampe : un papier de riz, un titre d'encre noire, un cercle tracé d'un geste et un sceau vermillon en pied.",
  pourQui: "Restaurants japonais, maisons de thé, ramen, sushis, salons de calligraphie et épiceries fines d'Asie",
  palette: { fond: "#F4EFE4", surface: "#E8E0CF", texte: "#1A1916", primaire: "#B3261E", accent: "#1A1916", discret: "#55524B" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.03, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.06, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    sous: ST("accent", 0.048, "discret"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.3, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.14, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.01), u = U(f), a = u * A(f)
    const cote = 0.07 * u
    const els: Element[] = [
      // Le trait vertical d'un rouleau, contre la marge gauche.
      D({ id: "d_rouleau", genre: "trait", x: X(f, 0.07), y: y0 + 0.03, w: 0.003 * u, h: y1 - y0 - 0.06, fond: "texte", opacite: 0.7 }),
      // Le sceau : un carré vermillon, un filet du papier à l'intérieur.
      D({ id: "d_sceau", genre: "pastille", x: X(f, 0.9) - cote / 2, y: y1 - 0.06 * a - (cote * A(f)) / 2, w: cote, h: cote * A(f), fond: "primaire", rayon: 0.006 * u }),
      D({ id: "d_sceau2", genre: "cadre", x: X(f, 0.9) - cote * 0.36, y: y1 - 0.06 * a - cote * 0.36 * A(f), w: cote * 0.72, h: cote * 0.72 * A(f), bordure: "fond", epaisseur: 0.003 * u }),
    ]
    // Le cercle d'encre, en haut à droite : la photo prend le haut, il s'efface.
    if (!c.photo) els.push(rond("d_enso", f, X(f, 0.935), y0 + 0.05 * a, 0.065 * u, { bordure: "texte", epaisseur: 0.007 * u, opacite: 0.85 }))
    return els
  },
}

// ── 91. Chrome ───────────────────────────────────────────────────────────────
// Un flyer de l'an 2000 : un argent poli en dégradé, des étincelles, un titre large et un violet électrique.
const chrome: Theme = {
  id: "chrome", nom: "Chrome", ambiance: "Festif",
  description: "Un flyer de l'an 2000 : un argent poli en dégradé, des étincelles aux coins, un titre large et un violet électrique.",
  pourQui: "Soirées électro, clubs, boutiques de mode, salons de manucure, bubble tea et salles d'arcade",
  palette: { fond: "#E4E7EC", surface: "#C3C9D3", texte: "#14151A", primaire: "#4B2BD9", accent: "#A8106C", discret: "#40444E" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.026, "primaire", { majuscules: true, espacement: 0.08 }),
    hero: ST("titre", 0.09, "texte", { majuscules: true, interligne: 1.02 }),
    titre: ST("titre", 0.05, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "primaire", { majuscules: true }),
    sous: ST("corps", 0.04, "accent", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.12 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = [
      // L'argent : un dégradé du clair au plus sombre, en biais.
      D({ id: "d_metal", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "fond", degrade: { de: "fond", vers: "surface", angle: 135 } }),
      // Un contour en pilule autour de la zone, très fin.
      D({ id: "d_pilule", genre: "cadre", x: 0.045 * u, y: y0, w: 1 - 0.09 * u, h: y1 - y0, rayon: 0.08 * u, bordure: "texte", epaisseur: 0.0018 * u, opacite: 0.5 }),
      // Les étincelles : une grande en bas à gauche, une petite en bas à droite.
      dessin("d_etinc1", f, X(f, 0.08), y1 - 0.07 * a, 0.09 * u, "forme:etincelle", "primaire"),
      dessin("d_etinc2", f, X(f, 0.92), y1 - 0.12 * a, 0.05 * u, "forme:etincelle", "accent"),
    ]
    if (!c.photo) els.push(
      dessin("d_etinc3", f, X(f, 0.935), y0 + 0.05 * a, 0.06 * u, "forme:etincelle", "texte"),
      dessin("d_etinc4", f, X(f, 0.07), y0 + 0.08 * a, 0.035 * u, "forme:etincelle", "primaire"),
    )
    return els
  },
}

// ── 92. Botanique ────────────────────────────────────────────────────────────
// Une serre : un vert sapin, des feuilles dorées aux coins, une arche fine et un italique de jardinier.
const botanique: Theme = {
  id: "botanique", nom: "Botanique", ambiance: "Chaleureux",
  description: "Une serre au crépuscule : un vert sapin, des feuilles dorées aux coins, une arche fine et un titre en italique.",
  pourQui: "Restaurants bistronomiques, fleuristes, cafés-jardins, tables végétales, rooftops et salons de thé",
  palette: { fond: "#1E3A2C", surface: "#2B4D3B", texte: "#F2EBDA", primaire: "#E3C77E", accent: "#F2BFA8", discret: "#CBC5B2" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.108, "texte", { interligne: 1.02, accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.06, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.05, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.034, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire", pilule: true },
  marge: { x: 0.14, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const x = 0.06 * u
    const els: Element[] = [
      // L'arche : un filet fin, très arrondi en tête, droit en pied.
      D({ id: "d_arche", genre: "cadre", x, y: y0, w: 1 - 2 * x, h: y1 - y0, rayon: 0.2 * u, bordure: "primaire", epaisseur: 0.002 * u, opacite: c.photo ? 0.45 : 0.75 }),
      // Les feuilles en pied, de part et d'autre, tournées vers le centre.
      dessin("d_feuille1", f, X(f, 0.08), y1 - 0.06 * a, 0.12 * u, "picto:feuille", "primaire", { opacite: 0.8 }),
      dessin("d_feuille2", f, X(f, 0.92), y1 - 0.06 * a, 0.12 * u, "picto:feuille", "primaire", { opacite: 0.8, rotation: 90 }),
    ]
    if (!c.photo) els.push(
      dessin("d_feuille3", f, X(f, 0.1), y0 + 0.07 * a, 0.08 * u, "picto:feuille", "accent", { opacite: 0.6, rotation: -90 }),
      dessin("d_feuille4", f, X(f, 0.9), y0 + 0.07 * a, 0.08 * u, "picto:feuille", "accent", { opacite: 0.6, rotation: 180 }),
    )
    return els
  },
}

// ── 93. Lino ─────────────────────────────────────────────────────────────────
// Une linogravure : un papier bis, une encre noire épaisse, un double cadre taillé et un orange brûlé.
const lino: Theme = {
  id: "lino", nom: "Lino", ambiance: "Brut",
  description: "Une linogravure : un papier bis, un épais cadre d'encre noire, des coins orange brûlé et un titre massif.",
  pourQui: "Boulangeries artisanales, ateliers, brasseries de quartier, marchés, torréfacteurs et épiceries vrac",
  palette: { fond: "#ECE1CB", surface: "#DCCDAE", texte: "#1B1916", primaire: "#1B1916", accent: "#A63A14", discret: "#4D463C" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.026, "accent", { majuscules: true, espacement: 0.06 }),
    hero: ST("titre", 0.094, "texte", { majuscules: true, interligne: 1.0 }),
    titre: ST("titre", 0.052, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "accent", { majuscules: true }),
    sous: ST("corps", 0.04, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.12 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "texte", photo: "haut",
  photoEffet: "nb",
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.13, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.01), u = U(f), a = u * A(f)
    const x1 = 0.04 * u, x2 = 0.065 * u, dy = (x2 - x1) * A(f)
    return [
      // Le cadre taillé : un trait épais, un trait fin à l'intérieur.
      D({ id: "d_cadre1", genre: "cadre", x: x1, y: y0, w: 1 - 2 * x1, h: y1 - y0, bordure: "texte", epaisseur: 0.012 * u }),
      D({ id: "d_cadre2", genre: "cadre", x: x2, y: y0 + dy, w: 1 - 2 * x2, h: y1 - y0 - 2 * dy, bordure: "texte", epaisseur: 0.0024 * u, opacite: 0.8 }),
      // Les coins d'orange brûlé, posés sur le cadre épais.
      ...([[0.04, y0], [0.96, y0], [0.04, y1], [0.96, y1]] as const).map(([x, y], i) =>
        D({ id: `d_coin${i}`, genre: "pastille", x: X(f, x) - 0.022 * u, y: y - 0.022 * a, w: 0.044 * u, h: 0.044 * a, fond: "accent" })),
      // Une vague gravée en pied, au centre.
      ...(c.photo ? [] : [dessin("d_vague", f, 0.5, y1 - 0.035 * a, 0.16 * u, "vague:4", "texte", { opacite: 0.7 })]),
    ]
  },
}

// ── 94. Constellation ────────────────────────────────────────────────────────
// Une nuit d'observatoire : un bleu profond, des étoiles d'or et de glace semées aux bords, un titre léger.
const ETOILES: readonly (readonly [x: number, y: number, c: number, role: "primaire" | "accent" | "texte"])[] = [
  [0.07, 0.05, 0.05, "primaire"], [0.1, 0.15, 0.02, "texte"], [0.88, 0.07, 0.034, "accent"], [0.95, 0.18, 0.02, "primaire"],
  [0.05, 0.34, 0.018, "accent"], [0.95, 0.46, 0.026, "texte"], [0.04, 0.64, 0.028, "primaire"], [0.96, 0.74, 0.018, "accent"],
  [0.08, 0.92, 0.03, "accent"], [0.2, 0.97, 0.016, "primaire"], [0.84, 0.95, 0.046, "primaire"], [0.94, 0.88, 0.018, "texte"],
]
const constellation: Theme = {
  id: "constellation", nom: "Constellation", ambiance: "Élégant",
  description: "Une nuit d'observatoire : un bleu profond, des étoiles d'or et de glace semées aux bords, un titre fin et un italique.",
  pourQui: "Bars de nuit, rooftops, planétariums, soirées d'été, restaurants panoramiques et fêtes du solstice",
  palette: { fond: "#0A0F24", surface: "#17203F", texte: "#EEF0F8", primaire: "#E9C46A", accent: "#A9BDFF", discret: "#B3B8CC" },
  polices: { titre: "cormorant-leger", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.028, "accent", { majuscules: true, espacement: 0.12, poids: 600 }),
    hero: ST("titre", 0.12, "texte", { interligne: 1.02, accentue: { police: "cormorant-i", ligne: "derniere" } }),
    titre: ST("titre", 0.066, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "accent", { majuscules: true, espacement: 0.3, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire", pilule: true },
  marge: { x: 0.14, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.0), u = U(f)
    return [
      // La nuit qui s'éclaircit un peu vers le bas, comme un horizon.
      D({ id: "d_nuit", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "fond", degrade: { de: "fond", vers: "surface", angle: 180 } }),
      ...ETOILES
        // En tête, la photo passe avant les étoiles.
        .filter(([, y]) => !(c.photo && y < 0.2))
        .map(([x, y, cote, role], i) => dessin(`d_et${i}`, f, X(f, x), y0 + y * (y1 - y0), cote * u, "forme:etincelle", role, { opacite: role === "texte" ? 0.7 : 0.95 })),
    ]
  },
}

// ── 95. Sorbet ───────────────────────────────────────────────────────────────
// Une vitrine de glacier : un abricot pâle, de grandes bulles roses et menthe, un titre gras en minuscules.
const sorbet: Theme = {
  id: "sorbet", nom: "Sorbet", ambiance: "Festif",
  description: "Une vitrine de glacier : un abricot pâle, de grandes bulles rose et menthe aux coins, un titre gras et rond.",
  pourQui: "Glaciers, pâtisseries, salons de thé, goûters d'enfants, bars à jus, boutiques de bonbons et anniversaires",
  palette: { fond: "#FFF0EA", surface: "#FFD9CC", texte: "#2D1B2E", primaire: "#B4235A", accent: "#1F6E5E", discret: "#5E4A5C" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "pacifico" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("accent", 0.044, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.032, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "surface" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = [
      // Les bulles : une grande rose qui sort du coin bas gauche, une menthe en bas à droite.
      rond("d_bulle1", f, X(f, 0.02), y1 - 0.02 * a, 0.2 * u, { fond: "surface" }),
      rond("d_bulle2", f, X(f, 0.97), y1 - 0.1 * a, 0.1 * u, { fond: "primaire", opacite: 0.12 }),
      rond("d_anneau", f, X(f, 0.94), y1 - 0.02 * a, 0.06 * u, { bordure: "accent", epaisseur: 0.006 * u, opacite: 0.7 }),
    ]
    if (!c.photo) els.push(
      rond("d_bulle3", f, X(f, 0.96), y0 + 0.03 * a, 0.16 * u, { fond: "surface" }),
      rond("d_bulle4", f, X(f, 0.05), y0 + 0.08 * a, 0.06 * u, { fond: "primaire", opacite: 0.14 }),
    )
    return els
  },
}

// ── 96. Manifeste ────────────────────────────────────────────────────────────
// Une affiche d'avant-garde : un rouge plein, le titre sur une bande crème, des barres en biais.
const manifeste: Theme = {
  id: "manifeste", nom: "Manifeste", ambiance: "Brut",
  description: "Une affiche d'avant-garde : un rouge plein, le titre sur une bande crème, deux barres en biais et un disque sombre.",
  pourQui: "Salles de concert, théâtres, associations, librairies engagées, bars de quartier et soirées militantes",
  palette: { fond: "#B8231B", surface: "#7E150F", texte: "#FBF3E6", primaire: "#FBF3E6", accent: "#FFD9A8", discret: "#F8DCD3" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.026, "accent", { majuscules: true, espacement: 0.1 }),
    hero: ST("titre", 0.12, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.064, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "accent", { majuscules: true }),
    sous: ST("corps", 0.04, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "texte", photo: "haut",
  photoEffet: "nb",
  bandeau: { fond: "texte", texte: "fond" },
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.11, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.01), u = U(f), a = u * A(f)
    const els: Element[] = [
      // Deux barres sombres en biais, qui traversent le coin bas gauche.
      D({ id: "d_biais1", genre: "pastille", x: X(f, 0.0) - 0.06 * u, y: y1 - 0.05 * a, w: 0.42 * u, h: 0.03 * a, fond: "surface", rotation: -14 }),
      D({ id: "d_biais2", genre: "pastille", x: X(f, 0.0) - 0.06 * u, y: y1 - 0.0 * a, w: 0.3 * u, h: 0.016 * a, fond: "surface", rotation: -14 }),
    ]
    // Le disque sombre, qui sort du coin haut droit : la photo prend le haut, il s'efface.
    if (!c.photo) els.push(rond("d_disque", f, X(f, 0.98), y0 + 0.02 * a, 0.16 * u, { fond: "surface" }))
    return els
  },
}

export const THEMES_AVANT_GARDE: readonly Theme[] = [artDeco, sceau, chrome, botanique, lino, constellation, sorbet, manifeste]
