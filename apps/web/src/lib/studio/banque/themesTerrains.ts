// themesTerrains.ts — la collection « Terrains » : huit styles de plus dans la banque du Studio (v750).
//
// Huit lieux où l'on joue, où l'on mesure, où l'on paie : un drapeau à damier de circuit, un plan d'architecte,
// un ticket de caisse, une grille de barbecue, un green de golf, un court en terre battue, une table de casino et
// un bassin de piscine. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur
// seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, cadre, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 137. Paddock ─────────────────────────────────────────────────────────────
// Un circuit : un noir d'asphalte, le drapeau à damier en tête et au pied, un filet rouge de vibreur.
const paddock: Theme = {
  id: "paddock", nom: "Paddock", ambiance: "Brut",
  description: "Un circuit : un noir d'asphalte, le drapeau à damier en tête et au pied, un filet rouge de vibreur, de hautes capitales.",
  pourQui: "Karting, circuits et sports mécaniques, garages et concessions, clubs de moto, retransmissions de Grand Prix",
  palette: { fond: "#141414", surface: "#242424", texte: "#F5F5F0", primaire: "#FF5A47", accent: "#F5F5F0", discret: "#BEBEB6" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.03, "primaire", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.118, "texte", { majuscules: true, interligne: 0.96 }),
    titre: ST("titre", 0.066, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.11 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le damier : deux rangées de cases blanches en quinconce, puis le filet rouge du vibreur.
    const cote = 0.04 * u, h = cote * A(f), n = Math.ceil(1 / cote)
    const damier = (id: string, y: number, filetEnDessous: boolean) => {
      for (let r = 0; r < 2; r++) for (let k = r % 2; k < n; k += 2) els.push(D({ id: `${id}_${r}_${k}`, genre: "pastille", x: k * cote, y: y + r * h, w: cote, h, fond: "accent" }))
      els.push(D({ id: `${id}_v`, genre: "pastille", x: 0, y: filetEnDessous ? y + 2 * h + 0.006 * a : y - 0.012 * a, w: 1, h: 0.006 * a, fond: "primaire" }))
    }
    if (!c.photo) damier("d_dH", y0, true)
    damier("d_dB", y1 - 2 * h, false)
    return els
  },
}

