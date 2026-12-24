// themesRecolte.ts — la collection « Récolte » : huit styles pour ceux qui cultivent, cueillent et transforment (v780).
//
// Le vigneron, la jardinerie, la cueillette à la ferme, l'huilerie, les champignons et la truffe, la confiture,
// le moulin et la farine, les œufs fermiers. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en
// rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus.
// Titres en Cormorant (v762). Formes pleines en ronds et pastilles, posées bas et dans le cadre : l'écran en deux
// efface du panneau de gauche ce qui en sort (v771). Module PUR.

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

// ── 249. Cep ─────────────────────────────────────────────────────────────────
// Le vigneron : une lie de vin profonde, une grappe dorée et ses feuilles au pied, un bouchon en tête.
const cep: Theme = {
  id: "cep", nom: "Cep", ambiance: "Élégant",
  description: "Le domaine viticole : une lie de vin profonde, une grappe de raisin doré au pied avec ses trois feuilles et sa vrille, le cep tordu dessous, un bouchon en tête.",
  pourQui: "Vignerons, domaines viticoles, œnotourisme, dégustations au domaine, vendanges et portes ouvertes de caves",
  palette: { fond: "#3B1530", surface: "#4A1D3D", texte: "#FBEFF4", primaire: "#E7C56B", accent: "#B7E0A8", discret: "#E2C7D6" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le cep : le tronc à droite, du sol jusqu'au cordon qui porte la grappe.
    const cx = X(f, 0.96) - 0.1 * u, r = 0.016 * u, yH = y1 - 0.24 * a
    els.push(
      D({ id: "d_tronc", genre: "pastille", x: cx + 0.07 * u, y: yH - 0.006 * a, w: 0.016 * u, h: y1 - yH + 0.006 * a, fond: "discret", rayon: 0.006 * u }),
      D({ id: "d_cordon", genre: "pastille", x: cx - 0.004 * u, y: yH - 0.006 * a, w: 0.086 * u, h: 0.01 * a, fond: "discret", rayon: 0.005 * u }),
    )
    // Les feuilles et la queue, puis la grappe en rangs de 4, 3, 2, 1 grains.
    for (const [k, dx] of [-0.045, 0, 0.045].entries()) els.push(rond(`d_feuille${k}`, f, cx + dx * u, yH + (k === 1 ? -0.012 : 0) * a, 0.028 * u, { fond: "accent" }))
    els.push(
      D({ id: "d_queue", genre: "trait", x: cx - 0.002 * u, y: yH, w: 0.004 * u, h: 0.04 * a, fond: "discret" }),
      rond("d_vrille", f, cx + 0.06 * u, yH + 0.04 * a, 0.012 * u, { bordure: "accent", epaisseur: 0.003 * u }),
    )
    let n = 0
    for (const [rang, nb] of [4, 3, 2, 1].entries())
      for (let k = 0; k < nb; k++) els.push(rond(`d_grain${n++}`, f, cx + (k - (nb - 1) / 2) * 2 * r, yH + 0.05 * a + rang * 1.7 * r * A(f), r, { fond: "primaire", bordure: "fond", epaisseur: 0.002 * u }))
    // En tête, un bouchon (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(
        D({ id: "d_bouchon", genre: "pastille", x: kx, y: y0 + 0.02 * a, w: 0.05 * u, h: 0.03 * a, fond: "discret", rayon: 0.008 * u }),
        D({ id: "d_bague", genre: "trait", x: kx + 0.035 * u, y: y0 + 0.02 * a, w: 0.004 * u, h: 0.03 * a, fond: "surface" }),
      )
    }
    return els
  },
}

