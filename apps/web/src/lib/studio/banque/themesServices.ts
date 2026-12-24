// themesServices.ts — la collection « Services » : huit styles de plus dans la banque du Studio (v754).
//
// Huit lieux que la banque ne servait pas encore : une crèche et ses cubes, un centre équestre et sa rosette, une
// école de surf au coucher du soleil, un marché couvert sous son auvent, une salle de boxe et ses cordes, une étude de
// notaire, une salle de jeux vidéo en pixels et une patinoire. Mêmes règles que themes.ts : contrastes vérifiés par le
// banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun
// sinus ni cosinus. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, cadre, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 153. Comptine ────────────────────────────────────────────────────────────
// Une crèche : un crème doux, des cubes d'éveil empilés dans le coin, des pois de couleur en tête.
const comptine: Theme = {
  id: "comptine", nom: "Comptine", ambiance: "Festif",
  description: "Une crèche : un crème doux, des cubes d'éveil de trois couleurs empilés dans le coin, des pois tendres en tête.",
  pourQui: "Crèches et micro-crèches, assistantes maternelles, ludothèques, ateliers d'éveil, boutiques pour enfants et anniversaires",
  palette: { fond: "#FFF7EC", surface: "#FFE9CC", texte: "#2D2A4A", primaire: "#2F6FB0", accent: "#C93C5D", discret: "#5A5770" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "caveat" },
  echelle: 0.94,
  textes: {
    etiquette: ST("corps", 0.031, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.084, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.05, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les cubes : trois carrés arrondis, deux en bas, un dessus, chacun sa couleur.
    const s = 0.07 * u, h = s * A(f), xd = X(f, 0.95), yb = y1 - h
    const cube = (id: string, x: number, y: number, fond: "primaire" | "accent" | "surface", rot = 0) =>
      els.push(D({ id, genre: "pastille", x, y, w: s, h, fond, rayon: 0.012 * u, rotation: rot }))
    cube("d_c1", xd - 2 * s - 0.006 * u, yb, "primaire")
    cube("d_c2", xd - s, yb, "accent")
    cube("d_c3", xd - 1.5 * s - 0.003 * u, yb - h - 0.004 * a, "surface", 8)
    // Les pois, en tête (absents avec une photo).
    if (!c.photo) {
      const pois: [number, number, number, "primaire" | "accent" | "surface"][] = [[0.07, 0.03, 0.016, "accent"], [0.13, 0.06, 0.01, "primaire"], [0.85, 0.035, 0.02, "surface"], [0.93, 0.08, 0.012, "accent"]]
      pois.forEach(([x, y, r, fond], k) => els.push(rond(`d_p${k}`, f, X(f, x), y0 + y * a, r * u, { fond })))
    }
    return els
  },
}

// ── 154. Haras ───────────────────────────────────────────────────────────────
// Un centre équestre : un vert de prairie, la rosette d'un concours dans le coin, une lice blanche au pied.
const haras: Theme = {
  id: "haras", nom: "Haras", ambiance: "Élégant",
  description: "Un centre équestre : un vert de prairie, la rosette bleue d'un concours en tête, une lice blanche à deux barres au pied.",
  pourQui: "Centres équestres et poney-clubs, haras, concours hippiques, selleries, pensions pour chevaux et fermes pédagogiques",
  palette: { fond: "#22402F", surface: "#2C5039", texte: "#F5F0E4", primaire: "#E7D3A1", accent: "#8FB7E8", discret: "#C6D1C4" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.033, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.062, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "filet", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La lice : deux barres blanches, des poteaux réguliers.
    const xa = X(f, 0.04), xb = X(f, 0.96), yl = y1 - 0.06 * a
    els.push(
      D({ id: "d_l1", genre: "pastille", x: xa, y: yl, w: xb - xa, h: 0.007 * a, fond: "texte", opacite: 0.85 }),
      D({ id: "d_l2", genre: "pastille", x: xa, y: yl + 0.025 * a, w: xb - xa, h: 0.007 * a, fond: "texte", opacite: 0.85 }),
    )
    const n = 6
    for (let k = 0; k <= n; k++) els.push(D({ id: `d_po${k}`, genre: "pastille", x: xa + k * (xb - xa - 0.012 * u) / n, y: yl - 0.012 * a, w: 0.012 * u, h: 0.06 * a, fond: "texte" }))
    // La rosette, en tête : une collerette dentelée, deux rubans, un cœur crème.
    if (!c.photo) {
      const cx = 0.5, cy = y0 + 0.065 * a, r = 0.045 * u
      els.push(
        D({ id: "d_rub1", genre: "pastille", x: cx - r * 0.55, y: cy, w: r * 0.45, h: r * 1.6 * A(f), fond: "accent", rotation: 14 }),
        D({ id: "d_rub2", genre: "pastille", x: cx + r * 0.1, y: cy, w: r * 0.45, h: r * 1.6 * A(f), fond: "accent", rotation: -14 }),
        dessin("d_ros", f, cx, cy, 2 * r, "eclat:16", "accent"),
        rond("d_rosC", f, cx, cy, r * 0.55, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 155. Swell ───────────────────────────────────────────────────────────────
// Une école de surf : un orangé de fin de journée, un soleil couchant en bandes au pied, des vagues au trait.
const swell: Theme = {
  id: "swell", nom: "Swell", ambiance: "Rétro",
  description: "Une école de surf : un orangé de fin de journée, un soleil couchant rayé au pied, des vagues au trait en tête.",
  pourQui: "Écoles et boutiques de surf, paddle et kitesurf, paillotes et bars de plage, campings du littoral, locations de planches",
  palette: { fond: "#F6DDB8", surface: "#F0C890", texte: "#2B1D3A", primaire: "#B23A1C", accent: "#1F6F7A", discret: "#5A4652" },
  polices: { titre: "anton", corps: "dmsans", accent: "pacifico" },
  textes: {
    etiquette: ST("corps", 0.031, "accent", { majuscules: true, espacement: 0.12, poids: 600 }),
    hero: ST("titre", 0.118, "texte", { majuscules: true, interligne: 0.94 }),
    titre: ST("titre", 0.07, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.046, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "accent", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le soleil couchant : un demi-disque dans le coin bas droit, barré de bandes du fond.
    const r = 0.16 * u, cx = X(f, 0.86), yb = y1
    els.push(dessin("d_sol", f, cx, yb - r * A(f), 2 * r, "forme:demi", "primaire"))
    for (let k = 0; k < 4; k++) {
      const hb = (0.006 + k * 0.004) * a
      els.push(D({ id: `d_bd${k}`, genre: "pastille", x: cx - r, y: yb - r * A(f) * (0.62 - k * 0.15) , w: 2 * r, h: hb, fond: "fond" }))
    }
    // Les vagues au trait, en tête (absentes avec une photo).
    if (!c.photo) {
      els.push(dessin("d_v1", f, X(f, 0.2), y0 + 0.035 * a, 0.28 * u, "vague:4", "accent", { h: 0.035 * a, y: y0 + 0.018 * a }))
      els.push(dessin("d_v2", f, X(f, 0.3), y0 + 0.075 * a, 0.28 * u, "vague:4", "accent", { h: 0.035 * a, y: y0 + 0.058 * a, opacite: 0.5 }))
    }
    return els
  },
}

// ── 156. Auvent ──────────────────────────────────────────────────────────────
// Un marché couvert : un crème de toile, l'auvent rayé à festons en tête, des cagettes de couleur au pied.
const auvent: Theme = {
  id: "auvent", nom: "Auvent", ambiance: "Chaleureux",
  description: "Un marché couvert : un crème de toile, un auvent rayé vert et blanc à festons en tête, une frise de fruits ronds au pied.",
  pourQui: "Marchés couverts et halles, producteurs locaux, AMAP, primeurs, épiceries de quartier et marchés de Noël",
  palette: { fond: "#FBF4E4", surface: "#E9DFC6", texte: "#22311F", primaire: "#2E6B3A", accent: "#C2421C", discret: "#55604F" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.031, "accent", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.062, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.06, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'auvent : des bandes vertes sur toute la largeur, chacune finie par un feston rond (absent avec une photo).
    if (!c.photo) {
      const n = 10, l = 1 / n, h = 0.05 * a
      for (let k = 0; k < n; k++) {
        const fond = k % 2 ? "surface" : "primaire"
        els.push(D({ id: `d_a${k}`, genre: "pastille", x: k * l, y: y0, w: l, h, fond }))
        els.push(rond(`d_f${k}`, f, (k + 0.5) * l, y0 + h, l / 2, { fond }))
      }
    }
    // La frise de fruits, au pied : des ronds rouges et verts, une tige.
    const m = 9, xa = X(f, 0.06), xb = X(f, 0.94), r = 0.018 * u
    for (let k = 0; k < m; k++) {
      const cx = xa + (k + 0.5) * (xb - xa) / m, cy = y1 - 0.035 * a
      els.push(rond(`d_fr${k}`, f, cx, cy, r, { fond: k % 2 ? "primaire" : "accent", opacite: 0.85 }))
      els.push(D({ id: `d_ti${k}`, genre: "pastille", x: cx - 0.002 * u, y: cy - r * A(f) - 0.012 * a, w: 0.004 * u, h: 0.014 * a, fond: "texte", opacite: 0.6 }))
    }
    return els
  },
}

// ── 157. Ring ────────────────────────────────────────────────────────────────
// Une salle de boxe : un noir de salle, trois cordes rouges en tête et au pied, des coins de ring en poteaux.
const ring: Theme = {
  id: "ring", nom: "Ring", ambiance: "Brut",
  description: "Une salle de boxe : un noir de salle, trois cordes rouges tendues en tête et au pied, les poteaux des coins du ring.",
  pourQui: "Salles de boxe et de MMA, clubs d'arts martiaux et dojos, salles de sport, soirées de combat retransmises",
  palette: { fond: "#121212", surface: "#232323", texte: "#F4F4F2", primaire: "#FF4D4D", accent: "#FF4D4D", discret: "#B5B5B0" },
  polices: { titre: "anton", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.031, "primaire", { majuscules: true, espacement: 0.06 }),
    hero: ST("titre", 0.124, "texte", { majuscules: true, interligne: 0.94 }),
    titre: ST("titre", 0.074, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.044, "primaire", { majuscules: true }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xa = X(f, 0.04), xb = X(f, 0.96), wp = 0.022 * u
    // Les cordes : trois traits rouges entre deux poteaux, en tête (sans photo) et au pied.
    const cordes = (id: string, y: number) => {
      for (let k = 0; k < 3; k++) els.push(D({ id: `${id}${k}`, genre: "pastille", x: xa, y: y + k * 0.018 * a, w: xb - xa, h: 0.005 * a, fond: "primaire", opacite: 1 - k * 0.2 }))
      els.push(
        D({ id: `${id}_pG`, genre: "pastille", x: xa - wp / 2, y: y - 0.01 * a, w: wp, h: 0.056 * a, fond: "discret", rayon: 0.004 * u }),
        D({ id: `${id}_pD`, genre: "pastille", x: xb - wp / 2, y: y - 0.01 * a, w: wp, h: 0.056 * a, fond: "discret", rayon: 0.004 * u }),
      )
    }
    if (!c.photo) cordes("d_cH", y0 + 0.02 * a)
    cordes("d_cB", y1 - 0.06 * a)
    return els
  },
}

// ── 158. Étude ───────────────────────────────────────────────────────────────
// Une étude de notaire : un bleu nuit sobre, un double filet fin tout autour, un sceau doré dans l'angle.
const etude: Theme = {
  id: "etude", nom: "Étude", ambiance: "Élégant",
  description: "Une étude de notaire : un bleu nuit sobre, un double filet fin tout autour, un petit sceau doré dans l'angle.",
  pourQui: "Notaires et avocats, experts-comptables, cabinets d'assurance et de conseil, agences bancaires, permanences juridiques",
  palette: { fond: "#14213A", surface: "#1C2B48", texte: "#F2EEE4", primaire: "#D7BE82", accent: "#D7BE82", discret: "#BAC2D0" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.03, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
    hero: ST("titre", 0.106, "texte", { interligne: 0.98, poids: 600 }),
    titre: ST("titre", 0.064, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = X(f, 0.045)
    const els: Element[] = [
      cadre("d_f1", x, y0, y1, { bordure: "primaire", epaisseur: 0.0025 * u }),
      cadre("d_f2", x + 0.012 * u, y0 + 0.012 * a, y1 - 0.012 * a, { bordure: "primaire", epaisseur: 0.001 * u, opacite: 0.7 }),
    ]
    // Le sceau, dans l'angle bas droit : une collerette, un disque, un anneau.
    const cx = X(f, 0.86), cy = y1 - 0.08 * a, r = 0.04 * u
    els.push(
      dessin("d_sc", f, cx, cy, 2 * r, "eclat:24", "primaire"),
      rond("d_scD", f, cx, cy, r * 0.74, { fond: "fond" }),
      rond("d_scA", f, cx, cy, r * 0.56, { bordure: "primaire", epaisseur: 0.002 * u }),
    )
    // Trois filets courts en tête, comme l'en-tête d'un acte (absents avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) els.push(D({ id: `d_en${k}`, genre: "pastille", x: X(f, 0.13), y: y0 + (0.045 + k * 0.012) * a, w: (0.1 - k * 0.025) * u, h: 0.002 * a, fond: "primaire" }))
    return els
  },
}

// ── 159. Pixel ───────────────────────────────────────────────────────────────
// Une salle de jeux vidéo : un violet nuit, un cœur et des vies en gros pixels, une barre d'énergie au pied.
const pixel: Theme = {
  id: "pixel", nom: "Pixel", ambiance: "Festif",
  description: "Une salle de jeux vidéo : un violet nuit, trois vies en cœurs de gros pixels en tête, une barre d'énergie au pied.",
  pourQui: "Salles de jeux vidéo et d'e-sport, tournois en réseau, boutiques de jeux, bars à jeux, anniversaires d'ados",
  palette: { fond: "#1D1238", surface: "#2C1E52", texte: "#F3EEFF", primaire: "#3BE8B0", accent: "#FF5C8A", discret: "#BDB3DB" },
  polices: { titre: "spacemono", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.029, "primaire", { majuscules: true, espacement: 0.06 }),
    hero: ST("titre", 0.09, "texte", { majuscules: true, interligne: 1 }),
    titre: ST("titre", 0.054, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.09 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Un cœur en pixels : une grille de 7 × 6, les cases pleines dessinent le cœur.
    const COEUR = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"]
    const coeur = (id: string, x: number, y: number, p: number, fond: "accent" | "surface") =>
      COEUR.forEach((ligne, j) => [...ligne].forEach((v, i) => { if (v === "1") els.push(D({ id: `${id}_${j}_${i}`, genre: "pastille", x: x + i * p, y: y + j * p * A(f), w: p, h: p * A(f), fond })) }))
    if (!c.photo) {
      const p = 0.011 * u
      for (let k = 0; k < 3; k++) coeur(`d_v${k}`, X(f, 0.95) - (3 - k) * 8.2 * p, y0 + 0.03 * a, p, k < 2 ? "accent" : "surface")
    }
    // La barre d'énergie : un cadre, huit cases dont six pleines.
    const xa = X(f, 0.06), wB = 0.36 * u, hB = 0.028 * a, yB = y1 - hB - 0.01 * a
    els.push(D({ id: "d_bar", genre: "cadre", x: xa, y: yB, w: wB, h: hB, bordure: "primaire", epaisseur: 0.003 * u }))
    const n = 8, pad = 0.006 * u, wc = (wB - pad * (n + 1)) / n
    for (let k = 0; k < n; k++) els.push(D({ id: `d_e${k}`, genre: "pastille", x: xa + pad + k * (wc + pad), y: yB + pad * A(f), w: wc, h: hB - 2 * pad * A(f), fond: k < 6 ? "primaire" : "surface" }))
    return els
  },
}

// ── 160. Patinoire ───────────────────────────────────────────────────────────
// Une patinoire : un bleu glacier très pâle, la ligne rouge et les points d'engagement, des cristaux en tête.
const patinoire: Theme = {
  id: "patinoire", nom: "Patinoire", ambiance: "Minimal",
  description: "Une patinoire : un bleu glacier très pâle, la ligne rouge et les points d'engagement de la piste, des cristaux en tête.",
  pourQui: "Patinoires et clubs de hockey, marchés et villages de Noël, stations de ski, bars d'hiver et soirées givrées",
  palette: { fond: "#EAF4FA", surface: "#D3E7F3", texte: "#0F2A44", primaire: "#1C5D96", accent: "#C8283C", discret: "#3E5873" },
  polices: { titre: "archivo", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.031, "accent", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.098, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.058, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "accent" },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = [cadre("d_bande", X(f, 0.035), y0, y1, { bordure: "primaire", epaisseur: 0.004 * u, rayon: 0.08 * u })]
    // La ligne rouge du milieu, coupée sous le texte : deux tronçons dans les marges.
    els.push(
      D({ id: "d_rgG", genre: "pastille", x: X(f, 0.035), y: 0.5 - 0.003 * a, w: X(f, 0.08) - X(f, 0.035), h: 0.006 * a, fond: "accent" }),
      D({ id: "d_rgD", genre: "pastille", x: X(f, 0.92), y: 0.5 - 0.003 * a, w: X(f, 0.965) - X(f, 0.92), h: 0.006 * a, fond: "accent" }),
    )
    // Les cristaux, en tête (absents avec une photo).
    if (!c.photo) {
      const cr: [number, number, number][] = [[0.14, 0.05, 0.04], [0.24, 0.03, 0.025], [0.78, 0.035, 0.03], [0.87, 0.065, 0.045]]
      cr.forEach(([x, y, s], k) => els.push(dessin(`d_cr${k}`, f, X(f, x), y0 + y * a, s * u, "forme:etincelle", "primaire", { opacite: 0.7 })))
    }
    // Deux points d'engagement, dans les coins du pied : un cercle rouge, son point.
    for (const [k, x] of [["G", 0.12], ["D", 0.88]] as const) els.push(
      rond(`d_eng${k}`, f, X(f, x), y1 - 0.06 * a, 0.032 * u, { bordure: "accent", epaisseur: 0.003 * u }),
      rond(`d_engP${k}`, f, X(f, x), y1 - 0.06 * a, 0.007 * u, { fond: "accent" }),
    )
    return els
  },
}

export const THEMES_SERVICES: readonly Theme[] = [comptine, haras, swell, auvent, ring, etude, pixel, patinoire]
