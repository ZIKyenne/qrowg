// themesGourmandises.ts — la collection « Gourmandises » : huit styles pour les comptoirs de douceurs et de street-food (v786).
//
// Le cupcake, le cookie, le nougat, le bagel, le hot-dog, le fish and chips, le burrito, le bar à whisky. Mêmes règles
// que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la
// réserve, jamais sur la photo ; aucun sinus ni cosinus. Titres en Cormorant (v762). Formes pleines en ronds et
// pastilles, posées bas et dans le cadre : l'écran en deux efface du panneau de gauche ce qui en sort (v771). Module PUR.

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

// ── 273. Cupcake ─────────────────────────────────────────────────────────────
// Le cupcake : un rose dragée, deux cupcakes à crème tournée et cerise au pied, des vermicelles en tête.
const cupcake: Theme = {
  id: "cupcake", nom: "Cupcake", ambiance: "Festif",
  description: "Le cake design : un rose dragée, deux cupcakes au pied dans leur caissette plissée, la crème tournée en trois étages, une cerise sur le plus grand, des vermicelles en tête.",
  pourQui: "Cupcakes, cake design, gâteaux d'anniversaire sur mesure, pâtisseries américaines, salons de thé gourmands",
  palette: { fond: "#FDE7F1", surface: "#FFFFFF", texte: "#2E1424", primaire: "#B0306A", accent: "#2A6584", discret: "#5E4152" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    for (const [k, [dx, s]] of ([[0.07, 1], [0.19, 0.78]] as const).entries()) {
      const w = 0.08 * s * u, hC = 0.06 * s * a, cx = X(f, 0.96) - dx * u, yC = y1 - hC
      // La crème en trois boules qui s'affinent, la caissette par-dessus, ses plis.
      for (const [e, [r, dy]] of ([[0.05, 0.01], [0.038, 0.045], [0.024, 0.075]] as const).entries())
        els.push(rond(`d_creme${k}_${e}`, f, cx, yC - dy * s * a, r * s * u, { fond: e === 1 ? "surface" : "primaire", bordure: "fond", epaisseur: 0.002 * u }))
      els.push(D({ id: `d_caissette${k}`, genre: "pastille", x: cx - w / 2, y: yC, w, h: hC, fond: "discret", rayon: 0.004 * u }))
      for (let j = 1; j < 5; j++) els.push(D({ id: `d_pli${k}_${j}`, genre: "trait", x: cx - w / 2 + j * w / 5, y: yC + 0.006 * a, w: 0.002 * u, h: hC - 0.012 * a, fond: "fond", opacite: 0.5 }))
      if (k === 0) els.push(rond("d_cerise", f, cx, yC - 0.1 * a, 0.012 * u, { fond: "primaire" }), D({ id: "d_queue", genre: "trait", x: cx + 0.004 * u, y: yC - 0.125 * a, w: 0.003 * u, h: 0.02 * a, fond: "discret", rotation: 20 }))
    }
    // En tête, des vermicelles (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (const [k, [dx, dy, rot]] of ([[0.07, 0.03, 30], [0.1, 0.05, -40], [0.13, 0.025, 70], [0.16, 0.045, -10], [0.19, 0.03, 45]] as const).entries())
        els.push(D({ id: `d_vermicelle${k}`, genre: "pastille", x: X(f, dx), y: y0 + dy * a, w: 0.018 * u, h: 0.006 * a, fond: k % 2 ? "accent" : "primaire", rayon: 0.003 * u, rotation: rot }))
    }
    return els
  },
}