// ── 138. Plan ────────────────────────────────────────────────────────────────
// Un tirage d'architecte : un bleu de plan, des cotes fléchées le long des bords, le cartouche au pied.
const plan: Theme = {
  id: "plan", nom: "Plan", ambiance: "Minimal",
  description: "Un tirage d'architecte : un bleu de plan, des lignes de cote le long des bords, des repères d'angle, le cartouche au pied.",
  pourQui: "Architectes, bureaux d'études, géomètres, agences immobilières, salons de l'habitat et écoles d'ingénieurs",
  palette: { fond: "#1D4B87", surface: "#235796", texte: "#F3F7FC", primaire: "#BFDFFF", accent: "#FFD166", discret: "#CADBEF" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.029, "accent", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.096, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "accent", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "accent" },
  marge: { x: 0.12, y: 0.085 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const e = 0.0025, t = 0.014 * u
    const els: Element[] = [cadre("d_bord", X(f, 0.035), y0, y1, { bordure: "primaire", epaisseur: 0.002 * u, opacite: 0.7 })]
    // La cote verticale, le long du bord gauche : un trait, deux butées, une graduation au milieu.
    const xc = X(f, 0.075)
    els.push(
      D({ id: "d_coteV", genre: "trait", x: xc - e / 2, y: y0 + 0.05 * a, w: e, h: y1 - y0 - 0.1 * a, fond: "primaire" }),
      D({ id: "d_coteV1", genre: "trait", x: xc - t / 2, y: y0 + 0.05 * a, w: t, h: e, fond: "primaire" }),
      D({ id: "d_coteV2", genre: "trait", x: xc - t / 2, y: y1 - 0.05 * a, w: t, h: e, fond: "primaire" }),
      D({ id: "d_coteVm", genre: "trait", x: xc - t * 0.3, y: (y0 + y1) / 2, w: t * 0.6, h: e, fond: "accent" }),
    )
    // La cote horizontale, en tête (absente avec une photo).
    if (!c.photo) {
      const yc = y0 + 0.035 * a, xa = X(f, 0.12), xb = X(f, 0.88)
      els.push(
        D({ id: "d_coteH", genre: "trait", x: xa, y: yc, w: xb - xa, h: e, fond: "primaire" }),
        D({ id: "d_coteH1", genre: "trait", x: xa, y: yc - t * A(f) / 2, w: e, h: t * A(f), fond: "primaire" }),
        D({ id: "d_coteH2", genre: "trait", x: xb - e, y: yc - t * A(f) / 2, w: e, h: t * A(f), fond: "primaire" }),
      )
    }
    // Le cartouche, au pied à droite : un rectangle, deux lignes, une case jaune.
    const wC = 0.26 * u, hC = 0.05 * a, xC = X(f, 0.965) - wC, yC = y1 - hC - 0.012 * a
    els.push(
      D({ id: "d_cartouche", genre: "cadre", x: xC, y: yC, w: wC, h: hC, bordure: "primaire", epaisseur: 0.002 * u }),
      D({ id: "d_cartL1", genre: "trait", x: xC, y: yC + hC / 2, w: wC, h: e, fond: "primaire", opacite: 0.8 }),
      D({ id: "d_cartL2", genre: "trait", x: xC + wC * 0.62, y: yC, w: e, h: hC, fond: "primaire", opacite: 0.8 }),
      D({ id: "d_cartCase", genre: "pastille", x: xC + wC * 0.7, y: yC + hC * 0.62, w: wC * 0.22, h: hC * 0.22, fond: "accent" }),
    )
    return els
  },
}

// ── 139. Reçu ────────────────────────────────────────────────────────────────
// Un ticket de caisse : un papier thermique, des bords perforés, des tirets de séparation, le code-barres au pied.
const recu: Theme = {
  id: "recu", nom: "Reçu", ambiance: "Minimal",
  description: "Un ticket de caisse : un papier thermique, des bords perforés en tête et au pied, des tirets, un code-barres pour finir.",
  pourQui: "Supérettes et commerces de proximité, tabacs-presse, boutiques de seconde main, cartes de fidélité et promotions",
  palette: { fond: "#F6F3EA", surface: "#E3DFD3", texte: "#1B1B1B", primaire: "#1B1B1B", accent: "#C8102E", discret: "#55534D" },
  polices: { titre: "spacemono", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.03, "accent", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.094, "texte", { majuscules: true, interligne: 1.0 }),
    titre: ST("titre", 0.056, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "texte"),
    sous: ST("corps", 0.04, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.04 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "texte" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les perforations : une rangée de losanges gris à cheval sur le bord du papier.
    const pas = 0.04 * u, n = Math.ceil(1 / pas) + 1, cote = 0.022 * u
    for (let k = 0; k < n; k++) {
      const x = k * pas
      if (!c.photo) els.push(D({ id: `d_pH${k}`, genre: "pastille", x: x - cote / 2, y: -cote * A(f) / 2, w: cote, h: cote * A(f), fond: "surface", rotation: 45 }))
      els.push(D({ id: `d_pB${k}`, genre: "pastille", x: x - cote / 2, y: 1 - cote * A(f) / 2, w: cote, h: cote * A(f), fond: "surface", rotation: 45 }))
    }
    // Les tirets de séparation, en tête et au-dessus du code-barres.
    const tirets = (id: string, y: number) => {
      const xa = X(f, 0.1), xb = X(f, 0.9), m = f === "paysage" ? 44 : 26, p = (xb - xa) / m
      for (let k = 0; k < m; k++) els.push(D({ id: `${id}${k}`, genre: "trait", x: xa + k * p, y, w: p * 0.5, h: 0.0025, fond: "discret" }))
    }
    if (!c.photo) tirets("d_tH", y0 + 0.02 * a)
    // Le code-barres : des barres d'épaisseurs mêlées, toujours dans le même ordre.
    const motif = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 2, 2]
    const wB = 0.42 * u, unite = wB / motif.reduce((s, x) => s + x + 1.5, 0), hB = 0.045 * a
    let x = 0.5 - wB / 2
    const yB = y1 - hB - 0.01 * a
    tirets("d_tB", yB - 0.018 * a)
    motif.forEach((m, k) => { els.push(D({ id: `d_code${k}`, genre: "pastille", x, y: yB, w: m * unite, h: hB, fond: "texte" })); x += (m + 1.5) * unite })
    return els
  },
}

