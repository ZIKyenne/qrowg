// themesNuits.ts — la collection « Nuits insolites » : huit styles pour les hébergements qui sortent de l'ordinaire (v814).
//
// La chambre d'hôtes, la cabane dans les arbres, la roulotte, la yourte, la péniche, la tiny house, la location
// meublée de vacances, la résidence de vacances. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en
// rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus.
// Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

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
const RONDES = { titre: "unbounded", corps: "dmsans", accent: "cormorant-i" } as const

// ── 385. Édredon ─────────────────────────────────────────────────────────────
// La chambre d'hôtes : un lin rosé, un lit à tête de lit capitonnée au pied, son édredon à carreaux et deux oreillers, une clé à pompon en tête.
const edredon: Theme = {
  id: "edredon", nom: "Édredon", ambiance: "Chaleureux",
  description: "La chambre d'hôtes : un lin rosé, un lit au pied avec sa tête de lit capitonnée, deux oreillers blancs et un édredon à carreaux vieux rose, une table de chevet et sa petite lampe, une clé de chambre à pompon en tête.",
  pourQui: "Chambres d'hôtes, bed and breakfast, tables d'hôtes, séjours chez l'habitant",
  palette: { fond: "#F8EFEC", surface: "#FFFFFF", texte: "#261A18", primaire: "#8C3E4A", accent: "#3E5A6E", discret: "#5E4E4A" },
  polices: FINES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), lx = xD - 0.22 * u
    // La tête de lit capitonnée, le matelas, deux oreillers, l'édredon et ses carreaux, les pieds.
    els.push(D({ id: "d_tete_lit", genre: "pastille", x: lx, y: y1 - 0.15 * a, w: 0.22 * u, h: 0.09 * a, fond: "accent", rayon: 0.03 * u }))
    for (let k = 0; k < 4; k++) els.push(rond(`d_capiton${k}`, f, lx + 0.035 * u + k * 0.05 * u, y1 - 0.12 * a, 0.003 * u, { fond: "fond" }))
    els.push(
      D({ id: "d_oreiller0", genre: "pastille", x: lx + 0.015 * u, y: y1 - 0.09 * a, w: 0.09 * u, h: 0.03 * a, fond: "surface", rayon: 0.012 * u }),
      D({ id: "d_oreiller1", genre: "pastille", x: lx + 0.115 * u, y: y1 - 0.09 * a, w: 0.09 * u, h: 0.03 * a, fond: "surface", rayon: 0.012 * u }),
      D({ id: "d_edredon", genre: "pastille", x: lx - 0.006 * u, y: y1 - 0.064 * a, w: 0.232 * u, h: 0.05 * a, fond: "primaire", rayon: 0.01 * u }),
    )
    for (let k = 1; k < 5; k++) els.push(D({ id: `d_couture${k}`, genre: "pastille", x: lx - 0.006 * u + k * 0.0464 * u, y: y1 - 0.064 * a, w: 0.002 * u, h: 0.05 * a, fond: "fond", opacite: 0.45 }))
    els.push(D({ id: "d_couture_h", genre: "pastille", x: lx - 0.006 * u, y: y1 - 0.04 * a, w: 0.232 * u, h: 0.002 * a, fond: "fond", opacite: 0.45 }))
    for (const [k, dx] of [0.004, 0.204].entries()) els.push(D({ id: `d_pied_lit${k}`, genre: "pastille", x: lx + dx * u, y: y1 - 0.014 * a, w: 0.012 * u, h: 0.014 * a, fond: "discret" }))
    // La table de chevet et sa lampe, à gauche.
    const cx = xD - 0.29 * u
    els.push(
      D({ id: "d_chevet", genre: "pastille", x: cx, y: y1 - 0.06 * a, w: 0.05 * u, h: 0.06 * a, fond: "discret", opacite: 0.7, rayon: 0.003 * u }),
      D({ id: "d_pied_lampe", genre: "pastille", x: cx + 0.023 * u, y: y1 - 0.09 * a, w: 0.004 * u, h: 0.03 * a, fond: "texte" }),
      D({ id: "d_abat_jour", genre: "pastille", x: cx + 0.008 * u, y: y1 - 0.11 * a, w: 0.034 * u, h: 0.024 * a, fond: "surface", rayon: 0.004 * u }),
    )
    // En tête, une clé à pompon (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        rond("d_anneau_cle_tete", f, kx, ky, 0.01 * u, { bordure: "primaire", epaisseur: 0.003 * u }),
        D({ id: "d_tige_cle_tete", genre: "pastille", x: kx + 0.01 * u, y: ky - 0.002 * a, w: 0.036 * u, h: 0.004 * a, fond: "primaire" }),
        D({ id: "d_dent_cle_tete", genre: "pastille", x: kx + 0.038 * u, y: ky + 0.002 * a, w: 0.006 * u, h: 0.01 * a, fond: "primaire" }),
        rond("d_pompon_tete", f, kx - 0.006 * u, ky + 0.022 * a, 0.007 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 386. Cabane ──────────────────────────────────────────────────────────────
// La cabane dans les arbres : un vert forêt profond, un tronc et sa ramure au pied, une cabane perchée avec son échelle de corde, des lucioles en tête.
const cabane: Theme = {
  id: "cabane", nom: "Cabane", ambiance: "Chaleureux",
  description: "La cabane dans les arbres : un vert forêt profond, un grand tronc au pied et ses ramures en boules de feuillage, une cabane de bois perchée avec son toit pointu et sa fenêtre allumée, une échelle de corde qui pend, des lucioles en tête.",
  pourQui: "Cabanes dans les arbres, hébergements perchés, nuits en forêt, parcs de loisirs nature",
  palette: { fond: "#13241A", surface: "#1D3224", texte: "#EEF3E8", primaire: "#E8B860", accent: "#C8DE9A", discret: "#B2C2AE" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), tx = xD - 0.1 * u
    // Le feuillage : quatre boules derrière, puis le tronc.
    for (const [k, [dx, dy, r]] of ([[-0.06, 0.24, 0.05], [0.0, 0.27, 0.06], [0.05, 0.22, 0.045], [-0.02, 0.2, 0.05]] as const).entries()) {
      els.push(rond(`d_feuillage${k}`, f, tx + dx * u, y1 - dy * a, r * u, { fond: "surface" }))
    }
    els.push(D({ id: "d_tronc", genre: "pastille", x: tx - 0.016 * u, y: y1 - 0.2 * a, w: 0.032 * u, h: 0.2 * a, fond: "discret", opacite: 0.55 }))
    // La cabane : le plancher, les murs, le toit en deux pans, la fenêtre allumée.
    const hx = tx - 0.09 * u, hy = y1 - 0.17 * a
    els.push(
      D({ id: "d_plancher", genre: "pastille", x: hx - 0.01 * u, y: hy + 0.06 * a, w: 0.12 * u, h: 0.008 * a, fond: "discret" }),
      D({ id: "d_murs", genre: "pastille", x: hx, y: hy, w: 0.08 * u, h: 0.06 * a, fond: "primaire", opacite: 0.85 }),
      D({ id: "d_toit0", genre: "pastille", x: hx - 0.012 * u, y: hy - 0.02 * a, w: 0.06 * u, h: 0.012 * a, fond: "accent", rotation: -24 }),
      D({ id: "d_toit1", genre: "pastille", x: hx + 0.032 * u, y: hy - 0.02 * a, w: 0.06 * u, h: 0.012 * a, fond: "accent", rotation: 24 }),
      D({ id: "d_fenetre", genre: "pastille", x: hx + 0.028 * u, y: hy + 0.016 * a, w: 0.024 * u, h: 0.022 * a, fond: "fond", rayon: 0.002 * u }),
      D({ id: "d_lueur", genre: "pastille", x: hx + 0.031 * u, y: hy + 0.019 * a, w: 0.018 * u, h: 0.016 * a, fond: "primaire" }),
    )
    // L'échelle de corde qui pend.
    for (const [k, dx] of [0.012, 0.036].entries()) els.push(D({ id: `d_corde${k}`, genre: "pastille", x: hx + dx * u, y: hy + 0.068 * a, w: 0.002 * u, h: 0.1 * a, fond: "discret" }))
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_echelon${k}`, genre: "pastille", x: hx + 0.01 * u, y: hy + 0.085 * a + k * 0.022 * a, w: 0.03 * u, h: 0.004 * a, fond: "discret" }))
    // En tête, des lucioles (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      for (const [k, [dx, dy, r]] of ([[0, 0.01, 0.006], [0.022, -0.004, 0.004], [0.04, 0.016, 0.005], [0.06, 0.002, 0.0035]] as const).entries()) {
        els.push(rond(`d_luciole${k}_tete`, f, kx + dx * u, ky + dy * a, r * u, { fond: "primaire" }))
      }
    }
    return els
  },
}

// ── 387. Roulotte ────────────────────────────────────────────────────────────
// La roulotte : un bleu lavande, une roulotte de bois peinte au pied avec son toit bombé, ses grandes roues à rayons et son escalier, des fanions en tête.
const roulotte: Theme = {
  id: "roulotte", nom: "Roulotte", ambiance: "Rétro",
  description: "La roulotte : un bleu lavande, une roulotte en bois au pied, caisse rouge brique et toit bombé crème, sa porte à l'arrière avec son petit escalier, ses deux grandes roues à rayons, une guirlande de fanions en tête.",
  pourQui: "Roulottes et nuits insolites, hébergements à la ferme, campings de charme, séjours en pleine nature",
  palette: { fond: "#EEEEF7", surface: "#FFFFFF", texte: "#1C1A2A", primaire: "#9A3A24", accent: "#2E5A6A", discret: "#555268" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), rx = xD - 0.25 * u, ry = y1 - 0.18 * a
    // Le toit bombé, la caisse, deux fenêtres, la porte, l'escalier.
    els.push(
      D({ id: "d_toit", genre: "pastille", x: rx - 0.01 * u, y: ry - 0.03 * a, w: 0.24 * u, h: 0.05 * a, fond: "surface", rayon: 0.025 * u }),
      D({ id: "d_caisse", genre: "pastille", x: rx, y: ry, w: 0.22 * u, h: 0.11 * a, fond: "primaire", rayon: 0.006 * u }),
      D({ id: "d_porte", genre: "pastille", x: rx + 0.18 * u, y: ry + 0.02 * a, w: 0.03 * u, h: 0.09 * a, fond: "accent", rayon: 0.012 * u }),
    )
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_fenetre${k}`, genre: "pastille", x: rx + 0.03 * u + k * 0.07 * u, y: ry + 0.025 * a, w: 0.04 * u, h: 0.036 * a, fond: "surface", rayon: 0.018 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_marche${k}`, genre: "pastille", x: rx + 0.215 * u + k * 0.006 * u, y: ry + 0.11 * a + k * 0.022 * a, w: 0.03 * u, h: 0.005 * a, fond: "discret" }))
    // Deux roues à rayons : la jante, quatre rayons, le moyeu.
    for (const [k, dx] of [0.05, 0.16].entries()) {
      const wx = rx + dx * u, wy = y1 - 0.036 * a
      els.push(rond(`d_roue${k}`, f, wx, wy, 0.034 * u, { bordure: "texte", epaisseur: 0.005 * u }))
      for (const [l, rot] of [0, 45, 90, 135].entries()) els.push(D({ id: `d_rayon${k}_${l}`, genre: "pastille", x: wx - 0.032 * u, y: wy - 0.0015 * a, w: 0.064 * u, h: 0.003 * a, fond: "texte", rotation: rot }))
      els.push(rond(`d_moyeu${k}`, f, wx, wy, 0.006 * u, { fond: "texte" }))
    }
    // En tête, une guirlande de fanions (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      els.push(D({ id: "d_fil_fanions_tete", genre: "trait", x: kx, y: ky, w: 0.1 * u, h: 0.002 * a, fond: "discret" }))
      for (let k = 0; k < 4; k++) els.push(losange(`d_fanion${k}_tete`, f, kx + 0.012 * u + k * 0.025 * u, ky + 0.004 * a, 0.014 * u, k % 2 ? "accent" : "primaire"))
    }
    return els
  },
}

// ── 388. Yourte ──────────────────────────────────────────────────────────────
// La yourte : un ocre doré pâle, une yourte ronde au pied avec son toit conique, sa bande décorée et sa porte peinte, un ciel étoilé en tête.
const yourte: Theme = {
  id: "yourte", nom: "Yourte", ambiance: "Chaleureux",
  description: "La yourte : un ocre doré pâle, une yourte ronde au pied, sa paroi de feutre blanc ceinturée d'une bande à motifs, son toit conique et sa couronne, une porte peinte orange au centre, deux petites collines, trois étoiles en tête.",
  pourQui: "Yourtes et tipis, glamping, hébergements écologiques, séjours bien-être en pleine nature",
  palette: { fond: "#F7EFDA", surface: "#FFFFFF", texte: "#241B0C", primaire: "#2E4A5E", accent: "#9E4012", discret: "#5C5038" },
  polices: RONDES,
  textes: textesDe("accent", 0.09, 0.056, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), yx = xD - 0.13 * u
    // Deux collines derrière.
    els.push(
      rond("d_colline0", f, xD - 0.26 * u, y1 + 0.03 * a, 0.07 * u, { fond: "discret", opacite: 0.3 }),
      rond("d_colline1", f, xD - 0.02 * u, y1 + 0.03 * a, 0.06 * u, { fond: "discret", opacite: 0.3 }),
    )
    // Le toit conique (un losange large coupé par la paroi), la couronne, la paroi, la bande, la porte.
    els.push(
      D({ id: "d_toit_yourte", genre: "pastille", x: yx - 0.13 * u, y: y1 - 0.15 * a, w: 0.26 * u, h: 0.05 * a, fond: "primaire", rayon: 0.025 * u }),
      D({ id: "d_cone", genre: "pastille", x: yx - 0.08 * u, y: y1 - 0.18 * a, w: 0.16 * u, h: 0.05 * a, fond: "primaire", rayon: 0.025 * u }),
      rond("d_couronne", f, yx, y1 - 0.185 * a, 0.012 * u, { fond: "accent" }),
      D({ id: "d_paroi", genre: "pastille", x: yx - 0.11 * u, y: y1 - 0.105 * a, w: 0.22 * u, h: 0.105 * a, fond: "surface", rayon: 0.008 * u }),
      D({ id: "d_bande", genre: "pastille", x: yx - 0.11 * u, y: y1 - 0.09 * a, w: 0.22 * u, h: 0.014 * a, fond: "accent" }),
      D({ id: "d_porte_yourte", genre: "pastille", x: yx - 0.018 * u, y: y1 - 0.06 * a, w: 0.036 * u, h: 0.06 * a, fond: "accent", rayon: 0.004 * u }),
    )
    for (let k = 0; k < 5; k++) els.push(losange(`d_motif${k}`, f, yx - 0.09 * u + k * 0.045 * u, y1 - 0.083 * a, 0.008 * u, "surface"))
    // En tête, trois étoiles (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      for (const [k, [dx, dy, s]] of ([[0, 0, 0.016], [0.03, -0.014, 0.01], [0.05, 0.008, 0.012]] as const).entries()) {
        els.push(losange(`d_etoile${k}_tete`, f, kx + dx * u, ky + dy * a, s * u, "accent"))
      }
    }
    return els
  },
}

// ── 389. Péniche ─────────────────────────────────────────────────────────────
// La péniche : un bleu canal pâle, une péniche aménagée au pied sur l'eau avec ses hublots et ses jardinières, une bouée en tête.
const peniche: Theme = {
  id: "peniche", nom: "Péniche", ambiance: "Élégant",
  description: "La péniche : un bleu canal pâle, une longue péniche noire et verte au pied sur deux lignes d'eau, sa timonerie à l'arrière, ses quatre hublots ronds, des jardinières fleuries sur le pont, une bouée en tête.",
  pourQui: "Péniches-hôtels et péniches aménagées, bateaux habitables, croisières fluviales, guinguettes flottantes",
  palette: { fond: "#EAF1F4", surface: "#FFFFFF", texte: "#10202A", primaire: "#1E4E3C", accent: "#A03A2A", discret: "#4A5A62" },
  polices: FINES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.29 * u, py = y1 - 0.08 * a
    // La coque, la bande, la timonerie, la cabine, les hublots, les jardinières, l'eau.
    els.push(
      D({ id: "d_coque", genre: "pastille", x: px, y: py, w: 0.29 * u, h: 0.05 * a, fond: "texte", rayon: 0.016 * u }),
      D({ id: "d_bande_coque", genre: "pastille", x: px + 0.01 * u, y: py + 0.006 * a, w: 0.27 * u, h: 0.006 * a, fond: "primaire" }),
      D({ id: "d_cabine", genre: "pastille", x: px + 0.03 * u, y: py - 0.035 * a, w: 0.18 * u, h: 0.035 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_timonerie", genre: "pastille", x: px + 0.225 * u, y: py - 0.06 * a, w: 0.045 * u, h: 0.06 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_vitre_timonerie", genre: "pastille", x: px + 0.232 * u, y: py - 0.05 * a, w: 0.031 * u, h: 0.018 * a, fond: "surface", opacite: 0.85 }),
    )
    for (let k = 0; k < 4; k++) els.push(rond(`d_hublot${k}`, f, px + 0.055 * u + k * 0.042 * u, py - 0.017 * a, 0.007 * u, { fond: "surface" }))
    for (let k = 0; k < 3; k++) {
      els.push(
        D({ id: `d_jardiniere${k}`, genre: "pastille", x: px + 0.04 * u + k * 0.06 * u, y: py - 0.045 * a, w: 0.04 * u, h: 0.01 * a, fond: "discret" }),
        rond(`d_fleurs${k}`, f, px + 0.06 * u + k * 0.06 * u, py - 0.05 * a, 0.01 * u, { fond: "accent" }),
      )
    }
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_eau${k}`, genre: "pastille", x: xD - 0.3 * u + k * 0.03 * u, y: y1 - 0.02 * a + k * 0.012 * a, w: 0.27 * u, h: 0.004 * a, fond: "primaire", opacite: 0.4 - k * 0.15, rayon: 0.002 * u }))
    // En tête, une bouée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        rond("d_bouee_tete", f, kx, ky, 0.018 * u, { fond: "accent" }),
        rond("d_trou_bouee_tete", f, kx, ky, 0.009 * u, { fond: "fond" }),
        D({ id: "d_bande_bouee0_tete", genre: "pastille", x: kx - 0.018 * u, y: ky - 0.003 * a, w: 0.009 * u, h: 0.006 * a, fond: "surface" }),
        D({ id: "d_bande_bouee1_tete", genre: "pastille", x: kx + 0.009 * u, y: ky - 0.003 * a, w: 0.009 * u, h: 0.006 * a, fond: "surface" }),
      )
    }
    return els
  },
}