// ── 274. Cookie ──────────────────────────────────────────────────────────────
// Le cookie : un biscuit doré, deux cookies aux pépites et un verre de lait au pied, des miettes en tête.
const cookie: Theme = {
  id: "cookie", nom: "Cookie", ambiance: "Chaleureux",
  description: "La biscuiterie : un beige biscuit, deux grands cookies aux pépites de chocolat au pied, l'un croqué, un verre de lait à côté, quelques miettes en tête.",
  pourQui: "Cookies, biscuiteries, coffee-shops, goûters, boutiques de biscuits artisanaux",
  palette: { fond: "#F7EBDD", surface: "#FFFFFF", texte: "#2D1C10", primaire: "#8C4A1C", accent: "#2F5D8A", discret: "#5E4634" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux cookies : le grand devant (croqué à droite), le petit derrière ; les pépites.
    for (const [k, [dx, R, dy]] of ([[0.17, 0.045, 0.06], [0.08, 0.06, 0.0]] as const).entries()) {
      const cx = xD - dx * u, cy = y1 - R * A(f) - dy * a
      els.push(rond(`d_cookie${k}`, f, cx, cy, R * u, { fond: "primaire", bordure: "fond", epaisseur: 0.003 * u }))
      for (const [j, [px, py]] of ([[-0.4, -0.3], [0.2, -0.45], [0.35, 0.15], [-0.2, 0.35], [0, 0], [-0.55, 0.1]] as const).entries())
        els.push(rond(`d_pepite${k}_${j}`, f, cx + px * R * u, cy + py * R * a, R * 0.13 * u, { fond: "texte" }))
      if (k === 1) els.push(rond("d_croquee", f, cx + R * 0.85 * u, cy - R * 0.5 * a, R * 0.32 * u, { fond: "fond" }))
    }
    // Le verre de lait à gauche.
    const gx = xD - 0.29 * u, gw = 0.05 * u, gh = 0.1 * a
    els.push(
      D({ id: "d_verre", genre: "cadre", x: gx, y: y1 - gh, w: gw, h: gh, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.004 * u }),
      D({ id: "d_niveau", genre: "trait", x: gx, y: y1 - gh * 0.8, w: gw, h: 0.003 * a, fond: "discret", opacite: 0.5 }),
    )
    // En tête, des miettes (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (const [k, [dx, dy, r]] of ([[0.07, 0.035, 0.008], [0.095, 0.05, 0.005], [0.115, 0.03, 0.006], [0.14, 0.045, 0.004]] as const).entries())
        els.push(rond(`d_miette${k}`, f, X(f, dx), y0 + dy * a, r * u, { fond: "primaire" }))
    }
    return els
  },
}

// ── 275. Nougat ──────────────────────────────────────────────────────────────
// Le nougat : un ivoire de miel, trois tranches de nougat aux amandes au pied, un ruban, une amande en tête.
const nougat: Theme = {
  id: "nougat", nom: "Nougat", ambiance: "Élégant",
  description: "La confiserie : un ivoire de miel, trois tranches de nougat blanc au pied, constellées d'amandes et de pistaches, liées d'un ruban prune, une amande en tête.",
  pourQui: "Nougats, confiseries régionales, calissons, pains d'épices, épiceries de spécialités sucrées",
  palette: { fond: "#FBF6EA", surface: "#FFFFFF", texte: "#2A2216", primaire: "#865510", accent: "#7A2E4A", discret: "#5A5040" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Trois tranches posées en escalier, leurs fruits secs ; le ruban en travers.
    const w = 0.22 * u, h = 0.04 * a, xD = X(f, 0.96)
    for (let k = 0; k < 3; k++) {
      const x = xD - w - k * 0.015 * u, y = y1 - (k + 1) * (h + 0.004 * a)
      els.push(D({ id: `d_tranche${k}`, genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.004 * u }))
      for (const [j, [px, py, rot]] of ([[0.1, 0.3, 20], [0.3, 0.55, -30], [0.52, 0.25, 50], [0.72, 0.55, -10], [0.88, 0.3, 30]] as const).entries())
        els.push(D({ id: `d_fruit${k}_${j}`, genre: "pastille", x: x + w * px, y: y + h * py, w: 0.016 * u, h: 0.01 * a, fond: j % 2 ? "primaire" : "accent", opacite: j % 2 ? 1 : 0.7, rayon: 0.005 * u, rotation: rot }))
    }
    els.push(D({ id: "d_ruban", genre: "pastille", x: xD - w * 0.45, y: y1 - 3 * (h + 0.004 * a) - 0.004 * a, w: 0.018 * u, h: 3 * (h + 0.004 * a) + 0.004 * a, fond: "accent" }))
    // En tête, une amande (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(D({ id: "d_amande", genre: "pastille", x: X(f, 0.07), y: y0 + 0.025 * a, w: 0.045 * u, h: 0.022 * a, fond: "primaire", rayon: 0.011 * u, rotation: -20 }))
    }
    return els
  },
}