// ── 140. Braise ──────────────────────────────────────────────────────────────
// Une grille de barbecue : un noir de charbon, les barreaux de la grille au pied, des braises orange.
const braise: Theme = {
  id: "braise", nom: "Braise", ambiance: "Chaleureux",
  description: "Une grille de barbecue : un noir de charbon, les barreaux de fonte au pied, des braises orange qui rougeoient dans les coins.",
  pourQui: "Grills et steakhouses, barbecues et smokehouses, braseros de terrasse, food trucks de viande, soirées grillades",
  palette: { fond: "#17120F", surface: "#241C17", texte: "#F7EEE3", primaire: "#FF8B3D", accent: "#D2401F", discret: "#C2B4A4" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.062, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.14, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les barreaux : des barres arrondies, de bord à bord, posées sur deux traverses.
    const grille = (id: string, y: number, n: number) => {
      const h = 0.007 * a, ecart = 0.017 * a
      for (let k = 0; k < n; k++) els.push(D({ id: `${id}${k}`, genre: "pastille", x: X(f, 0.04), y: y + k * ecart, w: X(f, 0.96) - X(f, 0.04), h, fond: "surface", rayon: h / 2, bordure: "discret", epaisseur: 0.0012 * u }))
    }
    if (!c.photo) grille("d_gH", y0 + 0.005 * a, 2)
    grille("d_gB", y1 - 0.06 * a, 4)
    // Les braises : des points orange et rouges, groupés dans les deux coins du bas.
    const braises: [number, number, number, "primaire" | "accent"][] = [[0.07, 0.022, 0.012, "primaire"], [0.11, 0.012, 0.008, "accent"], [0.05, 0.002, 0.007, "accent"], [0.93, 0.02, 0.011, "accent"], [0.89, 0.008, 0.008, "primaire"], [0.95, 0.0, 0.006, "primaire"]]
    braises.forEach(([x, dy, r, fond], k) => els.push(rond(`d_br${k}`, f, X(f, x), y1 - 0.085 * a - dy * a, r * u, { fond })))
    return els
  },
}

