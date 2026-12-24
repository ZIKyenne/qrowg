// themesGourmets.ts — la collection « Gourmets » : huit styles pour les spécialités de bouche (v800).
//
// Le glacier, la maison de macarons, la rôtisserie, les beignets, la confiserie foraine, l'ostréiculteur, l'éleveur
// d'escargots, le foie gras. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur
// seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus. Titres en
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

// ── 329. Boule ───────────────────────────────────────────────────────────────
// Le glacier : un rose fraise pâle, deux cornets à boules au pied dans leur présentoir, un sorbet en pot à côté, une cuillère en tête.
const boule: Theme = {
  id: "boule", nom: "Boule", ambiance: "Festif",
  description: "Le glacier artisan : un rose fraise pâle, deux cornets gaufrés au pied dans leur présentoir, l'un à deux boules framboise et pistache, l'autre à une boule bleue, un pot de sorbet à côté, une petite cuillère en tête.",
  pourQui: "Glaciers artisans, gelaterias, crèmes glacées et sorbets, bars à glaces, kiosques de plage",
  palette: { fond: "#FDF0F3", surface: "#FFFFFF", texte: "#2B1720", primaire: "#A0305E", accent: "#24668A", discret: "#5E4652" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le présentoir : la planche et ses deux trous.
    els.push(D({ id: "d_presentoir", genre: "pastille", x: xD - 0.16 * u, y: y1 - 0.03 * a, w: 0.16 * u, h: 0.03 * a, fond: "discret", rayon: 0.006 * u }))
    // Deux cornets : le cône gaufré (deux losanges empilés et coupés), les boules.
    for (const [k, [dx, boules]] of ([[0.045, ["primaire", "accent"]], [0.115, ["accent"]]] as const).entries()) {
      const cx = xD - dx * u, yH = y1 - 0.11 * a
      els.push(
        D({ id: `d_cone${k}`, genre: "pastille", x: cx - 0.018 * u, y: yH, w: 0.036 * u, h: 0.09 * a, fond: "discret", opacite: 0.75, rayon: 0.012 * u }),
        D({ id: `d_gaufre${k}_0`, genre: "trait", x: cx - 0.018 * u, y: yH + 0.03 * a, w: 0.036 * u, h: 0.002 * a, fond: "surface", opacite: 0.6, rotation: 25 }),
        D({ id: `d_gaufre${k}_1`, genre: "trait", x: cx - 0.018 * u, y: yH + 0.03 * a, w: 0.036 * u, h: 0.002 * a, fond: "surface", opacite: 0.6, rotation: -25 }),
      )
      boules.forEach((coul, b) => els.push(rond(`d_boule${k}_${b}`, f, cx, yH - 0.012 * a - b * 0.038 * a, 0.024 * u, { fond: coul })))
    }
    // Le pot de sorbet, à gauche : le pot, le dôme, la cuillère plantée.
    const px = xD - 0.25 * u
    els.push(
      rond("d_dome", f, px, y1 - 0.045 * a, 0.026 * u, { fond: "primaire", opacite: 0.75 }),
      D({ id: "d_pot", genre: "pastille", x: px - 0.03 * u, y: y1 - 0.045 * a, w: 0.06 * u, h: 0.045 * a, fond: "surface", rayon: 0.008 * u }),
      D({ id: "d_bande_pot", genre: "pastille", x: px - 0.03 * u, y: y1 - 0.03 * a, w: 0.06 * u, h: 0.008 * a, fond: "accent" }),
    )
    // En tête, une petite cuillère en biais (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_manche_cuillere", genre: "pastille", x: kx, y: ky, w: 0.05 * u, h: 0.006 * a, fond: "primaire", rayon: 0.003 * u, rotation: -25 }),
        D({ id: "d_cuilleron", genre: "pastille", x: kx + 0.044 * u, y: ky - 0.024 * a, w: 0.018 * u, h: 0.014 * a, fond: "primaire", rayon: 0.007 * u, rotation: -25 }),
      )
    }
    return els
  },
}

