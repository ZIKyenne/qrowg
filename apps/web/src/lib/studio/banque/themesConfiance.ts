// themesConfiance.ts — la collection « Confiance » : huit styles pour les services auxquels on confie l'essentiel (v784).
//
// Les pompes funèbres, les interprètes et traducteurs, les diagnostics immobiliers, les écoles de langues, l'aide à
// domicile, les piscinistes, le photovoltaïque, la climatisation. Mêmes règles que themes.ts : contrastes vérifiés par
// le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun
// sinus ni cosinus. Titres en Cormorant (v762). Formes pleines en ronds et pastilles, posées bas et dans le cadre :
// l'écran en deux efface du panneau de gauche ce qui en sort (v771). Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, ST, bornes, type Textes } from "./outilsDeDecor"

const textesDe = (accent: "accent" | "primaire", h: number, t: number, poids?: 600): Textes => ({
  etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
  hero: ST("titre", h, "texte", { interligne: 0.98, ...(poids ? { poids } : {}) }),
  titre: ST("titre", t, "texte", poids ? { poids } : {}),
  cle: ST("corps", 0.034, "primaire", { poids: 600 }),
  sous: ST("accent", 0.056, accent),
  texte: ST("corps", 0.033, "texte"),
  discret: ST("corps", 0.03, "discret"),
  signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
})

const POLICES = { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" } as const

// ── 265. Hommage ─────────────────────────────────────────────────────────────
// Les pompes funèbres : un gris sauge, un rameau d'olivier et une rose au pied, sobres ; un filet orné en tête.
const hommage: Theme = {
  id: "hommage", nom: "Hommage", ambiance: "Élégant",
  description: "Les pompes funèbres : un gris sauge apaisé, un rameau d'olivier qui monte en courbe douce au pied, une seule rose mauve à sa base, un filet orné d'un losange en tête.",
  pourQui: "Pompes funèbres, marbriers funéraires, contrats obsèques, fleurs de deuil, maisons funéraires",
  palette: { fond: "#EEF0EC", surface: "#FFFFFF", texte: "#1F2523", primaire: "#3F5A4E", accent: "#6B4E7A", discret: "#545C58" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le rameau : une tige droite, des feuilles fines alternées qui partent vers le haut, de plus en plus petites.
    const x0 = X(f, 0.96) - 0.08 * u, hT = 0.24 * a
    els.push(D({ id: "d_tige", genre: "pastille", x: x0 - 0.002 * u, y: y1 - hT, w: 0.004 * u, h: hT, fond: "primaire", rayon: 0.002 * u }))
    for (let k = 0; k < 7; k++) {
      const cy = y1 - 0.06 * a - k * 0.026 * a, l = (0.05 - k * 0.004) * u, e = (0.022 - k * 0.0015) * a, gauche = k % 2 === 0
      els.push(D({ id: `d_feuille${k}`, genre: "pastille", x: gauche ? x0 - l * 0.92 : x0 - l * 0.08, y: cy - (gauche ? 0.006 : 0) * a, w: l, h: e, fond: k % 3 === 2 ? "discret" : "primaire", rayon: e / 2 / A(f), rotation: gauche ? 28 : -28 }))
    }
    els.push(D({ id: "d_bourgeon", genre: "pastille", x: x0 - 0.005 * u, y: y1 - hT - 0.016 * a, w: 0.01 * u, h: 0.02 * a, fond: "primaire", rayon: 0.005 * u }))
    // La rose à la base : trois cercles mauves emboîtés, deux feuilles.
    const rx = x0 + 0.045 * u, ry = y1 - 0.025 * a
    els.push(
      D({ id: "d_feuille_rose0", genre: "pastille", x: rx - 0.04 * u, y: ry + 0.004 * a, w: 0.03 * u, h: 0.01 * a, fond: "primaire", rayon: 0.005 * u, rotation: -15 }),
      rond("d_rose", f, rx, ry, 0.026 * u, { fond: "accent" }),
      rond("d_rose_coeur", f, rx, ry, 0.016 * u, { bordure: "fond", epaisseur: 0.002 * u }),
      rond("d_rose_bouton", f, rx, ry, 0.007 * u, { fond: "fond", opacite: 0.6 }),
    )
    // En tête, un filet orné : deux traits et un losange (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.035 * a
      els.push(
        D({ id: "d_filet0", genre: "trait", x: kx, y: ky, w: 0.04 * u, h: 0.002 * a, fond: "discret" }),
        losange("d_ornement", f, kx + 0.05 * u, ky + 0.001 * a, 0.012 * u, "accent"),
        D({ id: "d_filet1", genre: "trait", x: kx + 0.06 * u, y: ky, w: 0.04 * u, h: 0.002 * a, fond: "discret" }),
      )
    }
    return els
  },
}

