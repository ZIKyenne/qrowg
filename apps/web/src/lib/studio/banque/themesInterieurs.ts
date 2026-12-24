// themesInterieurs.ts — la collection « Intérieurs » : huit styles pour les magasins de la maison (v798).
//
// La literie, les luminaires, les cuisinistes, les magasins de meubles, les rideaux et stores, le linge de maison, les
// plantes d'intérieur, les tapis. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de
// couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus. Titres en
// Cormorant (v762). Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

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

// ── 321. Oreiller ────────────────────────────────────────────────────────────
// La literie : un bleu nuit pâle, le lit vu de face au pied avec sa tête de lit capitonnée, deux oreillers et la couette, un croissant de lune en tête.
const oreiller: Theme = {
  id: "oreiller", nom: "Oreiller", ambiance: "Minimal",
  description: "Le magasin de literie : un bleu nuit pâle, un lit vu de face au pied avec sa tête de lit capitonnée à six boutons, deux oreillers blancs, la couette bleue rabattue et son revers rose, un croissant de lune en tête.",
  pourQui: "Magasins de literie, matelas et sommiers, couettes et oreillers, conseils sommeil, chambres d'hôtes",
  palette: { fond: "#EEF0F7", surface: "#FFFFFF", texte: "#161A2C", primaire: "#3A4A8C", accent: "#9C3F5E", discret: "#525872" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La tête de lit et ses boutons, les pieds, le matelas, deux oreillers, la couette et son revers.
    const w = 0.26 * u, x = xD - w
    els.push(D({ id: "d_tete_lit", genre: "pastille", x, y: y1 - 0.16 * a, w, h: 0.1 * a, fond: "discret", rayon: 0.02 * u }))
    for (let k = 0; k < 6; k++) els.push(rond(`d_capiton${k}`, f, x + w * (0.12 + (k % 3) * 0.38), y1 - (0.14 - Math.floor(k / 3) * 0.035) * a, 0.0035 * u, { fond: "surface", opacite: 0.7 }))
    els.push(
      D({ id: "d_pied_lit0", genre: "pastille", x: x + 0.01 * u, y: y1 - 0.012 * a, w: 0.012 * u, h: 0.012 * a, fond: "texte" }),
      D({ id: "d_pied_lit1", genre: "pastille", x: xD - 0.022 * u, y: y1 - 0.012 * a, w: 0.012 * u, h: 0.012 * a, fond: "texte" }),
      D({ id: "d_matelas", genre: "pastille", x: x - 0.008 * u, y: y1 - 0.075 * a, w: w + 0.016 * u, h: 0.065 * a, fond: "surface", rayon: 0.01 * u }),
      D({ id: "d_oreiller0", genre: "pastille", x: x + w * 0.08, y: y1 - 0.095 * a, w: w * 0.38, h: 0.04 * a, fond: "surface", rayon: 0.016 * u }),
      D({ id: "d_oreiller1", genre: "pastille", x: x + w * 0.54, y: y1 - 0.095 * a, w: w * 0.38, h: 0.04 * a, fond: "surface", rayon: 0.016 * u }),
      D({ id: "d_couette", genre: "pastille", x: x - 0.008 * u, y: y1 - 0.055 * a, w: w + 0.016 * u, h: 0.045 * a, fond: "primaire", rayon: 0.01 * u }),
      D({ id: "d_revers", genre: "pastille", x: x - 0.008 * u, y: y1 - 0.058 * a, w: w + 0.016 * u, h: 0.01 * a, fond: "accent", rayon: 0.005 * u }),
    )
    // En tête, un croissant de lune et une étoile (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        rond("d_lune", f, kx, ky, 0.02 * u, { fond: "primaire" }),
        rond("d_ombre_lune", f, kx + 0.01 * u, ky - 0.006 * a, 0.017 * u, { fond: "fond" }),
        losange("d_etoile", f, kx + 0.035 * u, ky - 0.02 * a, 0.01 * u, "accent"),
      )
    }
    return els
  },
}

