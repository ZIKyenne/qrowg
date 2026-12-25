// themesSensations.ts — la collection « Sensations » : huit styles pour les loisirs à frissons (v816).
//
// Le parachutisme, la chute libre en soufflerie, le saut à l'élastique, la luge sur rail, le jet-ski, les simulateurs
// de pilotage, les randonnées en quad, les chiens de traîneau. Mêmes règles que themes.ts : contrastes vérifiés par le
// banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun
// sinus ni cosinus : les angles sont des constantes écrites. Formes pleines en ronds et pastilles, posées bas et dans
// le cadre (v771). Module PUR.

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
const RONDES = { titre: "unbounded", corps: "dmsans", accent: "cormorant-i" } as const
const SERIFS = { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" } as const

// Un trait droit d'un point à un autre : une pastille fine centrée sur le milieu, tournée d'un angle écrit à la main.
const trait = (id: string, mx: number, my: number, longueur: number, epaisseur: number, rotation: number, fond: Element["fond"], o: Partial<Element> = {}): Element =>
  D({ id, genre: "pastille", x: mx - epaisseur / 2, y: my - longueur / 2, w: epaisseur, h: longueur, fond, rotation, ...o })

// ── 393. Parachute ───────────────────────────────────────────────────────────
// Le parachutisme : un ciel pâle, une voile rouge à bandes au pied, ses suspentes et le sauteur, deux nuages, un avion en tête.
const parachute: Theme = {
  id: "parachute", nom: "Parachute", ambiance: "Festif",
  description: "Le centre de parachutisme : un ciel bleu pâle, une voile rouge à bandes blanches qui descend au pied, ses quatre suspentes qui se rejoignent sur le sauteur, deux nuages à côté, un petit avion en tête.",
  pourQui: "Centres de parachutisme, sauts en tandem, écoles de chute libre, baptêmes de saut",
  palette: { fond: "#E5EFF8", surface: "#FFFFFF", texte: "#0E1E30", primaire: "#1C4A82", accent: "#A8301C", discret: "#43536A" },
  polices: LARGES,
  textes: textesDe("accent", 0.11, 0.066),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.13 * u, vy = y1 - 0.24 * a
    // La voile, ses deux bandes blanches, puis les suspentes qui descendent vers le sauteur.
    els.push(D({ id: "d_voilure", genre: "pastille", x: cx - 0.1 * u, y: vy, w: 0.2 * u, h: 0.05 * a, fond: "accent", rayon: 0.025 * u }))
    for (const [k, dx] of [-0.045, 0.025].entries()) els.push(D({ id: `d_bande${k}`, genre: "pastille", x: cx + dx * u, y: vy + 0.004 * a, w: 0.02 * u, h: 0.042 * a, fond: "surface" }))
    const sy = vy + 0.05 * a
    els.push(
      trait("d_suspente0", cx - 0.045 * u, sy + 0.045 * a, 0.127 * a, 0.003 * u, -45, "discret"),
      trait("d_suspente1", cx - 0.0175 * u, sy + 0.045 * a, 0.097 * a, 0.003 * u, -21, "discret"),
      trait("d_suspente2", cx + 0.0175 * u, sy + 0.045 * a, 0.097 * a, 0.003 * u, 21, "discret"),
      trait("d_suspente3", cx + 0.045 * u, sy + 0.045 * a, 0.127 * a, 0.003 * u, 45, "discret"),
    )
    // Le sauteur : la tête casquée, le corps, les jambes.
    els.push(
      rond("d_tete_sauteur", f, cx, sy + 0.1 * a, 0.011 * u, { fond: "texte" }),
      D({ id: "d_corps_sauteur", genre: "pastille", x: cx - 0.011 * u, y: sy + 0.11 * a, w: 0.022 * u, h: 0.035 * a, fond: "primaire", rayon: 0.006 * u }),
      D({ id: "d_jambe0", genre: "pastille", x: cx - 0.01 * u, y: sy + 0.14 * a, w: 0.007 * u, h: 0.028 * a, fond: "texte", rotation: 10 }),
      D({ id: "d_jambe1", genre: "pastille", x: cx + 0.003 * u, y: sy + 0.14 * a, w: 0.007 * u, h: 0.028 * a, fond: "texte", rotation: -10 }),
    )
    // Deux nuages, à gauche de la voile.
    for (const [k, [dx, dy, w]] of ([[0.3, 0.2, 0.08], [0.27, 0.08, 0.06]] as const).entries()) {
      els.push(D({ id: `d_nuage${k}`, genre: "pastille", x: xD - dx * u, y: y1 - dy * a, w: w * u, h: 0.022 * a, fond: "surface", rayon: 0.011 * u }))
    }
    // En tête, un petit avion (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_avion_tete", genre: "pastille", x: kx, y: ky, w: 0.06 * u, h: 0.012 * a, fond: "primaire", rayon: 0.006 * u }),
        D({ id: "d_aile_tete", genre: "pastille", x: kx + 0.022 * u, y: ky - 0.012 * a, w: 0.014 * u, h: 0.036 * a, fond: "primaire", rayon: 0.004 * u }),
        D({ id: "d_derive_tete", genre: "pastille", x: kx, y: ky - 0.012 * a, w: 0.008 * u, h: 0.014 * a, fond: "accent", rayon: 0.002 * u }),
      )
    }
    return els
  },
}