// ── 250. Arrosoir ────────────────────────────────────────────────────────────
// La jardinerie : un vert tendre, un arrosoir orange qui arrose une jeune pousse au pied, trois graines en tête.
const arrosoir: Theme = {
  id: "arrosoir", nom: "Arrosoir", ambiance: "Chaleureux",
  description: "La jardinerie : un vert tendre, un arrosoir orange au pied avec son anse, son bec et sa pomme, quatre gouttes qui tombent sur une jeune pousse, trois graines en tête.",
  pourQui: "Jardineries, graineteries, plants potagers, semences, ateliers de jardinage et de rempotage",
  palette: { fond: "#E8F1E4", surface: "#FFFFFF", texte: "#15291A", primaire: "#2E6B3A", accent: "#A8401A", discret: "#4B5D4E" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'arrosoir : l'anse derrière, le corps, le bec incliné vers la gauche, la pomme.
    const w = 0.12 * u, h = 0.1 * a, x = X(f, 0.96) - w, y = y1 - h
    els.push(
      rond("d_anse", f, x + w * 0.62, y, 0.04 * u, { bordure: "accent", epaisseur: 0.008 * u }),
      D({ id: "d_bec", genre: "pastille", x: x - 0.07 * u, y: y + h * 0.18, w: 0.1 * u, h: 0.014 * a, fond: "accent", rotation: 32 }),
      D({ id: "d_corps", genre: "pastille", x, y, w, h, fond: "accent", rayon: 0.012 * u }),
      D({ id: "d_bande", genre: "pastille", x, y: y + h * 0.35, w, h: h * 0.12, fond: "surface", opacite: 0.7 }),
      rond("d_pomme", f, x - 0.07 * u, y + h * 0.05, 0.014 * u, { fond: "accent" }),
    )
    // Les gouttes, puis la pousse : sa tige et ses deux feuilles.
    const px = x - 0.1 * u
    for (let k = 0; k < 4; k++) els.push(losange(`d_goutte${k}`, f, px + (k % 2) * 0.016 * u, y + h * 0.3 + k * 0.018 * a, 0.008 * u, "primaire"))
    els.push(
      D({ id: "d_tige", genre: "trait", x: px + 0.006 * u, y: y1 - 0.045 * a, w: 0.004 * u, h: 0.045 * a, fond: "primaire" }),
      D({ id: "d_pousse0", genre: "pastille", x: px - 0.016 * u, y: y1 - 0.05 * a, w: 0.022 * u, h: 0.011 * a, fond: "primaire", rayon: 0.006 * u, rotation: -25 }),
      D({ id: "d_pousse1", genre: "pastille", x: px + 0.01 * u, y: y1 - 0.04 * a, w: 0.022 * u, h: 0.011 * a, fond: "primaire", rayon: 0.006 * u, rotation: 25 }),
      D({ id: "d_terre", genre: "pastille", x: px - 0.03 * u, y: y1 - 0.006 * a, w: 0.07 * u, h: 0.006 * a, fond: "discret", rayon: 0.003 * u }),
    )
    // En tête, trois graines (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(D({ id: `d_graine${k}`, genre: "pastille", x: X(f, 0.07) + k * 0.024 * u, y: y0 + (0.03 + (k % 2) * 0.01) * a, w: 0.014 * u, h: 0.022 * a, fond: "discret", rayon: 0.007 * u, rotation: k % 2 ? 20 : -15 }))
    }
    return els
  },
}