// ── 322. Abat-jour ───────────────────────────────────────────────────────────
// Les luminaires : un crème chaud, une lampe de chevet à abat-jour plissé et une suspension au pied, leur halo, une ampoule à filament en tête.
const abatjour: Theme = {
  id: "abatjour", nom: "Abat-jour", ambiance: "Chaleureux",
  description: "Le magasin de luminaires : un crème chaud, une lampe à pied boule et abat-jour plissé au pied avec son halo doré, une suspension cloche pendue à son fil à côté, une ampoule à filament en tête.",
  pourQui: "Magasins de luminaires, éclairagistes, lampes et suspensions, électricité décorative, abat-jouristes",
  palette: { fond: "#FCF4E7", surface: "#FFFFFF", texte: "#2A1E0E", primaire: "#8A5A10", accent: "#2E5E6E", discret: "#5E4E36" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La lampe : le halo, le pied boule, la tige, l'abat-jour et ses plis.
    const lx = xD - 0.07 * u
    els.push(
      rond("d_halo", f, lx, y1 - 0.14 * a, 0.07 * u, { fond: "primaire", opacite: 0.12 }),
      rond("d_pied_boule", f, lx, y1 - 0.03 * a, 0.03 * u, { fond: "accent" }),
      D({ id: "d_tige_lampe", genre: "pastille", x: lx - 0.003 * u, y: y1 - 0.12 * a, w: 0.006 * u, h: 0.07 * a, fond: "discret" }),
      D({ id: "d_abat_jour", genre: "pastille", x: lx - 0.045 * u, y: y1 - 0.17 * a, w: 0.09 * u, h: 0.06 * a, fond: "primaire", rayon: 0.006 * u }),
      D({ id: "d_bord_haut", genre: "pastille", x: lx - 0.032 * u, y: y1 - 0.176 * a, w: 0.064 * u, h: 0.008 * a, fond: "primaire", rayon: 0.003 * u }),
    )
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_pli${k}`, genre: "trait", x: lx - 0.03 * u + k * 0.02 * u, y: y1 - 0.165 * a, w: 0.002 * u, h: 0.05 * a, fond: "surface", opacite: 0.45 }))
    // La suspension cloche, à gauche : le fil, la cloche, l'ampoule dessous.
    const sx = xD - 0.21 * u
    els.push(
      D({ id: "d_fil_suspension", genre: "trait", x: sx - 0.001 * u, y: y1 - 0.24 * a, w: 0.002 * u, h: 0.1 * a, fond: "discret" }),
      D({ id: "d_cloche", genre: "pastille", x: sx - 0.035 * u, y: y1 - 0.145 * a, w: 0.07 * u, h: 0.04 * a, fond: "accent", rayon: 0.02 * u }),
      rond("d_ampoule_suspension", f, sx, y1 - 0.1 * a, 0.01 * u, { fond: "primaire", opacite: 0.7 }),
    )
    // En tête, une ampoule à filament : le globe cerclé, le filament, le culot (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.035 * a
      els.push(
        rond("d_globe", f, kx, ky, 0.017 * u, { bordure: "primaire", epaisseur: 0.003 * u }),
        D({ id: "d_filament", genre: "trait", x: kx - 0.006 * u, y: ky, w: 0.012 * u, h: 0.003 * a, fond: "primaire" }),
        D({ id: "d_culot", genre: "pastille", x: kx - 0.007 * u, y: ky + 0.018 * a, w: 0.014 * u, h: 0.014 * a, fond: "discret", rayon: 0.002 * u }),
      )
    }
    return els
  },
}

// ── 323. Crédence ────────────────────────────────────────────────────────────
// Le cuisiniste : un gris sauge, la cuisine équipée au pied avec ses façades, son plan de travail, sa crédence en carreaux et sa hotte, une casserole en tête.
const credence: Theme = {
  id: "credence", nom: "Crédence", ambiance: "Minimal",
  description: "Le cuisiniste : un gris sauge, une cuisine équipée au pied avec trois façades vert sapin et leurs poignées, le plan de travail clair, la crédence en petits carreaux, la hotte cheminée et la plaque, une casserole en tête.",
  pourQui: "Cuisinistes, cuisines équipées sur mesure, plans de travail, électroménager encastrable, rénovation de cuisine",
  palette: { fond: "#F1F3F1", surface: "#FFFFFF", texte: "#151A17", primaire: "#2D5E4C", accent: "#A9461E", discret: "#4E5650" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), w = 0.27 * u, x = xD - w
    // Trois façades et leurs poignées, le plan de travail.
    for (let k = 0; k < 3; k++) {
      const fx = x + k * w / 3
      els.push(
        D({ id: `d_facade${k}`, genre: "cadre", x: fx + 0.002 * u, y: y1 - 0.08 * a, w: w / 3 - 0.004 * u, h: 0.08 * a, fond: "primaire", bordure: "fond", epaisseur: 0.002 * u }),
        D({ id: `d_poignee${k}`, genre: "pastille", x: fx + w / 6 - 0.012 * u, y: y1 - 0.07 * a, w: 0.024 * u, h: 0.005 * a, fond: "surface", rayon: 0.002 * u }),
      )
    }
    els.push(D({ id: "d_plan", genre: "pastille", x: x - 0.006 * u, y: y1 - 0.09 * a, w: w + 0.012 * u, h: 0.012 * a, fond: "discret", rayon: 0.002 * u }))
    // La crédence : deux rangées de carreaux ; la plaque ; la hotte.
    for (let k = 0; k < 16; k++) {
      const col = k % 8, ligne = Math.floor(k / 8)
      if ((col + ligne) % 2 === 0) els.push(D({ id: `d_carreau${k}`, genre: "pastille", x: x + col * w / 8, y: y1 - 0.13 * a + ligne * 0.02 * a, w: w / 8, h: 0.02 * a, fond: "accent", opacite: 0.25 }))
    }
    els.push(
      D({ id: "d_plaque", genre: "pastille", x: x + w * 0.55, y: y1 - 0.096 * a, w: w * 0.3, h: 0.006 * a, fond: "texte", rayon: 0.002 * u }),
      D({ id: "d_hotte", genre: "pastille", x: x + w * 0.52, y: y1 - 0.17 * a, w: w * 0.36, h: 0.03 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_cheminee", genre: "pastille", x: x + w * 0.64, y: y1 - 0.24 * a, w: w * 0.12, h: 0.07 * a, fond: "discret" }),
    )
    // En tête, une casserole : la cuve, le manche, le couvercle (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_cuve", genre: "pastille", x: kx, y: ky, w: 0.045 * u, h: 0.032 * a, fond: "accent", rayon: 0.006 * u }),
        D({ id: "d_manche_casserole", genre: "pastille", x: kx + 0.045 * u, y: ky + 0.006 * a, w: 0.035 * u, h: 0.007 * a, fond: "texte", rayon: 0.003 * u }),
        D({ id: "d_couvercle", genre: "pastille", x: kx - 0.003 * u, y: ky - 0.006 * a, w: 0.051 * u, h: 0.006 * a, fond: "texte", rayon: 0.003 * u }),
      )
    }
    return els
  },
}

// ── 324. Canapé ──────────────────────────────────────────────────────────────
// Le magasin de meubles : un lin rosé, le canapé trois places au pied avec ses coussins, la lampe d'appoint et la table basse, un cadre au mur en tête.
const canape: Theme = {
  id: "canape", nom: "Canapé", ambiance: "Chaleureux",
  description: "Le magasin de meubles : un lin rosé, un canapé terracotta trois places au pied avec son dossier, ses accoudoirs ronds, ses deux coussins bleus et ses pieds fuselés, une table basse ronde devant, un cadre au mur en tête.",
  pourQui: "Magasins de meubles, canapés et fauteuils, décoration d'intérieur, salons et séjours, meubles sur mesure",
  palette: { fond: "#F4ECE4", surface: "#FFFFFF", texte: "#231812", primaire: "#7A3A28", accent: "#2F5770", discret: "#5C4A3E" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), w = 0.26 * u, x = xD - w
    // Le canapé : le dossier, l'assise, deux accoudoirs, deux coussins, les pieds.
    els.push(
      D({ id: "d_dossier", genre: "pastille", x: x + 0.02 * u, y: y1 - 0.12 * a, w: w - 0.04 * u, h: 0.06 * a, fond: "primaire", rayon: 0.014 * u }),
      D({ id: "d_assise", genre: "pastille", x: x + 0.015 * u, y: y1 - 0.07 * a, w: w - 0.03 * u, h: 0.045 * a, fond: "primaire", opacite: 0.85, rayon: 0.01 * u }),
      D({ id: "d_accoudoir0", genre: "pastille", x, y: y1 - 0.09 * a, w: 0.035 * u, h: 0.07 * a, fond: "primaire", rayon: 0.016 * u }),
      D({ id: "d_accoudoir1", genre: "pastille", x: xD - 0.035 * u, y: y1 - 0.09 * a, w: 0.035 * u, h: 0.07 * a, fond: "primaire", rayon: 0.016 * u }),
      D({ id: "d_coussin0", genre: "pastille", x: x + w * 0.2, y: y1 - 0.105 * a, w: 0.045 * u, h: 0.04 * a, fond: "accent", rayon: 0.01 * u, rotation: -8 }),
      D({ id: "d_coussin1", genre: "pastille", x: x + w * 0.62, y: y1 - 0.105 * a, w: 0.045 * u, h: 0.04 * a, fond: "accent", rayon: 0.01 * u, rotation: 8 }),
      D({ id: "d_pied_canape0", genre: "pastille", x: x + 0.02 * u, y: y1 - 0.025 * a, w: 0.006 * u, h: 0.025 * a, fond: "texte", rotation: 10 }),
      D({ id: "d_pied_canape1", genre: "pastille", x: xD - 0.026 * u, y: y1 - 0.025 * a, w: 0.006 * u, h: 0.025 * a, fond: "texte", rotation: -10 }),
    )
    // La table basse ronde, devant à gauche : le plateau et le pied.
    const tx = x - 0.07 * u
    els.push(
      D({ id: "d_pied_table", genre: "pastille", x: tx - 0.004 * u, y: y1 - 0.035 * a, w: 0.008 * u, h: 0.035 * a, fond: "texte" }),
      D({ id: "d_plateau", genre: "pastille", x: tx - 0.04 * u, y: y1 - 0.042 * a, w: 0.08 * u, h: 0.01 * a, fond: "discret", rayon: 0.005 * u }),
      rond("d_vase", f, tx + 0.01 * u, y1 - 0.055 * a, 0.01 * u, { fond: "accent" }),
    )
    // En tête, un cadre au mur : la baguette, l'image, le soleil (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.012 * a
      els.push(
        D({ id: "d_cadre_mur", genre: "cadre", x: kx, y: ky, w: 0.06 * u, h: 0.05 * a, fond: "surface", bordure: "discret", epaisseur: 0.004 * u }),
        D({ id: "d_colline", genre: "pastille", x: kx + 0.006 * u, y: ky + 0.03 * a, w: 0.048 * u, h: 0.014 * a, fond: "accent", rayon: 0.007 * u }),
        rond("d_soleil", f, kx + 0.04 * u, ky + 0.016 * a, 0.006 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 325. Voilage ─────────────────────────────────────────────────────────────
// Les rideaux et stores : un lin clair, la fenêtre et sa tringle au pied, deux rideaux plissés retenus par leurs embrasses, un store en tête.
const voilage: Theme = {
  id: "voilage", nom: "Voilage", ambiance: "Élégant",
  description: "Le magasin de rideaux et stores : un lin clair, une fenêtre à petits bois au pied sous sa tringle à embouts, deux rideaux lavande plissés tombant de chaque côté et retenus par leurs embrasses rouille, un store à lames en tête.",
  pourQui: "Rideaux et voilages, stores et volets intérieurs, tringles, tapissiers-décorateurs, confection sur mesure",
  palette: { fond: "#F6F3EC", surface: "#FFFFFF", texte: "#1F1B16", primaire: "#5A4A86", accent: "#9A4B1E", discret: "#57514A" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), w = 0.2 * u, x = xD - w - 0.02 * u, h = 0.2 * a, y = y1 - h
    // La fenêtre et ses petits bois.
    els.push(
      D({ id: "d_fenetre", genre: "cadre", x: x + w * 0.15, y: y + 0.015 * a, w: w * 0.7, h: h - 0.015 * a, fond: "surface", bordure: "discret", epaisseur: 0.004 * u }),
      D({ id: "d_bois_v", genre: "pastille", x: x + w * 0.5 - 0.002 * u, y: y + 0.015 * a, w: 0.004 * u, h: h - 0.015 * a, fond: "discret" }),
      D({ id: "d_bois_h", genre: "pastille", x: x + w * 0.15, y: y + h * 0.45, w: w * 0.7, h: 0.004 * a, fond: "discret" }),
    )
    // La tringle et ses embouts ; deux rideaux plissés, chacun avec trois plis et son embrasse.
    els.push(
      D({ id: "d_tringle", genre: "pastille", x: x - 0.01 * u, y, w: w + 0.02 * u, h: 0.006 * a, fond: "texte", rayon: 0.003 * u }),
      rond("d_embout0", f, x - 0.01 * u, y + 0.003 * a, 0.006 * u, { fond: "texte" }),
      rond("d_embout1", f, x + w + 0.01 * u, y + 0.003 * a, 0.006 * u, { fond: "texte" }),
    )
    for (const [k, rx] of [x, x + w * 0.72].entries()) {
      els.push(D({ id: `d_rideau${k}`, genre: "pastille", x: rx, y: y + 0.006 * a, w: w * 0.28, h: h - 0.006 * a, fond: "primaire", rayon: 0.004 * u }))
      for (let p = 0; p < 3; p++) els.push(D({ id: `d_pli${k}_${p}`, genre: "trait", x: rx + w * 0.28 * (0.25 + p * 0.25), y: y + 0.01 * a, w: 0.002 * u, h: h - 0.015 * a, fond: "surface", opacite: 0.35 }))
      els.push(D({ id: `d_embrasse${k}`, genre: "pastille", x: rx - 0.004 * u, y: y + h * 0.58, w: w * 0.28 + 0.008 * u, h: 0.01 * a, fond: "accent", rayon: 0.004 * u }))
    }
    // En tête, un store à lames : quatre lames et le cordon (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      for (let k = 0; k < 4; k++) els.push(D({ id: `d_lame${k}`, genre: "pastille", x: kx, y: y0 + (0.015 + k * 0.012) * a, w: 0.06 * u, h: 0.008 * a, fond: k % 2 ? "accent" : "primaire", rayon: 0.002 * u }))
      els.push(D({ id: "d_cordon", genre: "trait", x: kx + 0.064 * u, y: y0 + 0.015 * a, w: 0.002 * u, h: 0.05 * a, fond: "discret" }))
    }
    return els
  },
}

// ── 326. Plaid ───────────────────────────────────────────────────────────────
// Le linge de maison : un rose poudré, la pile de linge plié au pied avec son plaid à carreaux et son ruban, une branche d'eucalyptus en tête.
const plaid: Theme = {
  id: "plaid", nom: "Plaid", ambiance: "Chaleureux",
  description: "Le linge de maison : un rose poudré, une pile de linge plié au pied avec son plaid framboise à carreaux sur le dessus, deux serviettes et une nappe dessous, un ruban vert noué en travers, une branche d'eucalyptus en tête.",
  pourQui: "Linge de maison, nappes et serviettes, plaids et couvertures, draps en lin, boutiques de décoration textile",
  palette: { fond: "#F9F0EE", surface: "#FFFFFF", texte: "#2A1A18", primaire: "#8E2F3A", accent: "#3E6A4A", discret: "#5E4846" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), w = 0.18 * u, x = xD - w - 0.02 * u
    // La pile : la nappe, deux serviettes, le plaid à carreaux.
    const couches = [["d_nappe", "discret", 0.035, 0.0], ["d_serviette0", "surface", 0.03, 0.01], ["d_serviette1", "accent", 0.028, 0.004]] as const
    let yC = y1
    for (const [id, coul, h, dx] of couches) {
      yC -= h * a
      els.push(D({ id, genre: "pastille", x: x + dx * u, y: yC, w: w - dx * u, h: h * a - 0.003 * a, fond: coul, rayon: 0.008 * u, ...(coul === "surface" ? { bordure: "discret", epaisseur: 0.002 * u } : {}) }))
    }
    const hP = 0.05 * a, yP = yC - hP
    els.push(D({ id: "d_plaid", genre: "pastille", x: x - 0.004 * u, y: yP, w: w + 0.008 * u, h: hP, fond: "primaire", rayon: 0.01 * u }))
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_carreau_v${k}`, genre: "pastille", x: x + w * (0.15 + k * 0.23), y: yP, w: 0.006 * u, h: hP, fond: "surface", opacite: 0.35 }))
    els.push(D({ id: "d_carreau_h", genre: "pastille", x: x - 0.004 * u, y: yP + hP * 0.45, w: w + 0.008 * u, h: 0.006 * a, fond: "surface", opacite: 0.35 }))
    // Le ruban en travers et son nœud.
    els.push(
      D({ id: "d_ruban", genre: "pastille", x: x + w * 0.62, y: yP - 0.004 * a, w: 0.012 * u, h: y1 - yP + 0.004 * a, fond: "accent" }),
      losange("d_noeud0", f, x + w * 0.62 - 0.006 * u, yP - 0.004 * a, 0.016 * u, "accent"),
      losange("d_noeud1", f, x + w * 0.62 + 0.018 * u, yP - 0.004 * a, 0.016 * u, "accent"),
    )
    // En tête, une branche d'eucalyptus : la tige et cinq feuilles rondes (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.04 * a
      els.push(D({ id: "d_tige_eucalyptus", genre: "trait", x: kx, y: ky, w: 0.075 * u, h: 0.003 * a, fond: "accent" }))
      for (let k = 0; k < 5; k++) els.push(rond(`d_feuille${k}`, f, kx + 0.008 * u + k * 0.015 * u, ky + (k % 2 ? 0.01 : -0.008) * a, 0.006 * u, { fond: "accent", opacite: 0.85 }))
    }
    return els
  },
}

