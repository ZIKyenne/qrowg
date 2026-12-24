// themesEtabli.ts — la collection « Établi » : huit styles pour les métiers d'art et de la main (v778).
//
// Le luthier, l'ébéniste, le tapissier, le relieur, le ferronnier et le coutelier, la bougie artisanale, le
// maroquinier, le vannier. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur
// seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus. Titres en
// Cormorant (v762). Formes pleines en ronds et pastilles, posées bas et dans le cadre : l'écran en deux efface du
// panneau de gauche ce qui en sort (v771). Module PUR.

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

// ── 241. Luth ────────────────────────────────────────────────────────────────
// Le luthier : un érable clair, une guitare couchée debout au pied (caisse, rosace, chevalet, manche, tête), un médiator en tête.
const luth: Theme = {
  id: "luth", nom: "Luth", ambiance: "Élégant",
  description: "L'atelier du luthier : un érable clair, une guitare debout au pied avec sa caisse en deux galbes, sa rosace, son chevalet et son manche à cordes, un médiator en tête.",
  pourQui: "Luthiers, ateliers de guitares, réparation et réglage d'instruments, magasins d'instruments de musique",
  palette: { fond: "#F4E4CC", surface: "#FFFFFF", texte: "#2B1A0E", primaire: "#8A3B12", accent: "#1E4D5C", discret: "#5A4330" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La caisse : le grand galbe en bas, le petit au-dessus, la rosace, le chevalet ; puis le manche, ses cordes, la tête.
    const R = 0.07 * u, r = 0.052 * u, cx = X(f, 0.96) - R - 0.01 * u
    const cyB = y1 - R * A(f) - 0.005 * a, cyH = cyB - (R + r * 0.7) * A(f)
    const yTete = cyH - r * A(f) - 0.16 * a, m = 0.018 * u
    els.push(
      D({ id: "d_manche", genre: "pastille", x: cx - m / 2, y: yTete + 0.035 * a, w: m, h: cyH - yTete - 0.035 * a, fond: "discret" }),
      D({ id: "d_tete", genre: "pastille", x: cx - m * 0.8, y: yTete, w: m * 1.6, h: 0.045 * a, fond: "texte", rayon: 0.004 * u }),
      rond("d_galbe_haut", f, cx, cyH, r, { fond: "primaire" }),
      rond("d_galbe_bas", f, cx, cyB, R, { fond: "primaire" }),
      rond("d_rosace", f, cx, cyH + r * 0.55 * A(f), r * 0.42, { fond: "texte" }),
      rond("d_filet", f, cx, cyH + r * 0.55 * A(f), r * 0.56, { bordure: "surface", epaisseur: 0.003 * u }),
      D({ id: "d_chevalet", genre: "pastille", x: cx - R * 0.45, y: cyB + R * 0.3 * A(f), w: R * 0.9, h: 0.012 * a, fond: "texte", rayon: 0.003 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_corde${k}`, genre: "trait", x: cx - m * 0.3 + k * m * 0.3, y: yTete + 0.045 * a, w: 0.0016 * u, h: cyB + R * 0.3 * A(f) - yTete - 0.045 * a, fond: "surface" }))
    // En tête, un médiator et sa petite ombre (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        losange("d_ombre_mediator", f, kx + 0.004 * u, ky + 0.004 * a, 0.03 * u, "discret"),
        losange("d_mediator", f, kx, ky, 0.03 * u, "accent"),
      )
    }
    return els
  },
}

// ── 242. Rabot ───────────────────────────────────────────────────────────────
// L'ébéniste : un noyer sombre, une planche veinée au pied avec son rabot et ses copeaux, une équerre en tête.
const rabot: Theme = {
  id: "rabot", nom: "Rabot", ambiance: "Brut",
  description: "L'atelier de l'ébéniste : un noyer sombre, une planche veinée au pied, un rabot à poignée posé dessus et ses copeaux en boucles, une équerre de menuisier en tête.",
  pourQui: "Ébénistes, marqueteurs, restaurateurs de meubles, fabricants de meubles sur mesure, tourneurs sur bois",
  palette: { fond: "#2B1D14", surface: "#3A2A1E", texte: "#F6EBDD", primaire: "#E8A65A", accent: "#9CC9B0", discret: "#D2BFA8" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La planche et ses veines.
    const w = 0.3 * u, x = X(f, 0.96) - w, hP = 0.05 * a, yP = y1 - hP
    els.push(D({ id: "d_planche", genre: "pastille", x, y: yP, w, h: hP, fond: "discret", opacite: 0.45, rayon: 0.003 * u }))
    for (const [k, [dx, dy, l]] of ([[0.02, 0.3, 0.5], [0.2, 0.62, 0.45], [0.05, 0.8, 0.3]] as const).entries())
      els.push(D({ id: `d_veine${k}`, genre: "trait", x: x + w * dx, y: yP + hP * dy, w: w * l, h: 0.0025 * a, fond: "fond" }))
    // Le rabot : le fût, la lame, la poignée en anneau, la molette avant.
    const wr = 0.17 * u, xr = x + w * 0.38, yr = yP - 0.055 * a
    els.push(
      rond("d_poignee", f, xr + wr * 0.72, yr, 0.032 * u, { bordure: "primaire", epaisseur: 0.01 * u }),
      D({ id: "d_lame", genre: "pastille", x: xr + wr * 0.4, y: yr - 0.035 * a, w: 0.014 * u, h: 0.06 * a, fond: "texte", rotation: -20 }),
      D({ id: "d_fut", genre: "pastille", x: xr, y: yr, w: wr, h: 0.055 * a, fond: "primaire", rayon: 0.01 * u }),
      rond("d_molette", f, xr + wr * 0.12, yr - 0.008 * a, 0.012 * u, { fond: "accent" }),
    )
    // Les copeaux : trois boucles à gauche du rabot.
    for (let k = 0; k < 3; k++) els.push(rond(`d_copeau${k}`, f, x + w * (0.12 + k * 0.1), yP - (0.016 + (k % 2) * 0.012) * a, (0.014 - (k % 2) * 0.004) * u, { bordure: "primaire", epaisseur: 0.003 * u }))
    // En tête, une équerre (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.02 * a
      els.push(
        D({ id: "d_equerre_v", genre: "pastille", x: kx, y: ky, w: 0.012 * u, h: 0.06 * a, fond: "accent" }),
        D({ id: "d_equerre_h", genre: "pastille", x: kx, y: ky + 0.048 * a, w: 0.06 * u, h: 0.012 * a, fond: "accent" }),
      )
    }
    return els
  },
}

// ── 243. Fauteuil ────────────────────────────────────────────────────────────
// Le tapissier : un velours prune, un fauteuil capitonné au pied, une aiguille et son fil en tête.
const fauteuil: Theme = {
  id: "fauteuil", nom: "Fauteuil", ambiance: "Élégant",
  description: "L'atelier du tapissier : un velours prune, un fauteuil capitonné doré au pied avec ses six boutons, ses accoudoirs et ses pieds tournés, une aiguille et son fil en tête.",
  pourQui: "Tapissiers d'ameublement, réfection de sièges et de canapés, décorateurs, selliers d'ameublement",
  palette: { fond: "#5E2A3A", surface: "#6E3346", texte: "#FFF4F0", primaire: "#F2C879", accent: "#B9E0D2", discret: "#EBC9D1" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les pieds, l'assise, le dossier capitonné, les accoudoirs.
    const w = 0.2 * u, x = X(f, 0.95) - w, yA = y1 - 0.06 * a, hD = 0.16 * a
    els.push(
      D({ id: "d_pied0", genre: "pastille", x: x + w * 0.1, y: yA, w: 0.012 * u, h: 0.06 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_pied1", genre: "pastille", x: x + w * 0.9 - 0.012 * u, y: yA, w: 0.012 * u, h: 0.06 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_dossier", genre: "pastille", x: x + w * 0.1, y: yA - hD, w: w * 0.8, h: hD, fond: "primaire", rayon: 0.05 * u }),
      D({ id: "d_assise", genre: "pastille", x: x + w * 0.04, y: yA - 0.035 * a, w: w * 0.92, h: 0.04 * a, fond: "primaire", rayon: 0.01 * u }),
      D({ id: "d_accoudoir0", genre: "pastille", x, y: yA - 0.08 * a, w: 0.03 * u, h: 0.085 * a, fond: "discret", rayon: 0.012 * u }),
      D({ id: "d_accoudoir1", genre: "pastille", x: x + w - 0.03 * u, y: yA - 0.08 * a, w: 0.03 * u, h: 0.085 * a, fond: "discret", rayon: 0.012 * u }),
    )
    for (let k = 0; k < 6; k++) els.push(rond(`d_capiton${k}`, f, x + w * (0.32 + (k % 3) * 0.18), yA - hD + (0.045 + Math.floor(k / 3) * 0.05) * a, 0.006 * u, { fond: "fond" }))
    // En tête, une aiguille et son chas, le fil qui s'en échappe (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_fil", genre: "trait", x: kx + 0.01 * u, y: ky + 0.012 * a, w: 0.05 * u, h: 0.003 * a, fond: "accent", rotation: 14 }),
        D({ id: "d_aiguille", genre: "pastille", x: kx, y: ky, w: 0.07 * u, h: 0.005 * a, fond: "texte", rayon: 0.003 * u, rotation: -18 }),
        rond("d_bobine_fil", f, kx + 0.075 * u, ky + 0.022 * a, 0.01 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 244. Reliure ─────────────────────────────────────────────────────────────
// Le relieur : un papier vergé, une pile de livres reliés au pied, nervures au dos, un signet en tête.
const reliure: Theme = {
  id: "reliure", nom: "Reliure", ambiance: "Rétro",
  description: "L'atelier du relieur : un papier vergé, une pile de quatre livres reliés au pied, nervures claires au dos, un cinquième debout contre eux, un signet en tête.",
  pourQui: "Relieurs, doreurs sur cuir, restauration de livres anciens, papeteries d'art, ateliers de reliure",
  palette: { fond: "#F2EEE4", surface: "#FFFFFF", texte: "#1E1B16", primaire: "#7A1F2B", accent: "#1F4A3A", discret: "#575047" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La pile : quatre dos couchés, de largeurs et couleurs différentes, chacun avec deux nervures.
    const xD = X(f, 0.96), h = 0.034 * a
    const livres = [[0.24, "primaire"], [0.2, "accent"], [0.22, "texte"], [0.17, "primaire"]] as const
    livres.forEach(([l, coul], k) => {
      const w = l * u, x = xD - w - (k % 2) * 0.01 * u, y = y1 - (k + 1) * (h + 0.002 * a)
      els.push(D({ id: `d_dos${k}`, genre: "pastille", x, y, w, h, fond: coul, rayon: 0.003 * u }))
      for (const [n, p] of [0.18, 0.8].entries()) els.push(D({ id: `d_nervure${k}_${n}`, genre: "trait", x: x + w * p, y: y + h * 0.15, w: 0.003 * u, h: h * 0.7, fond: "surface" }))
    })
    // Le livre debout, à gauche de la pile.
    const hL = 0.17 * a, xL = xD - 0.3 * u
    els.push(
      D({ id: "d_debout", genre: "pastille", x: xL, y: y1 - hL, w: 0.036 * u, h: hL, fond: "accent", rayon: 0.003 * u }),
      D({ id: "d_titre_dos", genre: "pastille", x: xL + 0.008 * u, y: y1 - hL * 0.7, w: 0.02 * u, h: hL * 0.3, fond: "surface" }),
    )
    // En tête, un signet : le ruban et sa queue d'aronde (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08)
      els.push(
        D({ id: "d_signet", genre: "pastille", x: kx, y: y0, w: 0.028 * u, h: 0.075 * a, fond: "primaire" }),
        losange("d_aronde", f, kx + 0.014 * u, y0 + 0.075 * a, 0.02 * u, "fond"),
      )
    }
    return els
  },
}

// ── 245. Enclume ─────────────────────────────────────────────────────────────
// Le ferronnier : un acier sombre, une enclume au pied, le marteau levé, des étincelles orange, des braises en tête.
const enclume: Theme = {
  id: "enclume", nom: "Enclume", ambiance: "Brut",
  description: "La forge : un acier sombre, une enclume au pied avec sa bigorne, son pied et son socle, le marteau posé, des étincelles orange au-dessus, trois braises en tête.",
  pourQui: "Ferronniers d'art, forgerons, couteliers, métalliers, maréchaux-ferrants, stages de forge",
  palette: { fond: "#24272B", surface: "#32363C", texte: "#F1F1EE", primaire: "#FF8A3D", accent: "#9DB7D0", discret: "#C3C7CC" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le socle, le pied, la table, la bigorne à gauche.
    const w = 0.2 * u, x = X(f, 0.95) - w, yT = y1 - 0.11 * a
    els.push(
      D({ id: "d_socle", genre: "pastille", x: x + w * 0.15, y: y1 - 0.03 * a, w: w * 0.75, h: 0.03 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_pied_enclume", genre: "pastille", x: x + w * 0.35, y: yT + 0.03 * a, w: w * 0.35, h: 0.055 * a, fond: "discret" }),
      D({ id: "d_bigorne", genre: "pastille", x: x - 0.035 * u, y: yT + 0.004 * a, w: 0.08 * u, h: 0.022 * a, fond: "discret", rayon: 0.011 * u }),
      D({ id: "d_table", genre: "pastille", x: x + w * 0.15, y: yT, w: w * 0.85, h: 0.035 * a, fond: "texte", rayon: 0.003 * u }),
    )
    // Le marteau posé sur la table : la masse et le manche.
    els.push(
      D({ id: "d_manche_marteau", genre: "pastille", x: x + w * 0.55, y: yT - 0.016 * a, w: 0.1 * u, h: 0.01 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_masse", genre: "pastille", x: x + w * 0.44, y: yT - 0.036 * a, w: 0.026 * u, h: 0.036 * a, fond: "accent", rayon: 0.003 * u }),
    )
    // Les étincelles qui jaillissent au-dessus.
    for (const [k, [dx, dy, s]] of ([[0.3, 0.07, 0.012], [0.42, 0.1, 0.009], [0.2, 0.12, 0.008], [0.55, 0.075, 0.007]] as const).entries())
      els.push(losange(`d_etincelle${k}`, f, x + w * dx, yT - dy * a, s * u, "primaire"))
    // En tête, trois braises (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(rond(`d_braise${k}`, f, X(f, 0.08 + k * 0.03), y0 + (0.04 - (k % 2) * 0.012) * a, (0.011 - (k % 2) * 0.003) * u, { fond: k === 1 ? "accent" : "primaire" }))
    }
    return els
  },
}

// ── 246. Bougie ──────────────────────────────────────────────────────────────
// La bougie artisanale : une crème chaude, trois bougies de hauteurs différentes au pied et leurs flammes, une allumette en tête.
const bougie: Theme = {
  id: "bougie", nom: "Bougie", ambiance: "Chaleureux",
  description: "La bougie artisanale : une crème chaude, trois bougies de hauteurs et de couleurs différentes au pied, mèches noires et flammes à halo, une allumette en tête.",
  pourQui: "Bougies artisanales, ciergeries, parfums d'intérieur, fondants parfumés, ateliers de fabrication de bougies",
  palette: { fond: "#FBF3E2", surface: "#FFFFFF", texte: "#2A1E14", primaire: "#9E3D1B", accent: "#5B4AA0", discret: "#5C4A3A" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le plateau, puis trois bougies : la haute au milieu, chacune avec sa mèche, son halo et sa flamme.
    const xD = X(f, 0.96), wB = 0.05 * u
    els.push(D({ id: "d_plateau", genre: "pastille", x: xD - 0.22 * u, y: y1 - 0.012 * a, w: 0.22 * u, h: 0.012 * a, fond: "discret", rayon: 0.006 * u }))
    for (const [k, [dx, hB, coul]] of ([[0.2, 0.1, "accent"], [0.13, 0.17, "primaire"], [0.06, 0.07, "discret"]] as const).entries()) {
      const x = xD - dx * u - wB / 2, yH = y1 - 0.012 * a - hB * a, cx = x + wB / 2
      els.push(
        D({ id: `d_bougie${k}`, genre: "pastille", x, y: yH, w: wB, h: hB * a, fond: coul, rayon: 0.006 * u }),
        D({ id: `d_meche${k}`, genre: "trait", x: cx - 0.0015 * u, y: yH - 0.012 * a, w: 0.003 * u, h: 0.012 * a, fond: "texte" }),
        rond(`d_halo${k}`, f, cx, yH - 0.026 * a, 0.018 * u, { bordure: "primaire", epaisseur: 0.002 * u, opacite: 0.5 }),
        losange(`d_flamme${k}`, f, cx, yH - 0.026 * a, 0.014 * u, "primaire"),
      )
    }
    // En tête, une allumette et son bout rouge (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.035 * a
      els.push(
        D({ id: "d_allumette", genre: "pastille", x: kx, y: ky, w: 0.07 * u, h: 0.007 * a, fond: "discret", rayon: 0.002 * u, rotation: -14 }),
        rond("d_bout", f, kx + 0.072 * u, ky - 0.006 * a, 0.008 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 247. Maroquin ────────────────────────────────────────────────────────────
// Le maroquinier : un cuir tabac, un sac à rabat au pied avec son anse, ses piqûres et son fermoir, un point sellier en tête.
const maroquin: Theme = {
  id: "maroquin", nom: "Maroquin", ambiance: "Élégant",
  description: "L'atelier du maroquinier : un cuir tabac, un sac à rabat au pied avec son anse, ses piqûres sellier et son fermoir, une ligne de points en tête.",
  pourQui: "Maroquiniers, ateliers du cuir, sacs et ceintures faits main, réparation d'articles de cuir",
  palette: { fond: "#3A2419", surface: "#4A2F21", texte: "#FBEFE3", primaire: "#E9B872", accent: "#A8D5C2", discret: "#DCC4B0" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'anse d'abord (le sac en cache le bas), puis le corps, le rabat, le fermoir, les piqûres.
    const w = 0.2 * u, x = X(f, 0.96) - w, h = 0.13 * a, y = y1 - h, cx = x + w / 2
    els.push(
      rond("d_anse", f, cx, y, 0.06 * u, { bordure: "discret", epaisseur: 0.01 * u }),
      D({ id: "d_corps_sac", genre: "pastille", x, y, w, h, fond: "primaire", rayon: 0.012 * u }),
      D({ id: "d_rabat", genre: "pastille", x, y, w, h: h * 0.45, fond: "discret", rayon: 0.012 * u }),
      rond("d_fermoir", f, cx, y + h * 0.45, 0.012 * u, { fond: "accent" }),
    )
    for (let k = 0; k < 7; k++) els.push(D({ id: `d_piqure${k}`, genre: "pastille", x: x + w * (0.08 + k * 0.125), y: y1 - 0.016 * a, w: 0.012 * u, h: 0.003 * a, fond: "fond" }))
    // En tête, une ligne de points sellier (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 5; k++) els.push(D({ id: `d_point${k}`, genre: "pastille", x: X(f, 0.07) + k * 0.022 * u, y: y0 + 0.03 * a, w: 0.014 * u, h: 0.004 * a, fond: k % 2 ? "accent" : "primaire", rotation: -20 }))
    }
    return els
  },
}

// ── 248. Panier ──────────────────────────────────────────────────────────────
// Le vannier : un osier clair, un panier tressé au pied avec son anse et ses feuilles, une tresse en tête.
const panier: Theme = {
  id: "panier", nom: "Panier", ambiance: "Chaleureux",
  description: "L'atelier du vannier : un osier clair, un panier tressé au pied en rangs alternés avec son bord et son anse, des feuilles qui en dépassent, une tresse en tête.",
  pourQui: "Vanniers, ateliers de l'osier, paniers garnis, épiceries de producteurs, marchés de créateurs",
  palette: { fond: "#F1E7D2", surface: "#FFFFFF", texte: "#2A2012", primaire: "#7E4A12", accent: "#2D6A3E", discret: "#5E4C34" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'anse, les feuilles, puis le panier en rangs tressés alternés et son bord.
    const w = 0.22 * u, x = X(f, 0.96) - w, n = 4, hR = 0.026 * a, yB = y1 - n * hR, cx = x + w / 2
    els.push(rond("d_anse", f, cx, yB, 0.075 * u, { bordure: "primaire", epaisseur: 0.008 * u }))
    for (const [k, dx] of [0.3, 0.45, 0.62].entries()) els.push(rond(`d_feuille${k}`, f, x + w * dx, yB - (0.012 + (k % 2) * 0.01) * a, 0.02 * u, { fond: "accent" }))
    for (let r = 0; r < n; r++) for (let k = 0; k < 6; k++)
      els.push(D({ id: `d_brin${r}_${k}`, genre: "pastille", x: x + w * (k / 6) + 0.001 * u, y: yB + r * hR, w: w / 6 - 0.002 * u, h: hR - 0.002 * a, fond: (r + k) % 2 ? "discret" : "primaire", rayon: 0.004 * u }))
    els.push(D({ id: "d_bord", genre: "pastille", x: x - 0.006 * u, y: yB - 0.012 * a, w: w + 0.012 * u, h: 0.014 * a, fond: "texte", rayon: 0.007 * u }))
    // En tête, une petite tresse de trois brins croisés (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 4; k++) els.push(D({ id: `d_tresse${k}`, genre: "pastille", x: X(f, 0.07) + k * 0.02 * u, y: y0 + 0.03 * a, w: 0.024 * u, h: 0.01 * a, fond: k % 2 ? "accent" : "primaire", rayon: 0.005 * u, rotation: k % 2 ? 30 : -30 }))
    }
    return els
  },
}

export const THEMES_ETABLI: readonly Theme[] = [luth, rabot, fauteuil, reliure, enclume, bougie, maroquin, panier]