// ── 141. Green ───────────────────────────────────────────────────────────────
// Un green de golf : un vert tondu, le drapeau jaune planté dans son trou, la balle et son chemin pointillé.
const green: Theme = {
  id: "green", nom: "Green", ambiance: "Élégant",
  description: "Un green de golf : un vert tondu de près, le drapeau jaune planté dans son trou, la balle et le chemin pointillé du putt.",
  pourQui: "Golfs et practices, mini-golfs, clubs-houses, tournois d'entreprise, boutiques de sport et bars de club",
  palette: { fond: "#1E4F34", surface: "#286142", texte: "#F7F3E6", primaire: "#F3D262", accent: "#F7F3E6", discret: "#CFE0CF" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.052, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les bandes de tonte, en tête et au pied seulement : le texte reste sur un vert uni.
    const n = f === "paysage" ? 16 : 9, pas = 1 / n, hT = 0.05 * a
    for (let k = 0; k < n; k += 2) {
      if (!c.photo) els.push(D({ id: `d_tH${k}`, genre: "pastille", x: k * pas, y: 0, w: pas, h: y0 + hT, fond: "surface" }))
      els.push(D({ id: `d_tB${k}`, genre: "pastille", x: k * pas, y: y1 - hT, w: pas, h: 1 - y1 + hT, fond: "surface" }))
    }
    // Le trou et son drapeau, dans le coin bas droit ; la balle au coin bas gauche, le putt entre les deux.
    const xT = X(f, 0.86), yT = y1 - 0.025 * a
    els.push(
      D({ id: "d_trou", genre: "cadre", x: xT - 0.03 * u, y: yT - 0.01 * a, w: 0.06 * u, h: 0.02 * a, rayon: 0.03 * u, fond: "fond", bordure: "discret", epaisseur: 0.0015 * u }),
      D({ id: "d_mat", genre: "trait", x: xT - 0.002 * u, y: yT - 0.13 * a, w: 0.004 * u, h: 0.13 * a, fond: "accent" }),
      D({ id: "d_drapeau", genre: "pastille", x: xT + 0.002 * u, y: yT - 0.13 * a, w: 0.07 * u, h: 0.04 * a, fond: "primaire" }),
      rond("d_balle", f, X(f, 0.14), yT, 0.014 * u, { fond: "accent" }),
    )
    const xa = X(f, 0.17), xb = xT - 0.045 * u, m = 12, p = (xb - xa) / m
    for (let k = 0; k < m; k++) els.push(rond(`d_putt${k}`, f, xa + (k + 0.5) * p, yT, 0.0035 * u, { fond: "discret", opacite: 0.8 }))
    return els
  },
}

// ── 142. Terre battue ────────────────────────────────────────────────────────
// Un court en terre battue : une brique pilée, les lignes blanches du court, une balle jaune au filet.
const terre: Theme = {
  id: "terre-battue", nom: "Terre battue", ambiance: "Chaleureux",
  description: "Un court en terre battue : une brique pilée, les lignes blanches du court tout autour, une balle jaune qui file au coin.",
  pourQui: "Clubs de tennis et de padel, squash et badminton, tournois de printemps, boutiques de raquettes et bars de club",
  palette: { fond: "#A8432A", surface: "#B44D32", texte: "#FFFFFF", primaire: "#FFF1E4", accent: "#DDE53F", discret: "#FBE6D8" },
  polices: { titre: "anton", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.114, "texte", { majuscules: true, interligne: 0.96 }),
    titre: ST("titre", 0.064, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const e = 0.006 * u
    // Les lignes du court : le grand rectangle, le couloir de double à gauche et à droite.
    const els: Element[] = [
      cadre("d_court", X(f, 0.04), y0, y1, { bordure: "texte", epaisseur: e }),
      D({ id: "d_coulG", genre: "pastille", x: X(f, 0.09), y: y0, w: e, h: y1 - y0, fond: "texte" }),
      D({ id: "d_coulD", genre: "pastille", x: X(f, 0.91) - e, y: y0, w: e, h: y1 - y0, fond: "texte" }),
    ]
    // Les marques centrales de la ligne de fond, en tête et au pied.
    const m = 0.03 * a
    if (!c.photo) els.push(D({ id: "d_marqueH", genre: "pastille", x: 0.5 - e / 2, y: y0, w: e, h: m, fond: "texte" }))
    els.push(D({ id: "d_marqueB", genre: "pastille", x: 0.5 - e / 2, y: y1 - m, w: e, h: m, fond: "texte" }))
    // La balle, au coin bas droit, entre le couloir et le bord.
    els.push(rond("d_balle", f, X(f, 0.955), y1 - 0.06 * a, 0.022 * u, { fond: "accent" }))
    return els
  },
}