// ── 327. Monstera ────────────────────────────────────────────────────────────
// Les plantes d'intérieur : un vert jungle, le grand pot terracotta et ses trois feuilles découpées au pied, un petit cactus à côté, une goutte en tête.
const monstera: Theme = {
  id: "monstera", nom: "Monstera", ambiance: "Brut",
  description: "Le magasin de plantes d'intérieur : un vert jungle de nuit, un grand pot doré au pied d'où sortent trois feuilles vert d'eau découpées sur leurs tiges, un petit cactus en pot à côté, un arrosoir miniature en tête.",
  pourQui: "Plantes d'intérieur, boutiques de plantes vertes, jungle urbaine, ateliers de rempotage, terrariums végétaux",
  palette: { fond: "#0F2A22", surface: "#16382D", texte: "#ECF6F0", primaire: "#86D4A6", accent: "#F0C36A", discret: "#B9D2C4" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.08 * u
    // Trois tiges et leurs feuilles, chacune avec deux entailles ; puis le pot par-dessus.
    for (const [k, [dx, haut, rot]] of ([[-0.05, 0.2, -20], [0, 0.24, 0], [0.045, 0.18, 22]] as const).entries()) {
      const fx = px + dx * u, fy = y1 - haut * a
      els.push(
        D({ id: `d_tige${k}`, genre: "trait", x: px - 0.0015 * u + dx * 0.4 * u, y: fy + 0.03 * a, w: 0.003 * u, h: haut * a - 0.08 * a, fond: "primaire", rotation: rot * 0.4 }),
        D({ id: `d_feuille${k}`, genre: "pastille", x: fx - 0.032 * u, y: fy, w: 0.064 * u, h: 0.05 * a, fond: "primaire", rayon: 0.025 * u, rotation: rot }),
        D({ id: `d_entaille${k}_0`, genre: "pastille", x: fx - 0.032 * u, y: fy + 0.016 * a, w: 0.022 * u, h: 0.004 * a, fond: "fond", rotation: rot }),
        D({ id: `d_entaille${k}_1`, genre: "pastille", x: fx + 0.012 * u, y: fy + 0.03 * a, w: 0.022 * u, h: 0.004 * a, fond: "fond", rotation: rot }),
      )
    }
    els.push(
      D({ id: "d_pot", genre: "pastille", x: px - 0.045 * u, y: y1 - 0.07 * a, w: 0.09 * u, h: 0.07 * a, fond: "accent", rayon: 0.01 * u }),
      D({ id: "d_bord_pot", genre: "pastille", x: px - 0.05 * u, y: y1 - 0.078 * a, w: 0.1 * u, h: 0.014 * a, fond: "accent", rayon: 0.004 * u }),
    )
    // Le petit cactus, à gauche : le pot, la colonne, deux bras.
    const cx = px - 0.16 * u
    els.push(
      D({ id: "d_colonne_cactus", genre: "pastille", x: cx - 0.01 * u, y: y1 - 0.09 * a, w: 0.02 * u, h: 0.07 * a, fond: "primaire", rayon: 0.01 * u }),
      D({ id: "d_bras_cactus0", genre: "pastille", x: cx - 0.024 * u, y: y1 - 0.075 * a, w: 0.01 * u, h: 0.025 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_bras_cactus1", genre: "pastille", x: cx + 0.014 * u, y: y1 - 0.08 * a, w: 0.01 * u, h: 0.025 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_pot_cactus", genre: "pastille", x: cx - 0.02 * u, y: y1 - 0.03 * a, w: 0.04 * u, h: 0.03 * a, fond: "discret", rayon: 0.005 * u }),
    )
    // En tête, un arrosoir miniature : la cuve, le bec, l'anse (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.025 * a
      els.push(
        rond("d_anse_arrosoir", f, kx + 0.015 * u, ky, 0.012 * u, { bordure: "accent", epaisseur: 0.003 * u }),
        D({ id: "d_cuve_arrosoir", genre: "pastille", x: kx, y: ky, w: 0.032 * u, h: 0.03 * a, fond: "accent", rayon: 0.005 * u }),
        D({ id: "d_bec_arrosoir", genre: "pastille", x: kx + 0.026 * u, y: ky + 0.006 * a, w: 0.03 * u, h: 0.005 * a, fond: "accent", rayon: 0.002 * u, rotation: -30 }),
      )
    }
    return els
  },
}

