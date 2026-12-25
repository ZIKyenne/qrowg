// themesDehors.ts — la collection « Dehors » : huit styles pour les artisans du jardin et des abords de la maison (v812).
//
// Le poseur de portails, le débarras, le terrassier, le puisatier, le poseur de clôtures, le poseur de pergolas, le
// poseur de gouttières, le dératiseur. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles
// de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus. Formes
// pleines en ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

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

const NOIRES = { titre: "anton", corps: "dmsans", accent: "cormorant-i" } as const
const LARGES = { titre: "archivo", corps: "dmsans", accent: "cormorant-i" } as const
const SERIFS = { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" } as const

// ── 377. Portail ─────────────────────────────────────────────────────────────
// Le poseur de portails : un gris anthracite clair, un portail coulissant à barreaux au pied entre deux piliers, une télécommande en tête.
const portail: Theme = {
  id: "portail", nom: "Portail", ambiance: "Minimal",
  description: "Le poseur de portails : un gris anthracite clair, un portail à barreaux verticaux au pied entre deux piliers de pierre, son rail, son moteur et son feu orange clignotant, une télécommande en tête.",
  pourQui: "Portails et automatismes, motorisation de portails, portes de garage, interphones et visiophones",
  palette: { fond: "#ECEDEE", surface: "#FFFFFF", texte: "#15181B", primaire: "#2E3A46", accent: "#98400C", discret: "#50565C" },
  polices: LARGES,
  textes: textesDe("accent", 0.1, 0.06, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), gx = xD - 0.27 * u, top = y1 - 0.15 * a
    // Les deux piliers et leur chapeau, le feu clignotant.
    for (const [k, px] of [gx - 0.03 * u, xD - 0.03 * u].entries()) {
      els.push(
        D({ id: `d_pilier${k}`, genre: "pastille", x: px, y: top - 0.02 * a, w: 0.03 * u, h: 0.17 * a, fond: "discret", opacite: 0.75 }),
        D({ id: `d_chapeau${k}`, genre: "pastille", x: px - 0.004 * u, y: top - 0.028 * a, w: 0.038 * u, h: 0.01 * a, fond: "primaire" }),
      )
    }
    els.push(rond("d_feu", f, xD - 0.015 * u, top - 0.04 * a, 0.008 * u, { fond: "accent" }))
    // Le portail : deux traverses, neuf barreaux, le rail, le moteur.
    els.push(
      D({ id: "d_traverse_haut", genre: "pastille", x: gx, y: top + 0.01 * a, w: 0.24 * u, h: 0.008 * a, fond: "primaire" }),
      D({ id: "d_traverse_bas", genre: "pastille", x: gx, y: y1 - 0.03 * a, w: 0.24 * u, h: 0.008 * a, fond: "primaire" }),
      D({ id: "d_rail", genre: "pastille", x: gx - 0.03 * u, y: y1 - 0.006 * a, w: 0.3 * u, h: 0.006 * a, fond: "texte" }),
      D({ id: "d_moteur", genre: "pastille", x: gx + 0.004 * u, y: y1 - 0.022 * a, w: 0.03 * u, h: 0.016 * a, fond: "accent", rayon: 0.003 * u }),
    )
    for (let k = 0; k < 9; k++) els.push(D({ id: `d_barreau${k}`, genre: "pastille", x: gx + 0.012 * u + k * 0.026 * u, y: top, w: 0.006 * u, h: 0.13 * a, fond: "primaire" }))
    // En tête, une télécommande (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      els.push(
        D({ id: "d_telecommande_tete", genre: "pastille", x: kx, y: ky, w: 0.026 * u, h: 0.044 * a, fond: "primaire", rayon: 0.008 * u }),
        rond("d_touche0_tete", f, kx + 0.013 * u, ky + 0.014 * a, 0.005 * u, { fond: "accent" }),
        rond("d_touche1_tete", f, kx + 0.013 * u, ky + 0.03 * a, 0.005 * u, { fond: "fond" }),
      )
    }
    return els
  },
}

