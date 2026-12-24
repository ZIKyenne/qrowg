// themesMaison.ts — la collection « Maison » : huit styles pour les artisans et commerces de l'habitat (v769).
//
// Ceux qu'on appelle pour la maison : le couvreur, le vitrier, le parqueteur, le carreleur, le paysagiste, le
// déménageur, le ramoneur, la quincaillerie. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en
// rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus.
// Titres en Cormorant : ils gardent le corps des noms longs quand le programme se pose en colonnes sur l'écran 16:9
// (v762). Module PUR.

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

// ── 209. Tuile ───────────────────────────────────────────────────────────────
// Le couvreur : une terre cuite claire, un pan de toit en écailles au pied, une rangée de tuiles canal en tête.
const tuile: Theme = {
  id: "tuile", nom: "Tuile", ambiance: "Chaleureux",
  description: "Le couvreur : une terre cuite claire, un pan de toit en écailles qui se recouvrent au pied, une rangée de tuiles canal en tête.",
  pourQui: "Couvreurs, charpentiers, zingueurs, entreprises de toiture et de rénovation de façades",
  palette: { fond: "#F5E8DC", surface: "#FFF9F3", texte: "#2A1710", primaire: "#9A3412", accent: "#1F4E5F", discret: "#5C4636" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les écailles : quatre rangs de ronds, chaque rang recouvrant le haut du suivant, décalés d'un demi-pas.
    const r = 0.026 * u, pas = 2 * r, rangs = 4, n = 5, xD = X(f, 0.97)
    for (let i = 0; i < rangs; i++) {
      const cy = y1 - (rangs - i) * r * A(f) * 1.15
      for (let k = 0; k < n - (i % 2); k++) {
        const cx = xD - r - k * pas - (i % 2) * r
        els.push(rond(`d_ec${i}_${k}`, f, cx, cy, r, { fond: (i + k) % 3 ? "primaire" : "accent", bordure: "surface", epaisseur: 0.003 * u }))
      }
    }
    // En tête, cinq tuiles canal (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 5; k++) els.push(dessin(`d_tc${k}`, f, X(f, 0.07 + k * 0.03), y0 + 0.03 * a, 0.03 * u, "forme:demi", k % 2 ? "accent" : "primaire"))
    }
    return els
  },
}

// ── 210. Vitre ───────────────────────────────────────────────────────────────
// Le vitrier : un gris-bleu clair, une fenêtre à croisillons dans le coin, ses reflets en biais, un éclat en tête.
const vitre: Theme = {
  id: "vitre", nom: "Vitre", ambiance: "Minimal",
  description: "Le vitrier : un gris-bleu clair comme une vitre, une fenêtre à petits bois dans le coin traversée de deux reflets, un éclat en tête.",
  pourQui: "Vitriers, miroitiers, fabricants de fenêtres et de vérandas, menuiseries aluminium, stores et volets",
  palette: { fond: "#EDF2F5", surface: "#FFFFFF", texte: "#14232E", primaire: "#1D5C7A", accent: "#B4531F", discret: "#45555F" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La fenêtre : un dormant épais et ses vitres claires, deux reflets en biais, les petits bois en croix par-dessus.
    const w = 0.2 * u, h = 0.24 * a, x = X(f, 0.97) - w, y = y1 - h, e = 0.008 * u
    els.push(
      D({ id: "d_dormant", genre: "cadre", x, y, w, h, fond: "surface", bordure: "primaire", epaisseur: 0.012 * u }),
      D({ id: "d_reflet0", genre: "pastille", x: x + w * 0.18, y: y + h * 0.1, w: 0.012 * u, h: h * 0.32, fond: "primaire", opacite: 0.18, rotation: 30 }),
      D({ id: "d_reflet1", genre: "pastille", x: x + w * 0.7, y: y + h * 0.56, w: 0.008 * u, h: h * 0.26, fond: "primaire", opacite: 0.18, rotation: 30 }),
      D({ id: "d_bois_v", genre: "trait", x: x + w / 2 - e / 2, y, w: e, h, fond: "primaire" }),
      D({ id: "d_bois_h", genre: "trait", x, y: y + h / 2 - (e * A(f)) / 2, w, h: e * A(f), fond: "primaire" }),
      D({ id: "d_appui", genre: "pastille", x: x - 0.015 * u, y: y1 - 0.006 * a, w: w + 0.03 * u, h: 0.012 * a, fond: "accent" }),
    )
    // En tête, un éclat de verre et deux petites étincelles (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(
        dessin("d_eclat", f, X(f, 0.08), y0 + 0.04 * a, 0.05 * u, "forme:etincelle", "primaire"),
        dessin("d_eclat1", f, X(f, 0.125), y0 + 0.022 * a, 0.022 * u, "forme:etincelle", "accent"),
        dessin("d_eclat2", f, X(f, 0.13), y0 + 0.062 * a, 0.016 * u, "forme:etincelle", "primaire"),
      )
    }
    return els
  },
}