// ── 266. Interprète ──────────────────────────────────────────────────────────
// Les interprètes et traducteurs : un bleu papier, deux bulles qui se répondent au pied, un globe en tête.
const interprete: Theme = {
  id: "interprete", nom: "Interprète", ambiance: "Minimal",
  description: "Le cabinet de traduction : un bleu papier, deux bulles de dialogue qui se répondent au pied, la bleue et la rouge, chacune avec ses lignes de texte, un globe à méridiens en tête.",
  pourQui: "Traducteurs, interprètes, traductions assermentées, agences de traduction, sous-titrage",
  palette: { fond: "#EEF3FA", surface: "#FFFFFF", texte: "#13213A", primaire: "#2B4FA3", accent: "#B5381C", discret: "#4A5670" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux bulles : la haute à gauche (bleue), la basse à droite (rouge), chacune avec sa queue et trois lignes.
    for (const [k, [dx, dy, coul, queue]] of ([[0.28, 0.2, "primaire", 0.2], [0.17, 0.09, "accent", 0.75]] as const).entries()) {
      const w = 0.17 * u, h = 0.075 * a, x = xD - dx * u, y = y1 - dy * a
      els.push(
        losange(`d_queue${k}`, f, x + w * queue, y + h, 0.02 * u, coul),
        D({ id: `d_bulle${k}`, genre: "pastille", x, y, w, h, fond: coul, rayon: 0.016 * u }),
      )
      for (const [j, l] of [0.7, 0.55, 0.62].entries()) els.push(D({ id: `d_ligne${k}_${j}`, genre: "pastille", x: x + w * 0.12, y: y + h * (0.24 + j * 0.2), w: w * l * (j === 1 ? 0.9 : 1), h: 0.006 * a, fond: "surface", opacite: 0.85, rayon: 0.003 * u }))
    }
    // En tête, un globe : le cercle, l'équateur, le méridien (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.085), ky = y0 + 0.04 * a, r = 0.022 * u
      els.push(
        rond("d_globe", f, kx, ky, r, { bordure: "primaire", epaisseur: 0.003 * u }),
        D({ id: "d_meridien", genre: "cadre", x: kx - r * 0.45, y: ky - r * A(f), w: r * 0.9, h: 2 * r * A(f), bordure: "primaire", epaisseur: 0.003 * u, rayon: r * 0.45 }),
        D({ id: "d_equateur", genre: "trait", x: kx - r, y: ky - 0.0015 * a, w: 2 * r, h: 0.003 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 267. Diagnostic ──────────────────────────────────────────────────────────
// Les diagnostics immobiliers : un vert d'étiquette, une maison et son étiquette énergie au pied, une loupe en tête.
const diagnostic: Theme = {
  id: "diagnostic", nom: "Diagnostic", ambiance: "Brut",
  description: "Le diagnostiqueur : un blanc vert, une petite maison au toit pointu au pied et son étiquette énergie à côté, cinq barres de plus en plus longues du vert au rouge, une loupe en tête.",
  pourQui: "Diagnostiqueurs immobiliers, DPE et audits énergétiques, contrôles amiante et électricité, rénovation énergétique",
  palette: { fond: "#F4F6EE", surface: "#FFFFFF", texte: "#1A2216", primaire: "#2F6B2A", accent: "#B3471A", discret: "#4E5A48" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // L'étiquette énergie : cinq barres du vert au rouge, de plus en plus longues, et leur flèche.
    const hB = 0.022 * a
    const barres = [[0.06, "primaire", 1], [0.08, "primaire", 0.7], [0.1, "discret", 0.8], [0.12, "accent", 0.7], [0.14, "accent", 1]] as const
    barres.forEach(([l, coul, op], k) => els.push(D({ id: `d_barre${k}`, genre: "pastille", x: xD - 0.14 * u, y: y1 - (5 - k) * (hB + 0.005 * a), w: l * u, h: hB, fond: coul, opacite: op, rayon: 0.002 * u })))
    // La maison : le toit en losange derrière, le corps, la porte, la fenêtre.
    const w = 0.08 * u, h = 0.07 * a, x = xD - 0.27 * u, y = y1 - h
    els.push(
      losange("d_toit", f, x + w / 2, y, w * 0.74, "texte"),
      D({ id: "d_maison", genre: "cadre", x, y, w, h, fond: "surface", bordure: "texte", epaisseur: 0.004 * u }),
      D({ id: "d_porte", genre: "pastille", x: x + w * 0.4, y: y1 - h * 0.5, w: w * 0.22, h: h * 0.5, fond: "primaire" }),
      D({ id: "d_fenetre", genre: "pastille", x: x + w * 0.12, y: y + h * 0.25, w: w * 0.2, h: h * 0.25, fond: "discret" }),
    )
    // En tête, une loupe : le verre et le manche (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.035 * a
      els.push(
        D({ id: "d_manche_loupe", genre: "pastille", x: kx + 0.008 * u, y: ky + 0.012 * a, w: 0.032 * u, h: 0.009 * a, fond: "texte", rayon: 0.004 * u, rotation: 45 }),
        rond("d_loupe", f, kx, ky, 0.016 * u, { fond: "surface", bordure: "primaire", epaisseur: 0.004 * u }),
      )
    }
    return els
  },
}

// ── 268. Polyglotte ──────────────────────────────────────────────────────────
// Les écoles de langues : un jaune de vacances, trois fanions de pays au pied, un avion de papier, des bulles en tête.
const polyglotte: Theme = {
  id: "polyglotte", nom: "Polyglotte", ambiance: "Festif",
  description: "L'école de langues : un jaune de vacances, trois petits drapeaux à bandes sur leur mât au pied, un avion de papier qui file au-dessus, une bulle aux trois points en tête.",
  pourQui: "Écoles de langues, cours d'anglais et d'espagnol, séjours linguistiques, conversation, FLE",
  palette: { fond: "#FFF3D9", surface: "#FFFFFF", texte: "#2A1E0C", primaire: "#B33A1A", accent: "#1F5C8C", discret: "#5C4A30" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Trois drapeaux de hauteurs différentes : le mât, le drapeau, ses bandes (verticales ou horizontales).
    for (const [k, [dx, hM, sens]] of ([[0.05, 0.17, "v"], [0.13, 0.13, "h"], [0.21, 0.15, "v"]] as const).entries()) {
      const mx = xD - dx * u, w = 0.06 * u, h = 0.04 * a, y = y1 - hM * a
      els.push(
        D({ id: `d_mat${k}`, genre: "trait", x: mx, y, w: 0.004 * u, h: hM * a, fond: "discret" }),
        D({ id: `d_drapeau${k}`, genre: "pastille", x: mx + 0.004 * u, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.002 * u }),
      )
      if (sens === "v") for (const [j, p] of [0, 2 / 3].entries()) els.push(D({ id: `d_bande${k}_${j}`, genre: "pastille", x: mx + 0.004 * u + w * p, y, w: w / 3, h, fond: j ? "primaire" : "accent" }))
      else for (const [j, p] of [0, 2 / 3].entries()) els.push(D({ id: `d_bande${k}_${j}`, genre: "pastille", x: mx + 0.004 * u, y: y + h * p, w, h: h / 3, fond: "primaire" }))
    }
    // L'avion de papier : deux ailes en losanges et sa traîne pointillée.
    const px = xD - 0.3 * u, py = y1 - 0.2 * a
    els.push(
      D({ id: "d_aile_haute", genre: "pastille", x: px, y: py, w: 0.05 * u, h: 0.016 * a, fond: "accent", rotation: -18 }),
      D({ id: "d_aile_basse", genre: "pastille", x: px + 0.006 * u, y: py + 0.012 * a, w: 0.04 * u, h: 0.012 * a, fond: "primaire", rotation: -6 }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_traine${k}`, genre: "pastille", x: px - (k + 1) * 0.02 * u, y: py + (0.02 + k * 0.008) * a, w: 0.012 * u, h: 0.003 * a, fond: "discret" }))
    // En tête, une bulle aux trois points (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.02 * a
      els.push(
        losange("d_queue_bulle", f, kx + 0.012 * u, ky + 0.036 * a, 0.012 * u, "accent"),
        D({ id: "d_bulle_tete", genre: "pastille", x: kx, y: ky, w: 0.06 * u, h: 0.036 * a, fond: "accent", rayon: 0.014 * u }),
      )
      for (let k = 0; k < 3; k++) els.push(rond(`d_point${k}`, f, kx + (0.016 + k * 0.014) * u, ky + 0.018 * a, 0.004 * u, { fond: "surface" }))
    }
    return els
  },
}

// ── 269. Théière ─────────────────────────────────────────────────────────────
// L'aide à domicile : un lin chaud, une théière et sa tasse fumante au pied, un cœur en tête.
const theiere: Theme = {
  id: "theiere", nom: "Théière", ambiance: "Chaleureux",
  description: "L'aide à domicile : un lin chaud, une théière ronde au pied avec son couvercle, son bec et son anse, une tasse fumante sur sa soucoupe, un petit cœur en tête.",
  pourQui: "Aide à domicile, auxiliaires de vie, résidences seniors, portage de repas, maisons de retraite, accueil de jour",
  palette: { fond: "#F6EDE4", surface: "#FFFFFF", texte: "#2C1E16", primaire: "#8E3B2A", accent: "#2F6260", discret: "#5C4B42" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La théière : l'anse derrière, le bec, le corps rond, le couvercle et son bouton, la bande.
    const R = 0.055 * u, cx = xD - R - 0.02 * u, cy = y1 - R * A(f)
    els.push(
      rond("d_anse", f, cx + R * 0.95, cy, R * 0.5, { bordure: "accent", epaisseur: 0.008 * u }),
      D({ id: "d_bec", genre: "pastille", x: cx - R * 1.7, y: cy - R * 0.2 * A(f), w: R * 1.1, h: 0.014 * a, fond: "accent", rayon: 0.006 * u, rotation: -30 }),
      rond("d_corps", f, cx, cy, R, { fond: "accent" }),
      D({ id: "d_bande", genre: "pastille", x: cx - R * 0.95, y: cy - 0.006 * a, w: R * 1.9, h: 0.012 * a, fond: "surface", opacite: 0.6 }),
      D({ id: "d_couvercle", genre: "pastille", x: cx - R * 0.5, y: cy - R * A(f) - 0.008 * a, w: R, h: 0.016 * a, fond: "discret", rayon: 0.008 * u }),
      rond("d_bouton", f, cx, cy - R * A(f) - 0.014 * a, 0.008 * u, { fond: "discret" }),
    )
    // La tasse à gauche : la soucoupe, la tasse, son anse, la vapeur.
    const tx = cx - 0.17 * u, tw = 0.05 * u, th = 0.04 * a
    els.push(
      D({ id: "d_soucoupe", genre: "pastille", x: tx - 0.015 * u, y: y1 - 0.008 * a, w: tw + 0.03 * u, h: 0.008 * a, fond: "discret", rayon: 0.004 * u }),
      rond("d_anse_tasse", f, tx + tw, y1 - 0.008 * a - th / 2, 0.012 * u, { bordure: "primaire", epaisseur: 0.004 * u }),
      D({ id: "d_tasse", genre: "pastille", x: tx, y: y1 - 0.008 * a - th, w: tw, h: th, fond: "primaire", rayon: 0.012 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(rond(`d_vapeur${k}`, f, tx + tw / 2 + (k % 2 ? 0.008 : -0.006) * u, y1 - th - (0.03 + k * 0.022) * a, (0.007 + k * 0.002) * u, { bordure: "discret", epaisseur: 0.002 * u }))
    // En tête, un cœur : deux ronds et un losange (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.035 * a, r = 0.011 * u
      els.push(
        losange("d_pointe_coeur", f, kx, ky + r * 0.5 * A(f), r * 2, "primaire"),
        rond("d_lobe0", f, kx - r * 0.7, ky - r * 0.1 * A(f), r, { fond: "primaire" }),
        rond("d_coeur", f, kx + r * 0.7, ky - r * 0.1 * A(f), r, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 270. Plongeoir ───────────────────────────────────────────────────────────
// Les piscinistes : un bleu d'eau claire, le bassin et ses reflets, l'échelle chromée et le plongeoir, des bulles en tête.
const plongeoir: Theme = {
  id: "plongeoir", nom: "Plongeoir", ambiance: "Minimal",
  description: "Le pisciniste : un bleu d'eau claire, le bassin au pied avec ses reflets ondulés, l'échelle chromée à deux montants et un plongeoir orange au-dessus, trois bulles en tête.",
  pourQui: "Piscinistes, construction et rénovation de piscines, entretien, spas et abris de piscine",
  palette: { fond: "#E2F4F7", surface: "#FFFFFF", texte: "#0F2A33", primaire: "#0E6E8C", accent: "#B83C0A", discret: "#3E5A63" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), wB = 0.3 * u, hB = 0.05 * a, xB = xD - wB
    // Le bassin, la margelle, les reflets.
    els.push(
      D({ id: "d_bassin", genre: "pastille", x: xB, y: y1 - hB, w: wB, h: hB, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_margelle", genre: "pastille", x: xB - 0.006 * u, y: y1 - hB - 0.008 * a, w: wB + 0.012 * u, h: 0.008 * a, fond: "discret", rayon: 0.003 * u }),
    )
    for (const [k, [dx, dy, l]] of ([[0.08, 0.3, 0.2], [0.4, 0.55, 0.25], [0.7, 0.3, 0.18]] as const).entries())
      els.push(D({ id: `d_reflet${k}`, genre: "pastille", x: xB + wB * dx, y: y1 - hB + hB * dy, w: wB * l, h: 0.004 * a, fond: "surface", opacite: 0.7, rayon: 0.002 * u }))
    // L'échelle à gauche : deux montants courbes au-dessus de la margelle, trois barreaux.
    const ex = xB + wB * 0.12
    for (let k = 0; k < 2; k++) els.push(rond(`d_crosse${k}`, f, ex + k * 0.03 * u, y1 - hB - 0.04 * a, 0.012 * u, { bordure: "discret", epaisseur: 0.004 * u }), D({ id: `d_montant${k}`, genre: "trait", x: ex + k * 0.03 * u + 0.008 * u, y: y1 - hB - 0.04 * a, w: 0.004 * u, h: 0.06 * a, fond: "discret" }))
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_barreau${k}`, genre: "trait", x: ex + 0.008 * u, y: y1 - hB + k * 0.016 * a, w: 0.034 * u, h: 0.003 * a, fond: "surface" }))
    // Le plongeoir à droite : le socle et la planche.
    els.push(
      D({ id: "d_socle", genre: "pastille", x: xD - 0.05 * u, y: y1 - hB - 0.05 * a, w: 0.03 * u, h: 0.042 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_planche", genre: "pastille", x: xD - 0.16 * u, y: y1 - hB - 0.058 * a, w: 0.14 * u, h: 0.01 * a, fond: "accent", rayon: 0.005 * u }),
    )
    // En tête, trois bulles (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(rond(`d_bulle_air${k}`, f, X(f, 0.08 + k * 0.025), y0 + (0.05 - k * 0.012) * a, (0.007 + k * 0.003) * u, { bordure: "primaire", epaisseur: 0.003 * u }))
    }
    return els
  },
}

// ── 271. Panneau ─────────────────────────────────────────────────────────────
// Le photovoltaïque : un bleu nuit, un panneau solaire incliné sur son pied au pied, un soleil et ses rayons en tête.
const panneau: Theme = {
  id: "panneau", nom: "Panneau", ambiance: "Brut",
  description: "Le photovoltaïque : un bleu nuit, un panneau solaire au pied avec sa grille de douze cellules bleu ciel, son cadre et son pied, un soleil doré et ses huit rayons en tête.",
  pourQui: "Installateurs de panneaux solaires, photovoltaïque, autoconsommation, bornes et batteries domestiques",
  palette: { fond: "#10233D", surface: "#1A3152", texte: "#F2F6FC", primaire: "#FFC53D", accent: "#8FD3FF", discret: "#C6D2E3" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les pieds, le cadre, puis douze cellules en trois rangs.
    const w = 0.24 * u, h = 0.12 * a, x = X(f, 0.96) - w, y = y1 - h - 0.04 * a
    els.push(
      D({ id: "d_pied0", genre: "trait", x: x + w * 0.2, y: y + h, w: 0.005 * u, h: 0.04 * a, fond: "discret" }),
      D({ id: "d_pied1", genre: "trait", x: x + w * 0.8, y: y + h, w: 0.005 * u, h: 0.04 * a, fond: "discret" }),
      D({ id: "d_sol", genre: "pastille", x: x + w * 0.1, y: y1 - 0.006 * a, w: w * 0.8, h: 0.006 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_cadre", genre: "pastille", x, y, w, h, fond: "discret", rayon: 0.004 * u }),
    )
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++)
      els.push(D({ id: `d_cellule${r}_${k}`, genre: "pastille", x: x + 0.008 * u + k * (w - 0.016 * u) / 4, y: y + 0.008 * a + r * (h - 0.016 * a) / 3, w: (w - 0.016 * u) / 4 - 0.004 * u, h: (h - 0.016 * a) / 3 - 0.004 * a, fond: "accent", opacite: r === 0 && k === 3 ? 0.6 : 0.9 }))
    // En tête, un soleil et ses huit rayons (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a, r = 0.016 * u, d = 0.028 * u
      els.push(rond("d_soleil", f, kx, ky, r, { fond: "primaire" }))
      for (const [k, [dx, dy]] of ([[1, 0], [0.71, 0.71], [0, 1], [-0.71, 0.71], [-1, 0], [-0.71, -0.71], [0, -1], [0.71, -0.71]] as const).entries())
        els.push(losange(`d_rayon${k}`, f, kx + dx * d, ky + dy * d * A(f), 0.006 * u, "primaire"))
    }
    return els
  },
}

// ── 272. Hélice ──────────────────────────────────────────────────────────────
// La climatisation : un vert d'air frais, l'unité extérieure et son hélice au pied, un flocon en tête.
const helice: Theme = {
  id: "helice", nom: "Hélice", ambiance: "Minimal",
  description: "Le climaticien : un vert d'air frais, l'unité extérieure blanche au pied avec sa grille ronde, son hélice à trois pales et ses ailettes, deux témoins chaud et froid, un flocon en tête.",
  pourQui: "Climatisation, pompes à chaleur, chauffagistes et frigoristes, ventilation et entretien de clim",
  palette: { fond: "#EAF4F4", surface: "#FFFFFF", texte: "#122826", primaire: "#136F68", accent: "#B23A48", discret: "#45605D" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les pieds, le boîtier, les ailettes à droite, la grille ronde, l'hélice, le moyeu.
    const w = 0.24 * u, h = 0.15 * a, x = X(f, 0.96) - w, y = y1 - h - 0.012 * a
    const R = Math.min(0.055 * u, h * 0.42 / A(f)), cx = x + R + 0.025 * u, cy = y + h / 2
    els.push(
      D({ id: "d_pied0", genre: "pastille", x: x + w * 0.1, y: y + h, w: 0.03 * u, h: 0.012 * a, fond: "discret" }),
      D({ id: "d_pied1", genre: "pastille", x: x + w * 0.8, y: y + h, w: 0.03 * u, h: 0.012 * a, fond: "discret" }),
      D({ id: "d_boitier", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.004 * u, rayon: 0.006 * u }),
    )
    for (let k = 0; k < 5; k++) els.push(D({ id: `d_ailette${k}`, genre: "trait", x: x + w * 0.7, y: y + h * (0.2 + k * 0.15), w: w * 0.22, h: 0.004 * a, fond: "discret" }))
    els.push(rond("d_grille", f, cx, cy, R, { bordure: "discret", epaisseur: 0.004 * u }))
    for (const [k, rot] of [0, 60, 120].entries()) els.push(D({ id: `d_pale${k}`, genre: "pastille", x: cx - R * 0.85, y: cy - 0.012 * a, w: R * 1.7, h: 0.024 * a, fond: "primaire", rayon: 0.012 * u, rotation: rot }))
    els.push(
      rond("d_moyeu", f, cx, cy, 0.012 * u, { fond: "texte" }),
      D({ id: "d_temoin_chaud", genre: "pastille", x: x + w * 0.72, y: y + h * 0.06, w: 0.016 * u, h: 0.008 * a, fond: "accent", rayon: 0.004 * u }),
      D({ id: "d_temoin_froid", genre: "pastille", x: x + w * 0.72 + 0.022 * u, y: y + h * 0.06, w: 0.016 * u, h: 0.008 * a, fond: "primaire", rayon: 0.004 * u }),
    )
    // En tête, un flocon : trois branches croisées et leur cœur (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.085), ky = y0 + 0.04 * a, L = 0.05 * u
      for (const [k, rot] of [0, 60, 120].entries()) els.push(D({ id: `d_flocon${k}`, genre: "pastille", x: kx - L / 2, y: ky - 0.002 * a, w: L, h: 0.004 * a, fond: "primaire", rotation: rot }))
      els.push(rond("d_coeur_flocon", f, kx, ky, 0.005 * u, { fond: "primaire" }))
    }
    return els
  },
}

export const THEMES_CONFIANCE: readonly Theme[] = [hommage, interprete, diagnostic, polyglotte, theiere, plongeoir, panneau, helice]