// ── 378. Benne ───────────────────────────────────────────────────────────────
// Le débarras : un jaune moutarde pâle, une benne remplie au pied, cartons, chaise et lampe qui dépassent, un balai en tête.
const benne: Theme = {
  id: "benne", nom: "Benne", ambiance: "Brut",
  description: "Le débarras : un jaune moutarde pâle, une benne de chantier au pied, sa caisse trapue et ses renforts, remplie de cartons, d'une chaise renversée et d'une lampe qui dépasse, un balai en tête.",
  pourQui: "Débarras de maisons et de caves, vide-maisons, enlèvement d'encombrants, location de bennes",
  palette: { fond: "#F8F0D6", surface: "#FFFFFF", texte: "#211C0B", primaire: "#2C5A3C", accent: "#9C3A16", discret: "#5A5238" },
  polices: NOIRES,
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.27 * u, by = y1 - 0.09 * a
    // Ce qui dépasse : cartons, chaise, lampe (posés avant la benne pour passer derrière).
    els.push(
      D({ id: "d_carton0", genre: "pastille", x: bx + 0.03 * u, y: by - 0.04 * a, w: 0.05 * u, h: 0.05 * a, fond: "discret", opacite: 0.6 }),
      D({ id: "d_carton1", genre: "pastille", x: bx + 0.075 * u, y: by - 0.06 * a, w: 0.045 * u, h: 0.07 * a, fond: "discret", opacite: 0.45, rotation: 8 }),
      D({ id: "d_assise", genre: "pastille", x: bx + 0.14 * u, y: by - 0.03 * a, w: 0.05 * u, h: 0.008 * a, fond: "accent", rotation: -20 }),
      D({ id: "d_dossier", genre: "pastille", x: bx + 0.17 * u, y: by - 0.08 * a, w: 0.006 * u, h: 0.06 * a, fond: "accent", rotation: -20 }),
      D({ id: "d_pied_lampe", genre: "pastille", x: bx + 0.21 * u, y: by - 0.08 * a, w: 0.004 * u, h: 0.08 * a, fond: "texte", rotation: 12 }),
      D({ id: "d_abat_jour", genre: "pastille", x: bx + 0.2 * u, y: by - 0.1 * a, w: 0.04 * u, h: 0.026 * a, fond: "surface", rayon: 0.004 * u, rotation: 12 }),
    )
    // La benne : la caisse, trois renforts, deux crochets.
    els.push(D({ id: "d_caisse_benne", genre: "pastille", x: bx, y: by, w: 0.27 * u, h: 0.09 * a, fond: "primaire", rayon: 0.006 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_renfort${k}`, genre: "pastille", x: bx + 0.05 * u + k * 0.08 * u, y: by, w: 0.01 * u, h: 0.09 * a, fond: "texte", opacite: 0.35 }))
    for (const [k, dx] of [0.01, 0.25].entries()) els.push(D({ id: `d_crochet${k}`, genre: "pastille", x: bx + dx * u, y: by - 0.012 * a, w: 0.01 * u, h: 0.014 * a, fond: "texte", rayon: 0.003 * u }))
    // En tête, un balai (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_manche_balai_tete", genre: "pastille", x: kx, y: ky, w: 0.06 * u, h: 0.005 * a, fond: "discret", rotation: -20 }),
        D({ id: "d_brosse_tete", genre: "pastille", x: kx + 0.054 * u, y: ky - 0.02 * a, w: 0.016 * u, h: 0.03 * a, fond: "accent", rayon: 0.003 * u, rotation: -20 }),
      )
    }
    return els
  },
}

// ── 379. Pelleteuse ──────────────────────────────────────────────────────────
// Le terrassier : un sable ocre, une mini-pelle sur chenilles au pied, son bras articulé et son godet, un tas de terre, un casque en tête.
const pelleteuse: Theme = {
  id: "pelleteuse", nom: "Pelleteuse", ambiance: "Brut",
  description: "Le terrassier : un sable ocre, une mini-pelle jaune sur chenilles au pied, sa cabine vitrée, son bras articulé en deux et son godet plongé dans un tas de terre brune, un casque de chantier en tête.",
  pourQui: "Terrassement et assainissement, mini-pelles, viabilisation de terrains, tranchées et fondations",
  palette: { fond: "#F4EAD6", surface: "#FFFFFF", texte: "#22190B", primaire: "#2A3E52", accent: "#7E4E06", discret: "#5C503A" },
  polices: NOIRES,
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), mx = xD - 0.15 * u
    // Le tas de terre à gauche.
    els.push(rond("d_tas", f, xD - 0.27 * u, y1 + 0.01 * a, 0.05 * u, { fond: "discret", opacite: 0.7 }))
    // La chenille, la tourelle, la cabine, la vitre.
    els.push(
      D({ id: "d_chenille", genre: "pastille", x: mx - 0.01 * u, y: y1 - 0.028 * a, w: 0.15 * u, h: 0.028 * a, fond: "texte", rayon: 0.014 * u }),
      D({ id: "d_tourelle", genre: "pastille", x: mx, y: y1 - 0.065 * a, w: 0.13 * u, h: 0.04 * a, fond: "accent", rayon: 0.006 * u }),
      D({ id: "d_cabine", genre: "pastille", x: mx + 0.06 * u, y: y1 - 0.13 * a, w: 0.06 * u, h: 0.07 * a, fond: "accent", rayon: 0.008 * u }),
      D({ id: "d_vitre", genre: "pastille", x: mx + 0.068 * u, y: y1 - 0.122 * a, w: 0.044 * u, h: 0.04 * a, fond: "surface", opacite: 0.85, rayon: 0.004 * u }),
    )
    for (let k = 0; k < 4; k++) els.push(rond(`d_galet${k}`, f, mx + 0.01 * u + k * 0.042 * u, y1 - 0.014 * a, 0.007 * u, { fond: "discret" }))
    // Le bras en deux et le godet qui plonge dans le tas.
    els.push(
      D({ id: "d_fleche_bras", genre: "pastille", x: mx - 0.06 * u, y: y1 - 0.14 * a, w: 0.1 * u, h: 0.014 * a, fond: "accent", rayon: 0.004 * u, rotation: 30 }),
      D({ id: "d_balancier", genre: "pastille", x: mx - 0.1 * u, y: y1 - 0.11 * a, w: 0.014 * u, h: 0.08 * a, fond: "accent", rotation: -15 }),
      D({ id: "d_godet", genre: "pastille", x: mx - 0.12 * u, y: y1 - 0.05 * a, w: 0.04 * u, h: 0.028 * a, fond: "primaire", rayon: 0.008 * u }),
    )
    // En tête, un casque de chantier (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        D({ id: "d_calotte_tete", genre: "pastille", x: kx - 0.02 * u, y: ky - 0.022 * a, w: 0.04 * u, h: 0.03 * a, fond: "accent", rayon: 0.018 * u }),
        D({ id: "d_visiere_tete", genre: "pastille", x: kx - 0.028 * u, y: ky + 0.004 * a, w: 0.056 * u, h: 0.008 * a, fond: "accent", rayon: 0.003 * u }),
        D({ id: "d_cimier_tete", genre: "pastille", x: kx - 0.003 * u, y: ky - 0.024 * a, w: 0.006 * u, h: 0.026 * a, fond: "primaire", opacite: 0.5 }),
      )
    }
    return els
  },
}

// ── 380. Puits ───────────────────────────────────────────────────────────────
// Le puisatier : un vert d'eau pâle, un puits de pierre au pied avec sa margelle, son toit et son seau, un arrosage qui coule, une goutte en tête.
const puits: Theme = {
  id: "puits", nom: "Puits", ambiance: "Chaleureux",
  description: "Le puisatier : un vert d'eau pâle, un puits de pierre au pied, sa margelle en pierres alternées, ses deux montants de bois, son petit toit de tuiles et son seau suspendu à la poulie, une goutte en tête.",
  pourQui: "Puisatiers et foreurs, forages d'eau, récupération d'eau de pluie, pompes de jardin et arrosage automatique",
  palette: { fond: "#E9F3EF", surface: "#FFFFFF", texte: "#122420", primaire: "#1D5C58", accent: "#94461C", discret: "#4A5C56" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const px = X(f, 0.96) - 0.14 * u
    // La margelle : deux rangées de pierres alternées.
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) {
      els.push(D({ id: `d_pierre${r}_${k}`, genre: "pastille", x: px - 0.1 * u + k * 0.05 * u + (r ? 0.025 * u : 0) - (r && k === 3 ? 0.025 * u : 0), y: y1 - 0.03 * a - r * 0.03 * a, w: r && k === 3 ? 0.025 * u - 0.004 * u : 0.046 * u, h: 0.026 * a, fond: (r + k) % 2 ? "discret" : "surface", opacite: (r + k) % 2 ? 0.5 : 1, rayon: 0.004 * u }))
    }
    // Les montants, la traverse, le toit en deux pans, la corde, le seau.
    els.push(
      D({ id: "d_montant0", genre: "pastille", x: px - 0.09 * u, y: y1 - 0.2 * a, w: 0.008 * u, h: 0.14 * a, fond: "accent" }),
      D({ id: "d_montant1", genre: "pastille", x: px + 0.082 * u, y: y1 - 0.2 * a, w: 0.008 * u, h: 0.14 * a, fond: "accent" }),
      D({ id: "d_traverse", genre: "pastille", x: px - 0.09 * u, y: y1 - 0.18 * a, w: 0.18 * u, h: 0.006 * a, fond: "accent" }),
      D({ id: "d_toit0", genre: "pastille", x: px - 0.11 * u, y: y1 - 0.215 * a, w: 0.12 * u, h: 0.014 * a, fond: "primaire", rotation: -16 }),
      D({ id: "d_toit1", genre: "pastille", x: px - 0.01 * u, y: y1 - 0.215 * a, w: 0.12 * u, h: 0.014 * a, fond: "primaire", rotation: 16 }),
      D({ id: "d_corde", genre: "pastille", x: px - 0.001 * u, y: y1 - 0.18 * a, w: 0.002 * u, h: 0.05 * a, fond: "texte" }),
      D({ id: "d_seau", genre: "pastille", x: px - 0.014 * u, y: y1 - 0.13 * a, w: 0.028 * u, h: 0.024 * a, fond: "discret", rayon: 0.004 * u }),
    )
    // En tête, une goutte (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(losange("d_pointe_tete", f, kx, ky - 0.012 * a, 0.018 * u, "primaire"), rond("d_goutte_tete", f, kx, ky, 0.013 * u, { fond: "primaire" }))
    }
    return els
  },
}

// ── 381. Clôture ─────────────────────────────────────────────────────────────
// Le poseur de clôtures : un vert tendre, une clôture de lattes pointues au pied avec ses deux lisses, des touffes d'herbe, un maillet en tête.
const cloture: Theme = {
  id: "cloture", nom: "Clôture", ambiance: "Chaleureux",
  description: "Le poseur de clôtures : un vert tendre, une clôture de lattes blanches à pointe au pied tenue par deux lisses, un panneau rigide vert à côté avec ses mailles, des touffes d'herbe, un maillet en tête.",
  pourQui: "Poseurs de clôtures et de grillages, palissades, brise-vues, portillons de jardin",
  palette: { fond: "#EEF5E8", surface: "#FFFFFF", texte: "#18240F", primaire: "#3E6A1E", accent: "#8E3A1C", discret: "#4E5A44" },
  polices: SERIFS,
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.17 * u
    // Deux lisses, six lattes à pointe (la pointe est un losange).
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_lisse${k}`, genre: "pastille", x: cx, y: y1 - 0.1 * a + k * 0.055 * a, w: 0.17 * u, h: 0.01 * a, fond: "discret", opacite: 0.55 }))
    for (let k = 0; k < 6; k++) {
      const lx = cx + 0.006 * u + k * 0.028 * u
      els.push(
        D({ id: `d_latte${k}`, genre: "pastille", x: lx, y: y1 - 0.12 * a, w: 0.018 * u, h: 0.12 * a, fond: "surface" }),
        losange(`d_pointe${k}`, f, lx + 0.009 * u, y1 - 0.12 * a, 0.0127 * u, "surface"),
      )
    }
    // Le panneau rigide à gauche : le cadre, les mailles en traits.
    const gx = xD - 0.3 * u
    els.push(D({ id: "d_panneau", genre: "cadre", x: gx, y: y1 - 0.1 * a, w: 0.11 * u, h: 0.1 * a, bordure: "primaire", epaisseur: 0.004 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_maille_v${k}`, genre: "pastille", x: gx + 0.026 * u + k * 0.028 * u, y: y1 - 0.1 * a, w: 0.003 * u, h: 0.1 * a, fond: "primaire", opacite: 0.75 }))
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_maille_h${k}`, genre: "pastille", x: gx, y: y1 - 0.07 * a + k * 0.035 * a, w: 0.11 * u, h: 0.003 * a, fond: "primaire", opacite: 0.75 }))
    // Des touffes d'herbe.
    for (let k = 0; k < 6; k++) els.push(D({ id: `d_herbe${k}`, genre: "pastille", x: xD - 0.29 * u + k * 0.055 * u, y: y1 - 0.016 * a, w: 0.006 * u, h: 0.016 * a, fond: "primaire", rotation: k % 2 ? 14 : -14 }))
    // En tête, un maillet (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_tete_maillet_tete", genre: "pastille", x: kx, y: ky, w: 0.04 * u, h: 0.022 * a, fond: "accent", rayon: 0.004 * u }),
        D({ id: "d_manche_maillet_tete", genre: "pastille", x: kx + 0.017 * u, y: ky + 0.02 * a, w: 0.006 * u, h: 0.03 * a, fond: "discret" }),
      )
    }
    return els
  },
}