// ── 328. Frange ──────────────────────────────────────────────────────────────
// Les tapis : un sable doux, le tapis déroulé au pied avec sa bordure, son médaillon central et ses franges, le rouleau d'un second tapis, une navette en tête.
const frange: Theme = {
  id: "frange", nom: "Frange", ambiance: "Rétro",
  description: "Le marchand de tapis : un sable doux, un tapis brique déroulé au pied avec sa bordure claire, son médaillon central en losange bleu et ses franges aux deux bouts, un second tapis roulé debout à côté, une navette de tisserand en tête.",
  pourQui: "Marchands de tapis, tapis d'Orient et berbères, nettoyage et restauration de tapis, tisserands, revêtements de sol",
  palette: { fond: "#F5EEDD", surface: "#FFFFFF", texte: "#261C0E", primaire: "#8C3B1A", accent: "#2D4F7A", discret: "#5C4C34" },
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
    // Le tapis : le champ, la bordure, le médaillon, quatre coins ; les franges aux deux bouts.
    const w = 0.2 * u, h = 0.08 * a, x = xD - w - 0.012 * u, y = y1 - h
    els.push(
      D({ id: "d_tapis", genre: "pastille", x, y, w, h, fond: "primaire" }),
      D({ id: "d_bordure", genre: "cadre", x: x + 0.008 * u, y: y + 0.008 * a, w: w - 0.016 * u, h: h - 0.016 * a, bordure: "surface", epaisseur: 0.003 * u }),
      losange("d_medaillon", f, x + w / 2, y + h / 2, 0.04 * u, "accent"),
      losange("d_coeur_medaillon", f, x + w / 2, y + h / 2, 0.016 * u, "surface"),
    )
    for (const [k, [dx, dy]] of ([[0.15, 0.3], [0.85, 0.3], [0.15, 0.7], [0.85, 0.7]] as const).entries()) els.push(losange(`d_coin${k}`, f, x + w * dx, y + h * dy, 0.012 * u, "accent"))
    for (let k = 0; k < 6; k++) {
      const fy = y + 0.006 * a + k * (h - 0.012 * a) / 5
      els.push(
        D({ id: `d_frange_g${k}`, genre: "trait", x: x - 0.012 * u, y: fy, w: 0.012 * u, h: 0.002 * a, fond: "discret" }),
        D({ id: `d_frange_d${k}`, genre: "trait", x: x + w, y: fy, w: 0.012 * u, h: 0.002 * a, fond: "discret" }),
      )
    }
    // Le second tapis roulé, debout à gauche : le rouleau et ses spires.
    const rx = x - 0.07 * u
    els.push(D({ id: "d_rouleau", genre: "pastille", x: rx - 0.018 * u, y: y1 - 0.17 * a, w: 0.036 * u, h: 0.17 * a, fond: "accent", rayon: 0.018 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_spire${k}`, genre: "pastille", x: rx - 0.018 * u, y: y1 - (0.13 - k * 0.045) * a, w: 0.036 * u, h: 0.006 * a, fond: "surface", opacite: 0.5 }))
    // En tête, une navette de tisserand : le fuseau et son fil (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_navette", genre: "pastille", x: kx, y: ky - 0.008 * a, w: 0.06 * u, h: 0.016 * a, fond: "discret", rayon: 0.008 * u }),
        D({ id: "d_bobine_navette", genre: "pastille", x: kx + 0.02 * u, y: ky - 0.005 * a, w: 0.02 * u, h: 0.01 * a, fond: "primaire", rayon: 0.003 * u }),
        D({ id: "d_fil_navette", genre: "trait", x: kx + 0.06 * u, y: ky, w: 0.03 * u, h: 0.002 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

export const THEMES_INTERIEURS: readonly Theme[] = [oreiller, abatjour, credence, canape, voilage, plaid, monstera, frange]