// ── 390. Tiny ────────────────────────────────────────────────────────────────
// La tiny house : un vert amande, une mini-maison de bois sur sa remorque au pied avec son toit à une pente, sa grande baie et sa terrasse, un sapin, une lune en tête.
const tiny: Theme = {
  id: "tiny", nom: "Tiny", ambiance: "Minimal",
  description: "La tiny house : un vert amande, une mini-maison en bardage de bois au pied sur sa remorque à deux roues, son toit à une pente, sa grande baie vitrée et sa petite terrasse, un sapin à côté, une lune en tête.",
  pourQui: "Tiny houses à louer, micro-maisons, hébergements écologiques, constructeurs de petites maisons",
  palette: { fond: "#EFF4EA", surface: "#FFFFFF", texte: "#18200F", primaire: "#3A5E2A", accent: "#8E4A1C", discret: "#4E5A46" },
  polices: RONDES,
  textes: textesDe("accent", 0.09, 0.056, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), hx = xD - 0.2 * u, hy = y1 - 0.18 * a
    // La remorque, deux roues, la maison, le bardage, le toit en pente, la baie, la terrasse.
    els.push(
      D({ id: "d_remorque", genre: "pastille", x: hx - 0.01 * u, y: y1 - 0.04 * a, w: 0.22 * u, h: 0.01 * a, fond: "texte" }),
      rond("d_roue0", f, hx + 0.08 * u, y1 - 0.02 * a, 0.016 * u, { fond: "texte" }),
      rond("d_roue1", f, hx + 0.12 * u, y1 - 0.02 * a, 0.016 * u, { fond: "texte" }),
      D({ id: "d_maison", genre: "pastille", x: hx, y: hy, w: 0.2 * u, h: 0.14 * a, fond: "accent", opacite: 0.85 }),
    )
    for (let k = 1; k < 6; k++) els.push(D({ id: `d_lame_bardage${k}`, genre: "pastille", x: hx, y: hy + k * 0.023 * a, w: 0.2 * u, h: 0.002 * a, fond: "fond", opacite: 0.35 }))
    els.push(
      D({ id: "d_toit_pente", genre: "pastille", x: hx - 0.015 * u, y: hy - 0.02 * a, w: 0.23 * u, h: 0.014 * a, fond: "texte", rotation: -6 }),
      D({ id: "d_baie", genre: "pastille", x: hx + 0.02 * u, y: hy + 0.03 * a, w: 0.08 * u, h: 0.09 * a, fond: "surface", rayon: 0.003 * u }),
      D({ id: "d_montant_baie", genre: "pastille", x: hx + 0.059 * u, y: hy + 0.03 * a, w: 0.003 * u, h: 0.09 * a, fond: "texte", opacite: 0.6 }),
      D({ id: "d_fenetre_haute", genre: "pastille", x: hx + 0.13 * u, y: hy + 0.03 * a, w: 0.045 * u, h: 0.035 * a, fond: "surface", rayon: 0.003 * u }),
    )
    // Un sapin à gauche : trois étages de losanges, le tronc.
    const sx = xD - 0.27 * u
    els.push(D({ id: "d_tronc_sapin", genre: "pastille", x: sx - 0.004 * u, y: y1 - 0.03 * a, w: 0.008 * u, h: 0.03 * a, fond: "discret" }))
    for (let k = 0; k < 3; k++) els.push(losange(`d_sapin${k}`, f, sx, y1 - 0.05 * a - k * 0.035 * a, (0.06 - k * 0.012) * u, "primaire"))
    // En tête, une lune (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(rond("d_lune_tete", f, kx, ky, 0.018 * u, { fond: "primaire" }), rond("d_ombre_lune_tete", f, kx + 0.009 * u, ky - 0.006 * a, 0.015 * u, { fond: "fond" }))
    }
    return els
  },
}