// ── 211. Parquet ─────────────────────────────────────────────────────────────
// Le parqueteur : un blond de chêne, un coin de point de Hongrie au pied, trois lames posées en tête.
const parquet: Theme = {
  id: "parquet", nom: "Parquet", ambiance: "Chaleureux",
  description: "Le parqueteur : un blond de chêne, un coin de parquet en point de Hongrie au pied, les lames alternées en deux teintes, trois lames en tête.",
  pourQui: "Parqueteurs, poseurs de sols, ponceurs, magasins de revêtements, agenceurs d'intérieur",
  palette: { fond: "#F4EADD", surface: "#FCF7F0", texte: "#2B1C10", primaire: "#7A4A1E", accent: "#2F5D50", discret: "#5A4632" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le point de Hongrie : deux colonnes de chevrons, lames penchées à ±45°, de bas en haut.
    const l = 0.09 * u, e = 0.022 * u, pasY = 0.05 * a
    for (let col = 0; col < 2; col++) {
      const cx = X(f, 0.9) - col * 0.11 * u
      for (let k = 0; k < 5; k++) {
        const y = y1 - 0.045 * a - k * pasY
        els.push(
          D({ id: `d_lg${col}_${k}`, genre: "pastille", x: cx - l * 0.92, y, w: l, h: e * A(f), fond: k % 2 ? "primaire" : "discret", rotation: 35, rayon: 0.002 * u }),
          D({ id: `d_ld${col}_${k}`, genre: "pastille", x: cx - l * 0.08, y, w: l, h: e * A(f), fond: k % 2 ? "discret" : "primaire", rotation: -35, rayon: 0.002 * u }),
        )
      }
    }
    // En tête, trois lames droites décalées (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(D({ id: `d_lame${k}`, genre: "pastille", x: X(f, 0.07) + (k % 2) * 0.03 * u, y: y0 + (0.02 + k * 0.022) * a, w: 0.12 * u, h: 0.016 * a, fond: k === 1 ? "accent" : "primaire", rayon: 0.002 * u }))
    }
    return els
  },
}

// ── 212. Carreau ─────────────────────────────────────────────────────────────
// Le carreleur : un vert d'eau pâle, six carreaux de ciment au pied, un rang de petits carreaux en tête.
const carreau: Theme = {
  id: "carreau", nom: "Carreau", ambiance: "Rétro",
  description: "Le carreleur : un vert d'eau pâle, six carreaux de ciment dans le coin avec leur losange et leurs quarts de rosace, un rang de petits carreaux en tête.",
  pourQui: "Carreleurs, faïenciers, salles de bain et cuisines, magasins de carrelage, mosaïstes",
  palette: { fond: "#E7F0EC", surface: "#FFFFFF", texte: "#1B2A2A", primaire: "#1F6F6B", accent: "#B8452E", discret: "#44524F" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Six carreaux (trois sur deux) : un fond clair, un losange au centre, un quart de rond à chaque coin.
    const s = 0.075 * u, sh = s * A(f), joint = 0.004 * u
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
      const x = X(f, 0.97) - (j + 1) * (s + joint), y = y1 - (i + 1) * (sh + joint * A(f)), cx = x + s / 2, cy = y + sh / 2
      els.push(
        D({ id: `d_ca${i}_${j}`, genre: "pastille", x, y, w: s, h: sh, fond: "surface" }),
        losange(`d_cl${i}_${j}`, f, cx, cy, s * 0.5, (i + j) % 2 ? "accent" : "primaire"),
        rond(`d_cr${i}_${j}`, f, cx, cy, s * 0.07, { fond: "surface" }),
      )
    }
    // En tête, un rang de quatre petits carreaux (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, p = 0.026 * u
      for (let k = 0; k < 4; k++) els.push(D({ id: `d_pc${k}`, genre: "pastille", x: X(f, 0.07) + k * (p + 0.004 * u), y: y0 + 0.025 * a, w: p, h: p * A(f), fond: k % 2 ? "accent" : "primaire" }))
    }
    return els
  },
}