// ── 382. Pergola ─────────────────────────────────────────────────────────────
// Le poseur de pergolas : un blanc chaud ensoleillé, une pergola à lames au pied sur ses quatre poteaux, une glycine qui retombe, deux chaises, un soleil en tête.
const pergola: Theme = {
  id: "pergola", nom: "Pergola", ambiance: "Élégant",
  description: "Le poseur de pergolas : un blanc chaud ensoleillé, une pergola bioclimatique au pied, ses lames orientables et ses poteaux anthracite, une grappe de glycine mauve qui retombe d'un angle, deux chaises dessous, un soleil en tête.",
  pourQui: "Pergolas et carports, stores et voiles d'ombrage, aménagement de terrasses, abris de jardin",
  palette: { fond: "#FCF6EB", surface: "#FFFFFF", texte: "#211B12", primaire: "#2F3740", accent: "#7A3E8A", discret: "#5A5244" },
  polices: SERIFS,
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.28 * u, top = y1 - 0.2 * a
    // Le cadre : le linteau, deux poteaux, sept lames.
    els.push(
      D({ id: "d_linteau", genre: "pastille", x: px, y: top, w: 0.28 * u, h: 0.016 * a, fond: "primaire" }),
      D({ id: "d_poteau0", genre: "pastille", x: px + 0.006 * u, y: top, w: 0.012 * u, h: 0.2 * a, fond: "primaire" }),
      D({ id: "d_poteau1", genre: "pastille", x: px + 0.262 * u, y: top, w: 0.012 * u, h: 0.2 * a, fond: "primaire" }),
    )
    for (let k = 0; k < 7; k++) els.push(D({ id: `d_lame${k}`, genre: "pastille", x: px + 0.02 * u + k * 0.036 * u, y: top - 0.016 * a, w: 0.024 * u, h: 0.012 * a, fond: "discret", opacite: 0.6, rotation: -20 }))
    // La glycine : une grappe de ronds qui rétrécit en descendant.
    for (let k = 0; k < 6; k++) els.push(rond(`d_glycine${k}`, f, px + 0.04 * u + (k % 2) * 0.008 * u, top + 0.03 * a + k * 0.014 * a, (0.012 - k * 0.0014) * u, { fond: "accent", opacite: 0.85 }))
    // Deux chaises : assise, dossier, pieds.
    for (let k = 0; k < 2; k++) {
      const cx = px + 0.11 * u + k * 0.08 * u
      els.push(
        D({ id: `d_assise${k}`, genre: "pastille", x: cx, y: y1 - 0.05 * a, w: 0.04 * u, h: 0.008 * a, fond: "texte" }),
        D({ id: `d_dossier${k}`, genre: "pastille", x: cx + (k ? 0.034 : 0) * u, y: y1 - 0.09 * a, w: 0.006 * u, h: 0.048 * a, fond: "texte" }),
        D({ id: `d_pieds${k}`, genre: "cadre", x: cx + 0.004 * u, y: y1 - 0.042 * a, w: 0.032 * u, h: 0.042 * a, bordure: "texte", epaisseur: 0.003 * u }),
      )
    }
    // En tête, un soleil (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(rond("d_soleil_tete", f, kx, ky, 0.016 * u, { fond: "accent" }))
      for (const [k, [dx, dy]] of ([[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const).entries()) {
        els.push(rond(`d_rayon${k}_tete`, f, kx + dx * 0.028 * u, ky + dy * 0.028 * a, 0.004 * u, { fond: "accent" }))
      }
    }
    return els
  },
}

