// themesNumerique.ts — la collection « Numérique » : huit styles pour les métiers du numérique de proximité (v810).
//
// Le télépilote de drone, l'atelier d'impression 3D, l'atelier de robotique pour enfants, l'installateur de fibre,
// l'agence web, le vidéaste, le community manager, le chauffagiste des pompes à chaleur. Mêmes règles que themes.ts :
// contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve,
// jamais sur la photo ; aucun sinus ni cosinus. Formes pleines en ronds et pastilles, posées bas et dans le cadre
// (v771). Module PUR.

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

const TECH = { titre: "unbounded", corps: "dmsans", accent: "cormorant-i" } as const
const MONO = { titre: "spacemono", corps: "dmsans", accent: "cormorant-i" } as const
const NETTES = { titre: "archivo", corps: "dmsans", accent: "cormorant-i" } as const

// ── 369. Drone ───────────────────────────────────────────────────────────────
// Le télépilote : un bleu ciel profond, un drone à quatre hélices en vol au pied au-dessus d'un relief, une manette en tête.
const drone: Theme = {
  id: "drone", nom: "Drone", ambiance: "Minimal",
  description: "Le télépilote : un bleu ciel profond, un quadricoptère en vol au pied, ses quatre bras et leurs hélices floues, sa caméra pendue sous le corps, un relief de collines en dessous, une radiocommande en tête.",
  pourQui: "Télépilotes de drone, prises de vue aériennes, inspections de toiture, films de mariage vus du ciel",
  palette: { fond: "#0F2236", surface: "#18304A", texte: "#EDF4FA", primaire: "#7FD0F0", accent: "#F2B05A", discret: "#B0C2D2" },
  polices: TECH,
  textes: textesDe("primaire", 0.09, 0.056, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux collines au pied.
    els.push(
      rond("d_colline0", f, xD - 0.22 * u, y1 + 0.02 * a, 0.09 * u, { fond: "surface" }),
      rond("d_colline1", f, xD - 0.08 * u, y1 + 0.03 * a, 0.08 * u, { fond: "surface", opacite: 0.75 }),
    )
    // Le drone : le corps, quatre bras, quatre hélices, la caméra.
    const dx = xD - 0.15 * u, dy = y1 - 0.15 * a
    els.push(
      D({ id: "d_bras0", genre: "pastille", x: dx - 0.08 * u, y: dy - 0.003 * a, w: 0.16 * u, h: 0.006 * a, fond: "discret", rotation: 18 }),
      D({ id: "d_bras1", genre: "pastille", x: dx - 0.08 * u, y: dy - 0.003 * a, w: 0.16 * u, h: 0.006 * a, fond: "discret", rotation: -18 }),
      D({ id: "d_corps_drone", genre: "pastille", x: dx - 0.03 * u, y: dy - 0.014 * a, w: 0.06 * u, h: 0.028 * a, fond: "texte", rayon: 0.01 * u }),
      rond("d_voyant", f, dx, dy, 0.004 * u, { fond: "accent" }),
      D({ id: "d_nacelle", genre: "pastille", x: dx - 0.004 * u, y: dy + 0.014 * a, w: 0.008 * u, h: 0.01 * a, fond: "discret" }),
      rond("d_camera_drone", f, dx, dy + 0.03 * a, 0.01 * u, { fond: "texte" }),
      rond("d_objectif_drone", f, dx, dy + 0.03 * a, 0.004 * u, { fond: "primaire" }),
    )
    for (const [k, [ox, oy]] of ([[-0.076, -0.026], [0.076, -0.026], [-0.076, 0.026], [0.076, 0.026]] as const).entries()) {
      els.push(D({ id: `d_helice${k}`, genre: "pastille", x: dx + ox * u - 0.03 * u, y: dy + oy * a - 0.004 * a, w: 0.06 * u, h: 0.008 * a, fond: "primaire", opacite: 0.75, rayon: 0.004 * u }))
    }
    // En tête, une radiocommande (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_radio_tete", genre: "pastille", x: kx, y: ky, w: 0.06 * u, h: 0.03 * a, fond: "discret", rayon: 0.01 * u }),
        rond("d_manche0_tete", f, kx + 0.016 * u, ky + 0.015 * a, 0.006 * u, { fond: "fond" }),
        rond("d_manche1_tete", f, kx + 0.044 * u, ky + 0.015 * a, 0.006 * u, { fond: "fond" }),
        D({ id: "d_antenne_tete", genre: "pastille", x: kx + 0.05 * u, y: ky - 0.016 * a, w: 0.003 * u, h: 0.016 * a, fond: "discret" }),
      )
    }
    return els
  },
}