// ── 251. Fraise ──────────────────────────────────────────────────────────────
// La cueillette : un rose pâle, une barquette et trois grosses fraises au pied, une fleur de fraisier en tête.
const fraise: Theme = {
  id: "fraise", nom: "Fraise", ambiance: "Festif",
  description: "La cueillette à la ferme : un rose pâle, une barquette en bois au pied et trois grosses fraises posées dessus avec leurs akènes et leur collerette, une fleur en tête.",
  pourQui: "Cueillettes à la ferme, fraiseraies, fruits rouges, vente directe à la ferme, marchés de producteurs",
  palette: { fond: "#FFE9EC", surface: "#FFFFFF", texte: "#2E1216", primaire: "#B4202F", accent: "#2F6B2A", discret: "#5E3B40" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La barquette et ses lattes.
    const w = 0.22 * u, x = X(f, 0.96) - w, hB = 0.05 * a, yB = y1 - hB
    els.push(D({ id: "d_barquette", genre: "pastille", x, y: yB, w, h: hB, fond: "discret", rayon: 0.004 * u }))
    for (let k = 1; k < 4; k++) els.push(D({ id: `d_latte${k}`, genre: "trait", x, y: yB + k * hB / 4, w, h: 0.002 * a, fond: "fond", opacite: 0.6 }))
    // Trois fraises : la pointe en losange, le corps en rond, la collerette, les akènes.
    for (const [k, [dx, R]] of ([[0.22, 0.032], [0.5, 0.04], [0.78, 0.03]] as const).entries()) {
      const cx = x + w * dx, cy = yB - R * 0.6 * A(f)
      els.push(
        losange(`d_pointe${k}`, f, cx, cy + R * 0.5 * A(f), R * 1.25, "primaire"),
        rond(`d_fraise${k}`, f, cx, cy, R, { fond: "primaire" }),
        D({ id: `d_collerette${k}`, genre: "pastille", x: cx - R * 0.7, y: cy - R * A(f) - 0.006 * a, w: R * 1.4, h: 0.012 * a, fond: "accent", rayon: 0.006 * u }),
      )
      for (const [j, [ax, ay]] of ([[-0.35, -0.15], [0.35, 0.05], [-0.1, 0.45]] as const).entries())
        els.push(rond(`d_akene${k}_${j}`, f, cx + ax * R, cy + ay * R * A(f), 0.0025 * u, { fond: "surface" }))
    }
    // En tête, une fleur de fraisier : cinq pétales autour d'un cœur (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a, p = 0.012 * u
      for (const [j, [ax, ay]] of ([[0, -1], [0.95, -0.3], [0.6, 0.8], [-0.6, 0.8], [-0.95, -0.3]] as const).entries())
        els.push(rond(`d_petale${j}`, f, kx + ax * p, ky + ay * p * A(f), p * 0.8, { fond: "primaire" }))
      els.push(rond("d_coeur", f, kx, ky, p * 0.55, { fond: "accent" }))
    }
    return els
  },
}

