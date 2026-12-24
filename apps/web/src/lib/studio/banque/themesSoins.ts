// themesSoins.ts — la collection « Soins doux » : huit styles pour l'accompagnement et le soin (v774).
//
// Les cabinets où l'on parle, respire et se fait accompagner : le psychologue, l'hypnothérapeute, le réflexologue,
// la diététicienne, la sage-femme, l'orthophoniste, l'art-thérapeute, le médiateur familial. Mêmes règles que
// themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la
// réserve, jamais sur la photo ; aucun sinus ni cosinus. Titres en Cormorant (v762). Les formes pleines sont des ronds
// et des pastilles, pas des dessins : l'écran en deux efface du panneau de gauche un dessin que le titre chevauche
// (v771). Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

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

// ── 225. Divan ───────────────────────────────────────────────────────────────
// Le cabinet du psychologue : un greige chaud, un divan prune et sa plante au pied, une bulle de pensée en tête.
const divan: Theme = {
  id: "divan", nom: "Divan", ambiance: "Élégant",
  description: "Le cabinet du psychologue : un greige chaud et calme, un divan prune avec son coussin et une plante en pot au pied, une bulle de pensée en tête.",
  pourQui: "Psychologues, psychothérapeutes, psychanalystes, cabinets d'écoute et de thérapie",
  palette: { fond: "#F1ECE6", surface: "#FFFFFF", texte: "#2A2420", primaire: "#6B4E8A", accent: "#2F6B5E", discret: "#5B524A" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le divan : les pieds, l'assise, le dossier bas à droite, l'accoudoir arrondi à gauche, un coussin clair.
    const w = 0.26 * u, x = X(f, 0.96) - w, yA = y1 - 0.025 * a - 0.05 * a
    els.push(
      D({ id: "d_pied0", genre: "trait", x: x + 0.02 * u, y: y1 - 0.025 * a, w: 0.006 * u, h: 0.025 * a, fond: "discret" }),
      D({ id: "d_pied1", genre: "trait", x: x + w - 0.026 * u, y: y1 - 0.025 * a, w: 0.006 * u, h: 0.025 * a, fond: "discret" }),
      D({ id: "d_dossier", genre: "pastille", x: x + w * 0.35, y: yA - 0.05 * a, w: w * 0.65, h: 0.07 * a, fond: "primaire", rayon: 0.014 * u, opacite: 0.8 }),
      D({ id: "d_assise", genre: "pastille", x, y: yA, w, h: 0.05 * a, fond: "primaire", rayon: 0.012 * u }),
      D({ id: "d_accoudoir", genre: "pastille", x: x - 0.005 * u, y: yA - 0.06 * a, w: 0.05 * u, h: 0.11 * a, fond: "primaire", rayon: 0.025 * u }),
      D({ id: "d_coussin", genre: "pastille", x: x + 0.05 * u, y: yA - 0.035 * a, w: 0.06 * u, h: 0.04 * a, fond: "surface", rayon: 0.012 * u, rotation: -10 }),
    )
    // La plante : un pot, trois feuilles longues.
    const px = X(f, 0.62)
    els.push(
      ...([[-32, -0.028, 0.13], [0, 0, 0.16], [30, 0.028, 0.13]] as const).map(([r, dx, hy], k) => D({ id: `d_feuille${k}`, genre: "pastille", x: px - 0.009 * u + dx * u, y: y1 - hy * a, w: 0.018 * u, h: 0.09 * a, fond: "accent", rayon: 0.009 * u, rotation: r })),
      D({ id: "d_pot", genre: "pastille", x: px - 0.025 * u, y: y1 - 0.05 * a, w: 0.05 * u, h: 0.05 * a, fond: "discret", rayon: 0.006 * u }),
    )
    // En tête, une bulle de pensée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(
        rond("d_pense0", f, X(f, 0.075), y0 + 0.07 * a, 0.006 * u, { fond: "primaire" }),
        rond("d_pense1", f, X(f, 0.095), y0 + 0.055 * a, 0.01 * u, { fond: "primaire" }),
        D({ id: "d_pense2", genre: "pastille", x: X(f, 0.105), y: y0 + 0.012 * a, w: 0.07 * u, h: 0.035 * a, fond: "primaire", rayon: 0.018 * u, opacite: 0.85 }),
      )
    }
    return els
  },
}