// ── 143. Casino ──────────────────────────────────────────────────────────────
// Une table de jeu : un feutre vert sombre, un double filet or tout autour, des jetons rouges empilés dans un coin.
const casino: Theme = {
  id: "casino", nom: "Casino", ambiance: "Élégant",
  description: "Une table de jeu : un feutre vert sombre, un double filet or tout autour, des jetons rouges empilés dans le coin.",
  pourQui: "Casinos et salles de jeux, soirées poker, clubs de belote, bars à cocktails chics, réveillons et soirées à thème",
  palette: { fond: "#0D3A2D", surface: "#13493A", texte: "#F6F1E1", primaire: "#E5C36E", accent: "#C8102E", discret: "#C8D6C6" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
    hero: ST("titre", 0.11, "texte", { interligne: 0.98, poids: 600 }),
    titre: ST("titre", 0.064, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = X(f, 0.04)
    const els: Element[] = [
      cadre("d_filet1", x, y0, y1, { bordure: "primaire", epaisseur: 0.004 * u, rayon: 0.03 * u }),
      cadre("d_filet2", x + 0.012 * u, y0 + 0.012 * a, y1 - 0.012 * a, { bordure: "primaire", epaisseur: 0.0015 * u, rayon: 0.022 * u }),
    ]
    // Un jeton : un disque rouge, ses huit encoches crème au bord, un cœur rouge cerclé d'or.
    const jeton = (id: string, cx: number, cy: number, r: number) => els.push(
      rond(`${id}_a`, f, cx, cy, r, { fond: "accent" }),
      dessin(`${id}_b`, f, cx, cy, 2 * r * 0.98, "rayons:8", "texte"),
      rond(`${id}_c`, f, cx, cy, r * 0.72, { fond: "accent" }),
      rond(`${id}_d`, f, cx, cy, r * 0.56, { fond: "accent", bordure: "primaire", epaisseur: 0.002 * u }),
    )
    jeton("d_j1", X(f, 0.13), y1 - 0.075 * a, 0.045 * u)
    jeton("d_j2", X(f, 0.2), y1 - 0.06 * a, 0.035 * u)
    if (!c.photo) jeton("d_j3", X(f, 0.87), y0 + 0.07 * a, 0.035 * u)
    return els
  },
}

// ── 144. Piscine ─────────────────────────────────────────────────────────────
// Un bassin : un bleu profond, deux lignes d'eau de flotteurs rouges et blancs, la ligne de fond au centre.
const piscine: Theme = {
  id: "piscine", nom: "Piscine", ambiance: "Minimal",
  description: "Un bassin : un bleu profond, deux lignes d'eau de flotteurs rouges, jaunes et blancs en tête et au pied, un carrelage au bord.",
  pourQui: "Piscines et centres aquatiques, écoles de natation, aquagym, clubs de plongée, bars de piscine et hôtels",
  palette: { fond: "#0B6A9E", surface: "#0E77AF", texte: "#FFFFFF", primaire: "#FFEB7A", accent: "#E63946", discret: "#D8EDF8" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "dmsans" },
  echelle: 0.94,
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.088, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.052, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.14, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le carrelage du bord : des carreaux clairs le long des deux côtés.
    const cote = 0.03 * u, hC = cote * A(f), nV = Math.ceil(1 / hC)
    for (let k = 0; k < nV; k += 2) {
      els.push(D({ id: `d_cG${k}`, genre: "pastille", x: 0, y: k * hC, w: cote, h: hC, fond: "surface" }))
      els.push(D({ id: `d_cD${k}`, genre: "pastille", x: 1 - cote, y: k * hC, w: cote, h: hC, fond: "surface" }))
    }
    // Une ligne d'eau : un câble, des flotteurs ronds en série rouge, jaune, blanc.
    const ligne = (id: string, y: number) => {
      const xa = X(f, 0.06), xb = X(f, 0.94), r = 0.012 * u, m = Math.floor((xb - xa) / (2.6 * r))
      const couleurs = ["accent", "primaire", "texte"] as const
      for (let k = 0; k < m; k++) els.push(rond(`${id}${k}`, f, xa + (k + 0.5) * (xb - xa) / m, y, r, { fond: couleurs[Math.floor(k / 3) % 3] }))
    }
    if (!c.photo) ligne("d_lH", y0 + 0.02 * a)
    ligne("d_lB", y1 - 0.02 * a)
    return els
  },
}

export const THEMES_TERRAINS: readonly Theme[] = [paddock, plan, recu, braise, green, terre, casino, piscine]