// ── 276. Bagel ───────────────────────────────────────────────────────────────
// Le bagel : un vert sauge pâle, un bagel au sésame et un bagel garni au pied, un café à emporter, des graines en tête.
const bagel: Theme = {
  id: "bagel", nom: "Bagel", ambiance: "Brut",
  description: "Le comptoir à bagels : un vert sauge pâle, un bagel au sésame et son trou au pied, un autre garni en étages, salade, saumon et fromage frais, un café à emporter, des graines en tête.",
  pourQui: "Bagels, sandwicheries, coffee-shops new-yorkais, brunchs à emporter, delis",
  palette: { fond: "#E9F0EA", surface: "#FFFFFF", texte: "#17231B", primaire: "#93490F", accent: "#2E6B45", discret: "#4B5A50" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le bagel garni à droite : pain du bas, fromage, saumon, salade, pain du haut.
    const w = 0.12 * u, x = xD - w
    const etages = [["d_pain_bas", 0.026, "primaire"], ["d_fromage", 0.012, "surface"], ["d_saumon", 0.012, "accent"], ["d_salade", 0.01, "accent"], ["d_pain_haut", 0.03, "primaire"]] as const
    let y = y1
    for (const [id, h, coul] of etages) {
      y -= h * a
      els.push(D({ id, genre: "pastille", x: id === "d_salade" ? x - 0.006 * u : x, y, w: id === "d_salade" ? w + 0.012 * u : w, h: h * a + 0.002 * a, fond: coul, opacite: id === "d_saumon" ? 0.75 : 1, rayon: id.startsWith("d_pain") ? 0.014 * u : 0.004 * u }))
    }
    for (let k = 0; k < 5; k++) els.push(D({ id: `d_graine_haut${k}`, genre: "pastille", x: x + w * (0.15 + k * 0.16), y: y + 0.008 * a, w: 0.008 * u, h: 0.004 * a, fond: "surface", rotation: k % 2 ? 25 : -25 }))
    // Le bagel entier, couché, à gauche : l'anneau, le trou, le sésame.
    const R = 0.045 * u, cx = x - 0.07 * u, cy = y1 - R * A(f)
    els.push(rond("d_bagel", f, cx, cy, R, { fond: "primaire" }), rond("d_trou", f, cx, cy, R * 0.32, { fond: "fond" }))
    for (const [k, [px, py]] of ([[-0.6, -0.4], [0.5, -0.5], [0.65, 0.3], [-0.5, 0.5], [0, -0.7]] as const).entries()) els.push(D({ id: `d_sesame${k}`, genre: "pastille", x: cx + px * R, y: cy + py * R * A(f), w: 0.008 * u, h: 0.004 * a, fond: "surface", rotation: 30 }))
    // Le café à emporter, plus à gauche.
    const tx = cx - 0.1 * u
    els.push(
      D({ id: "d_gobelet", genre: "pastille", x: tx, y: y1 - 0.09 * a, w: 0.04 * u, h: 0.09 * a, fond: "surface", rayon: 0.004 * u }),
      D({ id: "d_manchon", genre: "pastille", x: tx, y: y1 - 0.06 * a, w: 0.04 * u, h: 0.03 * a, fond: "accent" }),
      D({ id: "d_couvercle", genre: "pastille", x: tx - 0.004 * u, y: y1 - 0.1 * a, w: 0.048 * u, h: 0.012 * a, fond: "discret", rayon: 0.004 * u }),
    )
    // En tête, des graines de sésame (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (const [k, [dx, dy, rot]] of ([[0.07, 0.03, 20], [0.09, 0.05, -30], [0.115, 0.035, 60], [0.14, 0.05, 0]] as const).entries())
        els.push(D({ id: `d_graine${k}`, genre: "pastille", x: X(f, dx), y: y0 + dy * a, w: 0.016 * u, h: 0.008 * a, fond: "primaire", rayon: 0.004 * u, rotation: rot }))
    }
    return els
  },
}