// ── 213. Haie ────────────────────────────────────────────────────────────────
// Le paysagiste : un vert tendre, une haie taillée au pied, deux arbres en boule, trois feuilles en tête.
const haie: Theme = {
  id: "haie", nom: "Haie", ambiance: "Chaleureux",
  description: "Le paysagiste : un vert tendre, une haie taillée au cordeau au pied, deux arbres en boule et un if en topiaire, trois feuilles en tête.",
  pourQui: "Paysagistes, jardiniers, élagueurs, entretien d'espaces verts, pépinières et jardineries",
  palette: { fond: "#EBF2E5", surface: "#F9FCF5", texte: "#1C2B17", primaire: "#2F6B2A", accent: "#A3461C", discret: "#4A5A42" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La haie : un long bloc aux coins arrondis, posé sur le sol.
    els.push(D({ id: "d_haie", genre: "pastille", x: X(f, 0.97) - 0.3 * u, y: y1 - 0.07 * a, w: 0.3 * u, h: 0.07 * a, fond: "primaire", rayon: 0.02 * u }))
    // Deux arbres en boule : un tronc, une boule, derrière la haie.
    const arbres: [number, number, number][] = [[0.9, 0.06, 0.15], [0.79, 0.045, 0.12]]
    arbres.forEach(([x, r, h], k) => {
      const cx = X(f, x)
      els.unshift(
        D({ id: `d_tronc${k}`, genre: "trait", x: cx - 0.004 * u, y: y1 - h * a, w: 0.008 * u, h: h * a, fond: "accent" }),
        rond(`d_boule${k}`, f, cx, y1 - h * a, r * u, { fond: "primaire", opacite: 0.75 }),
      )
    })
    // L'if en topiaire : trois boules empilées, de la plus grosse à la plus petite.
    const tx = X(f, 0.66)
    els.push(
      rond("d_if0", f, tx, y1 - 0.04 * a, 0.035 * u, { fond: "primaire" }),
      rond("d_if1", f, tx, y1 - 0.1 * a, 0.026 * u, { fond: "primaire" }),
      rond("d_if2", f, tx, y1 - 0.145 * a, 0.017 * u, { fond: "primaire" }),
    )
    // En tête, trois feuilles (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(dessin(`d_fe${k}`, f, X(f, 0.075 + k * 0.04), y0 + (0.035 + (k % 2) * 0.012) * a, 0.035 * u, "picto:feuille", k === 1 ? "accent" : "primaire"))
    }
    return els
  },
}