// ── 383. Gouttière ───────────────────────────────────────────────────────────
// Le poseur de gouttières : un bleu ardoise pâle, un angle de toit au pied avec sa gouttière, sa descente et un filet d'eau, une échelle en tête.
const gouttiere: Theme = {
  id: "gouttiere", nom: "Gouttière", ambiance: "Minimal",
  description: "Le poseur de gouttières : un bleu ardoise pâle, l'angle d'un toit d'ardoises au pied, sa gouttière demi-ronde en zinc, la descente qui longe le mur et un filet d'eau qui coule dans une grille, une échelle en tête.",
  pourQui: "Poseurs de gouttières, nettoyage de toitures, démoussage, petites réparations de couverture",
  palette: { fond: "#ECF0F4", surface: "#FFFFFF", texte: "#121A22", primaire: "#2E4258", accent: "#A04614", discret: "#4E5864" },
  polices: LARGES,
  textes: textesDe("accent", 0.1, 0.06, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), mx = xD - 0.28 * u, top = y1 - 0.24 * a
    // Le mur, le toit en rangées d'ardoises, la gouttière, la descente, le coude, la grille.
    els.push(D({ id: "d_mur", genre: "pastille", x: mx, y: top + 0.06 * a, w: 0.24 * u, h: 0.18 * a, fond: "surface" }))
    for (let r = 0; r < 3; r++) els.push(D({ id: `d_ardoises${r}`, genre: "pastille", x: mx - 0.01 * u, y: top + r * 0.018 * a, w: 0.27 * u, h: 0.016 * a, fond: "primaire", opacite: 1 - r * 0.15 }))
    els.push(
      D({ id: "d_gouttiere", genre: "pastille", x: mx - 0.014 * u, y: top + 0.054 * a, w: 0.28 * u, h: 0.014 * a, fond: "discret", rayon: 0.007 * u }),
      D({ id: "d_descente", genre: "pastille", x: mx + 0.246 * u, y: top + 0.06 * a, w: 0.014 * u, h: 0.15 * a, fond: "discret" }),
      D({ id: "d_coude", genre: "pastille", x: mx + 0.24 * u, y: top + 0.2 * a, w: 0.026 * u, h: 0.014 * a, fond: "discret", rayon: 0.006 * u }),
      D({ id: "d_filet_eau", genre: "pastille", x: mx + 0.25 * u, y: top + 0.214 * a, w: 0.005 * u, h: 0.018 * a, fond: "primaire", opacite: 0.6 }),
      D({ id: "d_grille", genre: "pastille", x: mx + 0.236 * u, y: y1 - 0.008 * a, w: 0.034 * u, h: 0.008 * a, fond: "texte" }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_crochet${k}`, genre: "pastille", x: mx + 0.03 * u + k * 0.08 * u, y: top + 0.05 * a, w: 0.004 * u, h: 0.016 * a, fond: "texte" }))
    // Une fenêtre dans le mur.
    els.push(
      D({ id: "d_fenetre", genre: "pastille", x: mx + 0.08 * u, y: top + 0.11 * a, w: 0.06 * u, h: 0.07 * a, fond: "primaire", opacite: 0.25, rayon: 0.003 * u }),
      D({ id: "d_volet", genre: "pastille", x: mx + 0.058 * u, y: top + 0.11 * a, w: 0.018 * u, h: 0.07 * a, fond: "accent", opacite: 0.85 }),
    )
    // En tête, une échelle (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.01 * a
      els.push(
        D({ id: "d_montant0_tete", genre: "pastille", x: kx, y: ky, w: 0.004 * u, h: 0.06 * a, fond: "accent" }),
        D({ id: "d_montant1_tete", genre: "pastille", x: kx + 0.024 * u, y: ky, w: 0.004 * u, h: 0.06 * a, fond: "accent" }),
      )
      for (let k = 0; k < 4; k++) els.push(D({ id: `d_barreau${k}_tete`, genre: "pastille", x: kx, y: ky + 0.008 * a + k * 0.015 * a, w: 0.028 * u, h: 0.004 * a, fond: "accent" }))
    }
    return els
  },
}

// ── 384. Piège ───────────────────────────────────────────────────────────────
// Le dératiseur : un vert sauge sombre, une tapette à souris au pied avec son fromage, une petite souris qui s'éloigne, une loupe en tête.
const piege: Theme = {
  id: "piege", nom: "Piège", ambiance: "Rétro",
  description: "Le dératiseur : un vert sauge sombre, une tapette en bois au pied avec son ressort et son morceau de fromage, une petite souris grise qui s'en va prudemment, des traces de pas, une loupe en tête.",
  pourQui: "Dératisation et désinsectisation, lutte contre les nuisibles, guêpes et frelons, punaises de lit",
  palette: { fond: "#1D2820", surface: "#28362C", texte: "#EEF3EC", primaire: "#F0C05A", accent: "#E89A84", discret: "#B4C2B6" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), tx = xD - 0.16 * u
    // La tapette : la planche, le ressort, l'arceau, le fromage.
    els.push(
      D({ id: "d_planche_piege", genre: "pastille", x: tx, y: y1 - 0.024 * a, w: 0.16 * u, h: 0.024 * a, fond: "primaire", opacite: 0.75, rayon: 0.003 * u }),
      D({ id: "d_arceau_piege", genre: "cadre", x: tx + 0.02 * u, y: y1 - 0.06 * a, w: 0.08 * u, h: 0.04 * a, bordure: "discret", epaisseur: 0.004 * u, rayon: 0.004 * u }),
      rond("d_ressort", f, tx + 0.1 * u, y1 - 0.034 * a, 0.01 * u, { bordure: "discret", epaisseur: 0.003 * u }),
      losange("d_fromage", f, tx + 0.13 * u, y1 - 0.034 * a, 0.024 * u, "primaire"),
    )
    // La souris qui s'éloigne : le corps, la tête, l'oreille, la queue.
    const sx = xD - 0.28 * u, sy = y1 - 0.03 * a
    els.push(
      D({ id: "d_corps_souris", genre: "pastille", x: sx, y: sy - 0.02 * a, w: 0.05 * u, h: 0.03 * a, fond: "discret", rayon: 0.015 * u }),
      rond("d_tete_souris", f, sx - 0.004 * u, sy - 0.008 * a, 0.011 * u, { fond: "discret" }),
      rond("d_oreille_souris", f, sx + 0.004 * u, sy - 0.022 * a, 0.007 * u, { fond: "accent" }),
      rond("d_oeil_souris", f, sx - 0.008 * u, sy - 0.01 * a, 0.002 * u, { fond: "fond" }),
      D({ id: "d_queue_souris", genre: "trait", x: sx + 0.046 * u, y: sy - 0.004 * a, w: 0.04 * u, h: 0.003 * a, fond: "discret", rotation: -18 }),
    )
    // Des traces de pas entre la souris et le piège.
    for (let k = 0; k < 4; k++) els.push(rond(`d_trace${k}`, f, sx + 0.08 * u + k * 0.012 * u, y1 - 0.008 * a - (k % 2) * 0.006 * a, 0.0025 * u, { fond: "discret", opacite: 0.6 }))
    // En tête, une loupe (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        rond("d_verre_loupe_tete", f, kx, ky, 0.015 * u, { bordure: "primaire", epaisseur: 0.004 * u }),
        D({ id: "d_manche_loupe_tete", genre: "pastille", x: kx + 0.01 * u, y: ky + 0.018 * a, w: 0.022 * u, h: 0.006 * a, fond: "primaire", rayon: 0.003 * u, rotation: 45 }),
      )
    }
    return els
  },
}

export const THEMES_DEHORS: readonly Theme[] = [portail, benne, pelleteuse, puits, cloture, pergola, gouttiere, piege]