// ── 330. Macaron ─────────────────────────────────────────────────────────────
// La maison de macarons : un lavande pâle, une tour de macarons colorés au pied, une boîte à ruban à côté, un macaron en tête.
const macaron: Theme = {
  id: "macaron", nom: "Macaron", ambiance: "Élégant",
  description: "La maison de macarons : un lavande pâle, une tour de six macarons empilés au pied en violet, vert et blanc avec leur collerette, une boîte cadeau à ruban à côté, un macaron vu de profil en tête.",
  pourQui: "Maisons de macarons, pâtissiers macaronniers, confiseries fines, coffrets cadeaux, salons de thé gourmands",
  palette: { fond: "#F3F0FA", surface: "#FFFFFF", texte: "#201A30", primaire: "#6B3FA0", accent: "#276A4D", discret: "#55506A" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.05 * u
    // La tour : six macarons de profil (deux coques et la ganache), de plus en plus petits.
    const couleurs = ["primaire", "accent", "surface", "primaire", "accent", "surface"] as const
    let y = y1
    couleurs.forEach((coul, k) => {
      const w = (0.085 - k * 0.007) * u, h = 0.032 * a
      y -= h + 0.003 * a
      els.push(
        D({ id: `d_coque_bas${k}`, genre: "pastille", x: cx - w / 2, y: y + h * 0.55, w, h: h * 0.45, fond: coul, rayon: w * 0.3, ...(coul === "surface" ? { bordure: "discret", epaisseur: 0.002 * u } : {}) }),
        D({ id: `d_ganache${k}`, genre: "pastille", x: cx - w * 0.46, y: y + h * 0.4, w: w * 0.92, h: h * 0.18, fond: "discret", opacite: 0.6 }),
        D({ id: `d_coque_haut${k}`, genre: "pastille", x: cx - w / 2, y, w, h: h * 0.45, fond: coul, rayon: w * 0.3, ...(coul === "surface" ? { bordure: "discret", epaisseur: 0.002 * u } : {}) }),
      )
    })
    // La boîte cadeau, à gauche : le couvercle, la boîte, le ruban, le nœud.
    const bx = xD - 0.22 * u, bw = 0.09 * u
    els.push(
      D({ id: "d_boite", genre: "pastille", x: bx, y: y1 - 0.06 * a, w: bw, h: 0.06 * a, fond: "surface", rayon: 0.003 * u }),
      D({ id: "d_couvercle", genre: "pastille", x: bx - 0.004 * u, y: y1 - 0.07 * a, w: bw + 0.008 * u, h: 0.016 * a, fond: "primaire", rayon: 0.003 * u }),
      D({ id: "d_ruban_v", genre: "pastille", x: bx + bw / 2 - 0.004 * u, y: y1 - 0.07 * a, w: 0.008 * u, h: 0.07 * a, fond: "accent" }),
      losange("d_noeud0", f, bx + bw / 2 - 0.012 * u, y1 - 0.075 * a, 0.016 * u, "accent"),
      losange("d_noeud1", f, bx + bw / 2 + 0.012 * u, y1 - 0.075 * a, 0.016 * u, "accent"),
    )
    // En tête, un macaron de profil (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.025 * a, w = 0.05 * u
      els.push(
        D({ id: "d_macaron_haut", genre: "pastille", x: kx, y: ky, w, h: 0.016 * a, fond: "primaire", rayon: w * 0.3 }),
        D({ id: "d_macaron_ganache", genre: "pastille", x: kx + w * 0.04, y: ky + 0.016 * a, w: w * 0.92, h: 0.006 * a, fond: "accent" }),
        D({ id: "d_macaron_bas", genre: "pastille", x: kx, y: ky + 0.022 * a, w, h: 0.016 * a, fond: "primaire", rayon: w * 0.3 }),
      )
    }
    return els
  },
}

