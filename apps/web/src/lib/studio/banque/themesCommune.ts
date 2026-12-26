// themesCommune.ts — la collection « Commune » : huit styles pour la vie locale et ceux qui la font vivre (v828).
//
// Les mairies, les recycleries, les jardins partagés, les salles des fêtes, les amicales de pompiers, les centres
// de loisirs, les antiquaires, les fêtes du cerf-volant. Mêmes règles que themes.ts : contrastes vérifiés par le banc,
// décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus
// ni cosinus : les angles sont des constantes écrites. Formes pleines en ronds et pastilles, posées bas et dans le
// cadre (v771). Module PUR.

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

const FINES = { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" } as const
const SERIFS = { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" } as const
const LARGES = { titre: "archivo", corps: "dmsans", accent: "cormorant-i" } as const
const NOIRES = { titre: "anton", corps: "dmsans", accent: "cormorant-i" } as const

// Un trait droit : une pastille fine centrée sur son milieu, tournée d'un angle écrit à la main.
const trait = (id: string, mx: number, my: number, longueur: number, epaisseur: number, rotation: number, fond: Element["fond"], o: Partial<Element> = {}): Element =>
  D({ id, genre: "pastille", x: mx - epaisseur / 2, y: my - longueur / 2, w: epaisseur, h: longueur, fond, rotation, ...o })

// Un toit : deux pentes à 45° qui se rejoignent en (px, py), de demi-largeur w (en largeur) et de même hauteur.
const toit = (id: string, px: number, py: number, w: number, ep: number, fond: Element["fond"], u: number, a: number, o: Partial<Element> = {}): Element[] => [
  trait(`${id}_g`, px - (w * u) / 2, py + (w * a) / 2, w * 1.414 * a, ep, 45, fond, o),
  trait(`${id}_d`, px + (w * u) / 2, py + (w * a) / 2, w * 1.414 * a, ep, -45, fond, o),
]

// ── 441. Parvis ──────────────────────────────────────────────────────────────
// La mairie : un bleu ardoise pâle, la façade à colonnes au pied, son fronton et son horloge, le mât et son drapeau, une horloge en tête.
const parvis: Theme = {
  id: "parvis", nom: "Parvis", ambiance: "Élégant",
  description: "La mairie : un bleu ardoise pâle, une façade au pied avec ses marches, ses quatre colonnes, son fronton et son horloge ronde, un mât et son drapeau qui flotte, deux bancs sur le parvis, une horloge en tête.",
  pourQui: "Mairies, hôtels de ville, services municipaux, communautés de communes",
  palette: { fond: "#EBEEF6", surface: "#FFFFFF", texte: "#141C2E", primaire: "#22386E", accent: "#A3262E", discret: "#4A5266" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.102, 0.064),
  etiquette: { forme: "filet", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.12 * u
    // Les deux marches.
    els.push(
      D({ id: "d_marche0", genre: "pastille", x: cx - 0.11 * u, y: y1 - 0.012 * a, w: 0.22 * u, h: 0.012 * a, fond: "discret" }),
      D({ id: "d_marche1", genre: "pastille", x: cx - 0.095 * u, y: y1 - 0.024 * a, w: 0.19 * u, h: 0.012 * a, fond: "discret", opacite: 0.7 }),
    )
    // Les colonnes, l'entablement, le fronton et son horloge.
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_colonne${k}`, genre: "pastille", x: cx - 0.075 * u + k * 0.05 * u - 0.007 * u, y: y1 - 0.11 * a, w: 0.014 * u, h: 0.086 * a, fond: "primaire" }))
    els.push(
      D({ id: "d_entablement", genre: "pastille", x: cx - 0.095 * u, y: y1 - 0.126 * a, w: 0.19 * u, h: 0.016 * a, fond: "primaire" }),
      ...toit("d_fronton", cx, y1 - 0.2 * a, 0.074, 0.012 * u, "primaire", u, a),
      rond("d_horloge", f, cx, y1 - 0.152 * a, 0.014 * u, { fond: "surface", bordure: "accent", epaisseur: 0.004 * u }),
    )
    // Le mât et son drapeau, à gauche.
    const mx = cx - 0.15 * u
    els.push(
      D({ id: "d_mat", genre: "pastille", x: mx - 0.003 * u, y: y1 - 0.2 * a, w: 0.006 * u, h: 0.2 * a, fond: "texte" }),
      D({ id: "d_drapeau0", genre: "pastille", x: mx + 0.003 * u, y: y1 - 0.196 * a, w: 0.018 * u, h: 0.04 * a, fond: "primaire" }),
      D({ id: "d_drapeau1", genre: "pastille", x: mx + 0.021 * u, y: y1 - 0.196 * a, w: 0.018 * u, h: 0.04 * a, fond: "surface", bordure: "discret", epaisseur: 0.001 * u }),
      D({ id: "d_drapeau2", genre: "pastille", x: mx + 0.039 * u, y: y1 - 0.196 * a, w: 0.018 * u, h: 0.04 * a, fond: "accent" }),
    )
    // En tête, une horloge (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.03 * a
      els.push(
        rond("d_horloge_tete", f, tx, ty, 0.02 * u, { bordure: "primaire", epaisseur: 0.004 * u }),
        D({ id: "d_aiguille_tete", genre: "pastille", x: tx - 0.002 * u, y: ty - 0.014 * a, w: 0.004 * u, h: 0.014 * a, fond: "accent" }),
      )
    }
    return els
  },
}

// ── 442. Tournevis ───────────────────────────────────────────────────────────
// La recyclerie : un vert de réemploi pâle, une caisse à outils au pied, un tournevis et une clé croisés, une chaise réparée, une vis en tête.
const tournevis: Theme = {
  id: "tournevis", nom: "Tournevis", ambiance: "Brut",
  description: "La recyclerie : un vert de réemploi pâle, une caisse à outils au pied avec sa poignée, un tournevis et une clé plate croisés au-dessus, une chaise réparée à côté, une vis en tête.",
  pourQui: "Recycleries, ressourceries, repair cafés, ateliers de réparation, boutiques de réemploi",
  palette: { fond: "#E9EDE1", surface: "#FFFFFF", texte: "#18201A", primaire: "#2C6236", accent: "#8E3F0E", discret: "#4A5246" },
  polices: LARGES,
  textes: textesDe("accent", 0.108, 0.066),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.1 * u
    // La caisse à outils et sa poignée.
    els.push(
      D({ id: "d_caisse", genre: "pastille", x: bx - 0.075 * u, y: y1 - 0.07 * a, w: 0.15 * u, h: 0.07 * a, fond: "primaire", rayon: 0.008 * u }),
      D({ id: "d_couvercle", genre: "pastille", x: bx - 0.075 * u, y: y1 - 0.05 * a, w: 0.15 * u, h: 0.006 * a, fond: "surface", opacite: 0.6 }),
      D({ id: "d_poignee", genre: "cadre", x: bx - 0.03 * u, y: y1 - 0.095 * a, w: 0.06 * u, h: 0.03 * a, bordure: "texte", epaisseur: 0.006 * u, rayon: 0.008 * u }),
    )
    // Le tournevis et la clé, croisés au-dessus.
    const ox = bx, oy = y1 - 0.16 * a
    els.push(
      trait("d_tige", ox, oy, 0.1 * a, 0.006 * u, 45, "discret"),
      trait("d_manche", ox + 0.03 * u, oy - 0.03 * a, 0.04 * a, 0.018 * u, 45, "accent", { rayon: 0.006 * u }),
      trait("d_cle", ox, oy, 0.11 * a, 0.012 * u, -45, "texte", { rayon: 0.004 * u }),
      rond("d_tete_cle", f, ox - 0.039 * u, oy - 0.039 * a, 0.014 * u, { bordure: "texte", epaisseur: 0.007 * u }),
    )
    // La chaise réparée, à gauche.
    const sx = xD - 0.25 * u
    els.push(
      D({ id: "d_dossier", genre: "pastille", x: sx - 0.035 * u, y: y1 - 0.13 * a, w: 0.008 * u, h: 0.13 * a, fond: "texte" }),
      D({ id: "d_assise", genre: "pastille", x: sx - 0.035 * u, y: y1 - 0.065 * a, w: 0.07 * u, h: 0.01 * a, fond: "accent" }),
      D({ id: "d_pied_av", genre: "pastille", x: sx + 0.027 * u, y: y1 - 0.065 * a, w: 0.008 * u, h: 0.065 * a, fond: "texte" }),
      D({ id: "d_barreau", genre: "pastille", x: sx - 0.035 * u, y: y1 - 0.11 * a, w: 0.008 * u, h: 0.03 * a, fond: "surface", opacite: 0.8 }),
    )
    // En tête, une vis (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.03 * a
      els.push(
        rond("d_vis_tete", f, tx, ty, 0.02 * u, { fond: "primaire" }),
        trait("d_fente_tete", tx, ty, 0.026 * a, 0.006 * u, 45, "surface"),
      )
    }
    return els
  },
}

// ── 443. Brouette ────────────────────────────────────────────────────────────
// Le jardin partagé : un lin de potager, une brouette au pied, des rangs de pousses, un arrosoir de feuilles, deux pousses en tête.
const brouette: Theme = {
  id: "brouette", nom: "Brouette", ambiance: "Chaleureux",
  description: "Le jardin partagé : un lin de potager, une brouette au pied avec sa roue, ses bras et son chargement de terre, trois rangs de pousses qui montent à côté, une bordure de planches, deux pousses en tête.",
  pourQui: "Jardins partagés, jardins familiaux, potagers collectifs, associations de compostage",
  palette: { fond: "#F1EEDC", surface: "#FFFDF4", texte: "#1E1E10", primaire: "#46601A", accent: "#7E3A1C", discret: "#545240" },
  polices: FINES,
  textes: textesDe("accent", 0.112, 0.07, 600),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La bordure de planches.
    els.push(D({ id: "d_planche", genre: "pastille", x: xD - 0.32 * u, y: y1 - 0.014 * a, w: 0.32 * u, h: 0.014 * a, fond: "accent", opacite: 0.75 }))
    // La brouette : la roue, le bac, la terre, les bras, la béquille.
    const wx = xD - 0.13 * u
    els.push(
      rond("d_roue", f, wx - 0.05 * u, y1 - 0.04 * a, 0.022 * u, { bordure: "texte", epaisseur: 0.006 * u }),
      rond("d_moyeu", f, wx - 0.05 * u, y1 - 0.04 * a, 0.005 * u, { fond: "texte" }),
      rond("d_terre", f, wx, y1 - 0.098 * a, 0.045 * u, { fond: "accent" }),
      D({ id: "d_bac", genre: "pastille", x: wx - 0.06 * u, y: y1 - 0.1 * a, w: 0.12 * u, h: 0.045 * a, fond: "primaire", rayon: 0.014 * u }),
      trait("d_bras", wx + 0.08 * u, y1 - 0.08 * a, 0.075 * a, 0.007 * u, -70, "texte"),
      D({ id: "d_bequille", genre: "pastille", x: wx + 0.045 * u, y: y1 - 0.06 * a, w: 0.007 * u, h: 0.046 * a, fond: "texte" }),
    )
    // Trois rangs de pousses : une tige et deux feuilles.
    for (const [k, [dx, s]] of ([[0.3, 0.9], [0.26, 1.15], [0.22, 1]] as const).entries()) {
      const px = xD - dx * u, h = 0.05 * s
      els.push(
        D({ id: `d_tige${k}`, genre: "pastille", x: px - 0.002 * u, y: y1 - 0.014 * a - h * a, w: 0.004 * u, h: h * a, fond: "primaire" }),
        losange(`d_feuille${k}a`, f, px - 0.01 * s * u, y1 - 0.014 * a - h * a + 0.006 * a, 0.018 * s * u, "primaire"),
        losange(`d_feuille${k}b`, f, px + 0.01 * s * u, y1 - 0.014 * a - h * 0.6 * a, 0.016 * s * u, "primaire"),
      )
    }
    // En tête, deux pousses (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.03 * a
      els.push(
        D({ id: "d_tige_tete", genre: "pastille", x: tx - 0.002 * u, y: ty, w: 0.004 * u, h: 0.03 * a, fond: "primaire" }),
        losange("d_pousse_tete", f, tx - 0.012 * u, ty, 0.02 * u, "primaire"),
        losange("d_pousse_tete_b", f, tx + 0.012 * u, ty + 0.008 * a, 0.017 * u, "primaire"),
      )
    }
    return els
  },
}

// ── 444. Guirlande ───────────────────────────────────────────────────────────
// La salle des fêtes : un rose poudré, une guirlande de fanions au pied, des confettis, une longue table et ses chaises, un fanion en tête.
const guirlande: Theme = {
  id: "guirlande", nom: "Guirlande", ambiance: "Festif",
  description: "La salle des fêtes : un rose poudré, une guirlande de fanions qui court au pied en deux pentes, des confettis ronds, une longue table nappée avec ses quatre chaises, un fanion en tête.",
  pourQui: "Salles des fêtes, maisons de quartier, centres sociaux, foyers ruraux, locations de salle",
  palette: { fond: "#FCEEE8", surface: "#FFFFFF", texte: "#24141A", primaire: "#A81E40", accent: "#1D5674", discret: "#5A4650" },
  polices: NOIRES,
  textes: textesDe("accent", 0.12, 0.07),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La guirlande : un fil en deux pentes douces, des fanions pendus.
    const gy = y1 - 0.2 * a
    els.push(
      trait("d_fil0", xD - 0.235 * u, gy + 0.01 * a, 0.16 * a, 0.003 * u, -82, "texte", { opacite: 0.7 }),
      trait("d_fil1", xD - 0.075 * u, gy + 0.01 * a, 0.16 * a, 0.003 * u, 82, "texte", { opacite: 0.7 }),
    )
    for (const [k, [dx, dy]] of ([[0.3, 0], [0.25, 0.007], [0.2, 0.014], [0.15, 0.019], [0.1, 0.014], [0.05, 0.007], [0.01, 0]] as const).entries()) {
      els.push(losange(`d_fanion${k}`, f, xD - dx * u, gy + dy * a + 0.018 * a, 0.024 * u, k % 2 ? "accent" : "primaire"))
    }
    // Les confettis.
    for (const [k, [dx, dy, r]] of ([[0.28, 0.13, 0.006], [0.2, 0.15, 0.005], [0.06, 0.13, 0.006], [0.12, 0.16, 0.004]] as const).entries()) {
      els.push(rond(`d_confetti${k}`, f, xD - dx * u, y1 - dy * a, r * u, { fond: k % 2 ? "primaire" : "accent", opacite: 0.8 }))
    }
    // La longue table nappée et ses chaises.
    const tx = xD - 0.16 * u
    els.push(
      D({ id: "d_nappe", genre: "pastille", x: tx - 0.12 * u, y: y1 - 0.075 * a, w: 0.24 * u, h: 0.03 * a, fond: "accent", rayon: 0.004 * u }),
      D({ id: "d_pied_g", genre: "pastille", x: tx - 0.1 * u, y: y1 - 0.045 * a, w: 0.008 * u, h: 0.045 * a, fond: "texte" }),
      D({ id: "d_pied_d", genre: "pastille", x: tx + 0.092 * u, y: y1 - 0.045 * a, w: 0.008 * u, h: 0.045 * a, fond: "texte" }),
    )
    for (let k = 0; k < 4; k++) {
      const cx = tx - 0.075 * u + k * 0.05 * u
      els.push(D({ id: `d_chaise${k}`, genre: "pastille", x: cx - 0.012 * u, y: y1 - 0.098 * a, w: 0.024 * u, h: 0.022 * a, fond: "primaire", rayon: 0.005 * u, opacite: 0.85 }))
    }
    // En tête, un fanion (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, hx = X(f, 0.09), hy = y0 + 0.03 * a
      els.push(
        D({ id: "d_fil_tete", genre: "pastille", x: hx - 0.035 * u, y: hy - 0.012 * a, w: 0.07 * u, h: 0.003 * a, fond: "texte" }),
        losange("d_fanion_tete", f, hx, hy, 0.024 * u, "primaire"),
      )
    }
    return els
  },
}

// ── 445. Échelle ─────────────────────────────────────────────────────────────
// L'amicale des pompiers : une nuit de caserne, la grande échelle au pied, le casque, le tuyau enroulé, un gyrophare en tête.
const echelle: Theme = {
  id: "echelle", nom: "Échelle", ambiance: "Brut",
  description: "L'amicale des pompiers : une nuit de caserne, la grande échelle dressée au pied avec ses montants et ses barreaux, un casque rouge et sa visière, un tuyau enroulé en trois anneaux, sa lance, un casque en tête.",
  pourQui: "Amicales de sapeurs-pompiers, casernes, bals des pompiers, calendriers des pompiers",
  palette: { fond: "#1C1416", surface: "#2A1E20", texte: "#F6EEE8", primaire: "#F06A5E", accent: "#F2B84A", discret: "#C8B8B0" },
  polices: LARGES,
  textes: textesDe("accent", 0.11, 0.066),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La grande échelle : deux montants et leurs barreaux, à droite.
    const ex = xD - 0.05 * u, eh = 0.24
    els.push(
      D({ id: "d_montant_g", genre: "pastille", x: ex - 0.03 * u, y: y1 - eh * a, w: 0.008 * u, h: eh * a, fond: "discret" }),
      D({ id: "d_montant_d", genre: "pastille", x: ex + 0.022 * u, y: y1 - eh * a, w: 0.008 * u, h: eh * a, fond: "discret" }),
    )
    for (let k = 0; k < 7; k++) els.push(D({ id: `d_barreau${k}`, genre: "pastille", x: ex - 0.022 * u, y: y1 - (0.025 + k * 0.032) * a, w: 0.044 * u, h: 0.006 * a, fond: "discret", opacite: 0.8 }))
    // Le tuyau enroulé et sa lance.
    const hx = xD - 0.15 * u, hy = y1 - 0.045 * a
    for (const [k, r] of ([0.04, 0.029, 0.018] as const).entries()) els.push(rond(`d_tuyau${k}`, f, hx, hy, r * u, { bordure: "accent", epaisseur: 0.006 * u }))
    els.push(trait("d_lance", hx + 0.05 * u, hy - 0.035 * a, 0.04 * a, 0.01 * u, 45, "accent", { rayon: 0.003 * u }))
    // Le casque et sa visière, à gauche.
    const kx = xD - 0.27 * u
    els.push(
      rond("d_casque", f, kx, y1 - 0.04 * a, 0.035 * u, { fond: "primaire" }),
      D({ id: "d_bord", genre: "pastille", x: kx - 0.05 * u, y: y1 - 0.016 * a, w: 0.1 * u, h: 0.014 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_visiere", genre: "pastille", x: kx - 0.026 * u, y: y1 - 0.04 * a, w: 0.052 * u, h: 0.014 * a, fond: "accent", rayon: 0.004 * u }),
      D({ id: "d_crete", genre: "pastille", x: kx - 0.004 * u, y: y1 - 0.078 * a, w: 0.008 * u, h: 0.03 * a, fond: "texte", opacite: 0.8 }),
    )
    // En tête, un casque (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.035 * a
      els.push(
        rond("d_casque_tete", f, tx, ty, 0.02 * u, { fond: "primaire" }),
        D({ id: "d_bord_tete", genre: "pastille", x: tx - 0.03 * u, y: ty + 0.012 * a, w: 0.06 * u, h: 0.008 * a, fond: "primaire", rayon: 0.003 * u }),
      )
    }
    return els
  },
}

// ── 446. Marelle ─────────────────────────────────────────────────────────────
// Le centre de loisirs : un bleu de cour d'école, une marelle à la craie au pied, son caillou, un ballon, un soleil en tête.
const marelle: Theme = {
  id: "marelle", nom: "Marelle", ambiance: "Festif",
  description: "Le centre de loisirs : un bleu de cour d'école, une marelle tracée à la craie au pied, case par case jusqu'au ciel, son caillou posé, un ballon rayé qui roule, des traits de craie, un ballon en tête.",
  pourQui: "Centres de loisirs, accueils périscolaires, centres aérés, mercredis récréatifs",
  palette: { fond: "#EAF3FB", surface: "#FFFFFF", texte: "#13233A", primaire: "#1A58A0", accent: "#A82E62", discret: "#45566A" },
  polices: NOIRES,
  textes: textesDe("accent", 0.118, 0.07),
  etiquette: { forme: "pastille", fond: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), mx = xD - 0.1 * u, s = 0.04
    // La marelle : 1, 2, 3-4, 5, 6-7, et le ciel.
    const cases: [number, number][] = [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [-0.5, 4], [0.5, 4]]
    for (const [k, [dx, rang]] of cases.entries()) {
      els.push(D({ id: `d_case${k}`, genre: "cadre", x: mx + (dx - 0.5) * s * u, y: y1 - (rang + 1) * s * a, w: s * u, h: s * a, bordure: "primaire", epaisseur: 0.004 * u }))
    }
    els.push(rond("d_ciel", f, mx, y1 - 5 * s * a - 0.018 * a, 0.026 * u, { bordure: "primaire", epaisseur: 0.004 * u }))
    els.push(rond("d_caillou", f, mx + 0.5 * s * u, y1 - 2.5 * s * a, 0.008 * u, { fond: "accent" }))
    // Le ballon rayé, à gauche.
    const bx = xD - 0.25 * u, by = y1 - 0.035 * a
    els.push(
      rond("d_ballon", f, bx, by, 0.032 * u, { fond: "accent" }),
      D({ id: "d_raie", genre: "pastille", x: bx - 0.032 * u, y: by - 0.005 * a, w: 0.064 * u, h: 0.01 * a, fond: "surface" }),
    )
    // Des traits de craie.
    for (const [k, [dx, dy, r]] of ([[0.19, 0.012, 20], [0.3, 0.1, -30], [0.2, 0.14, 60]] as const).entries()) {
      els.push(trait(`d_craie${k}`, xD - dx * u, y1 - dy * a, 0.03 * a, 0.004 * u, r, "discret", { opacite: 0.6 }))
    }
    // En tête, un ballon (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.03 * a
      els.push(
        rond("d_ballon_tete", f, tx, ty, 0.02 * u, { fond: "accent" }),
        D({ id: "d_raie_tete", genre: "pastille", x: tx - 0.02 * u, y: ty - 0.003 * a, w: 0.04 * u, h: 0.006 * a, fond: "surface" }),
      )
    }
    return els
  },
}

// ── 447. Gramophone ──────────────────────────────────────────────────────────
// L'antiquaire : un papier ancien, un gramophone au pied avec son pavillon, une pendule, un cadre doré, un pavillon en tête.
const gramophone: Theme = {
  id: "gramophone", nom: "Gramophone", ambiance: "Rétro",
  description: "L'antiquaire : un papier ancien, un gramophone au pied sur sa caisse de bois avec son plateau, son bras et son grand pavillon évasé, une pendule de cheminée à côté, un petit cadre ovale, un pavillon en tête.",
  pourQui: "Antiquaires, salles des ventes, commissaires-priseurs, marchands d'objets anciens",
  palette: { fond: "#EEE3D3", surface: "#FBF6EC", texte: "#22180E", primaire: "#6A2A1A", accent: "#2C4A3C", discret: "#5A4A3A" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.07, 600),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), gx = xD - 0.1 * u
    // La caisse, le plateau, le disque.
    els.push(
      D({ id: "d_caisse", genre: "pastille", x: gx - 0.07 * u, y: y1 - 0.06 * a, w: 0.14 * u, h: 0.06 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_moulure", genre: "pastille", x: gx - 0.06 * u, y: y1 - 0.045 * a, w: 0.12 * u, h: 0.03 * a, bordure: "surface", epaisseur: 0.003 * u, fond: "primaire" }),
      D({ id: "d_plateau", genre: "pastille", x: gx - 0.06 * u, y: y1 - 0.072 * a, w: 0.12 * u, h: 0.012 * a, fond: "texte", rayon: 0.006 * u }),
    )
    // Le bras et le pavillon évasé.
    els.push(
      trait("d_bras", gx + 0.03 * u, y1 - 0.11 * a, 0.08 * a, 0.01 * u, -20, "accent"),
      trait("d_col", gx - 0.005 * u, y1 - 0.17 * a, 0.06 * a, 0.02 * u, 45, "accent", { rayon: 0.008 * u }),
      rond("d_pavillon", f, gx - 0.04 * u, y1 - 0.205 * a, 0.045 * u, { fond: "accent" }),
      rond("d_gorge", f, gx - 0.04 * u, y1 - 0.205 * a, 0.022 * u, { fond: "texte", opacite: 0.55 }),
    )
    // La pendule de cheminée, à gauche.
    const px = xD - 0.26 * u
    els.push(
      D({ id: "d_pendule", genre: "pastille", x: px - 0.03 * u, y: y1 - 0.1 * a, w: 0.06 * u, h: 0.1 * a, fond: "primaire", rayon: 0.03 * u }),
      rond("d_cadran", f, px, y1 - 0.07 * a, 0.018 * u, { fond: "surface" }),
      D({ id: "d_aiguille", genre: "pastille", x: px - 0.0015 * u, y: y1 - 0.084 * a, w: 0.003 * u, h: 0.014 * a, fond: "texte" }),
    )
    // Le petit cadre ovale, au-dessus.
    els.push(D({ id: "d_ovale", genre: "cadre", x: px - 0.025 * u, y: y1 - 0.2 * a, w: 0.05 * u, h: 0.065 * a, rayon: 0.025 * u, bordure: "primaire", epaisseur: 0.005 * u }))
    // En tête, un pavillon (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.03 * a
      els.push(
        rond("d_pavillon_tete", f, tx, ty, 0.022 * u, { fond: "accent" }),
        rond("d_gorge_tete", f, tx, ty, 0.01 * u, { fond: "texte", opacite: 0.55 }),
      )
    }
    return els
  },
}

// ── 448. Cerf-volant ─────────────────────────────────────────────────────────
// La fête du vent : un ciel d'écume, un grand cerf-volant au pied avec ses baguettes et sa queue à nœuds, des nuages, un petit cerf-volant en tête.
const cerfvolant: Theme = {
  id: "cerfvolant", nom: "Cerf-volant", ambiance: "Festif",
  description: "La fête du vent : un ciel d'écume, un grand cerf-volant losange au pied avec ses deux baguettes croisées, sa ficelle et sa queue à nœuds qui ondule, deux nuages ronds, un second cerf-volant plus haut, un cerf-volant en tête.",
  pourQui: "Fêtes et festivals du vent, clubs de cerf-volant, boutiques de cerfs-volants",
  palette: { fond: "#E6F4F4", surface: "#FFFFFF", texte: "#0F2A2C", primaire: "#A6360A", accent: "#1C5A84", discret: "#3F5A5C" },
  polices: SERIFS,
  textes: textesDe("accent", 0.104, 0.064),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux nuages.
    for (const [k, [dx, dy]] of ([[0.28, 0.2], [0.08, 0.04]] as const).entries()) {
      const nx = xD - dx * u, ny = y1 - dy * a
      els.push(
        rond(`d_nuage${k}a`, f, nx - 0.02 * u, ny, 0.018 * u, { fond: "surface" }),
        rond(`d_nuage${k}b`, f, nx + 0.005 * u, ny - 0.008 * a, 0.024 * u, { fond: "surface" }),
        rond(`d_nuage${k}c`, f, nx + 0.03 * u, ny, 0.016 * u, { fond: "surface" }),
      )
    }
    // Le grand cerf-volant, ses baguettes, sa queue à nœuds.
    const kx = xD - 0.12 * u, ky = y1 - 0.17 * a
    els.push(
      losange("d_voilure", f, kx, ky, 0.085 * u, "primaire"),
      D({ id: "d_baguette_v", genre: "pastille", x: kx - 0.002 * u, y: ky - 0.06 * a, w: 0.004 * u, h: 0.12 * a, fond: "surface", opacite: 0.85 }),
      D({ id: "d_baguette_h", genre: "pastille", x: kx - 0.06 * u, y: ky - 0.002 * a, w: 0.12 * u, h: 0.004 * a, fond: "surface", opacite: 0.85 }),
    )
    for (const [k, [dx, dy, r]] of ([[0.004, 0.075, 20], [-0.004, 0.105, -20], [0.004, 0.135, 20]] as const).entries()) {
      els.push(
        trait(`d_queue${k}`, kx + dx * u, ky + dy * a, 0.03 * a, 0.003 * u, r, "texte", { opacite: 0.7 }),
        losange(`d_noeud${k}`, f, kx + dx * u, ky + (dy + 0.016) * a, 0.012 * u, "accent"),
      )
    }
    // La ficelle qui descend vers la gauche, et un second cerf-volant plus petit.
    els.push(trait("d_ficelle", kx - 0.08 * u, ky + 0.08 * a, 0.16 * a, 0.0025 * u, 45, "texte", { opacite: 0.5 }))
    els.push(losange("d_second", f, xD - 0.25 * u, y1 - 0.1 * a, 0.045 * u, "accent"))
    // En tête, un petit cerf-volant (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.03 * a
      els.push(
        losange("d_cerfvolant_tete", f, tx, ty, 0.03 * u, "primaire"),
        trait("d_queue_tete", tx, ty + 0.03 * a, 0.025 * a, 0.003 * u, 15, "texte", { opacite: 0.7 }),
      )
    }
    return els
  },
}

export const THEMES_COMMUNE: readonly Theme[] = [parvis, tournevis, brouette, guirlande, echelle, marelle, gramophone, cerfvolant]