// ── 394. Soufflerie ──────────────────────────────────────────────────────────
// La chute libre en soufflerie : un bleu de nuit, un tube de verre au pied, ses filets d'air, le volant bras écartés, la grille en bas, du vent en tête.
const soufflerie: Theme = {
  id: "soufflerie", nom: "Soufflerie", ambiance: "Brut",
  description: "La soufflerie de chute libre : un bleu de nuit, un grand tube de verre au pied, ses filets d'air qui montent, un volant à plat ventre bras et jambes écartés, la grille de la soufflerie en bas, trois traits de vent en tête.",
  pourQui: "Souffleries de chute libre, simulateurs de chute libre, vol en intérieur",
  palette: { fond: "#0F1A2C", surface: "#1A2842", texte: "#EEF3FA", primaire: "#6CD0E6", accent: "#F4B23C", discret: "#A9B6C8" },
  polices: NOIRES,
  textes: textesDe("primaire", 0.12, 0.07),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), tx = xD - 0.2 * u, th = 0.24 * a
    // Le tube : le verre teinté et ses deux montants, la grille au sol et ses fentes.
    els.push(
      D({ id: "d_verre", genre: "pastille", x: tx, y: y1 - th, w: 0.16 * u, h: th, fond: "primaire", opacite: 0.12, rayon: 0.01 * u }),
      D({ id: "d_montant0", genre: "pastille", x: tx, y: y1 - th, w: 0.006 * u, h: th, fond: "discret" }),
      D({ id: "d_montant1", genre: "pastille", x: tx + 0.154 * u, y: y1 - th, w: 0.006 * u, h: th, fond: "discret" }),
      D({ id: "d_grille", genre: "pastille", x: tx, y: y1 - 0.016 * a, w: 0.16 * u, h: 0.016 * a, fond: "discret" }),
    )
    for (let k = 0; k < 6; k++) els.push(D({ id: `d_fente${k}`, genre: "pastille", x: tx + 0.016 * u + k * 0.024 * u, y: y1 - 0.013 * a, w: 0.012 * u, h: 0.01 * a, fond: "fond" }))
    // Les filets d'air qui montent.
    for (const [k, [dx, dy, h]] of ([[0.03, 0.2, 0.08], [0.065, 0.16, 0.1], [0.1, 0.21, 0.07], [0.13, 0.15, 0.09]] as const).entries()) {
      els.push(D({ id: `d_filet${k}`, genre: "pastille", x: tx + dx * u, y: y1 - dy * a, w: 0.003 * u, h: h * a, fond: "primaire", opacite: 0.55 }))
    }
    // Le volant, à plat : le corps, la tête, les bras et les jambes écartés.
    const vx = tx + 0.08 * u, vy = y1 - 0.12 * a
    els.push(
      D({ id: "d_corps_volant", genre: "pastille", x: vx - 0.03 * u, y: vy - 0.009 * a, w: 0.06 * u, h: 0.018 * a, fond: "accent", rayon: 0.009 * u }),
      rond("d_tete_volant", f, vx + 0.04 * u, vy, 0.01 * u, { fond: "texte" }),
      trait("d_bras0", vx + 0.025 * u, vy - 0.022 * a, 0.04 * a, 0.006 * u, 35, "accent"),
      trait("d_bras1", vx + 0.025 * u, vy + 0.022 * a, 0.04 * a, 0.006 * u, -35, "accent"),
      trait("d_jambe0", vx - 0.042 * u, vy - 0.018 * a, 0.04 * a, 0.007 * u, -50, "texte"),
      trait("d_jambe1", vx - 0.042 * u, vy + 0.018 * a, 0.04 * a, 0.007 * u, 50, "texte"),
    )
    // En tête, trois traits de vent (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      for (const [k, [dx, w]] of ([[0, 0.05], [0.012, 0.038], [0.004, 0.044]] as const).entries()) {
        els.push(D({ id: `d_vent${k}_tete`, genre: "pastille", x: kx + dx * u, y: ky + k * 0.014 * a, w: w * u, h: 0.005 * a, fond: "primaire", rayon: 0.0025 * u }))
      }
    }
    return els
  },
}