// ── 331. Broche ──────────────────────────────────────────────────────────────
// La rôtisserie : un crème doré, la rôtissoire au pied avec trois poulets sur leurs broches, la lèchefrite, les pommes de terre, une fourchette en tête.
const broche: Theme = {
  id: "broche", nom: "Broche", ambiance: "Chaleureux",
  description: "La rôtisserie : un crème doré, la rôtissoire au pied avec trois poulets dorés qui tournent sur leurs broches, la lèchefrite et ses pommes de terre dessous, la résistance rouge au fond, une fourchette à rôti en tête.",
  pourQui: "Rôtisseries, poulets rôtis à emporter, rôtisseurs de marché, traiteurs du dimanche, cochons de lait",
  palette: { fond: "#FBEFDF", surface: "#FFFFFF", texte: "#2A1A0C", primaire: "#963C12", accent: "#3D5A28", discret: "#5E4A32" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), w = 0.24 * u, x = xD - w, h = 0.2 * a, y = y1 - h
    // La rôtissoire : la caisse, la résistance, trois broches et leurs poulets, la lèchefrite et les pommes de terre.
    els.push(
      D({ id: "d_rotissoire", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.004 * u, rayon: 0.006 * u }),
      D({ id: "d_resistance", genre: "pastille", x: x + 0.012 * u, y: y + 0.012 * a, w: w - 0.024 * u, h: 0.006 * a, fond: "primaire", opacite: 0.6, rayon: 0.003 * u }),
    )
    for (let k = 0; k < 3; k++) {
      const by = y + 0.045 * a + k * 0.045 * a
      els.push(D({ id: `d_broche${k}`, genre: "trait", x: x + 0.006 * u, y: by, w: w - 0.012 * u, h: 0.003 * a, fond: "discret" }))
      for (let p = 0; p < 2; p++) {
        const px = x + w * (0.3 + p * 0.4)
        els.push(
          D({ id: `d_poulet${k}_${p}`, genre: "pastille", x: px - 0.03 * u, y: by - 0.016 * a, w: 0.06 * u, h: 0.034 * a, fond: "primaire", rayon: 0.016 * u }),
          D({ id: `d_cuisse${k}_${p}`, genre: "pastille", x: px + 0.02 * u, y: by - 0.004 * a, w: 0.02 * u, h: 0.012 * a, fond: "primaire", rayon: 0.006 * u, rotation: 25 }),
        )
      }
    }
    els.push(D({ id: "d_lechefrite", genre: "pastille", x: x + 0.01 * u, y: y1 - 0.028 * a, w: w - 0.02 * u, h: 0.016 * a, fond: "discret", rayon: 0.003 * u }))
    for (let k = 0; k < 5; k++) els.push(rond(`d_patate${k}`, f, x + w * (0.15 + k * 0.17), y1 - 0.032 * a, 0.009 * u, { fond: "accent", opacite: 0.85 }))
    // En tête, une fourchette à rôti : le manche et ses deux dents (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_manche_fourchette", genre: "pastille", x: kx, y: ky - 0.004 * a, w: 0.035 * u, h: 0.01 * a, fond: "discret", rayon: 0.004 * u }),
        D({ id: "d_tige_fourchette", genre: "pastille", x: kx + 0.035 * u, y: ky - 0.002 * a, w: 0.02 * u, h: 0.005 * a, fond: "primaire" }),
        D({ id: "d_dent_fourchette0", genre: "pastille", x: kx + 0.055 * u, y: ky - 0.01 * a, w: 0.024 * u, h: 0.004 * a, fond: "primaire" }),
        D({ id: "d_dent_fourchette1", genre: "pastille", x: kx + 0.055 * u, y: ky + 0.006 * a, w: 0.024 * u, h: 0.004 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 332. Beignet ─────────────────────────────────────────────────────────────
// Les beignets : un pêche clair, trois donuts glacés en pyramide au pied avec leurs vermicelles, une boule de Berlin à côté, un donut en tête.
const beignet: Theme = {
  id: "beignet", nom: "Beignet", ambiance: "Festif",
  description: "La boutique de beignets : un pêche clair, trois donuts en pyramide au pied avec leur glaçage framboise ou bleu et leurs vermicelles, une boule de Berlin sucrée à côté, un petit donut en tête.",
  pourQui: "Boutiques de donuts, beignets et boules de Berlin, coffee-shops gourmands, goûters, fêtes foraines",
  palette: { fond: "#FFF0E8", surface: "#FFFFFF", texte: "#2C1810", primaire: "#B03A5B", accent: "#2E6390", discret: "#5E463A" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), R = 0.034 * u
    // Trois donuts : la pâte, le glaçage, le trou, quatre vermicelles.
    const places = [[0.04, 0, "primaire"], [0.12, 0, "accent"], [0.08, 1, "primaire"]] as const
    places.forEach(([dx, rang, coul], k) => {
      const cx = xD - dx * u - R, cy = y1 - R * A(f) - rang * 1.6 * R * A(f)
      els.push(
        rond(`d_pate${k}`, f, cx, cy, R, { fond: "discret", opacite: 0.65 }),
        rond(`d_glacage${k}`, f, cx, cy, R * 0.85, { fond: coul }),
        rond(`d_trou${k}`, f, cx, cy, R * 0.3, { fond: "fond" }),
      )
      for (const [v, [vx, vy, rot]] of ([[-0.5, -0.4, 30], [0.45, -0.35, -40], [-0.45, 0.45, -20], [0.5, 0.4, 50]] as const).entries())
        els.push(D({ id: `d_vermicelle${k}_${v}`, genre: "pastille", x: cx + vx * R - 0.004 * u, y: cy + vy * R * A(f), w: 0.008 * u, h: 0.003 * a, fond: "surface", rotation: rot }))
    })
    // La boule de Berlin, à gauche : la boule, le sucre glace.
    const bx = xD - 0.27 * u
    els.push(
      rond("d_berlin", f, bx, y1 - 0.03 * a, 0.03 * u, { fond: "discret", opacite: 0.75 }),
      D({ id: "d_sucre", genre: "pastille", x: bx - 0.02 * u, y: y1 - 0.055 * a, w: 0.04 * u, h: 0.01 * a, fond: "surface", rayon: 0.005 * u }),
    )
    // En tête, un petit donut (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(rond("d_donut_tete", f, kx, ky, 0.02 * u, { fond: "primaire" }), rond("d_trou_tete", f, kx, ky, 0.006 * u, { fond: "fond" }))
    }
    return els
  },
}

// ── 333. Barbe à papa ────────────────────────────────────────────────────────
// La confiserie foraine : un bleu ciel, deux barbes à papa sur leurs bâtons au pied, un cornet de pop-corn rayé, une pomme d'amour en tête.
const barbe: Theme = {
  id: "barbe", nom: "Barbe à papa", ambiance: "Festif",
  description: "La confiserie foraine : un bleu ciel pâle, deux barbes à papa en nuage rose sur leurs bâtons au pied, un cornet de pop-corn à rayures bleues débordant de grains, une pomme d'amour en tête.",
  pourQui: "Confiseries foraines, barbe à papa et pop-corn, pommes d'amour, chichis, stands de fête et kermesses",
  palette: { fond: "#EAF3F6", surface: "#FFFFFF", texte: "#132530", primaire: "#B3306E", accent: "#1E6A8A", discret: "#4A5A64" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux barbes à papa : le bâton, le nuage en quatre ronds.
    for (const [k, [dx, haut]] of ([[0.05, 0.2], [0.12, 0.16]] as const).entries()) {
      const cx = xD - dx * u, cy = y1 - haut * a
      els.push(D({ id: `d_baton${k}`, genre: "pastille", x: cx - 0.003 * u, y: cy, w: 0.006 * u, h: y1 - cy, fond: "discret" }))
      for (const [n, [ox, oy, r]] of ([[0, -0.01, 0.03], [-0.022, 0.012, 0.022], [0.022, 0.012, 0.022], [0, 0.025, 0.02]] as const).entries())
        els.push(rond(`d_nuage${k}_${n}`, f, cx + ox * u, cy - 0.03 * a + oy * a, r * u, { fond: "primaire", opacite: 0.55 + n * 0.08 }))
    }
    // Le cornet de pop-corn, à gauche : le cornet rayé, les grains.
    const px = xD - 0.25 * u, pw = 0.06 * u
    els.push(D({ id: "d_cornet", genre: "pastille", x: px, y: y1 - 0.08 * a, w: pw, h: 0.08 * a, fond: "surface", rayon: 0.004 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_rayure${k}`, genre: "pastille", x: px + pw * (0.08 + k * 0.33), y: y1 - 0.08 * a, w: pw * 0.18, h: 0.08 * a, fond: "accent" }))
    for (let k = 0; k < 6; k++) els.push(rond(`d_grain${k}`, f, px + pw * (0.12 + (k % 3) * 0.38), y1 - 0.085 * a - Math.floor(k / 3) * 0.012 * a, 0.009 * u, { fond: "surface", bordure: "discret", epaisseur: 0.0015 * u }))
    // En tête, une pomme d'amour : la pomme, le bâton, la feuille (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(
        D({ id: "d_baton_pomme", genre: "pastille", x: kx - 0.002 * u, y: ky - 0.04 * a, w: 0.004 * u, h: 0.025 * a, fond: "discret" }),
        rond("d_pomme", f, kx, ky, 0.018 * u, { fond: "primaire" }),
        D({ id: "d_brillance", genre: "pastille", x: kx - 0.01 * u, y: ky - 0.008 * a, w: 0.006 * u, h: 0.004 * a, fond: "surface", rayon: 0.002 * u }),
      )
    }
    return els
  },
}

// ── 334. Huître ──────────────────────────────────────────────────────────────
// L'ostréiculteur : un bleu marée de nuit, le plateau de glace et ses six huîtres ouvertes au pied, le citron, une perle en tête.
const huitre: Theme = {
  id: "huitre", nom: "Huître", ambiance: "Élégant",
  description: "L'ostréiculteur : un bleu de marée de nuit, un plateau rond sur pied au pied couvert de glace pilée, six huîtres ouvertes et nacrées, un quartier de citron doré, une perle dans sa coquille en tête.",
  pourQui: "Ostréiculteurs, cabanes à huîtres, dégustations de coquillages, bars à huîtres, conchyliculteurs",
  palette: { fond: "#0E2530", surface: "#163442", texte: "#EAF4F7", primaire: "#BFE3EA", accent: "#E8B96A", discret: "#A9C4CE" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), w = 0.26 * u, x = xD - w
    // Le plateau : le pied, le plateau, la glace.
    els.push(
      D({ id: "d_pied_plateau", genre: "pastille", x: x + w / 2 - 0.01 * u, y: y1 - 0.04 * a, w: 0.02 * u, h: 0.04 * a, fond: "discret" }),
      D({ id: "d_socle", genre: "pastille", x: x + w / 2 - 0.04 * u, y: y1 - 0.008 * a, w: 0.08 * u, h: 0.008 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_plateau", genre: "pastille", x, y: y1 - 0.06 * a, w, h: 0.022 * a, fond: "discret", rayon: 0.011 * u }),
      D({ id: "d_glace", genre: "pastille", x: x + 0.01 * u, y: y1 - 0.075 * a, w: w - 0.02 * u, h: 0.02 * a, fond: "primaire", opacite: 0.35, rayon: 0.01 * u }),
    )
    // Six huîtres ouvertes : la coquille, la nacre, la chair.
    for (let k = 0; k < 6; k++) {
      const hx = x + w * (0.1 + (k % 3) * 0.3) + (k >= 3 ? w * 0.12 : 0), hy = y1 - 0.08 * a - (k >= 3 ? 0.03 * a : 0)
      els.push(
        D({ id: `d_coquille${k}`, genre: "pastille", x: hx, y: hy - 0.02 * a, w: 0.05 * u, h: 0.028 * a, fond: "discret", rayon: 0.014 * u, rotation: k % 2 ? 10 : -10 }),
        D({ id: `d_nacre${k}`, genre: "pastille", x: hx + 0.006 * u, y: hy - 0.016 * a, w: 0.038 * u, h: 0.02 * a, fond: "primaire", rayon: 0.01 * u, rotation: k % 2 ? 10 : -10 }),
      )
    }
    // Le quartier de citron.
    els.push(rond("d_citron", f, xD - 0.02 * u, y1 - 0.12 * a, 0.012 * u, { fond: "accent" }))
    // En tête, une perle dans sa coquille (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        D({ id: "d_coquille_tete", genre: "pastille", x: kx - 0.026 * u, y: ky - 0.012 * a, w: 0.052 * u, h: 0.028 * a, fond: "discret", rayon: 0.014 * u }),
        rond("d_perle", f, kx, ky, 0.008 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 335. Escargot ────────────────────────────────────────────────────────────
// L'héliciculteur : un vert mousse pâle, l'escargot à coquille spiralée qui avance au pied sur sa feuille, le plat à escargots, une feuille de persil en tête.
const escargot: Theme = {
  id: "escargot", nom: "Escargot", ambiance: "Rétro",
  description: "L'héliciculteur : un vert mousse pâle, un gros escargot au pied avec sa coquille en spirale rouille et ses deux cornes, qui avance sur une feuille, le plat à six alvéoles à côté, une feuille de persil en tête.",
  pourQui: "Héliciculteurs, escargots de Bourgogne, conserveries artisanales, fermes et marchés de terroir, bistrots",
  palette: { fond: "#F2F0E4", surface: "#FFFFFF", texte: "#1F1C10", primaire: "#5F5A1A", accent: "#8E3E1E", discret: "#56523E" },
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
    // La feuille, le corps, les cornes, la coquille et sa spirale.
    const ex = xD - 0.09 * u
    els.push(
      D({ id: "d_feuille", genre: "pastille", x: ex - 0.09 * u, y: y1 - 0.016 * a, w: 0.18 * u, h: 0.016 * a, fond: "primaire", opacite: 0.6, rayon: 0.008 * u }),
      D({ id: "d_corps", genre: "pastille", x: ex - 0.07 * u, y: y1 - 0.034 * a, w: 0.14 * u, h: 0.02 * a, fond: "discret", opacite: 0.8, rayon: 0.01 * u }),
      D({ id: "d_corne0", genre: "trait", x: ex + 0.06 * u, y: y1 - 0.07 * a, w: 0.003 * u, h: 0.04 * a, fond: "discret", rotation: 15 }),
      D({ id: "d_corne1", genre: "trait", x: ex + 0.072 * u, y: y1 - 0.068 * a, w: 0.003 * u, h: 0.038 * a, fond: "discret", rotation: 30 }),
      rond("d_oeil0", f, ex + 0.066 * u, y1 - 0.072 * a, 0.004 * u, { fond: "texte" }),
      rond("d_oeil1", f, ex + 0.082 * u, y1 - 0.068 * a, 0.004 * u, { fond: "texte" }),
    )
    const sx = ex - 0.01 * u, sy = y1 - 0.075 * a
    for (const [k, r] of [0.05, 0.036, 0.022, 0.01].entries()) els.push(rond(`d_spire${k}`, f, sx + (3 - k) * 0.002 * u, sy + k * 0.003 * a, r * u, { fond: k % 2 ? "surface" : "accent" }))
    // Le plat à escargots, à gauche : le plat et ses six alvéoles.
    const px = xD - 0.3 * u
    els.push(D({ id: "d_plat", genre: "pastille", x: px, y: y1 - 0.035 * a, w: 0.1 * u, h: 0.035 * a, fond: "discret", rayon: 0.012 * u }))
    for (let k = 0; k < 6; k++) els.push(rond(`d_alveole${k}`, f, px + 0.018 * u + (k % 3) * 0.032 * u, y1 - 0.026 * a + Math.floor(k / 3) * 0.016 * a, 0.006 * u, { fond: "surface" }))
    // En tête, une feuille de persil : la tige et trois folioles (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.06 * a
      els.push(D({ id: "d_tige_persil", genre: "trait", x: kx - 0.0015 * u, y: ky - 0.035 * a, w: 0.003 * u, h: 0.035 * a, fond: "primaire" }))
      for (const [k, [dx, dy]] of ([[-0.012, -0.03], [0.012, -0.03], [0, -0.045]] as const).entries()) els.push(rond(`d_foliole${k}`, f, kx + dx * u, ky + dy * a, 0.009 * u, { fond: "primaire" }))
    }
    return els
  },
}

// ── 336. Magret ──────────────────────────────────────────────────────────────
// Le foie gras : un brun prune, la terrine et ses tranches au pied, le pot de confit, un canard de profil en tête.
const magret: Theme = {
  id: "magret", nom: "Magret", ambiance: "Élégant",
  description: "Le producteur de foie gras : un brun prune profond, la terrine dorée au pied avec ses deux tranches servies devant sur une planche, un bocal de confit à couvercle à côté, un canard de profil en tête.",
  pourQui: "Producteurs de foie gras, conserveries du Sud-Ouest, magrets et confits, éleveurs de canards, épiceries fines",
  palette: { fond: "#2A1411", surface: "#3A1D18", texte: "#F8ECE4", primaire: "#E3A65C", accent: "#D7C29A", discret: "#D5B9AC" },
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
    // La planche, la terrine (le plat et son couvercle), deux tranches devant.
    els.push(D({ id: "d_planche", genre: "pastille", x: xD - 0.26 * u, y: y1 - 0.014 * a, w: 0.26 * u, h: 0.014 * a, fond: "discret", opacite: 0.6, rayon: 0.007 * u }))
    const tx = xD - 0.12 * u
    els.push(
      D({ id: "d_terrine", genre: "pastille", x: tx, y: y1 - 0.07 * a, w: 0.11 * u, h: 0.056 * a, fond: "primaire", rayon: 0.008 * u }),
      D({ id: "d_couvercle", genre: "pastille", x: tx - 0.004 * u, y: y1 - 0.08 * a, w: 0.118 * u, h: 0.014 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_bouton_terrine", genre: "pastille", x: tx + 0.045 * u, y: y1 - 0.09 * a, w: 0.02 * u, h: 0.012 * a, fond: "accent", rayon: 0.005 * u }),
    )
    for (let k = 0; k < 2; k++) {
      const sx = xD - 0.23 * u + k * 0.05 * u
      els.push(
        D({ id: `d_tranche${k}`, genre: "pastille", x: sx, y: y1 - 0.045 * a, w: 0.04 * u, h: 0.031 * a, fond: "accent", rayon: 0.004 * u, rotation: k ? 6 : -6 }),
        D({ id: `d_gras${k}`, genre: "pastille", x: sx, y: y1 - 0.045 * a, w: 0.04 * u, h: 0.006 * a, fond: "surface", rotation: k ? 6 : -6 }),
      )
    }
    // Le bocal de confit, debout au fond à gauche : le verre, le couvercle, l'étiquette.
    const bx = xD - 0.31 * u
    els.push(
      D({ id: "d_bocal", genre: "pastille", x: bx, y: y1 - 0.1 * a, w: 0.045 * u, h: 0.086 * a, fond: "accent", opacite: 0.5, rayon: 0.008 * u }),
      D({ id: "d_couvercle_bocal", genre: "pastille", x: bx - 0.003 * u, y: y1 - 0.108 * a, w: 0.051 * u, h: 0.012 * a, fond: "primaire", rayon: 0.003 * u }),
      D({ id: "d_etiquette_bocal", genre: "pastille", x: bx + 0.006 * u, y: y1 - 0.07 * a, w: 0.033 * u, h: 0.024 * a, fond: "texte", rayon: 0.002 * u }),
    )
    // En tête, un canard de profil : le corps, la tête, le bec (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.05 * a
      els.push(
        D({ id: "d_corps_canard", genre: "pastille", x: kx - 0.025 * u, y: ky - 0.012 * a, w: 0.05 * u, h: 0.024 * a, fond: "primaire", rayon: 0.012 * u }),
        rond("d_tete_canard", f, kx + 0.02 * u, ky - 0.02 * a, 0.01 * u, { fond: "primaire" }),
        losange("d_bec_canard", f, kx + 0.032 * u, ky - 0.02 * a, 0.008 * u, "accent"),
      )
    }
    return els
  },
}

export const THEMES_GOURMETS: readonly Theme[] = [boule, macaron, broche, beignet, barbe, huitre, escargot, magret]
