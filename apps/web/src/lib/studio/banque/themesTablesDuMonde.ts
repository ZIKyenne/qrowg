// themesTablesDuMonde.ts — la collection « Tables du monde » : huit styles pour les cuisines d'ailleurs (v796).
//
// Le restaurant chinois, le vietnamien, le coréen, le thaï, le bar à sushis, le libanais, le turc, le brésilien ; jusque
// là tous rangés sous Zen ou Zellige. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de
// couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus, aucun
// drapeau. Titres en Cormorant (v762). Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). PUR.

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

// ── 313. Lanterne ────────────────────────────────────────────────────────────
// Le restaurant chinois : un rouge laque profond, deux lanternes dorées suspendues au pied avec leurs côtes et leurs pompons, une pièce trouée en tête.
const lanterne: Theme = {
  id: "lanterne", nom: "Lanterne", ambiance: "Élégant",
  description: "Le restaurant chinois : un rouge laque profond, deux lanternes dorées suspendues à leur fil au pied avec leurs chapeaux, leurs côtes et leurs pompons jade, une pièce à trou carré en tête.",
  pourQui: "Restaurants chinois, cuisine cantonaise et du Sichuan, canard laqué, nouilles et raviolis, Nouvel An lunaire",
  palette: { fond: "#3A0D10", surface: "#4C1418", texte: "#FBEFE0", primaire: "#E8B04A", accent: "#7FD1B0", discret: "#E2C9B8" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux lanternes : le fil, le chapeau, le corps, trois côtes, la base, le pompon.
    for (const [k, [dx, R, haut]] of ([[0.06, 0.045, 0.21], [0.17, 0.035, 0.16]] as const).entries()) {
      const cx = xD - dx * u, cy = y1 - 0.06 * a - (k ? 0 : 0.02 * a)
      els.push(
        D({ id: `d_fil${k}`, genre: "trait", x: cx - 0.001 * u, y: y1 - haut * a - 0.04 * a, w: 0.002 * u, h: cy - (y1 - haut * a - 0.04 * a) - R * A(f), fond: "discret" }),
        D({ id: `d_chapeau${k}`, genre: "pastille", x: cx - R * 0.5, y: cy - R * A(f) - 0.008 * a, w: R, h: 0.012 * a, fond: "primaire", rayon: 0.003 * u }),
        D({ id: `d_corps${k}`, genre: "pastille", x: cx - R * 1.1, y: cy - R * A(f) * 0.85, w: R * 2.2, h: R * A(f) * 1.7, fond: "primaire", rayon: R }),
        D({ id: `d_cote${k}_0`, genre: "trait", x: cx - R * 0.45, y: cy - R * A(f) * 0.8, w: 0.002 * u, h: R * A(f) * 1.6, fond: "fond", opacite: 0.6 }),
        D({ id: `d_cote${k}_1`, genre: "trait", x: cx - 0.001 * u, y: cy - R * A(f) * 0.85, w: 0.002 * u, h: R * A(f) * 1.7, fond: "fond", opacite: 0.6 }),
        D({ id: `d_cote${k}_2`, genre: "trait", x: cx + R * 0.45, y: cy - R * A(f) * 0.8, w: 0.002 * u, h: R * A(f) * 1.6, fond: "fond", opacite: 0.6 }),
        D({ id: `d_base${k}`, genre: "pastille", x: cx - R * 0.5, y: cy + R * A(f) * 0.8, w: R, h: 0.01 * a, fond: "primaire", rayon: 0.003 * u }),
        D({ id: `d_pompon${k}`, genre: "pastille", x: cx - 0.004 * u, y: cy + R * A(f) * 0.8 + 0.01 * a, w: 0.008 * u, h: 0.03 * a, fond: "accent", rayon: 0.003 * u }),
      )
    }
    // En tête, une pièce à trou carré (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(rond("d_piece", f, kx, ky, 0.02 * u, { fond: "primaire" }), D({ id: "d_trou_carre", genre: "pastille", x: kx - 0.006 * u, y: ky - 0.006 * a, w: 0.012 * u, h: 0.012 * a, fond: "fond" }))
    }
    return els
  },
}