// ── 391. Boîte à clés ────────────────────────────────────────────────────────
// La location meublée de vacances : un bleu nuit, une porte d'entrée au pied avec son numéro, une boîte à clés à code sur le mur, une valise à roulettes, une clé en tête.
const boiteacles: Theme = {
  id: "boiteacles", nom: "Boîte à clés", ambiance: "Minimal",
  description: "La location meublée de vacances : un bleu nuit, une porte d'entrée turquoise au pied avec son numéro et sa poignée dorée, une boîte à clés à code fixée au mur, une valise à roulettes qui attend, une clé en tête.",
  pourQui: "Locations meublées de vacances, conciergeries, appartements meublés, gestion de locations courtes",
  palette: { fond: "#141C2C", surface: "#1E283C", texte: "#EEF2F8", primaire: "#F0C06A", accent: "#8FD6D0", discret: "#B4BED0" },
  polices: RONDES,
  textes: textesDe("primaire", 0.09, 0.056, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), dx = xD - 0.11 * u
    // La porte : l'encadrement, le battant, deux panneaux, le numéro, la poignée.
    els.push(
      D({ id: "d_encadrement", genre: "pastille", x: dx - 0.008 * u, y: y1 - 0.22 * a, w: 0.106 * u, h: 0.22 * a, fond: "surface" }),
      D({ id: "d_battant", genre: "pastille", x: dx, y: y1 - 0.212 * a, w: 0.09 * u, h: 0.212 * a, fond: "accent", opacite: 0.85 }),
      D({ id: "d_panneau0", genre: "cadre", x: dx + 0.014 * u, y: y1 - 0.195 * a, w: 0.062 * u, h: 0.07 * a, bordure: "fond", epaisseur: 0.002 * u, opacite: 0.5 }),
      D({ id: "d_panneau1", genre: "cadre", x: dx + 0.014 * u, y: y1 - 0.11 * a, w: 0.062 * u, h: 0.09 * a, bordure: "fond", epaisseur: 0.002 * u, opacite: 0.5 }),
      rond("d_poignee", f, dx + 0.076 * u, y1 - 0.11 * a, 0.005 * u, { fond: "primaire" }),
      D({ id: "d_numero", genre: "pastille", x: dx + 0.03 * u, y: y1 - 0.232 * a, w: 0.03 * u, h: 0.008 * a, fond: "primaire", rayon: 0.002 * u }),
    )
    // La boîte à clés au mur, son clavier.
    const bx = dx - 0.06 * u, by = y1 - 0.13 * a
    els.push(D({ id: "d_boite", genre: "pastille", x: bx, y: by, w: 0.036 * u, h: 0.05 * a, fond: "discret", rayon: 0.004 * u }))
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) els.push(rond(`d_touche${r}_${k}`, f, bx + 0.012 * u + k * 0.012 * u, by + 0.012 * a + r * 0.012 * a, 0.003 * u, { fond: "fond" }))
    // La valise à roulettes, à gauche.
    const vx = xD - 0.3 * u
    els.push(
      D({ id: "d_valise", genre: "pastille", x: vx, y: y1 - 0.09 * a, w: 0.06 * u, h: 0.08 * a, fond: "primaire", rayon: 0.008 * u }),
      D({ id: "d_tige_valise", genre: "pastille", x: vx + 0.026 * u, y: y1 - 0.125 * a, w: 0.008 * u, h: 0.036 * a, fond: "discret" }),
      D({ id: "d_poignee_valise", genre: "pastille", x: vx + 0.018 * u, y: y1 - 0.13 * a, w: 0.024 * u, h: 0.008 * a, fond: "discret", rayon: 0.003 * u }),
      rond("d_roulette0", f, vx + 0.01 * u, y1 - 0.006 * a, 0.006 * u, { fond: "discret" }),
      rond("d_roulette1", f, vx + 0.05 * u, y1 - 0.006 * a, 0.006 * u, { fond: "discret" }),
    )
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_sangle_valise${k}`, genre: "pastille", x: vx + 0.016 * u + k * 0.022 * u, y: y1 - 0.09 * a, w: 0.006 * u, h: 0.08 * a, fond: "fond", opacite: 0.35 }))
    // En tête, une clé (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        rond("d_anneau_cle_tete", f, kx, ky, 0.011 * u, { bordure: "primaire", epaisseur: 0.004 * u }),
        D({ id: "d_tige_cle_tete", genre: "pastille", x: kx + 0.011 * u, y: ky - 0.002 * a, w: 0.04 * u, h: 0.005 * a, fond: "primaire" }),
        D({ id: "d_dent0_cle_tete", genre: "pastille", x: kx + 0.04 * u, y: ky + 0.002 * a, w: 0.005 * u, h: 0.011 * a, fond: "primaire" }),
        D({ id: "d_dent1_cle_tete", genre: "pastille", x: kx + 0.03 * u, y: ky + 0.002 * a, w: 0.005 * u, h: 0.008 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 392. Transat ─────────────────────────────────────────────────────────────
// La résidence de vacances : un jaune sable lumineux, un transat rayé au pied face à une piscine, un parasol, un soleil en tête.
const transat: Theme = {
  id: "transat", nom: "Transat", ambiance: "Festif",
  description: "La résidence de vacances : un jaune sable lumineux, un transat en toile rayée bleue et blanche au pied, un parasol ouvert planté à côté, le bord d'une piscine turquoise avec ses vaguelettes, un soleil en tête.",
  pourQui: "Résidences de vacances, villages de vacances, locations avec piscine, résidences de tourisme",
  palette: { fond: "#FBF3DE", surface: "#FFFFFF", texte: "#231C08", primaire: "#1E5A8A", accent: "#A8441A", discret: "#5A5236" },
  polices: RONDES,
  textes: textesDe("accent", 0.09, 0.056, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La piscine au pied, ses vaguelettes.
    els.push(D({ id: "d_piscine", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.03 * a, w: 0.3 * u, h: 0.03 * a, fond: "primaire", opacite: 0.35, rayon: 0.004 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_vaguelette${k}`, genre: "pastille", x: xD - 0.28 * u + k * 0.09 * u, y: y1 - 0.018 * a, w: 0.05 * u, h: 0.004 * a, fond: "surface", rayon: 0.002 * u }))
    // Le transat : la toile rayée en biais, l'armature, les pieds.
    const tx = xD - 0.13 * u, ty = y1 - 0.1 * a
    els.push(D({ id: "d_toile", genre: "pastille", x: tx, y: ty, w: 0.12 * u, h: 0.035 * a, fond: "surface", rotation: -22 }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_raie${k}`, genre: "pastille", x: tx + 0.012 * u + k * 0.036 * u, y: ty, w: 0.018 * u, h: 0.035 * a, fond: "primaire", rotation: -22 }))
    els.push(
      D({ id: "d_pied_avant", genre: "pastille", x: tx + 0.02 * u, y: ty + 0.03 * a, w: 0.005 * u, h: 0.04 * a, fond: "discret", rotation: 20 }),
      D({ id: "d_pied_arriere", genre: "pastille", x: tx + 0.095 * u, y: ty - 0.01 * a, w: 0.005 * u, h: 0.08 * a, fond: "discret", rotation: -15 }),
    )
    // Le parasol : le mât, la toile en demi-cercle (un rond coupé par une pastille de fond), les pointes.
    const px = xD - 0.25 * u
    els.push(
      D({ id: "d_mat_parasol", genre: "pastille", x: px - 0.002 * u, y: y1 - 0.2 * a, w: 0.004 * u, h: 0.17 * a, fond: "discret" }),
      D({ id: "d_toile_parasol", genre: "pastille", x: px - 0.07 * u, y: y1 - 0.22 * a, w: 0.14 * u, h: 0.04 * a, fond: "accent", rayon: 0.02 * u }),
    )
    for (let k = 0; k < 4; k++) els.push(rond(`d_pointe_parasol${k}`, f, px - 0.0525 * u + k * 0.035 * u, y1 - 0.18 * a, 0.006 * u, { fond: "accent" }))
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

export const THEMES_NUITS: readonly Theme[] = [edredon, cabane, roulotte, yourte, peniche, tiny, boiteacles, transat]
