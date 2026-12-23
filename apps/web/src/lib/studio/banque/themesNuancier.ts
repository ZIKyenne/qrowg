// themesNuancier.ts — la collection « Nuancier » : huit styles de plus dans la banque du Studio (v709).
//
// Huit matières de plus : du verre dépoli, un ruban de scène de crime, une pellicule, une cassette, un écran de
// terminal, une aquarelle, une nappe vichy et une broderie sashiko sur indigo. Mêmes règles que themes.ts :
// contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve,
// jamais sur la photo ; aucun sinus ni cosinus (le serveur et le navigateur doivent tomber sur le même chiffre).
// Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, cadre, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 113. Verre dépoli ────────────────────────────────────────────────────────
// Une carte de verre dépoli posée sur deux halos de couleur, comme une interface de téléphone.
const verre: Theme = {
  id: "verre", nom: "Verre dépoli", ambiance: "Minimal",
  description: "Une carte de verre dépoli posée sur deux halos de couleur, violet et corail, comme l'écran d'un téléphone récent.",
  pourQui: "Instituts de beauté, cliniques esthétiques, applications, boutiques de cosmétiques, salons de thé modernes et spas",
  palette: { fond: "#ECE6F5", surface: "#FFFFFF", texte: "#1E1838", primaire: "#5B34D6", accent: "#FF7E57", discret: "#4A4461" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.094, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.024, "discret", { poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.15, y: 0.08 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = X(f, 0.07)
    return [
      // Les deux halos : sans bord, ils s'effacent vers le fond.
      rond("d_halo1", f, X(f, 0.12), y0 + 0.06 * a, 0.36 * u, { fond: "primaire", degrade: { de: "primaire", vers: "fond", radial: true, deOpacite: 0.55, versOpacite: 0 } }),
      rond("d_halo2", f, X(f, 0.9), y1 - 0.08 * a, 0.34 * u, { fond: "accent", degrade: { de: "accent", vers: "fond", radial: true, deOpacite: 0.6, versOpacite: 0 } }),
      // La carte : un blanc laiteux, un liseré blanc plus franc.
      D({ id: "d_carte", genre: "pastille", x, y: y0, w: 1 - 2 * x, h: y1 - y0, fond: "surface", opacite: 0.62, rayon: 0.045 * u }),
      cadre("d_lisere", x, y0, y1, { bordure: "surface", epaisseur: 0.004 * u, rayon: 0.045 * u }),
    ]
  },
}

// ── 114. Enquête ─────────────────────────────────────────────────────────────
// Une scène de crime pour rire : du noir, deux rubans jaunes qui barrent les coins, des capitales de dossier.
const enquete: Theme = {
  id: "enquete", nom: "Enquête", ambiance: "Festif",
  description: "Une scène de crime pour rire : un noir de nuit, deux rubans jaunes qui barrent les coins, des capitales de dossier.",
  pourQui: "Soirées enquête, escape games, murder parties, librairies de polar, jeux de rôle, cafés-jeux et clubs de lecture",
  palette: { fond: "#111214", surface: "#1C1D21", texte: "#F2F2F0", primaire: "#FFD31A", accent: "#FF6A4D", discret: "#BDBDB8" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.03, "primaire", { majuscules: true, espacement: 0.02 }),
    hero: ST("titre", 0.118, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.064, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "primaire", { majuscules: true }),
    sous: ST("corps", 0.04, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.15, y: 0.08 }, decorEcran: true,
  decor: (f, c) => {
    const u = U(f), a = u * A(f), L = 0.36 * u, e = 0.046 * a
    // Un ruban : une bande jaune tournée de 45°, et deux filets noirs qui courent dedans. Tous ont le même centre
    // en abscisse ; décalés d'un cran en hauteur, ils restent parallèles une fois tournés.
    const ruban = (id: string, cx: number, cy: number, r: number): Element[] => [
      D({ id, genre: "pastille", x: cx - L / 2, y: cy - e / 2, w: L, h: e, fond: "primaire", rotation: r }),
      D({ id: `${id}_f1`, genre: "pastille", x: cx - L / 2, y: cy - e * 0.3, w: L, h: e * 0.09, fond: "fond", rotation: r }),
      D({ id: `${id}_f2`, genre: "pastille", x: cx - L / 2, y: cy + e * 0.21, w: L, h: e * 0.09, fond: "fond", rotation: r }),
    ]
    // Le coin haut gauche et le coin bas droit de la zone : la diagonale coupe le coin sans toucher au texte.
    const haut = Math.max(0, c.haut), bas = Math.min(1, c.bas)
    return [
      ...(c.photo ? [] : ruban("d_ruban1", X(f, 0.06), haut + 0.06 * a, -45)),
      ...ruban("d_ruban2", X(f, 0.94), bas - 0.06 * a, -45),
    ]
  },
}

// ── 115. Pellicule ───────────────────────────────────────────────────────────
// Une bande de film : deux bords noirs percés de leurs perforations, un papier crème, un orange de développement.
const pellicule: Theme = {
  id: "pellicule", nom: "Pellicule", ambiance: "Rétro",
  description: "Une bande de film : deux bords noirs percés de leurs perforations, un papier crème et un orange de laboratoire.",
  pourQui: "Ciné-clubs, festivals de courts métrages, photographes, studios vidéo, boutiques vintage et soirées projection",
  palette: { fond: "#F3EBDD", surface: "#FFF8EC", texte: "#1C1A17", primaire: "#A8431B", accent: "#D9622B", discret: "#55504A" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.026, "primaire", { majuscules: true, espacement: 0.06 }),
    hero: ST("titre", 0.092, "texte", { majuscules: true, interligne: 1.0 }),
    titre: ST("titre", 0.054, "texte", { majuscules: true }),
    cle: ST("accent", 0.034, "primaire", { majuscules: true }),
    sous: ST("corps", 0.04, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.16, y: 0.06 }, decorEcran: true,
  decor: (f) => {
    const u = U(f), A_ = A(f), l = 0.09 * u
    // Les perforations : un trou tous les 6 % de la largeur, à la hauteur de l'image.
    const pas = 0.06 * A_, n = Math.floor(1 / pas)
    const decalage = (1 - (n - 1) * pas) / 2
    const els: Element[] = [
      D({ id: "d_bordG", genre: "pastille", x: 0, y: 0, w: l, h: 1, fond: "texte" }),
      D({ id: "d_bordD", genre: "pastille", x: 1 - l, y: 0, w: l, h: 1, fond: "texte" }),
    ]
    const wT = 0.036 * u, hT = 0.026 * A_
    for (let i = 0; i < n; i++) {
      const y = decalage + i * pas - hT / 2
      els.push(
        D({ id: `d_tG${i}`, genre: "pastille", x: l / 2 - wT / 2, y, w: wT, h: hT, fond: "fond", rayon: 0.006 * u }),
        D({ id: `d_tD${i}`, genre: "pastille", x: 1 - l / 2 - wT / 2, y, w: wT, h: hT, fond: "fond", rayon: 0.006 * u }),
      )
    }
    // Un filet orange le long de chaque bord, côté image.
    els.push(
      D({ id: "d_filetG", genre: "trait", x: l + 0.012 * u, y: 0, w: 0.003 * u, h: 1, fond: "accent" }),
      D({ id: "d_filetD", genre: "trait", x: 1 - l - 0.015 * u, y: 0, w: 0.003 * u, h: 1, fond: "accent" }),
    )
    return els
  },
}

// ── 116. Cassette ────────────────────────────────────────────────────────────
// Une cassette des années 80 : un violet de nuit, trois bandes de couleur en pied, la fenêtre et ses deux bobines.
const cassette: Theme = {
  id: "cassette", nom: "Cassette", ambiance: "Rétro",
  description: "Une cassette des années 80 : un violet de nuit, trois bandes de couleur en pied, la fenêtre et ses deux bobines.",
  pourQui: "Soirées années 80, disquaires, radios locales, salles de répétition, friperies, roller-discos et blind tests",
  palette: { fond: "#1E1B2E", surface: "#2C2843", texte: "#F6EEDF", primaire: "#FF8552", accent: "#FF5C96", discret: "#BDB6CC" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.028, "primaire", { majuscules: true, espacement: 0.06 }),
    hero: ST("titre", 0.084, "texte", { majuscules: true, interligne: 0.96 }),
    titre: ST("titre", 0.05, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "primaire", { majuscules: true }),
    sous: ST("corps", 0.042, "accent", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.14, y: 0.06 },
  // La cassette tient le pied : le texte s'arrête au-dessus (en story, elle vit sous le bandeau d'Instagram).
  reserve: f => (f === "story" || f === "rappel" ? {} : { bas: 0.1 * A(f) + 0.012 }),
  decorEcran: true,
  decor: (f, c) => {
    const u = U(f), a = u * A(f)
    // En story, la cassette vit sous le bandeau d'Instagram, au pied de l'image : la zone sûre reste au texte.
    const pied = f === "story" || f === "rappel" ? 0.985 : Math.min(0.985, c.bas + 0.01)
    const hB = 0.017 * a, y3 = pied - hB, y2 = y3 - hB, y1 = y2 - hB
    const els: Element[] = [
      D({ id: "d_bande1", genre: "pastille", x: 0, y: y1, w: 1, h: hB, fond: "primaire" }),
      D({ id: "d_bande2", genre: "pastille", x: 0, y: y2, w: 1, h: hB, fond: "accent" }),
      D({ id: "d_bande3", genre: "pastille", x: 0, y: y3, w: 1, h: hB, fond: "surface" }),
    ]
    // La fenêtre et ses bobines, posées sur les bandes.
    const cy = y2 + hB / 2, r = 0.04 * u
    const wF = 0.34 * u, hF = 0.1 * a
    els.push(
      D({ id: "d_fenetre", genre: "pastille", x: 0.5 - wF / 2, y: cy - hF / 2, w: wF, h: hF, fond: "fond", bordure: "texte", epaisseur: 0.004 * u, rayon: 0.03 * u }),
      D({ id: "d_bandeMag", genre: "pastille", x: 0.5 - 0.08 * u, y: cy + r * A(f) * 0.55, w: 0.16 * u, h: 0.006 * a, fond: "discret", opacite: 0.7 }),
    )
    for (const [k, cx] of [[1, 0.5 - 0.09 * u], [2, 0.5 + 0.09 * u]] as const) {
      els.push(
        rond(`d_bobine${k}`, f, cx, cy, r * 0.82, { fond: "texte" }),
        rond(`d_moyeu${k}`, f, cx, cy, r * 0.4, { fond: "fond" }),
        rond(`d_axe${k}`, f, cx, cy, r * 0.16, { fond: "texte" }),
      )
    }
    return els
  },
}

// ── 117. Terminal ────────────────────────────────────────────────────────────
// Un écran de terminal : un vert de phosphore sur du noir, la barre de la fenêtre, un curseur qui attend.
const terminal: Theme = {
  id: "terminal", nom: "Terminal", ambiance: "Brut",
  description: "Un écran de terminal : un vert de phosphore sur un noir profond, la barre de la fenêtre et un curseur qui attend.",
  pourQui: "Hackathons, écoles de code, réparateurs informatiques, clubs d'échecs, cafés-jeux, salles d'escape game et LAN parties",
  palette: { fond: "#0B140E", surface: "#13221A", texte: "#D8F5DC", primaire: "#3DEB78", accent: "#F0C93D", discret: "#9FC2A6" },
  polices: { titre: "spacemono", corps: "spacemono", accent: "spacemono" },
  echelle: 0.94,
  textes: {
    etiquette: ST("accent", 0.028, "primaire", { majuscules: true, espacement: 0.02 }),
    hero: ST("titre", 0.084, "texte", { interligne: 1.04 }),
    titre: ST("titre", 0.05, "texte"),
    cle: ST("accent", 0.034, "primaire", { majuscules: true }),
    sous: ST("corps", 0.038, "primaire"),
    texte: ST("corps", 0.031, "texte"),
    discret: ST("corps", 0.029, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  photoEffet: "teinte",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.13, y: 0.07 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = X(f, 0.06), w = 1 - 2 * x, hBarre = 0.045 * a
    // Les lignes de balayage : un trait très pâle tous les 2,5 % de la hauteur.
    const n = Math.floor(1 / 0.025)
    const balayage = Array.from({ length: n }, (_, i) => D({ id: `d_bal${i}`, genre: "trait", x: 0, y: i * 0.025, w: 1, h: 0.0015, fond: "primaire", opacite: 0.05 }))
    const els: Element[] = [
      ...balayage,
      // La fenêtre : un filet vert, la barre de titre et ses trois pastilles.
      cadre("d_fenetre", x, y0, y1, { bordure: "primaire", epaisseur: 0.0025 * u, rayon: 0.014 * u, opacite: 0.7 }),
      D({ id: "d_barre", genre: "pastille", x, y: y0, w, h: hBarre, fond: "surface", rayon: 0.014 * u }),
      D({ id: "d_barreFilet", genre: "trait", x, y: y0 + hBarre, w, h: 0.002, fond: "primaire", opacite: 0.6 }),
      rond("d_p1", f, x + 0.03 * u, y0 + hBarre / 2, 0.009 * u, { fond: "accent" }),
      rond("d_p2", f, x + 0.055 * u, y0 + hBarre / 2, 0.009 * u, { fond: "primaire" }),
      rond("d_p3", f, x + 0.08 * u, y0 + hBarre / 2, 0.009 * u, { fond: "discret" }),
    ]
    // Le curseur : un pavé vert au coin bas droit de la fenêtre.
    els.push(D({ id: "d_curseur", genre: "pastille", x: x + w - 0.06 * u, y: y1 - 0.05 * a, w: 0.022 * u, h: 0.034 * a, fond: "primaire" }))
    return els
  },
}

// ── 118. Aquarelle ───────────────────────────────────────────────────────────
// Une aquarelle : un papier blanc chaud, des lavis bleu et rose qui se fondent dans deux coins, quelques gouttes.
const GOUTTES: readonly (readonly [x: number, y: number, r: number, role: "primaire" | "accent"])[] = [
  [0.27, 0.05, 0.008, "primaire"], [0.31, 0.08, 0.005, "accent"], [0.06, 0.26, 0.006, "accent"],
  [0.72, 0.95, 0.007, "accent"], [0.68, 0.92, 0.004, "primaire"], [0.95, 0.73, 0.006, "primaire"],
]
const aquarelle: Theme = {
  id: "aquarelle", nom: "Aquarelle", ambiance: "Élégant",
  description: "Une aquarelle : un papier blanc chaud, des lavis bleu et rose qui se fondent dans deux coins, quelques gouttes.",
  pourQui: "Fleuristes, ateliers d'art, mariages, salons de thé, galeries, cours de dessin, maisons d'hôtes et pâtisseries fines",
  palette: { fond: "#FBF7F0", surface: "#F2E6D6", texte: "#2E2A33", primaire: "#365787", accent: "#C25168", discret: "#57525C" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.029, "primaire", { majuscules: true, espacement: 0.05, poids: 600 }),
    hero: ST("titre", 0.114, "texte", { interligne: 1.0, accentue: { police: "cormorant-i", ligne: "derniere" } }),
    titre: ST("titre", 0.066, "texte"),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.04, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.07 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f), h = y1 - y0
    const lavis = (id: string, cx: number, cy: number, r: number, role: "primaire" | "accent" | "surface", o: number) =>
      rond(id, f, cx, cy, r * u, { fond: role, degrade: { de: role, vers: "fond", radial: true, deOpacite: o, versOpacite: 0 } })
    const els: Element[] = [
      lavis("d_lavis3", X(f, 0.06), y1 - 0.02 * a, 0.34, "surface", 1),
      lavis("d_lavis4", X(f, 0.96), y1 - 0.12 * a, 0.3, "accent", 0.5),
      lavis("d_lavis5", X(f, 0.84), y1 + 0.02 * a, 0.26, "primaire", 0.42),
    ]
    if (!c.photo) els.push(
      lavis("d_lavis1", X(f, 0.04), y0 + 0.04 * a, 0.34, "primaire", 0.5),
      lavis("d_lavis2", X(f, 0.22), y0 - 0.02 * a, 0.24, "accent", 0.42),
    )
    for (const [i, [gx, gy, r, role]] of GOUTTES.entries()) {
      if (c.photo && gy < 0.5) continue
      els.push(rond(`d_goutte${i}`, f, X(f, gx), y0 + gy * h, r * u, { fond: role, opacite: 0.45 }))
    }
    return els
  },
}