// ── 314. Baguettes ───────────────────────────────────────────────────────────
// Le vietnamien : un vert riz, le bol de phở fumant au pied avec ses nouilles, ses herbes et les baguettes posées dessus, un chapeau conique en tête.
const baguettes: Theme = {
  id: "baguettes", nom: "Baguettes", ambiance: "Minimal",
  description: "Le restaurant vietnamien : un vert de rizière, le bol de phở au pied avec ses nouilles, sa rondelle de citron vert et ses feuilles d'herbes, deux baguettes posées en travers, la vapeur qui monte, un chapeau conique en tête.",
  pourQui: "Restaurants vietnamiens, phở et bò bún, banh mì, nems et rouleaux de printemps, cantines d'Asie du Sud-Est",
  palette: { fond: "#F3F2E3", surface: "#FFFFFF", texte: "#1C2112", primaire: "#3F6420", accent: "#A8331E", discret: "#555A43" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le bol : la vasque, le bouillon, les nouilles, le citron, deux feuilles, le pied.
    const w = 0.2 * u, x = xD - w, y = y1 - 0.075 * a
    els.push(
      D({ id: "d_pied_bol", genre: "pastille", x: x + w * 0.35, y: y1 - 0.01 * a, w: w * 0.3, h: 0.01 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_bouillon", genre: "pastille", x: x + 0.004 * u, y: y - 0.012 * a, w: w - 0.008 * u, h: 0.02 * a, fond: "primaire", opacite: 0.35, rayon: 0.01 * u }),
    )
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_nouille${k}`, genre: "trait", x: x + w * (0.15 + k * 0.08), y: y - 0.016 * a, w: w * 0.18, h: 0.003 * a, fond: "texte", opacite: 0.55, rotation: (k % 2 ? -1 : 1) * 10 }))
    els.push(
      rond("d_citron", f, x + w * 0.72, y - 0.008 * a, 0.013 * u, { fond: "primaire" }),
      rond("d_pulpe", f, x + w * 0.72, y - 0.008 * a, 0.008 * u, { fond: "surface", opacite: 0.7 }),
      D({ id: "d_herbe0", genre: "pastille", x: x + w * 0.52, y: y - 0.02 * a, w: 0.03 * u, h: 0.011 * a, fond: "primaire", rayon: 0.0055 * u, rotation: -30 }),
      D({ id: "d_herbe1", genre: "pastille", x: x + w * 0.58, y: y - 0.024 * a, w: 0.03 * u, h: 0.011 * a, fond: "primaire", rayon: 0.0055 * u, rotation: 20 }),
      D({ id: "d_vasque", genre: "pastille", x, y, w, h: 0.065 * a, fond: "surface", rayon: 0.03 * u }),
      D({ id: "d_lisere_bol", genre: "pastille", x: x + w * 0.1, y: y + 0.02 * a, w: w * 0.8, h: 0.006 * a, fond: "accent" }),
    )
    // Les baguettes, en travers du bol.
    els.push(
      D({ id: "d_baguette0", genre: "pastille", x: x - 0.04 * u, y: y - 0.05 * a, w: 0.2 * u, h: 0.006 * a, fond: "accent", rayon: 0.003 * u, rotation: 18 }),
      D({ id: "d_baguette1", genre: "pastille", x: x - 0.035 * u, y: y - 0.04 * a, w: 0.2 * u, h: 0.006 * a, fond: "accent", rayon: 0.003 * u, rotation: 14 }),
    )
    // La vapeur : trois volutes au-dessus.
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_vapeur${k}`, genre: "trait", x: x + w * (0.3 + k * 0.18), y: y - 0.1 * a, w: 0.003 * u, h: 0.035 * a, fond: "discret", opacite: 0.6, rotation: k % 2 ? -10 : 10 }))
    // En tête, un chapeau conique : le cône et son bord (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(
        losange("d_cone", f, kx, ky, 0.045 * u, "primaire"),
        D({ id: "d_moitie", genre: "pastille", x: kx - 0.04 * u, y: ky, w: 0.08 * u, h: 0.04 * a, fond: "fond" }),
        D({ id: "d_bord_chapeau", genre: "pastille", x: kx - 0.036 * u, y: ky - 0.002 * a, w: 0.072 * u, h: 0.005 * a, fond: "accent", rayon: 0.002 * u }),
      )
    }
    return els
  },
}