// ── 226. Spirale ─────────────────────────────────────────────────────────────
// L'hypnose : un violet de nuit, une spirale d'anneaux décalés au pied, un pendule en tête.
const spirale: Theme = {
  id: "spirale", nom: "Spirale", ambiance: "Élégant",
  description: "L'hypnose : un violet de nuit, une spirale d'anneaux qui s'enroulent en se décalant au pied, un pendule qui balance en tête.",
  pourQui: "Hypnothérapeutes, hypnose ericksonienne, arrêt du tabac, gestion du stress, cabinets de thérapies brèves",
  palette: { fond: "#1E1A33", surface: "#2A2546", texte: "#F3F0FF", primaire: "#C9B6FF", accent: "#FFB38A", discret: "#C7C2DD" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Six anneaux de plus en plus petits, chacun décalé d'un cran vers la droite puis vers le haut : l'œil y lit une spirale.
    const R = 0.12 * u, cx0 = X(f, 0.96) - R, cy0 = y1 - R * A(f)
    const pas: readonly (readonly [number, number])[] = [[0, 0], [0.012, 0], [0.012, -0.012], [0, -0.012], [0, -0.004], [0.006, -0.004]]
    let dx = 0, dy = 0
    pas.forEach(([px, py], k) => {
      dx += px; dy += py
      const r = R * (1 - k * 0.15)
      els.push(rond(`d_anneau${k}`, f, cx0 + dx * u, cy0 + dy * a, r, { fond: "fond", bordure: k % 2 ? "accent" : "primaire", epaisseur: 0.005 * u }))
    })
    els.push(rond("d_oeil", f, cx0 + dx * u, cy0 + dy * a, 0.008 * u, { fond: "accent" }))
    // En tête, un pendule : son fil penché, sa boule (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, x0 = X(f, 0.08)
      els.push(
        D({ id: "d_fil_pendule", genre: "trait", x: x0, y: y0 + 0.008 * a, w: 0.003 * u, h: 0.06 * a, fond: "discret", rotation: -18 }),
        rond("d_pendule", f, x0 + 0.01 * u, y0 + 0.068 * a, 0.012 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 227. Empreinte ───────────────────────────────────────────────────────────
// La réflexologie : un abricot pâle, deux empreintes de pieds au pied, trois points de pression en tête.
const empreinte: Theme = {
  id: "empreinte", nom: "Empreinte", ambiance: "Chaleureux",
  description: "La réflexologie : un abricot pâle et doux, deux empreintes de pieds nus côte à côte au pied, trois points de pression en tête.",
  pourQui: "Réflexologues, shiatsu, massages des pieds, praticiens en soins énergétiques, cabinets de bien-être",
  palette: { fond: "#FBEDE4", surface: "#FFFFFF", texte: "#2E1E16", primaire: "#9C3D2A", accent: "#2E6460", discret: "#5C4A40" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Deux pieds : une plante ovale penchée, cinq orteils en arc au-dessus (du gros au petit), le gauche en miroir.
    const ORTEILS: readonly (readonly [number, number, number])[] = [[-0.022, -0.012, 0.011], [-0.006, -0.018, 0.008], [0.008, -0.016, 0.007], [0.019, -0.011, 0.006], [0.027, -0.004, 0.005]]
    const pieds: [number, number, number, number, "primaire" | "accent"][] = [[0.9, 0.02, 8, 1, "primaire"], [0.76, 0.05, -8, -1, "accent"]]
    pieds.forEach(([xp, dy, r, sens, role], k) => {
      const w = 0.06 * u, h = 0.14 * a, x = X(f, xp) - w / 2, y = y1 - dy * a - h
      els.push(D({ id: `d_plante${k}`, genre: "pastille", x, y, w, h, fond: role, rayon: w / 2, rotation: r }))
      ORTEILS.forEach(([ox, oy, or], i) => els.push(rond(`d_orteil${k}_${i}`, f, x + w / 2 + sens * ox * u, y + oy * a - 0.004 * a, or * u, { fond: role })))
    })
    // En tête, trois points de pression (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(rond(`d_point${k}`, f, X(f, 0.075 + k * 0.03), y0 + 0.04 * a, (0.009 - k * 0.002) * u, { fond: k === 1 ? "accent" : "primaire" }))
    }
    return els
  },
}

// ── 228. Assiette ────────────────────────────────────────────────────────────
// La diététique : un vert tilleul, une assiette équilibrée et ses couverts au pied, deux feuilles en tête.
const assiette: Theme = {
  id: "assiette", nom: "Assiette", ambiance: "Minimal",
  description: "La diététique : un vert tilleul léger, une assiette équilibrée vue du dessus avec ses trois portions et ses couverts au pied, deux feuilles en tête.",
  pourQui: "Diététiciennes, nutritionnistes, rééquilibrage alimentaire, ateliers cuisine santé, cantines bio",
  palette: { fond: "#F1F7E8", surface: "#FFFFFF", texte: "#1E2A16", primaire: "#3F7A1F", accent: "#C2452D", discret: "#4E5A44" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'assiette : le marli cerclé, le fond, trois portions (légumes, protéines, féculents).
    const R = 0.1 * u, cx = X(f, 0.84), cy = y1 - R * A(f)
    els.push(
      rond("d_marli", f, cx, cy, R, { fond: "surface", bordure: "discret", epaisseur: 0.003 * u }),
      rond("d_fond_assiette", f, cx, cy, R * 0.72, { fond: "surface", bordure: "discret", epaisseur: 0.002 * u }),
      rond("d_legumes", f, cx - R * 0.22, cy + R * 0.12 * A(f), R * 0.3, { fond: "primaire" }),
      rond("d_proteines", f, cx + R * 0.24, cy + R * 0.16 * A(f), R * 0.2, { fond: "accent" }),
      rond("d_feculents", f, cx + R * 0.06, cy - R * 0.3 * A(f), R * 0.17, { fond: "discret", opacite: 0.7 }),
    )
    // Les couverts, de part et d'autre.
    els.push(
      D({ id: "d_fourchette", genre: "pastille", x: cx - R - 0.03 * u, y: cy - R * 0.8 * A(f), w: 0.008 * u, h: R * 1.6 * A(f), fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_couteau", genre: "pastille", x: cx + R + 0.02 * u, y: cy - R * 0.8 * A(f), w: 0.01 * u, h: R * 1.6 * A(f), fond: "discret", rayon: 0.005 * u }),
    )
    // En tête, deux feuilles (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 2; k++) els.push(dessin(`d_tilleul${k}`, f, X(f, 0.08 + k * 0.04), y0 + (0.04 - k * 0.012) * a, (0.036 - k * 0.008) * u, "picto:feuille", k ? "accent" : "primaire"))
    }
    return els
  },
}

// ── 229. Berceau ─────────────────────────────────────────────────────────────
// La sage-femme : une crème abricot, un berceau en croissant de lune et son mobile au pied, un cœur en tête.
const berceau: Theme = {
  id: "berceau", nom: "Berceau", ambiance: "Chaleureux",
  description: "La sage-femme : une crème abricot tendre, un berceau en croissant de lune et son mobile d'étoiles au pied, un petit cœur en tête.",
  pourQui: "Sages-femmes, préparation à la naissance, doulas, consultantes en allaitement, maternités, ateliers portage",
  palette: { fond: "#FDF3E7", surface: "#FFFFFF", texte: "#2E2118", primaire: "#B04A5A", accent: "#2C6E8F", discret: "#5E5046" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le croissant : un disque, et un disque du fond décalé vers le haut qui n'en laisse que le bas.
    const R = 0.1 * u, cx = X(f, 0.84), cy = y1 - R * A(f)
    els.push(
      rond("d_croissant", f, cx, cy, R, { fond: "primaire" }),
      rond("d_creux", f, cx, cy - R * 0.32 * A(f), R * 0.92, { fond: "fond" }),
      rond("d_bebe", f, cx + R * 0.35, cy + R * 0.3 * A(f), R * 0.16, { fond: "accent" }),
    )
    // Le mobile : une tige, trois fils, trois étoiles.
    const ty = cy - R * A(f) - 0.03 * a
    els.push(D({ id: "d_tige_mobile", genre: "trait", x: cx - R * 0.7, y: ty, w: R * 1.4, h: 0.004 * a, fond: "discret" }))
    for (let k = 0; k < 3; k++) {
      const fx = cx - R * 0.6 + k * R * 0.6, l = (0.03 + (k % 2) * 0.02) * a
      els.push(
        D({ id: `d_fil_mobile${k}`, genre: "trait", x: fx, y: ty, w: 0.002 * u, h: l, fond: "discret" }),
        dessin(`d_etoile_mobile${k}`, f, fx, ty + l + 0.01 * a, 0.022 * u, "forme:etincelle", k === 1 ? "accent" : "primaire"),
      )
    }
    // En tête, un petit cœur (absent avec une photo).
    if (!c.photo) els.push(dessin("d_coeur", f, X(f, 0.085), bornes(c, 0).y0 + 0.04 * a, 0.04 * u, "picto:coeur", "primaire"))
    return els
  },
}

// ── 230. Bulle ───────────────────────────────────────────────────────────────
// L'orthophonie : un vert menthe, deux bulles de parole au pied, trois petits carrés de lettres en tête.
const bulle: Theme = {
  id: "bulle", nom: "Bulle", ambiance: "Minimal",
  description: "L'orthophonie : un vert menthe clair, deux bulles de parole qui se répondent au pied, l'une avec ses trois points, trois petits carrés en tête.",
  pourQui: "Orthophonistes, logopèdes, cabinets de rééducation du langage, ateliers de prise de parole",
  palette: { fond: "#E8F6EE", surface: "#FFFFFF", texte: "#12291D", primaire: "#1E6B45", accent: "#B5402F", discret: "#45574C" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La grande bulle (claire, cerclée) et sa pointe ; ses trois points.
    const w = 0.17 * u, h = 0.09 * a, x = X(f, 0.96) - w, y = y1 - 0.14 * a
    els.push(
      losange("d_pointe0", f, x + w * 0.75, y + h, 0.03 * u, "primaire"),
      D({ id: "d_bulle0", genre: "pastille", x, y, w, h, fond: "primaire", rayon: 0.03 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(rond(`d_mot${k}`, f, x + w * (0.3 + k * 0.2), y + h / 2, 0.009 * u, { fond: "surface" }))
    // La petite bulle de réponse, plus bas à gauche.
    const w2 = 0.1 * u, h2 = 0.06 * a, x2 = X(f, 0.62), y2 = y1 - h2
    els.push(
      losange("d_pointe1", f, x2 + w2 * 0.2, y2 + h2, 0.022 * u, "accent"),
      D({ id: "d_bulle1", genre: "pastille", x: x2, y: y2, w: w2, h: h2, fond: "accent", rayon: 0.022 * u }),
    )
    // En tête, trois petits carrés comme des lettres d'alphabet (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, p = 0.022 * u
      for (let k = 0; k < 3; k++) els.push(D({ id: `d_lettre${k}`, genre: "pastille", x: X(f, 0.07) + k * (p + 0.006 * u), y: y0 + (0.025 + (k % 2) * 0.01) * a, w: p, h: p * A(f), fond: k === 1 ? "accent" : "primaire", rayon: 0.003 * u, rotation: (k - 1) * 8 }))
    }
    return els
  },
}

// ── 231. Pastel ──────────────────────────────────────────────────────────────
// L'art-thérapie : un papier ivoire, cinq bâtons de pastel épars et une palette au pied, un trait de pinceau en tête.
const pastel: Theme = {
  id: "pastel", nom: "Pastel", ambiance: "Chaleureux",
  description: "L'art-thérapie : un papier ivoire, des bâtons de pastel posés en éventail et une palette aux godets de couleur au pied, un trait de pinceau en tête.",
  pourQui: "Art-thérapeutes, musicothérapeutes, ateliers d'expression, ateliers créatifs pour adultes et enfants",
  palette: { fond: "#FAF3EA", surface: "#FFFFFF", texte: "#2B2118", primaire: "#8E3B6E", accent: "#1F6C8A", discret: "#5A4C42" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La palette : un grand ovale clair cerclé, son trou pour le pouce, quatre godets.
    const w = 0.2 * u, h = 0.12 * a, x = X(f, 0.96) - w, y = y1 - h
    els.push(
      D({ id: "d_palette", genre: "pastille", x, y, w, h, fond: "surface", rayon: 0.05 * u, rotation: -6 }),
      rond("d_pouce", f, x + w * 0.78, y + h * 0.62, 0.012 * u, { fond: "fond" }),
    )
    const godets: [number, number, "primaire" | "accent" | "discret"][] = [[0.2, 0.35, "primaire"], [0.4, 0.25, "accent"], [0.6, 0.3, "discret"], [0.28, 0.68, "accent"]]
    godets.forEach(([gx, gy, role], k) => els.push(rond(`d_godet${k}`, f, x + w * gx, y + h * gy, 0.014 * u, { fond: role })))
    // Les bâtons, en éventail à gauche de la palette.
    const batons: [number, "primaire" | "accent" | "discret"][] = [[-30, "primaire"], [-15, "accent"], [0, "discret"], [14, "primaire"], [28, "accent"]]
    batons.forEach(([r, role], k) => els.push(D({ id: `d_baton${k}`, genre: "pastille", x: X(f, 0.6) + k * 0.014 * u, y: y1 - 0.11 * a, w: 0.012 * u, h: 0.09 * a, fond: role, rayon: 0.004 * u, rotation: r })))
    // En tête, un trait de pinceau (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(
        D({ id: "d_pinceau", genre: "pastille", x: X(f, 0.07), y: y0 + 0.03 * a, w: 0.12 * u, h: 0.016 * a, fond: "primaire", rayon: 0.008 * u, opacite: 0.75, rotation: -4 }),
        D({ id: "d_pinceau1", genre: "pastille", x: X(f, 0.09), y: y0 + 0.052 * a, w: 0.07 * u, h: 0.01 * a, fond: "accent", rayon: 0.005 * u, opacite: 0.75, rotation: -4 }),
      )
    }
    return els
  },
}

// ── 232. Galet ───────────────────────────────────────────────────────────────
// La médiation familiale : un gris de pierre, une pile de galets en équilibre au pied, deux anneaux liés en tête.
const galet: Theme = {
  id: "galet", nom: "Galet", ambiance: "Minimal",
  description: "La médiation : un gris de pierre doux, quatre galets empilés en équilibre au pied, deux anneaux entrelacés en tête.",
  pourQui: "Médiateurs familiaux, conseillers conjugaux, thérapies de couple et de famille, coachs parentaux",
  palette: { fond: "#ECEFEA", surface: "#FFFFFF", texte: "#1F2621", primaire: "#3D5C4E", accent: "#A4532F", discret: "#4F5A53" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La pile : du plus large au plus petit, chacun posé sur le précédent, un peu de travers.
    const pile: [number, number, number, "primaire" | "accent" | "discret"][] = [[0.16, 0.05, -3, "primaire"], [0.12, 0.045, 4, "discret"], [0.09, 0.04, -5, "accent"], [0.06, 0.035, 3, "primaire"]]
    const cx = X(f, 0.86)
    let y = y1
    pile.forEach(([w, h, r, role], k) => {
      y -= h * a
      els.push(D({ id: `d_galet${k}`, genre: "pastille", x: cx - (w * u) / 2 + (k % 2 ? 0.006 : -0.004) * u, y, w: w * u, h: h * a, fond: role, rayon: (h * a * 0.5) / A(f), rotation: r }))
      y += 0.004 * a
    })
    // Deux ronds d'eau au pied de la pile.
    els.push(D({ id: "d_onde_eau", genre: "pastille", x: cx - 0.13 * u, y: y1 - 0.004 * a, w: 0.26 * u, h: 0.004 * a, fond: "discret", opacite: 0.5 }))
    // En tête, deux anneaux entrelacés (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(
        rond("d_anneau_g", f, X(f, 0.085), y0 + 0.04 * a, 0.018 * u, { fond: "fond", bordure: "primaire", epaisseur: 0.004 * u, opacite: 1 }),
        rond("d_anneau_d", f, X(f, 0.11), y0 + 0.04 * a, 0.018 * u, { bordure: "accent", epaisseur: 0.004 * u }),
      )
    }
    return els
  },
}

export const THEMES_SOINS: readonly Theme[] = [divan, spirale, empreinte, assiette, berceau, bulle, pastel, galet]