// ── 277. Hot-dog ─────────────────────────────────────────────────────────────
// Le hot-dog : un jaune moutarde pâle, un hot-dog et son filet de sauce au pied sur sa barquette, un flacon en tête.
const hotdog: Theme = {
  id: "hotdog", nom: "Hot-dog", ambiance: "Festif",
  description: "Le stand de hot-dogs : un jaune moutarde pâle, un grand hot-dog au pied dans sa barquette bleue, la saucisse rouge qui dépasse du pain, un zigzag de sauce, un flacon en tête.",
  pourQui: "Hot-dogs, stands et food-trucks, snacks de stade, fêtes foraines, street-food",
  palette: { fond: "#FFF6D1", surface: "#FFFFFF", texte: "#2B1C0A", primaire: "#B32D1E", accent: "#1E5A8C", discret: "#5C4628" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La barquette, le pain arrière, la saucisse, le pain avant, la sauce en zigzag.
    const w = 0.26 * u, x = X(f, 0.96) - w, yB = y1 - 0.03 * a
    els.push(
      D({ id: "d_pain_arriere", genre: "pastille", x: x + 0.02 * u, y: yB - 0.06 * a, w: w - 0.04 * u, h: 0.05 * a, fond: "discret", rayon: 0.025 * u }),
      D({ id: "d_saucisse", genre: "pastille", x, y: yB - 0.05 * a, w, h: 0.03 * a, fond: "primaire", rayon: 0.015 * u }),
      D({ id: "d_pain_avant", genre: "pastille", x: x + 0.02 * u, y: yB - 0.03 * a, w: w - 0.04 * u, h: 0.035 * a, fond: "discret", rayon: 0.017 * u }),
      D({ id: "d_barquette", genre: "pastille", x: x + 0.01 * u, y: yB, w: w - 0.02 * u, h: 0.03 * a, fond: "accent", rayon: 0.004 * u }),
    )
    for (let k = 0; k < 7; k++) els.push(D({ id: `d_sauce${k}`, genre: "pastille", x: x + 0.03 * u + k * 0.028 * u, y: yB - 0.04 * a, w: 0.032 * u, h: 0.005 * a, fond: "surface", rayon: 0.0025 * u, rotation: k % 2 ? 35 : -35 }))
    // En tête, un flacon de sauce : le corps, l'embout (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(
        D({ id: "d_flacon", genre: "pastille", x: kx, y: y0 + 0.025 * a, w: 0.026 * u, h: 0.05 * a, fond: "primaire", rayon: 0.008 * u }),
        D({ id: "d_embout", genre: "pastille", x: kx + 0.008 * u, y: y0 + 0.01 * a, w: 0.01 * u, h: 0.018 * a, fond: "texte", rayon: 0.003 * u }),
      )
    }
    return els
  },
}