// ── 315. Dolsot ──────────────────────────────────────────────────────────────
// Le coréen : un blanc de porcelaine, le bol de pierre du bibimbap vu de dessus au pied avec ses garnitures en rayons et son jaune d'œuf, la cuillère, un éventail en tête.
const dolsot: Theme = {
  id: "dolsot", nom: "Dolsot", ambiance: "Minimal",
  description: "Le restaurant coréen : un blanc de porcelaine, le bol de pierre du bibimbap vu de dessus au pied avec ses six garnitures en couronne et son jaune d'œuf au centre, la longue cuillère couchée à côté, un éventail en tête.",
  pourQui: "Restaurants coréens, bibimbap, barbecue coréen, kimchi et banchan, street-food de Séoul",
  palette: { fond: "#F5F1EB", surface: "#FFFFFF", texte: "#1E1A17", primaire: "#8E1F2E", accent: "#1F4E8C", discret: "#57504A" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le bol vu de dessus : la pierre, le riz, six garnitures en couronne, le jaune au centre.
    const R = 0.075 * u, cx = xD - R - 0.005 * u, cy = y1 - R * A(f) - 0.005 * a
    els.push(rond("d_pierre", f, cx, cy, R, { fond: "texte" }), rond("d_riz", f, cx, cy, R * 0.82, { fond: "surface" }))
    const garnitures = [[0, -1, "primaire"], [0.87, -0.5, "accent"], [0.87, 0.5, "discret"], [0, 1, "primaire"], [-0.87, 0.5, "accent"], [-0.87, -0.5, "discret"]] as const
    garnitures.forEach(([dx, dy, coul], k) => els.push(rond(`d_garniture${k}`, f, cx + dx * R * 0.5, cy + dy * R * A(f) * 0.5, R * 0.24, { fond: coul, opacite: 0.85 })))
    els.push(rond("d_blanc", f, cx, cy, R * 0.22, { fond: "surface" }), rond("d_jaune", f, cx, cy, R * 0.12, { fond: "primaire" }))
    // La cuillère, couchée à gauche : le manche, le cuilleron.
    const sx = cx - R - 0.17 * u
    els.push(
      D({ id: "d_manche_cuillere", genre: "pastille", x: sx, y: y1 - 0.02 * a, w: 0.12 * u, h: 0.006 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_cuilleron", genre: "pastille", x: sx + 0.115 * u, y: y1 - 0.028 * a, w: 0.03 * u, h: 0.022 * a, fond: "discret", rayon: 0.011 * u }),
    )
    // En tête, un éventail : quatre lames en arc (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.06 * a
      // Chaque lame pivote autour du rivet : son centre est décalé le long de sa direction (sinus et cosinus précalculés).
      for (const [k, [rot, sx, cy]] of ([[-45, -0.707, 0.707], [-15, -0.259, 0.966], [15, 0.259, 0.966], [45, 0.707, 0.707]] as const).entries()) {
        const mx = kx + sx * 0.0225 * a, my = ky - cy * 0.0225 * a
        els.push(D({ id: `d_lame${k}`, genre: "pastille", x: mx - 0.005 * u, y: my - 0.0225 * a, w: 0.01 * u, h: 0.045 * a, fond: k % 2 ? "accent" : "primaire", rayon: 0.004 * u, rotation: rot }))
      }
      els.push(rond("d_rivet", f, kx, ky, 0.004 * u, { fond: "texte" }))
    }
    return els
  },
}

// ── 316. Tuk-tuk ─────────────────────────────────────────────────────────────
// Le thaï : un safran clair, le tuk-tuk violet à trois roues et son toit rayé au pied, un piment devant, une fleur de lotus en tête.
const tuktuk: Theme = {
  id: "tuktuk", nom: "Tuk-tuk", ambiance: "Festif",
  description: "Le restaurant thaï : un safran clair, le tuk-tuk violet au pied avec son toit rayé orange, sa banquette, son phare et ses trois roues, un piment couché devant, une fleur de lotus en tête.",
  pourQui: "Restaurants thaïlandais, pad thaï et currys verts, cuisine de rue de Bangkok, traiteurs d'Asie du Sud-Est",
  palette: { fond: "#FFF1D6", surface: "#FFFFFF", texte: "#28180A", primaire: "#6B2C91", accent: "#B23A0A", discret: "#5E4A32" },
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
    // Le tuk-tuk : le toit à rayures, deux montants, la caisse, la banquette, le phare, trois roues.
    const w = 0.22 * u, x = xD - w, y = y1 - 0.075 * a
    els.push(
      D({ id: "d_toit", genre: "pastille", x: x + w * 0.1, y: y - 0.085 * a, w: w * 0.85, h: 0.024 * a, fond: "accent", rayon: 0.008 * u }),
      D({ id: "d_montant0", genre: "pastille", x: x + w * 0.14, y: y - 0.065 * a, w: 0.006 * u, h: 0.065 * a, fond: "discret" }),
      D({ id: "d_montant1", genre: "pastille", x: x + w * 0.9, y: y - 0.065 * a, w: 0.006 * u, h: 0.065 * a, fond: "discret" }),
      D({ id: "d_banquette", genre: "pastille", x: x + w * 0.55, y: y - 0.03 * a, w: w * 0.35, h: 0.03 * a, fond: "primaire", opacite: 0.6, rayon: 0.006 * u }),
      D({ id: "d_caisse", genre: "pastille", x, y, w, h: 0.05 * a, fond: "primaire", rayon: 0.016 * u }),
      rond("d_phare", f, x + 0.012 * u, y + 0.018 * a, 0.008 * u, { fond: "surface" }),
    )
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_rayure${k}`, genre: "pastille", x: x + w * (0.18 + k * 0.2), y: y - 0.085 * a, w: w * 0.08, h: 0.024 * a, fond: "surface", opacite: 0.75 }))
    for (const [k, p] of [0.12, 0.62, 0.86].entries()) els.push(rond(`d_roue${k}`, f, x + w * p, y1 - 0.018 * a, 0.016 * u, { fond: "texte" }))
    // Le piment, couché devant à gauche : le corps et la queue.
    const px = x - 0.1 * u
    els.push(
      D({ id: "d_piment", genre: "pastille", x: px, y: y1 - 0.022 * a, w: 0.07 * u, h: 0.018 * a, fond: "accent", rayon: 0.009 * u, rotation: -10 }),
      D({ id: "d_queue_piment", genre: "pastille", x: px + 0.065 * u, y: y1 - 0.034 * a, w: 0.016 * u, h: 0.006 * a, fond: "discret", rayon: 0.003 * u, rotation: -40 }),
    )
    // En tête, une fleur de lotus : trois pétales en losange et leur base (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        losange("d_petale_g", f, kx - 0.016 * u, ky, 0.022 * u, "primaire"),
        losange("d_petale_d", f, kx + 0.016 * u, ky, 0.022 * u, "primaire"),
        losange("d_petale_c", f, kx, ky - 0.012 * a, 0.026 * u, "accent"),
        D({ id: "d_base_lotus", genre: "pastille", x: kx - 0.028 * u, y: ky + 0.012 * a, w: 0.056 * u, h: 0.006 * a, fond: "primaire", rayon: 0.003 * u }),
      )
    }
    return els
  },
}

// ── 317. Maki ────────────────────────────────────────────────────────────────
// Le bar à sushis : un blanc de riz, la planche de bois sur ses pieds au pied avec trois makis et deux nigiris, les baguettes, un rond de nori en tête.
const maki: Theme = {
  id: "maki", nom: "Maki", ambiance: "Minimal",
  description: "Le bar à sushis : un blanc de riz, la planche de bois sur ses deux pieds au pied, trois makis vus de face avec leur nori, leur riz et leur cœur saumon, deux nigiris à côté, une paire de baguettes posée devant, un maki en tête.",
  pourQui: "Makis et sashimis, bars à sushis, chirashis et pokés japonais, livraison de plateaux, cours de sushis",
  palette: { fond: "#F2F0EA", surface: "#FFFFFF", texte: "#161B17", primaire: "#1D4A3A", accent: "#A23C24", discret: "#4E534D" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La planche et ses pieds.
    const w = 0.27 * u, x = xD - w, yP = y1 - 0.03 * a
    els.push(
      D({ id: "d_pied0", genre: "pastille", x: x + w * 0.1, y: yP + 0.014 * a, w: 0.02 * u, h: 0.016 * a, fond: "discret" }),
      D({ id: "d_pied1", genre: "pastille", x: x + w * 0.85, y: yP + 0.014 * a, w: 0.02 * u, h: 0.016 * a, fond: "discret" }),
      D({ id: "d_planche", genre: "pastille", x, y: yP, w, h: 0.016 * a, fond: "discret", rayon: 0.003 * u }),
    )
    // Trois makis : le nori, le riz, le cœur.
    const R = 0.022 * u
    for (let k = 0; k < 3; k++) {
      const mx = x + w * 0.12 + R + k * (2 * R + 0.006 * u), my = yP - R * A(f)
      els.push(rond(`d_nori${k}`, f, mx, my, R, { fond: "primaire" }), rond(`d_riz${k}`, f, mx, my, R * 0.75, { fond: "surface" }), rond(`d_coeur${k}`, f, mx, my, R * 0.32, { fond: "accent" }))
    }
    // Deux nigiris : le riz, la tranche, la bande de nori.
    for (let k = 0; k < 2; k++) {
      const nx = x + w * (0.62 + k * 0.17)
      els.push(
        D({ id: `d_riz_nigiri${k}`, genre: "pastille", x: nx, y: yP - 0.022 * a, w: 0.04 * u, h: 0.022 * a, fond: "surface", rayon: 0.01 * u }),
        D({ id: `d_tranche${k}`, genre: "pastille", x: nx - 0.002 * u, y: yP - 0.032 * a, w: 0.044 * u, h: 0.014 * a, fond: "accent", rayon: 0.007 * u }),
        D({ id: `d_bande${k}`, genre: "pastille", x: nx + 0.016 * u, y: yP - 0.032 * a, w: 0.008 * u, h: 0.032 * a, fond: "primaire" }),
      )
    }
    // Les baguettes, posées devant à gauche.
    els.push(
      D({ id: "d_baguette0", genre: "pastille", x: x - 0.06 * u, y: y1 - 0.012 * a, w: 0.14 * u, h: 0.005 * a, fond: "texte", rayon: 0.0025 * u, rotation: -6 }),
      D({ id: "d_baguette1", genre: "pastille", x: x - 0.06 * u, y: y1 - 0.004 * a, w: 0.14 * u, h: 0.005 * a, fond: "texte", rayon: 0.0025 * u, rotation: -3 }),
    )
    // En tête, un maki (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(rond("d_maki_tete", f, kx, ky, 0.02 * u, { fond: "primaire" }), rond("d_riz_tete", f, kx, ky, 0.015 * u, { fond: "surface" }), rond("d_coeur_tete", f, kx, ky, 0.006 * u, { fond: "accent" }))
    }
    return els
  },
}

// ── 318. Grenade ─────────────────────────────────────────────────────────────
// Le libanais : un crème de pierre, la grenade ouverte et ses graines au pied, trois coupelles de mezze, un rameau d'olivier en tête.
const grenade: Theme = {
  id: "grenade", nom: "Grenade", ambiance: "Chaleureux",
  description: "Le restaurant libanais : un crème de pierre claire, une grenade au pied avec sa couronne et une moitié ouverte pleine de graines, trois coupelles de mezze alignées à côté, un rameau d'olivier en tête.",
  pourQui: "Traiteurs du Levant, manakish et zaatar, cuisine libanaise, pâtisseries orientales, épiceries libanaises",
  palette: { fond: "#F6F0E6", surface: "#FFFFFF", texte: "#211A12", primaire: "#2F5E3A", accent: "#A3233A", discret: "#574D40" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La grenade entière : le fruit, la couronne.
    const R = 0.045 * u, gx = xD - R - 0.005 * u, gy = y1 - R * A(f)
    els.push(
      losange("d_couronne0", f, gx - 0.008 * u, gy - R * A(f) - 0.004 * a, 0.012 * u, "accent"),
      losange("d_couronne1", f, gx + 0.008 * u, gy - R * A(f) - 0.004 * a, 0.012 * u, "accent"),
      rond("d_grenade", f, gx, gy, R, { fond: "accent" }),
      D({ id: "d_reflet", genre: "pastille", x: gx - R * 0.6, y: gy - R * A(f) * 0.5, w: R * 0.35, h: 0.008 * a, fond: "surface", opacite: 0.5, rayon: 0.004 * u, rotation: -30 }),
    )
    // La moitié ouverte : l'écorce, la chair claire, neuf graines.
    const hx = gx - R - 0.06 * u, r2 = 0.032 * u, hy = y1 - r2 * A(f)
    els.push(rond("d_ecorce", f, hx, hy, r2, { fond: "accent" }), rond("d_chair", f, hx, hy, r2 * 0.82, { fond: "surface" }))
    for (let k = 0; k < 9; k++) {
      const col = k % 3, ligne = Math.floor(k / 3)
      els.push(rond(`d_graine${k}`, f, hx + (col - 1) * 0.013 * u, hy + (ligne - 1) * 0.013 * a, 0.005 * u, { fond: "accent" }))
    }
    // Trois coupelles de mezze, à gauche.
    for (let k = 0; k < 3; k++) {
      const cx = hx - 0.07 * u - k * 0.055 * u
      els.push(
        D({ id: `d_mezze${k}`, genre: "pastille", x: cx - 0.008 * u, y: y1 - 0.025 * a, w: 0.044 * u, h: 0.012 * a, fond: k === 1 ? "accent" : "primaire", opacite: 0.75, rayon: 0.006 * u }),
        D({ id: `d_coupelle${k}`, genre: "pastille", x: cx - 0.012 * u, y: y1 - 0.016 * a, w: 0.052 * u, h: 0.016 * a, fond: "discret", rayon: 0.008 * u }),
      )
    }
    // En tête, un rameau d'olivier : la tige et quatre feuilles (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.04 * a
      els.push(D({ id: "d_tige_olivier", genre: "trait", x: kx, y: ky, w: 0.07 * u, h: 0.003 * a, fond: "primaire" }))
      for (let k = 0; k < 4; k++) els.push(D({ id: `d_feuille_olivier${k}`, genre: "pastille", x: kx + 0.008 * u + k * 0.015 * u, y: ky + (k % 2 ? 0.003 : -0.012) * a, w: 0.018 * u, h: 0.008 * a, fond: "primaire", rayon: 0.004 * u, rotation: k % 2 ? 25 : -25 }))
    }
    return els
  },
}

// ── 319. Kilim ───────────────────────────────────────────────────────────────
// Le turc : un rose sable, le verre de thé tulipe sur sa soucoupe et la théière au pied, la bande de kilim à losanges dessous, un croissant de motifs en tête.
const kilim: Theme = {
  id: "kilim", nom: "Kilim", ambiance: "Rétro",
  description: "Le restaurant turc : un rose sable, le petit verre de thé en tulipe sur sa soucoupe et la théière double au pied, posés sur une bande de kilim à losanges rouges et bleus, trois losanges en tête.",
  pourQui: "Restaurants turcs, pide et lahmacun, baklavas et loukoums, salons de thé anatoliens, épiceries turques",
  palette: { fond: "#F8EDE3", surface: "#FFFFFF", texte: "#2A1810", primaire: "#9B2D20", accent: "#1E5A73", discret: "#5E4A3E" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La bande de kilim : le fond rouge, sept losanges alternés, les franges.
    const w = 0.28 * u, x = xD - w, hB = 0.03 * a, yB = y1 - hB
    els.push(D({ id: "d_kilim", genre: "pastille", x, y: yB, w, h: hB, fond: "primaire" }))
    for (let k = 0; k < 7; k++) els.push(losange(`d_motif${k}`, f, x + w * (0.07 + k * 0.143), yB + hB / 2, 0.016 * u, k % 2 ? "surface" : "accent"))
    // La théière double, à droite : le corps, le couvercle, le bec, la petite théière dessus.
    const tx = xD - 0.06 * u
    els.push(
      D({ id: "d_theiere", genre: "pastille", x: tx - 0.035 * u, y: yB - 0.06 * a, w: 0.07 * u, h: 0.06 * a, fond: "accent", rayon: 0.02 * u }),
      D({ id: "d_bec", genre: "pastille", x: tx - 0.06 * u, y: yB - 0.045 * a, w: 0.03 * u, h: 0.008 * a, fond: "accent", rayon: 0.004 * u, rotation: -25 }),
      D({ id: "d_petite", genre: "pastille", x: tx - 0.022 * u, y: yB - 0.098 * a, w: 0.044 * u, h: 0.038 * a, fond: "accent", opacite: 0.8, rayon: 0.014 * u }),
      rond("d_bouton", f, tx, yB - 0.104 * a, 0.006 * u, { fond: "primaire" }),
    )
    // Le verre tulipe sur sa soucoupe, à gauche : le thé ambré dedans.
    const vx = x + w * 0.35
    els.push(
      D({ id: "d_soucoupe", genre: "pastille", x: vx - 0.03 * u, y: yB - 0.008 * a, w: 0.06 * u, h: 0.008 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_verre", genre: "pastille", x: vx - 0.014 * u, y: yB - 0.06 * a, w: 0.028 * u, h: 0.052 * a, fond: "surface", rayon: 0.01 * u }),
      D({ id: "d_the", genre: "pastille", x: vx - 0.012 * u, y: yB - 0.045 * a, w: 0.024 * u, h: 0.035 * a, fond: "primaire", rayon: 0.009 * u }),
      D({ id: "d_taille", genre: "pastille", x: vx - 0.016 * u, y: yB - 0.034 * a, w: 0.032 * u, h: 0.004 * a, fond: "surface" }),
    )
    // En tête, trois losanges de kilim (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(losange(`d_losange_tete${k}`, f, X(f, 0.07) + k * 0.026 * u, y0 + 0.04 * a, 0.02 * u, k === 1 ? "accent" : "primaire"))
    }
    return els
  },
}

// ── 320. Churrasco ───────────────────────────────────────────────────────────
// Le brésilien : un vert forêt, trois épées de churrasco debout sur la braise au pied, des flammes jaunes, une feuille de palmier en tête.
const churrasco: Theme = {
  id: "churrasco", nom: "Churrasco", ambiance: "Brut",
  description: "Le restaurant brésilien : un vert forêt de nuit, trois épées de churrasco debout au pied avec leurs morceaux grillés, la braise orange et quatre flammes jaunes dessous, une feuille de palmier en tête.",
  pourQui: "Restaurants brésiliens, churrascarias, rodízio, feijoada, bars à açaí, soirées brésiliennes",
  palette: { fond: "#13281C", surface: "#1B3726", texte: "#F1F6EE", primaire: "#F2C230", accent: "#F08A4B", discret: "#C3D3C6" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La braise et ses flammes.
    const w = 0.22 * u, x = xD - w
    els.push(D({ id: "d_braise", genre: "pastille", x, y: y1 - 0.016 * a, w, h: 0.016 * a, fond: "accent", rayon: 0.008 * u }))
    for (const [k, [dx, s]] of ([[0.15, 0.02], [0.38, 0.028], [0.62, 0.022], [0.85, 0.026]] as const).entries()) els.push(losange(`d_flamme${k}`, f, x + w * dx, y1 - 0.03 * a, s * u, "primaire"))
    // Trois épées : la lame, la garde, quatre morceaux.
    for (let k = 0; k < 3; k++) {
      const ex = x + w * (0.25 + k * 0.25), haut = y1 - (0.24 - (k % 2) * 0.03) * a
      els.push(
        D({ id: `d_lame${k}`, genre: "trait", x: ex - 0.0015 * u, y: haut, w: 0.003 * u, h: y1 - 0.04 * a - haut, fond: "discret" }),
        D({ id: `d_garde${k}`, genre: "pastille", x: ex - 0.012 * u, y: haut, w: 0.024 * u, h: 0.008 * a, fond: "discret", rayon: 0.003 * u }),
      )
      for (let m = 0; m < 4; m++) els.push(D({ id: `d_morceau${k}_${m}`, genre: "pastille", x: ex - 0.016 * u, y: haut + 0.025 * a + m * 0.034 * a, w: 0.032 * u, h: 0.028 * a, fond: m % 2 ? "accent" : "primaire", opacite: m % 2 ? 1 : 0.85, rayon: 0.007 * u }))
    }
    // En tête, une feuille de palmier : la nervure et six folioles (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.04 * a
      els.push(D({ id: "d_nervure", genre: "trait", x: kx, y: ky, w: 0.07 * u, h: 0.003 * a, fond: "primaire", rotation: -10 }))
      for (let k = 0; k < 6; k++) els.push(D({ id: `d_foliole${k}`, genre: "pastille", x: kx + 0.01 * u + Math.floor(k / 2) * 0.02 * u, y: ky + (k % 2 ? 0.002 : -0.02) * a, w: 0.006 * u, h: 0.02 * a, fond: "primaire", rayon: 0.003 * u, rotation: k % 2 ? -30 : 30 }))
    }
    return els
  },
}

export const THEMES_TABLES_DU_MONDE: readonly Theme[] = [lanterne, baguettes, dolsot, tuktuk, maki, grenade, kilim, churrasco]