// ── 395. Élastique ───────────────────────────────────────────────────────────
// Le saut à l'élastique : un vert d'eau, un viaduc à arches au pied, l'élastique orange tendu, le sauteur tête en bas, la rivière dessous, une flèche en tête.
const elastique: Theme = {
  id: "elastique", nom: "Élastique", ambiance: "Festif",
  description: "Le saut à l'élastique : un vert d'eau, un viaduc de pierre à trois arches au pied, l'élastique orange qui pend de son parapet, le sauteur tête en bas au bout, la rivière qui coule dessous, une flèche vers le bas en tête.",
  pourQui: "Sauts à l'élastique, sauts pendulaires, sites de saut sur viaduc",
  palette: { fond: "#EAF2E3", surface: "#FFFFFF", texte: "#14200F", primaire: "#2C5A28", accent: "#A83A0A", discret: "#4A5A44" },
  polices: NOIRES,
  textes: textesDe("accent", 0.12, 0.07),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.3 * u, py = y1 - 0.22 * a
    // Le tablier du viaduc, son parapet et trois piles entre les arches.
    els.push(
      D({ id: "d_tablier", genre: "pastille", x: px, y: py, w: 0.3 * u, h: 0.022 * a, fond: "discret" }),
      D({ id: "d_parapet", genre: "pastille", x: px, y: py - 0.008 * a, w: 0.3 * u, h: 0.006 * a, fond: "texte" }),
    )
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_pile${k}`, genre: "pastille", x: px + k * 0.094 * u, y: py + 0.022 * a, w: 0.018 * u, h: 0.17 * a, fond: "discret", opacite: 0.8 }))
    // La rivière au pied.
    els.push(D({ id: "d_riviere", genre: "pastille", x: px, y: y1 - 0.024 * a, w: 0.3 * u, h: 0.02 * a, fond: "primaire", opacite: 0.35, rayon: 0.01 * u }))
    // L'élastique, puis le sauteur tête en bas.
    const ex = xD - 0.15 * u
    els.push(
      D({ id: "d_elastique", genre: "pastille", x: ex - 0.002 * u, y: py + 0.022 * a, w: 0.004 * u, h: 0.07 * a, fond: "accent" }),
      D({ id: "d_jambes_sauteur", genre: "pastille", x: ex - 0.007 * u, y: py + 0.092 * a, w: 0.014 * u, h: 0.03 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_corps_sauteur", genre: "pastille", x: ex - 0.011 * u, y: py + 0.12 * a, w: 0.022 * u, h: 0.032 * a, fond: "accent", rayon: 0.006 * u }),
      rond("d_tete_sauteur", f, ex, py + 0.163 * a, 0.01 * u, { fond: "texte" }),
      trait("d_bras0", ex - 0.016 * u, py + 0.16 * a, 0.026 * a, 0.005 * u, 25, "accent"),
      trait("d_bras1", ex + 0.016 * u, py + 0.16 * a, 0.026 * a, 0.005 * u, -25, "accent"),
    )
    // En tête, une flèche vers le bas (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.03 * a
      els.push(
        trait("d_fleche_tete", kx, ky + 0.02 * a, 0.05 * a, 0.006 * u, 0, "accent"),
        trait("d_chevron0_tete", kx - 0.009 * u, ky + 0.036 * a, 0.026 * a, 0.006 * u, -45, "accent"),
        trait("d_chevron0b_tete", kx + 0.009 * u, ky + 0.036 * a, 0.026 * a, 0.006 * u, 45, "accent"),
      )
    }
    return els
  },
}

// ── 396. Luge ────────────────────────────────────────────────────────────────
// La luge sur rail : un crème de montagne, la piste qui descend au pied, la luge et son passager, ses poteaux, deux sapins, un sapin en tête.
const luge: Theme = {
  id: "luge", nom: "Luge", ambiance: "Festif",
  description: "La luge sur rail : un crème de montagne, un rail rouge qui dévale en biais au pied sur ses poteaux, une luge verte et son passager casqué lancés dessus, deux sapins derrière, un petit sapin en tête.",
  pourQui: "Luges d'été, luges sur rail, bobsleighs, parcs de glisse ouverts toute l'année",
  palette: { fond: "#FDF3E0", surface: "#FFFFFF", texte: "#2A1A0C", primaire: "#963812", accent: "#2C6436", discret: "#5E4A38" },
  polices: RONDES,
  textes: textesDe("primaire", 0.096, 0.06),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux sapins derrière la piste : des losanges empilés sur un tronc.
    for (const [k, [dx, dy, t]] of ([[0.06, 0.13, 0.05], [0.14, 0.17, 0.04]] as const).entries()) {
      const sx = xD - dx * u, sy = y1 - dy * a
      els.push(
        D({ id: `d_tronc${k}`, genre: "pastille", x: sx - 0.004 * u, y: sy, w: 0.008 * u, h: 0.03 * a, fond: "discret" }),
        losange(`d_sapin${k}a`, f, sx, sy - 0.005 * a, t * u, "accent"),
        losange(`d_sapin${k}b`, f, sx, sy - 0.035 * a, t * 0.75 * u, "accent"),
      )
    }
    // Le rail qui dévale (25 degrés), ses poteaux.
    const rx = xD - 0.15 * u, ry = y1 - 0.08 * a
    els.push(D({ id: "d_rail", genre: "pastille", x: rx - 0.165 * u, y: ry - 0.005 * a, w: 0.33 * u, h: 0.01 * a, fond: "primaire", rotation: 25 }))
    for (const [k, dx] of [-0.1, 0, 0.1].entries()) {
      const h = 0.07 - dx * 0.47
      els.push(D({ id: `d_poteau${k}`, genre: "pastille", x: rx + dx * u - 0.003 * u, y: y1 - h * a, w: 0.006 * u, h: h * a, fond: "discret", opacite: 0.7 }))
    }
    // La luge et son passager, sur le haut du rail.
    const lx = rx - 0.07 * u, ly = ry - 0.033 * a - 0.03 * a
    els.push(
      D({ id: "d_luge", genre: "pastille", x: lx - 0.035 * u, y: ly, w: 0.07 * u, h: 0.02 * a, fond: "accent", rayon: 0.008 * u, rotation: 25 }),
      D({ id: "d_passager", genre: "pastille", x: lx - 0.008 * u, y: ly - 0.035 * a, w: 0.018 * u, h: 0.035 * a, fond: "primaire", rayon: 0.006 * u, rotation: 15 }),
      rond("d_casque", f, lx, ly - 0.045 * a, 0.011 * u, { fond: "texte" }),
    )
    // En tête, un petit sapin (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        losange("d_sapin_tete", f, kx, ky, 0.034 * u, "accent"),
        losange("d_cime_tete", f, kx, ky - 0.02 * a, 0.024 * u, "accent"),
      )
    }
    return els
  },
}

// ── 397. Jet-ski ─────────────────────────────────────────────────────────────
// Le jet-ski : un turquoise pâle, l'engin qui fend la vague au pied, sa selle et son guidon, la gerbe d'écume, trois rouleaux, une bouée en tête.
const jetski: Theme = {
  id: "jetski", nom: "Jet-ski", ambiance: "Festif",
  description: "La location de jet-skis : un turquoise pâle, un jet-ski orange qui fend la vague au pied, sa selle noire et son guidon, la gerbe d'écume qui jaillit derrière, trois rouleaux de vague sous la coque, une bouée en tête.",
  pourQui: "Locations de jet-skis, motos des mers, bouées tractées, flyboard, ski nautique",
  palette: { fond: "#DEF2EF", surface: "#FFFFFF", texte: "#062A2C", primaire: "#0A5E69", accent: "#A63A0C", discret: "#38585A" },
  polices: LARGES,
  textes: textesDe("accent", 0.11, 0.066),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), jx = xD - 0.16 * u, jy = y1 - 0.09 * a
    // L'eau : une nappe et trois rouleaux.
    els.push(D({ id: "d_eau", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.04 * a, w: 0.3 * u, h: 0.04 * a, fond: "primaire", opacite: 0.3, rayon: 0.01 * u }))
    for (let k = 0; k < 3; k++) els.push(rond(`d_rouleau${k}`, f, xD - 0.25 * u + k * 0.09 * u, y1 - 0.04 * a, 0.022 * u, { fond: "primaire", opacite: 0.45 }))
    // La gerbe d'écume derrière l'engin.
    for (const [k, [dx, dy, r]] of ([[-0.1, 0.03, 0.014], [-0.12, 0.06, 0.01], [-0.135, 0.035, 0.008], [-0.11, 0.085, 0.007]] as const).entries()) {
      els.push(rond(`d_ecume${k}`, f, jx + dx * u, jy - dy * a, r * u, { fond: "surface" }))
    }
    // La coque, la selle, le capot et le guidon, légèrement cabrés.
    els.push(
      D({ id: "d_coque", genre: "pastille", x: jx - 0.08 * u, y: jy - 0.015 * a, w: 0.16 * u, h: 0.03 * a, fond: "accent", rayon: 0.015 * u, rotation: -8 }),
      D({ id: "d_selle", genre: "pastille", x: jx - 0.045 * u, y: jy - 0.033 * a, w: 0.07 * u, h: 0.014 * a, fond: "texte", rayon: 0.007 * u, rotation: -8 }),
      D({ id: "d_capot", genre: "pastille", x: jx + 0.03 * u, y: jy - 0.04 * a, w: 0.04 * u, h: 0.016 * a, fond: "surface", rayon: 0.008 * u, rotation: -8 }),
      D({ id: "d_guidon", genre: "pastille", x: jx + 0.03 * u, y: jy - 0.07 * a, w: 0.005 * u, h: 0.032 * a, fond: "texte", rotation: 20 }),
      D({ id: "d_poignee", genre: "pastille", x: jx + 0.026 * u, y: jy - 0.072 * a, w: 0.022 * u, h: 0.006 * a, fond: "texte", rayon: 0.003 * u }),
    )
    // En tête, une bouée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        rond("d_bouee_tete", f, kx, ky, 0.022 * u, { bordure: "accent", epaisseur: 0.009 * u }),
        D({ id: "d_bande_bouee0_tete", genre: "pastille", x: kx - 0.003 * u, y: ky - 0.026 * a, w: 0.006 * u, h: 0.01 * a, fond: "surface" }),
        D({ id: "d_bande_bouee1_tete", genre: "pastille", x: kx - 0.003 * u, y: ky + 0.016 * a, w: 0.006 * u, h: 0.01 * a, fond: "surface" }),
      )
    }
    return els
  },
}

// ── 398. Cockpit ─────────────────────────────────────────────────────────────
// Le simulateur de pilotage : un noir d'habitacle, une planche de bord au pied, l'écran d'horizon, trois cadrans et leurs aiguilles, le manche, un viseur en tête.
const cockpit: Theme = {
  id: "cockpit", nom: "Cockpit", ambiance: "Brut",
  description: "Le simulateur de pilotage : un noir d'habitacle, une planche de bord au pied avec son écran d'horizon ciel et terre, trois cadrans ronds et leurs aiguilles jaunes, un manche à deux poignées devant, un viseur en tête.",
  pourQui: "Simulateurs de vol, simulateurs de course, stages de pilotage, centres de réalité de conduite",
  palette: { fond: "#121418", surface: "#1D2027", texte: "#F1F2F4", primaire: "#F2C443", accent: "#5FC2FA", discret: "#A7ADB8" },
  polices: LARGES,
  textes: textesDe("primaire", 0.11, 0.066),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.3 * u, by = y1 - 0.15 * a
    // La planche de bord, l'écran d'horizon (ciel, terre et sa ligne).
    els.push(
      D({ id: "d_planche", genre: "pastille", x: bx, y: by, w: 0.3 * u, h: 0.15 * a, fond: "surface", rayon: 0.012 * u }),
      D({ id: "d_ciel", genre: "pastille", x: bx + 0.11 * u, y: by + 0.015 * a, w: 0.08 * u, h: 0.03 * a, fond: "accent", opacite: 0.75 }),
      D({ id: "d_terre", genre: "pastille", x: bx + 0.11 * u, y: by + 0.045 * a, w: 0.08 * u, h: 0.03 * a, fond: "discret", opacite: 0.6 }),
      D({ id: "d_horizon", genre: "pastille", x: bx + 0.11 * u, y: by + 0.044 * a, w: 0.08 * u, h: 0.003 * a, fond: "primaire" }),
    )
    // Trois cadrans et leurs aiguilles, chacune à son angle.
    for (const [k, [dx, dy, rot]] of ([[0.05, 0.045, 40], [0.25, 0.045, -30], [0.15, 0.115, 70]] as const).entries()) {
      const cx = bx + dx * u, cy = by + dy * a
      els.push(
        rond(`d_cadran${k}`, f, cx, cy, 0.026 * u, { bordure: "discret", epaisseur: 0.003 * u }),
        trait(`d_aiguille${k}`, cx, cy, 0.034 * a, 0.004 * u, rot, "primaire"),
        rond(`d_axe${k}`, f, cx, cy, 0.004 * u, { fond: "texte" }),
      )
    }
    // Le manche : la colonne et ses deux poignées.
    const mx = bx + 0.06 * u
    els.push(
      D({ id: "d_colonne", genre: "pastille", x: mx + 0.02 * u, y: by + 0.09 * a, w: 0.008 * u, h: 0.06 * a, fond: "texte" }),
      D({ id: "d_barre_manche", genre: "pastille", x: mx - 0.006 * u, y: by + 0.088 * a, w: 0.06 * u, h: 0.008 * a, fond: "texte", rayon: 0.004 * u }),
      D({ id: "d_poignee0", genre: "pastille", x: mx - 0.008 * u, y: by + 0.075 * a, w: 0.01 * u, h: 0.03 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_poignee1", genre: "pastille", x: mx + 0.05 * u, y: by + 0.075 * a, w: 0.01 * u, h: 0.03 * a, fond: "primaire", rayon: 0.004 * u }),
    )
    // En tête, un viseur (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        rond("d_viseur_tete", f, kx, ky, 0.02 * u, { bordure: "primaire", epaisseur: 0.003 * u }),
        D({ id: "d_viseur_h_tete", genre: "pastille", x: kx - 0.03 * u, y: ky - 0.0015 * a, w: 0.06 * u, h: 0.003 * a, fond: "primaire" }),
        D({ id: "d_viseur_v_tete", genre: "pastille", x: kx - 0.0015 * u, y: ky - 0.03 * a, w: 0.003 * u, h: 0.06 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 399. Quad ────────────────────────────────────────────────────────────────
// La randonnée en quad : un sable clair, un quad vert au pied sur sa butte de terre, ses grosses roues, les éclaboussures de boue, un drapeau à damier en tête.
const quad: Theme = {
  id: "quad", nom: "Quad", ambiance: "Brut",
  description: "La randonnée en quad : un sable clair, un quad vert kaki au pied sur une butte de terre, ses deux grosses roues à crampons, sa selle et son guidon relevé, des éclaboussures de boue derrière, un drapeau à damier en tête.",
  pourQui: "Randonnées en quad, buggys, SSV, circuits tout-terrain de loisir",
  palette: { fond: "#F1E4CE", surface: "#FFFAF0", texte: "#2B1D0E", primaire: "#7A3D10", accent: "#3A5A1C", discret: "#5C4A36" },
  polices: NOIRES,
  textes: textesDe("primaire", 0.12, 0.07),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), qx = xD - 0.15 * u
    // La butte de terre.
    els.push(D({ id: "d_butte", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.03 * a, w: 0.3 * u, h: 0.03 * a, fond: "discret", opacite: 0.45, rayon: 0.015 * u }))
    // Les éclaboussures de boue derrière.
    for (const [k, [dx, dy, r]] of ([[-0.12, 0.05, 0.009], [-0.135, 0.08, 0.006], [-0.105, 0.09, 0.005], [-0.14, 0.04, 0.007]] as const).entries()) {
      els.push(rond(`d_boue${k}`, f, qx + dx * u, y1 - dy * a, r * u, { fond: "discret", opacite: 0.7 }))
    }
    // Les roues à crampons et leurs moyeux.
    for (const [k, dx] of [-0.07, 0.07].entries()) {
      const rx = qx + dx * u, ry = y1 - 0.06 * a
      els.push(
        rond(`d_roue${k}`, f, rx, ry, 0.035 * u, { fond: "texte" }),
        rond(`d_jante${k}`, f, rx, ry, 0.014 * u, { fond: "discret" }),
        rond(`d_moyeu${k}`, f, rx, ry, 0.005 * u, { fond: "fond" }),
      )
    }
    // La caisse, les garde-boue, la selle et le guidon.
    els.push(
      D({ id: "d_caisse", genre: "pastille", x: qx - 0.1 * u, y: y1 - 0.11 * a, w: 0.2 * u, h: 0.035 * a, fond: "accent", rayon: 0.01 * u }),
      D({ id: "d_gardeboue0", genre: "pastille", x: qx - 0.11 * u, y: y1 - 0.105 * a, w: 0.08 * u, h: 0.012 * a, fond: "accent", rayon: 0.006 * u }),
      D({ id: "d_gardeboue1", genre: "pastille", x: qx + 0.03 * u, y: y1 - 0.105 * a, w: 0.08 * u, h: 0.012 * a, fond: "accent", rayon: 0.006 * u }),
      D({ id: "d_selle", genre: "pastille", x: qx - 0.05 * u, y: y1 - 0.125 * a, w: 0.07 * u, h: 0.016 * a, fond: "texte", rayon: 0.008 * u }),
      D({ id: "d_guidon", genre: "pastille", x: qx + 0.04 * u, y: y1 - 0.155 * a, w: 0.006 * u, h: 0.045 * a, fond: "texte", rotation: 15 }),
      D({ id: "d_poignee", genre: "pastille", x: qx + 0.035 * u, y: y1 - 0.158 * a, w: 0.03 * u, h: 0.007 * a, fond: "texte", rayon: 0.0035 * u }),
      rond("d_phare", f, qx + 0.095 * u, y1 - 0.095 * a, 0.007 * u, { fond: "surface" }),
    )
    // En tête, un drapeau à damier (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      els.push(D({ id: "d_mat_drapeau_tete", genre: "pastille", x: kx, y: ky, w: 0.004 * u, h: 0.06 * a, fond: "texte" }))
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
        els.push(D({ id: `d_case${i}${j}_tete`, genre: "pastille", x: kx + 0.004 * u + i * 0.012 * u, y: ky + j * 0.012 * a, w: 0.012 * u, h: 0.012 * a, fond: (i + j) % 2 ? "surface" : "texte" }))
      }
    }
    return els
  },
}

// ── 400. Traîneau ────────────────────────────────────────────────────────────
// Les chiens de traîneau : un blanc de neige bleuté, une congère au pied, deux chiens attelés et leur trait, le traîneau et ses patins, un flocon en tête.
const traineau: Theme = {
  id: "traineau", nom: "Traîneau", ambiance: "Chaleureux",
  description: "Les chiens de traîneau : un blanc de neige bleuté, une congère au pied, deux chiens gris attelés en file avec leurs oreilles pointues, le trait rouge qui les relie au traîneau de bois et ses patins recourbés, un flocon en tête.",
  pourQui: "Chiens de traîneau, mushing, cani-randonnée, motoneige, sorties en raquettes",
  palette: { fond: "#ECF1F6", surface: "#FFFFFF", texte: "#0F1B2A", primaire: "#23446C", accent: "#A8352A", discret: "#4C5A6B" },
  polices: SERIFS,
  textes: textesDe("accent", 0.104, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), sol = y1 - 0.03 * a
    // La congère.
    els.push(D({ id: "d_congere", genre: "pastille", x: xD - 0.31 * u, y: sol, w: 0.31 * u, h: 0.03 * a, fond: "surface", rayon: 0.015 * u }))
    // Le traîneau, à gauche : la caisse, le dossier, les patins et leur pointe recourbée.
    const tx = xD - 0.3 * u
    els.push(
      D({ id: "d_caisse_traineau", genre: "pastille", x: tx, y: sol - 0.045 * a, w: 0.08 * u, h: 0.025 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_dossier", genre: "pastille", x: tx, y: sol - 0.085 * a, w: 0.008 * u, h: 0.065 * a, fond: "primaire" }),
      D({ id: "d_patin", genre: "pastille", x: tx - 0.005 * u, y: sol - 0.012 * a, w: 0.1 * u, h: 0.005 * a, fond: "texte" }),
      rond("d_pointe_patin", f, tx + 0.095 * u, sol - 0.018 * a, 0.007 * u, { bordure: "texte", epaisseur: 0.003 * u }),
    )
    // Le trait qui relie le traîneau aux chiens.
    els.push(D({ id: "d_trait", genre: "pastille", x: tx + 0.08 * u, y: sol - 0.04 * a, w: 0.18 * u, h: 0.003 * a, fond: "accent" }))
    // Deux chiens en file.
    for (const [k, dx] of [0.13, 0.22].entries()) {
      const cx = tx + dx * u, cy = sol - 0.04 * a
      // Un chien de profil, tourné vers la droite : le corps, le cou et la tête, le museau, l'oreille, quatre pattes droites, la queue en panache.
      els.push(
        D({ id: `d_chien${k}`, genre: "pastille", x: cx - 0.032 * u, y: cy - 0.013 * a, w: 0.064 * u, h: 0.026 * a, fond: "discret", rayon: 0.013 * u }),
        D({ id: `d_cou_chien${k}`, genre: "pastille", x: cx + 0.02 * u, y: cy - 0.03 * a, w: 0.014 * u, h: 0.03 * a, fond: "discret", rayon: 0.007 * u }),
        rond(`d_tete_chien${k}`, f, cx + 0.03 * u, cy - 0.034 * a, 0.012 * u, { fond: "discret" }),
        D({ id: `d_museau_chien${k}`, genre: "pastille", x: cx + 0.034 * u, y: cy - 0.034 * a, w: 0.018 * u, h: 0.01 * a, fond: "discret", rayon: 0.005 * u }),
        losange(`d_oreille_chien${k}`, f, cx + 0.024 * u, cy - 0.048 * a, 0.01 * u, "discret"),
        D({ id: `d_queue${k}`, genre: "pastille", x: cx - 0.04 * u, y: cy - 0.032 * a, w: 0.008 * u, h: 0.026 * a, fond: "discret", rayon: 0.004 * u, rotation: -35 }),
        D({ id: `d_harnais${k}`, genre: "pastille", x: cx - 0.004 * u, y: cy - 0.013 * a, w: 0.008 * u, h: 0.026 * a, fond: "accent" }),
      )
      for (const [j, px] of [-0.026, -0.014, 0.012, 0.024].entries()) {
        els.push(D({ id: `d_patte${k}${j}`, genre: "pastille", x: cx + px * u, y: cy + 0.008 * a, w: 0.006 * u, h: 0.024 * a, fond: "discret", rayon: 0.003 * u }))
      }
    }
    // En tête, un flocon (absent avec une photo) : trois branches à 0, 60 et 120 degrés.
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      for (const [k, r] of [0, 60, -60].entries()) els.push(trait(`d_flocon${k}_tete`, kx, ky, 0.05 * a, 0.004 * u, r, "primaire"))
      els.push(rond("d_coeur_flocon_tete", f, kx, ky, 0.005 * u, { fond: "accent" }))
    }
    return els
  },
}

export const THEMES_SENSATIONS: readonly Theme[] = [parachute, soufflerie, elastique, luge, jetski, cockpit, quad, traineau]