// ── 214. Carton ──────────────────────────────────────────────────────────────
// Le déménageur : un sable clair, trois cartons empilés et scotchés au pied, un rouleau d'adhésif en tête.
const carton: Theme = {
  id: "carton", nom: "Carton", ambiance: "Brut",
  description: "Le déménageur : un sable clair, trois cartons empilés au pied avec leur bande d'adhésif et leur flèche « haut », un rouleau d'adhésif en tête.",
  pourQui: "Déménageurs, garde-meubles et self-stockage, location d'utilitaires, transporteurs, débarras",
  palette: { fond: "#F1E7D6", surface: "#FBF6EC", texte: "#2A2117", primaire: "#7A4E15", accent: "#1E4E8C", discret: "#5A4A38" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Trois cartons : deux côte à côte au sol, un troisième posé dessus, légèrement de travers.
    const boites: [number, number, number, number, number][] = [[0.97, 0, 0.13, 0.11, 0], [0.83, 0, 0.11, 0.09, 0], [0.94, 0.11, 0.1, 0.085, -4]]
    boites.forEach(([xd, dy, w, h, r], k) => {
      const x = X(f, xd) - w * u, y = y1 - dy * a - h * a
      els.push(
        D({ id: `d_bt${k}`, genre: "pastille", x, y, w: w * u, h: h * a, fond: "primaire", opacite: 0.85, rotation: r, rayon: 0.003 * u }),
        D({ id: `d_sc${k}`, genre: "pastille", x: x + (w * u) / 2 - 0.01 * u, y, w: 0.02 * u, h: h * a * 0.42, fond: "surface", opacite: 0.85, rotation: r }),
        dessin(`d_fl${k}`, f, x + w * u * 0.24, y + h * a * 0.68, 0.022 * u, "forme:demi", "surface", { rotation: r }),
      )
    })
    // En tête, un rouleau d'adhésif et sa bande qui pend (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, cx = X(f, 0.09), cy = y0 + 0.04 * a
      els.push(
        D({ id: "d_bande", genre: "pastille", x: cx, y: cy, w: 0.07 * u, h: 0.014 * a, fond: "primaire", opacite: 0.7 }),
        rond("d_rouleau", f, cx, cy, 0.026 * u, { fond: "primaire" }),
        rond("d_mandrin", f, cx, cy, 0.013 * u, { fond: "fond" }),
      )
    }
    return els
  },
}