// ── 278. Cornet ──────────────────────────────────────────────────────────────
// Le fish and chips : un bleu de port, un cornet de frites dorées et un poisson pané au pied, un petit poisson en tête.
const cornet: Theme = {
  id: "cornet", nom: "Cornet", ambiance: "Brut",
  description: "Le fish and chips : un bleu de port, un cornet rayé corail au pied d'où dépassent des frites dorées, un poisson pané couché à côté avec sa queue, un quartier de citron, un petit poisson en tête.",
  pourQui: "Fish and chips, friteries, baraques à frites, snacks du port, cuisine de bord de mer à emporter",
  palette: { fond: "#10304A", surface: "#193F5E", texte: "#F3F7FA", primaire: "#F4C15D", accent: "#F7A9A3", discret: "#C9D6E2" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Les frites d'abord (le cornet les cache en bas), puis le cornet et ses rayures.
    const w = 0.08 * u, h = 0.1 * a, x = xD - w - 0.01 * u, y = y1 - h
    for (const [k, [px, l, rot]] of ([[0.1, 0.05, -8], [0.28, 0.065, 4], [0.46, 0.055, -3], [0.64, 0.07, 6], [0.8, 0.05, 12]] as const).entries())
      els.push(D({ id: `d_frite${k}`, genre: "pastille", x: x + w * px, y: y - l * a, w: 0.012 * u, h: (l + 0.03) * a, fond: "primaire", rayon: 0.002 * u, rotation: rot }))
    els.push(D({ id: "d_cornet", genre: "pastille", x, y, w, h, fond: "texte", rayon: 0.006 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_rayure${k}`, genre: "pastille", x: x + w * (0.12 + k * 0.3), y, w: w * 0.14, h, fond: "accent" }))
    // Le poisson pané couché à gauche : le corps, la queue ; le citron.
    const px = x - 0.16 * u, py = y1 - 0.04 * a
    els.push(
      losange("d_queue", f, px - 0.004 * u, py + 0.017 * a, 0.03 * u, "primaire"),
      D({ id: "d_poisson_pane", genre: "pastille", x: px, y: py, w: 0.12 * u, h: 0.035 * a, fond: "primaire", rayon: 0.017 * u }),
      rond("d_citron", f, px + 0.13 * u, y1 - 0.012 * a, 0.012 * u, { fond: "discret" }),
    )
    // En tête, un petit poisson : le corps et la queue (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.035 * a
      els.push(
        losange("d_queue_poisson", f, kx - 0.004 * u, ky + 0.008 * a, 0.018 * u, "accent"),
        D({ id: "d_poisson", genre: "pastille", x: kx, y: ky, w: 0.045 * u, h: 0.018 * a, fond: "accent", rayon: 0.009 * u }),
      )
    }
    return els
  },
}

// ── 279. Burrito ─────────────────────────────────────────────────────────────
// Le burrito : un abricot pâle, un burrito roulé dans son papier au pied, un avocat et un piment, un piment en tête.
const burrito: Theme = {
  id: "burrito", nom: "Burrito", ambiance: "Festif",
  description: "Le comptoir tex-mex : un abricot pâle, un burrito roulé au pied, la galette blanche, la garniture qui dépasse et le papier qui l'enveloppe, un demi-avocat et un piment rouge à côté.",
  pourQui: "Burritos, cantines tex-mex, quesadillas, bowls mexicains, food-trucks latinos",
  palette: { fond: "#FDEBDD", surface: "#FFFFFF", texte: "#2C1810", primaire: "#B0361A", accent: "#2E6B2E", discret: "#5E4330" },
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
    // Le burrito debout : la garniture au-dessus, la galette, le papier sur le bas.
    const w = 0.08 * u, h = 0.17 * a, x = xD - w - 0.02 * u, y = y1 - h
    for (const [k, [px, coul]] of ([[0.15, "accent"], [0.45, "primaire"], [0.72, "accent"]] as const).entries())
      els.push(rond(`d_garniture${k}`, f, x + w * px + 0.01 * u, y + 0.006 * a, 0.016 * u, { fond: coul }))
    els.push(
      D({ id: "d_galette", genre: "cadre", x, y: y + 0.01 * a, w, h: h - 0.01 * a, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.02 * u }),
      D({ id: "d_papier", genre: "pastille", x: x - 0.004 * u, y: y + h * 0.55, w: w + 0.008 * u, h: h * 0.45, fond: "discret", rayon: 0.006 * u }),
      D({ id: "d_pli_papier", genre: "trait", x: x - 0.004 * u, y: y + h * 0.55, w: w + 0.008 * u, h: 0.004 * a, fond: "fond", opacite: 0.6 }),
    )
    // Le demi-avocat : la peau, la chair, le noyau ; puis le piment.
    const ax = x - 0.08 * u, ay = y1 - 0.05 * a
    els.push(
      rond("d_avocat", f, ax, ay, 0.04 * u, { fond: "accent" }),
      rond("d_chair", f, ax, ay, 0.03 * u, { fond: "surface", opacite: 0.85 }),
      rond("d_noyau", f, ax, ay + 0.005 * a, 0.014 * u, { fond: "discret" }),
      D({ id: "d_piment_bas", genre: "pastille", x: ax - 0.12 * u, y: y1 - 0.02 * a, w: 0.07 * u, h: 0.018 * a, fond: "primaire", rayon: 0.009 * u, rotation: -10 }),
      D({ id: "d_queue_piment", genre: "pastille", x: ax - 0.055 * u, y: y1 - 0.034 * a, w: 0.016 * u, h: 0.008 * a, fond: "accent", rayon: 0.004 * u, rotation: -30 }),
    )
    // En tête, un petit piment (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(
        D({ id: "d_piment", genre: "pastille", x: kx, y: y0 + 0.03 * a, w: 0.045 * u, h: 0.014 * a, fond: "primaire", rayon: 0.007 * u, rotation: 15 }),
        D({ id: "d_tige_piment", genre: "pastille", x: kx + 0.04 * u, y: y0 + 0.022 * a, w: 0.012 * u, h: 0.006 * a, fond: "accent", rayon: 0.003 * u, rotation: -20 }),
      )
    }
    return els
  },
}

// ── 280. Whisky ──────────────────────────────────────────────────────────────
// Le bar à whisky : un chêne sombre, un verre ambré à deux glaçons et un fût cerclé au pied, un glaçon en tête.
const whisky: Theme = {
  id: "whisky", nom: "Whisky", ambiance: "Élégant",
  description: "Le bar à whisky : un chêne sombre, un verre bas au pied rempli d'ambre avec deux glaçons, un fût de chêne cerclé derrière lui, un glaçon en tête.",
  pourQui: "Bars à whisky et à rhum, distilleries, dégustations de spiritueux, cavistes spécialisés, clubs de dégustation",
  palette: { fond: "#1F1611", surface: "#2C2019", texte: "#F7EBDD", primaire: "#E0A43A", accent: "#9EC3D9", discret: "#D7C2A8" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le fût derrière, à droite : le corps bombé, trois cercles.
    const wF = 0.12 * u, hF = 0.16 * a, xF = xD - wF
    els.push(D({ id: "d_fut", genre: "pastille", x: xF, y: y1 - hF, w: wF, h: hF, fond: "primaire", opacite: 0.4, rayon: 0.03 * u }))
    for (const [k, p] of [0.15, 0.5, 0.82].entries()) els.push(D({ id: `d_cercle${k}`, genre: "pastille", x: xF, y: y1 - hF + hF * p, w: wF, h: 0.008 * a, fond: "discret", opacite: 0.9 }))
    // Le verre devant, à gauche du fût : l'ambre, deux glaçons, la paroi.
    const w = 0.1 * u, h = 0.12 * a, x = xF - w - 0.025 * u, y = y1 - h
    els.push(
      D({ id: "d_ambre", genre: "pastille", x, y: y + h * 0.4, w, h: h * 0.6, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_glacon0", genre: "pastille", x: x + w * 0.12, y: y + h * 0.28, w: w * 0.36, h: h * 0.3, fond: "accent", opacite: 0.75, rayon: 0.003 * u, rotation: -12 }),
      D({ id: "d_glacon1", genre: "pastille", x: x + w * 0.5, y: y + h * 0.36, w: w * 0.34, h: h * 0.28, fond: "accent", opacite: 0.6, rayon: 0.003 * u, rotation: 10 }),
      D({ id: "d_verre", genre: "cadre", x, y, w, h, bordure: "texte", epaisseur: 0.004 * u, rayon: 0.004 * u }),
    )
    // En tête, un glaçon (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(D({ id: "d_glacon", genre: "pastille", x: X(f, 0.07), y: y0 + 0.02 * a, w: 0.03 * u, h: 0.03 * u * A(f), fond: "accent", rayon: 0.004 * u, rotation: 12 }))
    }
    return els
  },
}

export const THEMES_GOURMANDISES: readonly Theme[] = [cupcake, cookie, nougat, bagel, hotdog, cornet, burrito, whisky]