// ── 119. Vichy ───────────────────────────────────────────────────────────────
// Une nappe de pique-nique : deux bords à carreaux vichy rouges, un blanc cassé, une italique gourmande.
const vichy: Theme = {
  id: "vichy", nom: "Vichy", ambiance: "Chaleureux",
  description: "Une nappe de pique-nique : deux bords à carreaux vichy rouges, un blanc cassé et une italique gourmande.",
  pourQui: "Bouchons, crêperies, guinguettes de campagne, fermes-auberges, épiceries fines, pique-niques et confituriers",
  palette: { fond: "#FFFDF7", surface: "#F6EBDD", texte: "#2A1F1C", primaire: "#B02A27", accent: "#3E6B3A", discret: "#5E534D" },
  polices: { titre: "dmserif-i", corps: "dmsans", accent: "dmserif" },
  textes: {
    etiquette: ST("corps", 0.028, "accent", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.11, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.064, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("accent", 0.048, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.034, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.14, y: 0.05 },
  // Les deux bords de nappe tiennent leur place : le texte commence dessous et s'arrête au-dessus.
  reserve: f => (f === "story" || f === "rappel" ? {} : { haut: 0.08 * A(f), bas: 0.08 * A(f) }),
  decorEcran: true,
  decor: (f, c) => {
    const u = U(f), cote = 0.04 * u, hC = cote * A(f), n = Math.ceil(1 / cote)
    const rangs = 3, hBord = rangs * hC
    // En story, les bords de nappe vivent sous les bandeaux d'Instagram, au haut et au pied de l'image.
    const story = f === "story" || f === "rappel"
    const yH = story ? 0 : Math.max(0, c.haut - 0.005), yB = (story ? 1 : Math.min(1, c.bas + 0.005)) - hBord
    const els: Element[] = []
    // Le vichy : des bandes verticales ET horizontales translucides ; leurs croisements font les carreaux foncés.
    for (const [b, yb] of [["h", yH], ["b", yB]] as const) {
      for (let i = 0; i < n; i += 2) els.push(D({ id: `d_${b}v${i}`, genre: "pastille", x: i * cote, y: yb, w: cote, h: hBord, fond: "primaire", opacite: 0.5 }))
      for (let r = 0; r < rangs; r += 2) els.push(D({ id: `d_${b}h${r}`, genre: "pastille", x: 0, y: yb + r * hC, w: 1, h: hC, fond: "primaire", opacite: 0.5 }))
    }
    els.push(
      D({ id: "d_ourletH", genre: "trait", x: 0, y: yH + hBord, w: 1, h: 0.003, fond: "primaire" }),
      D({ id: "d_ourletB", genre: "trait", x: 0, y: yB - 0.003, w: 1, h: 0.003, fond: "primaire" }),
    )
    return els
  },
}

// ── 120. Indigo ──────────────────────────────────────────────────────────────
// Une toile teinte à l'indigo, brodée au point sashiko : des croix blanches dans deux coins, un fil abricot.
const indigo: Theme = {
  id: "indigo", nom: "Indigo", ambiance: "Minimal",
  description: "Une toile teinte à l'indigo, brodée au point sashiko : des croix blanches dans deux coins, un fil abricot en tête et en pied.",
  pourQui: "Merceries, créateurs textiles, ateliers de couture, salons de thé japonais, boutiques artisanales et céramistes",
  palette: { fond: "#1F2A55", surface: "#283567", texte: "#F4F1EA", primaire: "#F2B880", accent: "#A9BCEB", discret: "#C8CEE0" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.029, "primaire", { majuscules: true, espacement: 0.05, poids: 600 }),
    hero: ST("titre", 0.11, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.064, "texte"),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.054, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.2, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.07 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le point sashiko : une croix de deux traits courts, en grille de 3 × 3 dans un coin.
    const croix = (id: string, cx: number, cy: number) => {
      const l = 0.022 * u, e = 0.0035 * u
      els.push(
        D({ id: `${id}h`, genre: "trait", x: cx - l / 2, y: cy - (e / 2) * A(f), w: l, h: e * A(f), fond: "texte", opacite: 0.75 }),
        D({ id: `${id}v`, genre: "trait", x: cx - e / 2, y: cy - (l / 2) * A(f), w: e, h: l * A(f), fond: "texte", opacite: 0.75 }),
      )
    }
    const pas = 0.04 * u
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) {
      if (!c.photo) croix(`d_cA${i}${j}`, X(f, 0.04) + j * pas, y0 + 0.02 * a + i * pas * A(f))
      croix(`d_cB${i}${j}`, X(f, 0.96) - j * pas, y1 - 0.02 * a - i * pas * A(f))
    }
    // Le fil abricot : une ligne de points courts en tête et en pied, d'un bord à l'autre.
    const nP = f === "paysage" ? 32 : 18, x0 = X(f, 0.17), x1 = X(f, 0.83), lP = (x1 - x0) / (nP * 2 - 1)
    for (let k = 0; k < nP; k++) {
      if (!c.photo) els.push(D({ id: `d_fH${k}`, genre: "trait", x: x0 + 2 * k * lP, y: y0 + 0.004, w: lP, h: 0.003, fond: "primaire" }))
      els.push(D({ id: `d_fB${k}`, genre: "trait", x: x0 + 2 * k * lP, y: y1 - 0.007, w: lP, h: 0.003, fond: "primaire" }))
    }
    return els
  },
}

export const THEMES_NUANCIER: readonly Theme[] = [verre, enquete, pellicule, cassette, terminal, aquarelle, vichy, indigo]