// ── 215. Cheminée ────────────────────────────────────────────────────────────
// Le ramoneur : un noir de suie, une cheminée de briques au pied, son foyer et sa flamme, des braises en tête.
const cheminee: Theme = {
  id: "cheminee", nom: "Cheminée", ambiance: "Élégant",
  description: "Le ramoneur : un noir de suie, une cheminée de briques au pied avec son manteau, son foyer, ses bûches et sa flamme, trois braises en tête.",
  pourQui: "Ramoneurs, poêliers, installateurs de cheminées et d'inserts, vendeurs de bois et de granulés, fumistes",
  palette: { fond: "#1D1A19", surface: "#2B2725", texte: "#F6EFE6", primaire: "#F2A65A", accent: "#EBA58E", discret: "#C8BDB2" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La cheminée d'intérieur : le manteau en tablette, le jambage de briques, le foyer sombre, les bûches et la flamme.
    const wM = 0.26 * u, hM = 0.22 * a, x = X(f, 0.97) - wM, y = y1 - hM, tab = 0.022 * a
    const xF = x + 0.045 * u, yF = y + tab + 0.05 * a, wF = wM - 0.09 * u, hF = y1 - yF
    els.push(
      D({ id: "d_jambage", genre: "pastille", x, y: y + tab, w: wM, h: hM - tab, fond: "accent" }),
      ...[0.35, 0.65].map((k, i) => D({ id: `d_joint${i}`, genre: "trait", x, y: y + tab + (hM - tab) * k, w: wM, h: 0.003 * a, fond: "fond" })),
      D({ id: "d_manteau", genre: "pastille", x: x - 0.015 * u, y, w: wM + 0.03 * u, h: tab, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_foyer", genre: "pastille", x: xF, y: yF, w: wF, h: hF, fond: "surface", rayon: 0.03 * u }),
      dessin("d_flamme", f, xF + wF / 2, y1 - 0.075 * a, 0.08 * u, "forme:etincelle", "primaire"),
      dessin("d_flamme1", f, xF + wF * 0.3, y1 - 0.05 * a, 0.04 * u, "forme:etincelle", "accent"),
      dessin("d_flamme2", f, xF + wF * 0.72, y1 - 0.045 * a, 0.035 * u, "forme:etincelle", "accent"),
      D({ id: "d_buche0", genre: "pastille", x: xF + wF * 0.12, y: y1 - 0.024 * a, w: wF * 0.5, h: 0.018 * a, fond: "discret", rayon: 0.008 * u, rotation: 8 }),
      D({ id: "d_buche1", genre: "pastille", x: xF + wF * 0.4, y: y1 - 0.024 * a, w: wF * 0.5, h: 0.018 * a, fond: "discret", rayon: 0.008 * u, rotation: -8 }),
    )
    // En tête, trois braises (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(dessin(`d_br${k}`, f, X(f, 0.075 + k * 0.035), y0 + (0.04 - (k % 2) * 0.014) * a, (0.03 - (k % 2) * 0.01) * u, "forme:etincelle", k === 1 ? "accent" : "primaire"))
    }
    return els
  },
}

// ── 216. Boulon ──────────────────────────────────────────────────────────────
// La quincaillerie : un gris acier clair, un gros écrou hexagonal et une vis au pied, deux rondelles en tête.
const boulon: Theme = {
  id: "boulon", nom: "Boulon", ambiance: "Brut",
  description: "La quincaillerie : un gris acier clair, un gros écrou à six pans et une vis filetée au pied, deux rondelles en tête.",
  pourQui: "Quincailleries, drogueries, magasins de bricolage et d'outillage, serruriers, fournisseurs pour artisans",
  palette: { fond: "#E4E7EA", surface: "#F7F8F9", texte: "#16191D", primaire: "#2B4C7E", accent: "#B4361E", discret: "#495058" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'écrou : trois rectangles égaux tournés de 0, 60 et 120° forment l'hexagone ; le trou au centre.
    // Côté de l'hexagone s = largeur sur plats d / √3 ; chaque rectangle mesure d sur s (d = sa longueur).
    const d = 0.15 * u, s = d / Math.sqrt(3), cx = X(f, 0.88), cy = y1 - 0.02 * a - (d / 2) * A(f)
    for (const [k, r] of [0, 60, 120].entries()) els.push(D({ id: `d_ecrou${k}`, genre: "pastille", x: cx - s / 2, y: cy - (d / 2) * A(f), w: s, h: d * A(f), fond: "discret", rotation: r }))
    els.push(rond("d_trou", f, cx, cy, d * 0.24, { fond: "fond", bordure: "primaire", epaisseur: 0.004 * u }))
    // La vis : une tête, une tige, des filets en biais, couchée à gauche de l'écrou.
    const vx = X(f, 0.62), vy = y1 - 0.03 * a, lg = 0.14 * u
    els.push(
      D({ id: "d_tete", genre: "pastille", x: vx, y: vy - 0.022 * a, w: 0.018 * u, h: 0.044 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_tige", genre: "pastille", x: vx + 0.018 * u, y: vy - 0.009 * a, w: lg, h: 0.018 * a, fond: "primaire" }),
    )
    for (let k = 0; k < 7; k++) els.push(D({ id: `d_filet${k}`, genre: "trait", x: vx + 0.03 * u + k * 0.017 * u, y: vy - 0.011 * a, w: 0.003 * u, h: 0.022 * a, fond: "surface", rotation: 20 }))
    // En tête, deux rondelles (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(
        rond("d_rondelle0", f, X(f, 0.085), y0 + 0.04 * a, 0.022 * u, { fond: "discret" }),
        rond("d_rt0", f, X(f, 0.085), y0 + 0.04 * a, 0.009 * u, { fond: "fond" }),
        rond("d_rondelle1", f, X(f, 0.135), y0 + 0.03 * a, 0.015 * u, { fond: "accent" }),
        rond("d_rt1", f, X(f, 0.135), y0 + 0.03 * a, 0.006 * u, { fond: "fond" }),
      )
    }
    return els
  },
}

export const THEMES_MAISON: readonly Theme[] = [tuile, vitre, parquet, carreau, haie, carton, cheminee, boulon]