// ── 370. Filament ────────────────────────────────────────────────────────────
// L'atelier d'impression 3D : un gris clair, une imprimante à portique au pied qui monte une pièce couche par couche, une bobine de filament, un cube en tête.
const filament: Theme = {
  id: "filament", nom: "Filament", ambiance: "Minimal",
  description: "L'atelier d'impression 3D : un gris perle, une imprimante à portique au pied, son plateau, sa buse et la pièce orange qui monte couche par couche, une bobine de filament vert à côté, un petit cube en tête.",
  pourQui: "Impression 3D à la demande, fablabs et ateliers de fabrication, prototypage, figurines et pièces détachées",
  palette: { fond: "#EEF0F0", surface: "#FFFFFF", texte: "#141818", primaire: "#2D5A4A", accent: "#9A4410", discret: "#4E5656" },
  polices: MONO,
  textes: textesDe("accent", 0.09, 0.056),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.18 * u, top = y1 - 0.24 * a
    // Le portique : deux montants, la traverse, le plateau, le socle.
    els.push(
      D({ id: "d_montant0", genre: "pastille", x: px, y: top, w: 0.01 * u, h: 0.24 * a, fond: "discret" }),
      D({ id: "d_montant1", genre: "pastille", x: px + 0.17 * u, y: top, w: 0.01 * u, h: 0.24 * a, fond: "discret" }),
      D({ id: "d_traverse", genre: "pastille", x: px, y: top + 0.06 * a, w: 0.18 * u, h: 0.01 * a, fond: "discret" }),
      D({ id: "d_tete_impression", genre: "pastille", x: px + 0.07 * u, y: top + 0.05 * a, w: 0.04 * u, h: 0.034 * a, fond: "texte", rayon: 0.004 * u }),
      D({ id: "d_buse", genre: "pastille", x: px + 0.086 * u, y: top + 0.084 * a, w: 0.008 * u, h: 0.012 * a, fond: "accent" }),
      D({ id: "d_socle", genre: "pastille", x: px - 0.01 * u, y: y1 - 0.02 * a, w: 0.2 * u, h: 0.02 * a, fond: "texte", rayon: 0.003 * u }),
      D({ id: "d_plateau", genre: "pastille", x: px + 0.02 * u, y: y1 - 0.034 * a, w: 0.14 * u, h: 0.012 * a, fond: "primaire" }),
    )
    // La pièce qui monte : six couches, de plus en plus étroites.
    for (let k = 0; k < 6; k++) {
      const w = 0.07 - k * 0.006
      els.push(D({ id: `d_couche${k}`, genre: "pastille", x: px + 0.09 * u - (w / 2) * u, y: y1 - 0.034 * a - (k + 1) * 0.014 * a, w: w * u, h: 0.012 * a, fond: "accent", opacite: 0.9 - k * 0.06 }))
    }
    // La bobine de filament à gauche, son fil qui monte.
    const bx = xD - 0.27 * u, by = y1 - 0.05 * a
    els.push(
      rond("d_bobine", f, bx, by, 0.04 * u, { fond: "primaire" }),
      rond("d_moyeu", f, bx, by, 0.014 * u, { fond: "surface" }),
      D({ id: "d_fil", genre: "trait", x: bx, y: by - 0.08 * a, w: 0.1 * u, h: 0.002 * a, fond: "primaire", rotation: -35 }),
    )
    // En tête, un petit cube (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        losange("d_dessus_cube_tete", f, kx, ky - 0.012 * a, 0.022 * u, "accent"),
        D({ id: "d_face_cube_tete", genre: "pastille", x: kx - 0.0155 * u, y: ky - 0.002 * a, w: 0.031 * u, h: 0.024 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 371. Robot ───────────────────────────────────────────────────────────────
// L'atelier de robotique pour enfants : un jaune citron pâle, un petit robot sur roues au pied avec son antenne et ses yeux, des engrenages, une ampoule d'idée en tête.
const robot: Theme = {
  id: "robot", nom: "Robot", ambiance: "Festif",
  description: "L'atelier de robotique pour enfants : un jaune citron pâle, un petit robot carré sur chenille au pied, ses yeux ronds, son antenne à boule et ses bras en pince, deux engrenages à côté, des blocs de code en tête.",
  pourQui: "Ateliers de robotique et de code pour enfants, stages numériques, clubs de programmation, ludothèques numériques",
  palette: { fond: "#FBF7DC", surface: "#FFFFFF", texte: "#1E1C0A", primaire: "#2A4E8E", accent: "#B0381E", discret: "#56523A" },
  polices: TECH,
  textes: textesDe("accent", 0.09, 0.056, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const rx = X(f, 0.96) - 0.1 * u
    // La chenille, le corps, la tête, l'antenne, les yeux, la bouche, les bras.
    els.push(
      D({ id: "d_chenille", genre: "pastille", x: rx - 0.06 * u, y: y1 - 0.03 * a, w: 0.12 * u, h: 0.03 * a, fond: "texte", rayon: 0.015 * u }),
      D({ id: "d_corps_robot", genre: "pastille", x: rx - 0.045 * u, y: y1 - 0.11 * a, w: 0.09 * u, h: 0.08 * a, fond: "primaire", rayon: 0.008 * u }),
      D({ id: "d_ecran_robot", genre: "pastille", x: rx - 0.025 * u, y: y1 - 0.09 * a, w: 0.05 * u, h: 0.03 * a, fond: "surface", rayon: 0.004 * u }),
      D({ id: "d_tete_robot", genre: "pastille", x: rx - 0.035 * u, y: y1 - 0.17 * a, w: 0.07 * u, h: 0.055 * a, fond: "primaire", rayon: 0.01 * u }),
      rond("d_oeil0", f, rx - 0.016 * u, y1 - 0.145 * a, 0.009 * u, { fond: "surface" }),
      rond("d_oeil1", f, rx + 0.016 * u, y1 - 0.145 * a, 0.009 * u, { fond: "surface" }),
      rond("d_pupille0", f, rx - 0.014 * u, y1 - 0.145 * a, 0.004 * u, { fond: "texte" }),
      rond("d_pupille1", f, rx + 0.018 * u, y1 - 0.145 * a, 0.004 * u, { fond: "texte" }),
      D({ id: "d_tige_antenne", genre: "pastille", x: rx - 0.002 * u, y: y1 - 0.195 * a, w: 0.004 * u, h: 0.026 * a, fond: "discret" }),
      rond("d_boule_antenne", f, rx, y1 - 0.198 * a, 0.007 * u, { fond: "accent" }),
      D({ id: "d_bras_robot0", genre: "pastille", x: rx - 0.075 * u, y: y1 - 0.095 * a, w: 0.03 * u, h: 0.008 * a, fond: "discret", rotation: -20 }),
      D({ id: "d_bras_robot1", genre: "pastille", x: rx + 0.045 * u, y: y1 - 0.095 * a, w: 0.03 * u, h: 0.008 * a, fond: "discret", rotation: 20 }),
    )
    for (let k = 0; k < 3; k++) els.push(rond(`d_galet${k}`, f, rx - 0.04 * u + k * 0.04 * u, y1 - 0.015 * a, 0.008 * u, { fond: "discret" }))
    // Deux engrenages à gauche : un disque, un moyeu, des dents en losanges.
    for (const [k, [gx, gy, r]] of ([[0.27, 0.06, 0.03], [0.21, 0.035, 0.02]] as const).entries()) {
      const cx = X(f, 0.96) - gx * u, cy = y1 - gy * a
      for (const [l, [ox, oy]] of ([[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const).entries()) {
        els.push(D({ id: `d_dent${k}_${l}`, genre: "pastille", x: cx + ox * r * u - 0.005 * u, y: cy + oy * r * a - 0.005 * a, w: 0.01 * u, h: 0.01 * a, fond: "accent", rayon: 0.002 * u }))
      }
      els.push(rond(`d_engrenage${k}`, f, cx, cy, r * u, { fond: "accent" }), rond(`d_moyeu${k}`, f, cx, cy, r * 0.35 * u, { fond: "fond" }))
    }
    // En tête, trois blocs de code emboîtés (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      for (const [k, [dx, w, coul]] of ([[0, 0.05, "primaire"], [0.012, 0.04, "accent"], [0.012, 0.03, "discret"]] as const).entries()) {
        els.push(D({ id: `d_bloc${k}_tete`, genre: "pastille", x: kx + dx * u, y: ky + k * 0.016 * a, w: w * u, h: 0.013 * a, fond: coul, rayon: 0.003 * u }))
      }
    }
    return els
  },
}

// ── 372. Fibre ───────────────────────────────────────────────────────────────
// L'installateur de fibre : un violet nuit, un faisceau de fibres lumineuses qui sortent d'une gaine au pied, un boîtier de raccordement, un signal wifi en tête.
const fibre: Theme = {
  id: "fibre", nom: "Fibre", ambiance: "Brut",
  description: "L'installateur de fibre : un violet de nuit, une gaine noire au pied d'où sortent cinq fibres lumineuses en éventail, leurs pointes de lumière cyan, rose et or, un boîtier de raccordement à voyants à côté, un signal Wi-Fi en tête.",
  pourQui: "Installateurs de fibre optique, raccordement et câblage réseau, électriciens courant faible, installation de box",
  palette: { fond: "#170F2A", surface: "#22193A", texte: "#F0ECFA", primaire: "#7FE0F0", accent: "#F2A8D2", discret: "#B8B0D2" },
  polices: NETTES,
  textes: textesDe("primaire", 0.1, 0.06, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), gx = xD - 0.08 * u
    // La gaine au pied, puis cinq fibres en éventail, chacune avec sa pointe de lumière.
    els.push(D({ id: "d_gaine", genre: "pastille", x: gx - 0.014 * u, y: y1 - 0.06 * a, w: 0.028 * u, h: 0.06 * a, fond: "texte", opacite: 0.85, rayon: 0.006 * u }))
    const fibres = [[-40, "primaire"], [-20, "accent"], [0, "primaire"], [20, "accent"], [40, "primaire"]] as const
    // Pointes précalculées (sinus et cosinus de -40°, -20°, 0°, 20°, 40° pour une fibre de 0.13).
    const bouts = [[-0.0836, -0.0996], [-0.0445, -0.1222], [0, -0.13], [0.0445, -0.1222], [0.0836, -0.0996]] as const
    fibres.forEach(([rot, coul], k) => {
      const [bx, by] = bouts[k]
      els.push(
        D({ id: `d_fibre${k}`, genre: "pastille", x: gx - 0.0015 * u + bx * u / 2, y: y1 - 0.06 * a + (by * a) / 2 - 0.065 * a, w: 0.003 * u, h: 0.13 * a, fond: coul, opacite: 0.65, rotation: rot }),
        rond(`d_lueur${k}`, f, gx + bx * u, y1 - 0.06 * a + by * a, 0.008 * u, { fond: coul }),
      )
    })
    // Le boîtier de raccordement : la boîte, trois voyants, la prise.
    const bx = xD - 0.3 * u
    els.push(D({ id: "d_boitier", genre: "pastille", x: bx, y: y1 - 0.1 * a, w: 0.08 * u, h: 0.1 * a, fond: "surface", bordure: "discret", epaisseur: 0.0015 * u, rayon: 0.008 * u }))
    for (let k = 0; k < 3; k++) els.push(rond(`d_voyant${k}`, f, bx + 0.02 * u + k * 0.02 * u, y1 - 0.08 * a, 0.004 * u, { fond: k === 1 ? "accent" : "primaire" }))
    els.push(D({ id: "d_prise", genre: "pastille", x: bx + 0.025 * u, y: y1 - 0.05 * a, w: 0.03 * u, h: 0.02 * a, fond: "fond", rayon: 0.003 * u }))
    // En tête, un signal wifi en trois points qui grandissent (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.055 * a
      els.push(rond("d_point_wifi_tete", f, kx, ky, 0.005 * u, { fond: "primaire" }))
      for (let k = 1; k <= 3; k++) els.push(rond(`d_onde_wifi${k}_tete`, f, kx, ky, (0.005 + k * 0.009) * u, { bordure: "primaire", epaisseur: 0.003 * u, opacite: 1 - k * 0.2 }))
      els.push(D({ id: "d_cache_wifi_tete", genre: "pastille", x: kx - 0.04 * u, y: ky + 0.002 * a, w: 0.08 * u, h: 0.04 * a, fond: "fond" }))
    }
    return els
  },
}

// ── 373. Curseur ─────────────────────────────────────────────────────────────
// L'agence web : un blanc bleuté, une fenêtre de navigateur au pied avec sa barre, ses blocs et un bouton, un curseur flèche qui clique, des chevrons en tête.
const curseur: Theme = {
  id: "curseur", nom: "Curseur", ambiance: "Minimal",
  description: "L'agence web : un blanc bleuté, une fenêtre de navigateur au pied avec ses trois pastilles, sa barre d'adresse, une image, des lignes de texte et un bouton orange, un curseur en flèche qui clique dessus, des chevrons de code en tête.",
  pourQui: "Agences web, création de sites internet, webdesigners indépendants, référencement local",
  palette: { fond: "#EEF2FA", surface: "#FFFFFF", texte: "#121A2C", primaire: "#2B47A8", accent: "#9A400C", discret: "#4C566C" },
  polices: NETTES,
  textes: textesDe("primaire", 0.1, 0.06, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), wx = xD - 0.28 * u, wy = y1 - 0.2 * a
    // La fenêtre : le cadre, la barre, trois pastilles, l'adresse, l'image, le texte, le bouton.
    els.push(
      D({ id: "d_fenetre", genre: "pastille", x: wx, y: wy, w: 0.28 * u, h: 0.2 * a, fond: "surface", bordure: "discret", epaisseur: 0.0015 * u, rayon: 0.01 * u }),
      D({ id: "d_barre_nav", genre: "pastille", x: wx, y: wy, w: 0.28 * u, h: 0.03 * a, fond: "primaire", rayon: 0.01 * u }),
      D({ id: "d_adresse", genre: "pastille", x: wx + 0.06 * u, y: wy + 0.009 * a, w: 0.18 * u, h: 0.012 * a, fond: "surface", opacite: 0.85, rayon: 0.006 * u }),
      D({ id: "d_image_site", genre: "pastille", x: wx + 0.015 * u, y: wy + 0.045 * a, w: 0.1 * u, h: 0.08 * a, fond: "primaire", opacite: 0.25, rayon: 0.004 * u }),
      D({ id: "d_bouton_site", genre: "pastille", x: wx + 0.135 * u, y: wy + 0.135 * a, w: 0.08 * u, h: 0.026 * a, fond: "accent", rayon: 0.013 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(rond(`d_pastille_nav${k}`, f, wx + 0.014 * u + k * 0.014 * u, wy + 0.015 * a, 0.004 * u, { fond: "surface" }))
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_ligne_site${k}`, genre: "trait", x: wx + 0.135 * u, y: wy + 0.05 * a + k * 0.018 * a, w: (k % 2 ? 0.09 : 0.12) * u, h: 0.004 * a, fond: "discret", opacite: 0.6 }))
    els.push(D({ id: "d_ligne_bas", genre: "trait", x: wx + 0.015 * u, y: wy + 0.145 * a, w: 0.1 * u, h: 0.004 * a, fond: "discret", opacite: 0.6 }))
    // Le curseur en flèche sur le bouton : un losange coupé et sa queue.
    const cx = wx + 0.2 * u, cy = wy + 0.15 * a
    els.push(
      D({ id: "d_queue_curseur", genre: "pastille", x: cx + 0.01 * u, y: cy + 0.018 * a, w: 0.008 * u, h: 0.026 * a, fond: "texte", rotation: -25 }),
      D({ id: "d_fleche_curseur", genre: "pastille", x: cx, y: cy, w: 0.026 * u, h: 0.03 * a, fond: "texte", rayon: 0.002 * u, rotation: -25 }),
    )
    // En tête, des chevrons de code (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_chevron0_tete", genre: "pastille", x: kx, y: ky - 0.008 * a, w: 0.02 * u, h: 0.005 * a, fond: "primaire", rotation: -35 }),
        D({ id: "d_chevron1_tete", genre: "pastille", x: kx, y: ky + 0.004 * a, w: 0.02 * u, h: 0.005 * a, fond: "primaire", rotation: 35 }),
        D({ id: "d_barre_code_tete", genre: "pastille", x: kx + 0.026 * u, y: ky - 0.014 * a, w: 0.005 * u, h: 0.028 * a, fond: "accent", rotation: 20 }),
        D({ id: "d_chevron2_tete", genre: "pastille", x: kx + 0.038 * u, y: ky - 0.008 * a, w: 0.02 * u, h: 0.005 * a, fond: "primaire", rotation: 35 }),
        D({ id: "d_chevron3_tete", genre: "pastille", x: kx + 0.038 * u, y: ky + 0.004 * a, w: 0.02 * u, h: 0.005 * a, fond: "primaire", rotation: -35 }),
      )
    }
    return els
  },
}

// ── 374. Clap ────────────────────────────────────────────────────────────────
// Le vidéaste : un noir graphite, un clap de tournage au pied, ses bandes, une caméra sur trépied à côté, un bouton d'enregistrement en tête.
const clap: Theme = {
  id: "clap", nom: "Clap", ambiance: "Brut",
  description: "Le vidéaste : un noir graphite, un clap de tournage entrouvert au pied, ses bandes blanches en biais et son ardoise, une caméra sur trépied à côté, son objectif et son voyant, un bouton d'enregistrement rouge en tête.",
  pourQui: "Vidéastes, films d'entreprise, montage vidéo, clips et films de mariage, captation d'événements",
  palette: { fond: "#1A1A1C", surface: "#27272A", texte: "#F3F2EE", primaire: "#F4806F", accent: "#E8C46A", discret: "#B8B6B0" },
  polices: NETTES,
  textes: textesDe("accent", 0.1, 0.06, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), kx = xD - 0.15 * u
    // Le clap : l'ardoise, la barre du bas, la barre ouverte en biais, les bandes.
    els.push(
      D({ id: "d_ardoise", genre: "pastille", x: kx, y: y1 - 0.1 * a, w: 0.15 * u, h: 0.1 * a, fond: "surface", rayon: 0.004 * u }),
      D({ id: "d_ligne_ardoise0", genre: "trait", x: kx + 0.015 * u, y: y1 - 0.06 * a, w: 0.12 * u, h: 0.003 * a, fond: "discret", opacite: 0.6 }),
      D({ id: "d_ligne_ardoise1", genre: "trait", x: kx + 0.015 * u, y: y1 - 0.035 * a, w: 0.08 * u, h: 0.003 * a, fond: "discret", opacite: 0.6 }),
      D({ id: "d_barre_bas", genre: "pastille", x: kx, y: y1 - 0.122 * a, w: 0.15 * u, h: 0.022 * a, fond: "texte" }),
      D({ id: "d_barre_haut", genre: "pastille", x: kx + 0.004 * u, y: y1 - 0.16 * a, w: 0.15 * u, h: 0.022 * a, fond: "texte", rotation: -12 }),
    )
    for (let k = 0; k < 4; k++) {
      els.push(D({ id: `d_bande_bas${k}`, genre: "pastille", x: kx + 0.01 * u + k * 0.036 * u, y: y1 - 0.122 * a, w: 0.016 * u, h: 0.022 * a, fond: "fond", rotation: 30 }))
    }
    // La caméra sur trépied, à gauche.
    const cx = xD - 0.26 * u
    els.push(
      D({ id: "d_pied_cam0", genre: "pastille", x: cx, y: y1 - 0.1 * a, w: 0.004 * u, h: 0.1 * a, fond: "discret", rotation: 14 }),
      D({ id: "d_pied_cam1", genre: "pastille", x: cx, y: y1 - 0.1 * a, w: 0.004 * u, h: 0.1 * a, fond: "discret", rotation: -14 }),
      D({ id: "d_camera", genre: "pastille", x: cx - 0.035 * u, y: y1 - 0.15 * a, w: 0.07 * u, h: 0.05 * a, fond: "surface", rayon: 0.006 * u }),
      rond("d_objectif", f, cx - 0.04 * u, y1 - 0.125 * a, 0.016 * u, { fond: "discret" }),
      rond("d_lentille", f, cx - 0.04 * u, y1 - 0.125 * a, 0.007 * u, { fond: "fond" }),
      rond("d_voyant_rec", f, cx + 0.022 * u, y1 - 0.14 * a, 0.004 * u, { fond: "primaire" }),
    )
    // En tête, un bouton d'enregistrement (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, bx = X(f, 0.09), by = y0 + 0.04 * a
      els.push(
        rond("d_anneau_rec_tete", f, bx, by, 0.016 * u, { bordure: "primaire", epaisseur: 0.003 * u }),
        rond("d_rec_tete", f, bx, by, 0.009 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 375. Hashtag ─────────────────────────────────────────────────────────────
// Le community manager : un rose saumon pâle, une pile de bulles de discussion au pied, un cœur et un pouce dans des pastilles, un dièse en tête.
const hashtag: Theme = {
  id: "hashtag", nom: "Hashtag", ambiance: "Festif",
  description: "Le community manager : un rose saumon pâle, trois bulles de discussion empilées au pied avec leurs lignes de texte, une pastille cœur et une pastille de notification qui flottent autour, un grand dièse en tête.",
  pourQui: "Community managers, gestion de réseaux sociaux, créateurs de contenu, formations aux réseaux pour commerçants",
  palette: { fond: "#FDF0EC", surface: "#FFFFFF", texte: "#2A1612", primaire: "#B0304A", accent: "#2A5A8A", discret: "#5E4842" },
  polices: TECH,
  textes: textesDe("primaire", 0.09, 0.056, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Trois bulles : alternées à droite et à gauche, avec leur queue et deux lignes.
    for (const [k, [dx, coul]] of ([[0.2, "surface"], [0.24, "accent"], [0.2, "primaire"]] as const).entries()) {
      const bx = xD - dx * u, by = y1 - 0.06 * a - k * 0.065 * a
      const encre = coul === "surface" ? "discret" : "surface"
      els.push(
        D({ id: `d_bulle${k}`, genre: "pastille", x: bx, y: by, w: 0.18 * u, h: 0.052 * a, fond: coul, rayon: 0.02 * u }),
        D({ id: `d_queue${k}`, genre: "pastille", x: k % 2 ? bx + 0.15 * u : bx + 0.01 * u, y: by + 0.042 * a, w: 0.018 * u, h: 0.018 * a, fond: coul, rotation: 45 }),
        D({ id: `d_texte${k}_0`, genre: "trait", x: bx + 0.02 * u, y: by + 0.018 * a, w: 0.12 * u, h: 0.004 * a, fond: encre, opacite: 0.75 }),
        D({ id: `d_texte${k}_1`, genre: "trait", x: bx + 0.02 * u, y: by + 0.032 * a, w: 0.08 * u, h: 0.004 * a, fond: encre, opacite: 0.75 }),
      )
    }
    // La pastille cœur et la pastille de notification.
    const hx = xD - 0.3 * u, hy = y1 - 0.07 * a
    els.push(
      rond("d_pastille_coeur", f, hx, hy, 0.022 * u, { fond: "primaire" }),
      rond("d_lobe0", f, hx - 0.006 * u, hy - 0.003 * a, 0.007 * u, { fond: "surface" }),
      rond("d_lobe1", f, hx + 0.006 * u, hy - 0.003 * a, 0.007 * u, { fond: "surface" }),
      losange("d_pointe_coeur", f, hx, hy + 0.004 * a, 0.014 * u, "surface"),
      rond("d_notification", f, xD - 0.03 * u, y1 - 0.2 * a, 0.012 * u, { fond: "accent" }),
    )
    // En tête, un dièse (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      els.push(
        D({ id: "d_diese_v0_tete", genre: "pastille", x: kx + 0.012 * u, y: ky, w: 0.005 * u, h: 0.044 * a, fond: "primaire", rotation: 12 }),
        D({ id: "d_diese_v1_tete", genre: "pastille", x: kx + 0.03 * u, y: ky, w: 0.005 * u, h: 0.044 * a, fond: "primaire", rotation: 12 }),
        D({ id: "d_diese_h0_tete", genre: "pastille", x: kx, y: ky + 0.013 * a, w: 0.046 * u, h: 0.005 * a, fond: "primaire" }),
        D({ id: "d_diese_h1_tete", genre: "pastille", x: kx, y: ky + 0.028 * a, w: 0.046 * u, h: 0.005 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 376. Thermostat ──────────────────────────────────────────────────────────
// Le chauffagiste des pompes à chaleur : un bleu glacé et chaud, l'unité extérieure d'une pompe à chaleur au pied avec son hélice, un thermostat rond à côté, un flocon et une flamme en tête.
const thermostat: Theme = {
  id: "thermostat", nom: "Thermostat", ambiance: "Minimal",
  description: "Le chauffagiste des pompes à chaleur : un bleu glacé, l'unité extérieure d'une pompe à chaleur au pied, sa grille ronde et son hélice à trois pales, posée sur ses pieds, un thermostat rond à molette orange à côté, un flocon et une flamme en tête.",
  pourQui: "Pompes à chaleur, chauffage thermodynamique, thermostats connectés, entretien de chaudières",
  palette: { fond: "#EBF2F6", surface: "#FFFFFF", texte: "#10202A", primaire: "#1F5878", accent: "#9C3C14", discret: "#465A66" },
  polices: NETTES,
  textes: textesDe("accent", 0.1, 0.06, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), ux = xD - 0.2 * u, uy = y1 - 0.15 * a
    // L'unité extérieure : la caisse, la grille, l'hélice, les ailettes, les pieds.
    els.push(
      D({ id: "d_caisse_pac", genre: "pastille", x: ux, y: uy, w: 0.2 * u, h: 0.13 * a, fond: "surface", bordure: "discret", epaisseur: 0.0015 * u, rayon: 0.008 * u }),
      rond("d_grille_pac", f, ux + 0.07 * u, uy + 0.065 * a, 0.05 * u, { fond: "primaire", opacite: 0.2 }),
      rond("d_cercle_pac", f, ux + 0.07 * u, uy + 0.065 * a, 0.05 * u, { bordure: "primaire", epaisseur: 0.003 * u }),
    )
    for (const [k, rot] of [0, 60, 120].entries()) els.push(D({ id: `d_pale${k}`, genre: "pastille", x: ux + 0.03 * u, y: uy + 0.06 * a, w: 0.08 * u, h: 0.012 * a, fond: "primaire", opacite: 0.75, rayon: 0.006 * u, rotation: rot }))
    els.push(rond("d_axe_pac", f, ux + 0.07 * u, uy + 0.065 * a, 0.007 * u, { fond: "texte" }))
    for (let k = 0; k < 5; k++) els.push(D({ id: `d_ailette${k}`, genre: "trait", x: ux + 0.135 * u, y: uy + 0.025 * a + k * 0.02 * a, w: 0.05 * u, h: 0.003 * a, fond: "discret", opacite: 0.6 }))
    els.push(
      D({ id: "d_pied_pac0", genre: "pastille", x: ux + 0.02 * u, y: uy + 0.13 * a, w: 0.03 * u, h: 0.02 * a, fond: "discret", rayon: 0.002 * u }),
      D({ id: "d_pied_pac1", genre: "pastille", x: ux + 0.15 * u, y: uy + 0.13 * a, w: 0.03 * u, h: 0.02 * a, fond: "discret", rayon: 0.002 * u }),
    )
    // Le thermostat rond, à gauche.
    const tx = xD - 0.27 * u, ty = y1 - 0.06 * a
    els.push(
      rond("d_thermostat", f, tx, ty, 0.03 * u, { fond: "surface", bordure: "discret", epaisseur: 0.0015 * u }),
      rond("d_molette", f, tx, ty, 0.02 * u, { fond: "accent" }),
      D({ id: "d_repere_molette", genre: "pastille", x: tx - 0.002 * u, y: ty - 0.018 * a, w: 0.004 * u, h: 0.01 * a, fond: "surface" }),
    )
    // En tête, un flocon et une flamme (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      for (const [k, rot] of [0, 60, 120].entries()) els.push(D({ id: `d_branche${k}_tete`, genre: "pastille", x: kx, y: ky - 0.002 * a, w: 0.036 * u, h: 0.004 * a, fond: "primaire", rotation: rot }))
      els.push(
        D({ id: "d_flamme_tete", genre: "pastille", x: kx + 0.05 * u, y: ky - 0.02 * a, w: 0.02 * u, h: 0.034 * a, fond: "accent", rayon: 0.01 * u }),
        D({ id: "d_coeur_flamme_tete", genre: "pastille", x: kx + 0.055 * u, y: ky - 0.004 * a, w: 0.01 * u, h: 0.016 * a, fond: "surface", rayon: 0.005 * u }),
      )
    }
    return els
  },
}

export const THEMES_NUMERIQUE: readonly Theme[] = [drone, filament, robot, fibre, curseur, clap, hashtag, thermostat]