// ── 252. Olive ───────────────────────────────────────────────────────────────
// L'huilerie : un ivoire d'olive, un rameau chargé d'olives et une bouteille d'huile au pied, une goutte en tête.
const olive: Theme = {
  id: "olive", nom: "Olive", ambiance: "Élégant",
  description: "Le moulin à huile : un ivoire d'olive, une bouteille d'huile ambrée au pied avec son bouchon, un rameau d'olivier à ses côtés, feuilles fines et olives noires et vertes, une goutte en tête.",
  pourQui: "Huileries, moulins à huile, oléiculteurs, épiceries de produits d'olive, dégustations d'huiles",
  palette: { fond: "#F0EEDC", surface: "#FFFFFF", texte: "#23261A", primaire: "#4F5E1E", accent: "#8A4B12", discret: "#575A45" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La bouteille : le corps, l'étiquette, le col, le bouchon.
    const wB = 0.06 * u, hB = 0.17 * a, xB = X(f, 0.96) - wB, yB = y1 - hB
    els.push(
      D({ id: "d_col", genre: "pastille", x: xB + wB * 0.32, y: yB - 0.05 * a, w: wB * 0.36, h: 0.06 * a, fond: "accent" }),
      D({ id: "d_bouchon", genre: "pastille", x: xB + wB * 0.28, y: yB - 0.068 * a, w: wB * 0.44, h: 0.02 * a, fond: "texte", rayon: 0.003 * u }),
      D({ id: "d_bouteille", genre: "pastille", x: xB, y: yB, w: wB, h: hB, fond: "accent", rayon: 0.014 * u }),
      D({ id: "d_etiquette_huile", genre: "pastille", x: xB + wB * 0.12, y: yB + hB * 0.4, w: wB * 0.76, h: hB * 0.3, fond: "surface", rayon: 0.003 * u }),
    )
    // Le rameau couché à gauche : la branche, six feuilles fines, quatre olives.
    const xR = xB - 0.2 * u, yR = y1 - 0.03 * a
    els.push(D({ id: "d_rameau", genre: "pastille", x: xR, y: yR, w: 0.17 * u, h: 0.005 * a, fond: "discret", rayon: 0.002 * u, rotation: -8 }))
    for (let k = 0; k < 6; k++) els.push(D({ id: `d_feuille${k}`, genre: "pastille", x: xR + 0.01 * u + k * 0.026 * u, y: yR - (k % 2 ? 0.024 : -0.004) * a - k * 0.002 * a, w: 0.03 * u, h: 0.009 * a, fond: "primaire", rayon: 0.005 * u, rotation: k % 2 ? -30 : 30 }))
    for (const [k, dx] of [0.04, 0.08, 0.12, 0.15].entries()) els.push(rond(`d_olive${k}`, f, xR + dx * u, yR + 0.016 * a - k * 0.003 * a, 0.009 * u, { fond: k % 2 ? "primaire" : "texte" }))
    // En tête, une goutte d'huile (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.045 * a
      els.push(
        losange("d_pointe_goutte", f, kx, ky - 0.008 * a, 0.017 * u, "accent"),
        rond("d_goutte", f, kx, ky, 0.012 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 253. Cèpe ────────────────────────────────────────────────────────────────
// Les champignons : un sous-bois sombre, trois cèpes sur la mousse au pied, des frondes de fougère en tête.
const cepe: Theme = {
  id: "cepe", nom: "Cèpe", ambiance: "Chaleureux",
  description: "Le sous-bois : un brun d'humus, trois cèpes de tailles différentes au pied avec leur chapeau bombé et leur pied clair, la mousse autour, trois frondes de fougère en tête.",
  pourQui: "Champignonnières, trufficulteurs, marchés aux truffes, sorties mycologiques, épiceries de produits des bois",
  palette: { fond: "#2F2419", surface: "#3E3022", texte: "#F7EDE0", primaire: "#E0A458", accent: "#A9CF9A", discret: "#D6C2AA" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La mousse au ras du bas.
    const xD = X(f, 0.96)
    for (let k = 0; k < 7; k++) els.push(rond(`d_mousse${k}`, f, xD - 0.02 * u - k * 0.034 * u, y1 - 0.008 * a, (0.016 - (k % 3) * 0.003) * u, { fond: "accent", opacite: 0.75 }))
    // Trois cèpes : le pied, puis le chapeau en demi-dôme posé dessus.
    for (const [k, [dx, s]] of ([[0.05, 1], [0.13, 0.7], [0.2, 0.55]] as const).entries()) {
      const cx = xD - dx * u - 0.02 * u, wP = 0.03 * s * u, hP = 0.07 * s * a, wC = 0.08 * s * u, hC = 0.04 * s * a
      els.push(
        D({ id: `d_pied${k}`, genre: "pastille", x: cx - wP / 2, y: y1 - 0.01 * a - hP, w: wP, h: hP + 0.004 * a, fond: "discret", rayon: 0.01 * s * u }),
        D({ id: `d_chapeau${k}`, genre: "pastille", x: cx - wC / 2, y: y1 - 0.01 * a - hP - hC * 0.7, w: wC, h: hC, fond: "primaire", rayon: 0.04 * s * u }),
      )
    }
    // En tête, trois frondes de fougère en losanges (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(losange(`d_fougere${k}`, f, X(f, 0.08 + k * 0.028), y0 + (0.035 - (k % 2) * 0.01) * a, (0.018 - (k % 2) * 0.004) * u, "accent"))
    }
    return els
  },
}

// ── 254. Confiture ───────────────────────────────────────────────────────────
// La confiture : un abricot pâle, deux pots coiffés de vichy au pied avec leur étiquette, deux cerises en tête.
const confiture: Theme = {
  id: "confiture", nom: "Confiture", ambiance: "Rétro",
  description: "Le confiturier : un abricot pâle, deux pots de confiture au pied coiffés d'un carré de vichy bleu noué d'un fil, leur étiquette blanche, deux cerises en tête.",
  pourQui: "Confituriers, conserveries artisanales, producteurs de confitures et de miels de fruits",
  palette: { fond: "#FFF1E0", surface: "#FFFFFF", texte: "#2D1A12", primaire: "#A3201E", accent: "#2E5E8C", discret: "#5E4538" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Deux pots : le grand à droite, le petit à gauche.
    for (const [k, [dx, s]] of ([[0.08, 1], [0.2, 0.75]] as const).entries()) {
      const w = 0.09 * s * u, h = 0.12 * s * a, x = X(f, 0.96) - dx * u - w / 2, y = y1 - h
      els.push(
        D({ id: `d_pot${k}`, genre: "pastille", x, y, w, h, fond: "primaire", rayon: 0.012 * s * u }),
        D({ id: `d_etiquette${k}`, genre: "pastille", x: x + w * 0.15, y: y + h * 0.4, w: w * 0.7, h: h * 0.3, fond: "surface", rayon: 0.003 * u }),
        D({ id: `d_couvercle${k}`, genre: "pastille", x: x - w * 0.1, y: y - 0.022 * s * a, w: w * 1.2, h: 0.03 * s * a, fond: "accent", rayon: 0.004 * u }),
      )
      // Le vichy : deux rangs de carreaux clairs sur le couvercle, puis le fil noué.
      for (let j = 0; j < 4; j++) els.push(D({ id: `d_vichy${k}_${j}`, genre: "pastille", x: x - w * 0.1 + (j * 0.3 + 0.03) * w, y: y - 0.022 * s * a + (j % 2) * 0.015 * s * a, w: w * 0.15, h: 0.015 * s * a, fond: "surface", opacite: 0.7 }))
      els.push(D({ id: `d_fil${k}`, genre: "trait", x, y: y + 0.004 * a, w, h: 0.003 * a, fond: "texte" }))
    }
    // En tête, deux cerises et leurs queues (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08)
      els.push(
        D({ id: "d_queue_cerise0", genre: "trait", x: kx + 0.008 * u, y: y0 + 0.015 * a, w: 0.003 * u, h: 0.035 * a, fond: "discret", rotation: -18 }),
        D({ id: "d_queue_cerise1", genre: "trait", x: kx + 0.016 * u, y: y0 + 0.015 * a, w: 0.003 * u, h: 0.035 * a, fond: "discret", rotation: 18 }),
        rond("d_cerise0", f, kx, y0 + 0.05 * a, 0.012 * u, { fond: "primaire" }),
        rond("d_cerise1", f, kx + 0.03 * u, y0 + 0.05 * a, 0.012 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 255. Moulin ──────────────────────────────────────────────────────────────
// La farine : un bleu de ciel, un moulin à vent et ses quatre ailes au pied, un sac de farine, un épi en tête.
const moulin: Theme = {
  id: "moulin", nom: "Moulin", ambiance: "Rétro",
  description: "La meunerie : un bleu de ciel clair, un moulin à vent au pied avec sa tour, son toit et ses quatre ailes en croix, un sac de farine à côté, un épi en tête.",
  pourQui: "Meuneries, minoteries, moulins à vent et à eau, farines de producteurs, boulangeries paysannes",
  palette: { fond: "#DCE8F2", surface: "#FFFFFF", texte: "#13243A", primaire: "#8C3B1E", accent: "#2C5C8A", discret: "#4A5868" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La tour, la porte, le toit ; puis les ailes en croix autour du moyeu.
    const w = 0.07 * u, h = 0.14 * a, cx = X(f, 0.96) - 0.1 * u, y = y1 - h, cy = y - 0.01 * a, L = 0.2 * u
    els.push(
      D({ id: "d_aile0", genre: "pastille", x: cx - L / 2, y: cy - 0.008 * a, w: L, h: 0.016 * a, fond: "discret", rotation: 45 }),
      D({ id: "d_aile1", genre: "pastille", x: cx - L / 2, y: cy - 0.008 * a, w: L, h: 0.016 * a, fond: "discret", rotation: -45 }),
      D({ id: "d_tour", genre: "pastille", x: cx - w / 2, y, w, h, fond: "surface", rayon: 0.004 * u }),
      D({ id: "d_porte", genre: "pastille", x: cx - w * 0.18, y: y1 - h * 0.3, w: w * 0.36, h: h * 0.3, fond: "primaire", rayon: 0.01 * u }),
      D({ id: "d_toit", genre: "pastille", x: cx - w * 0.6, y: y - 0.03 * a, w: w * 1.2, h: 0.035 * a, fond: "primaire", rayon: 0.03 * u }),
      rond("d_moyeu", f, cx, cy, 0.01 * u, { fond: "texte" }),
    )
    // Le sac de farine, à gauche.
    const xs = cx - 0.17 * u
    els.push(
      D({ id: "d_sac", genre: "pastille", x: xs, y: y1 - 0.07 * a, w: 0.06 * u, h: 0.07 * a, fond: "surface", rayon: 0.012 * u }),
      D({ id: "d_lien", genre: "pastille", x: xs + 0.012 * u, y: y1 - 0.074 * a, w: 0.036 * u, h: 0.01 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_marque_sac", genre: "pastille", x: xs + 0.018 * u, y: y1 - 0.04 * a, w: 0.024 * u, h: 0.016 * a, fond: "accent" }),
    )
    // En tête, un épi : la tige et ses grains en chevrons (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08)
      els.push(D({ id: "d_epi", genre: "trait", x: kx, y: y0 + 0.015 * a, w: 0.003 * u, h: 0.06 * a, fond: "primaire" }))
      for (let k = 0; k < 4; k++) for (const [j, s] of [-1, 1].entries())
        els.push(D({ id: `d_grain${k}_${j}`, genre: "pastille", x: kx + (s < 0 ? -0.012 : 0.003) * u, y: y0 + (0.02 + k * 0.011) * a, w: 0.012 * u, h: 0.006 * a, fond: "primaire", rayon: 0.003 * u, rotation: s * -35 }))
    }
    return els
  },
}

// ── 256. Œuf ──────────────────────────────────────────────────────────────────
// Les œufs fermiers : une crème de coquille, une boîte d'œufs ouverte au pied, une plume en tête.
const oeuf: Theme = {
  id: "oeuf", nom: "Œuf", ambiance: "Minimal",
  description: "Les œufs fermiers : une crème de coquille, une boîte d'œufs ouverte au pied, blancs et roux debout dans leurs alvéoles, le couvercle relevé derrière, une plume en tête.",
  pourQui: "Œufs fermiers, poulaillers et élevages de plein air, distributeurs d'œufs, ventes à la ferme",
  palette: { fond: "#FFF8E7", surface: "#FFFFFF", texte: "#2B2416", primaire: "#A64B0A", accent: "#3D6B2F", discret: "#5B5140" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le couvercle relevé, la boîte, puis six œufs en deux rangs.
    const w = 0.24 * u, x = X(f, 0.96) - w, hB = 0.036 * a, yB = y1 - hB
    els.push(
      D({ id: "d_couvercle", genre: "pastille", x, y: yB - 0.085 * a, w, h: 0.06 * a, fond: "discret", opacite: 0.35, rayon: 0.008 * u }),
    )
    // Quatre œufs debout, blancs et roux, puis la boîte qui en cache le bas.
    for (let k = 0; k < 4; k++)
      els.push(D({ id: `d_oeuf${k}`, genre: "cadre", x: x + (k + 0.1) * (w / 4), y: yB - 0.055 * a, w: w / 4 * 0.8, h: 0.068 * a, fond: k === 1 ? "primaire" : "surface", bordure: "discret", epaisseur: 0.002 * u, rayon: 0.02 * u }))
    els.push(D({ id: "d_boite", genre: "pastille", x, y: yB, w, h: hB, fond: "discret", rayon: 0.006 * u }))
    for (let k = 1; k < 4; k++) els.push(D({ id: `d_alveole${k}`, genre: "trait", x: x + k * (w / 4), y: yB, w: 0.002 * u, h: hB * 0.5, fond: "fond", opacite: 0.5 }))
    // En tête, une plume : le rachis et ses barbes (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(
        D({ id: "d_plume", genre: "pastille", x: kx, y: y0 + 0.03 * a, w: 0.07 * u, h: 0.02 * a, fond: "primaire", rayon: 0.01 * u, rotation: -20 }),
        D({ id: "d_rachis", genre: "trait", x: kx - 0.01 * u, y: y0 + 0.04 * a, w: 0.085 * u, h: 0.003 * a, fond: "texte", rotation: -20 }),
      )
    }
    return els
  },
}

export const THEMES_RECOLTE: readonly Theme[] = [cep, arrosoir, fraise, olive, cepe, confiture, moulin, oeuf]
