// themesCeremonies.ts — la collection « Cérémonies » : huit styles pour les métiers des grands jours (v804).
//
// Le joaillier d'alliances, le pâtissier de pièces montées, la papeterie de faire-part, le loueur de costumes, la
// boutique de robes de mariée, le photomaton de fête, le DJ d'animation, la salle de réception. Mêmes règles que
// themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la
// réserve, jamais sur la photo ; aucun sinus ni cosinus. Formes pleines en ronds et pastilles, posées bas et dans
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

const POLICES = { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" } as const
const POLICES_FORTES = { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" } as const

// ── 345. Alliance ────────────────────────────────────────────────────────────
// Le joaillier d'alliances : un ivoire, deux anneaux entrelacés au pied sur leur écrin, un diamant en tête.
const alliance: Theme = {
  id: "alliance", nom: "Alliance", ambiance: "Élégant",
  description: "Le joaillier d'alliances : un ivoire doux, deux anneaux d'or entrelacés posés au pied sur un écrin de velours bordeaux ouvert, un petit diamant taillé en tête.",
  pourQui: "Alliances et bagues de fiançailles, joailliers de mariage, gravure d'anneaux, créateurs de bijoux sur mesure",
  palette: { fond: "#FAF6EE", surface: "#FFFFFF", texte: "#241C12", primaire: "#7A2E3A", accent: "#7A5A12", discret: "#5A5044" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // L'écrin ouvert : le couvercle, le coussin, la base.
    const ex = xD - 0.2 * u
    els.push(
      D({ id: "d_couvercle_ecrin", genre: "pastille", x: ex, y: y1 - 0.14 * a, w: 0.2 * u, h: 0.07 * a, fond: "primaire", rayon: 0.012 * u }),
      D({ id: "d_satin", genre: "pastille", x: ex + 0.012 * u, y: y1 - 0.13 * a, w: 0.176 * u, h: 0.05 * a, fond: "surface", opacite: 0.85, rayon: 0.008 * u }),
      D({ id: "d_base_ecrin", genre: "pastille", x: ex, y: y1 - 0.06 * a, w: 0.2 * u, h: 0.06 * a, fond: "primaire", rayon: 0.008 * u }),
      D({ id: "d_coussin", genre: "pastille", x: ex + 0.02 * u, y: y1 - 0.07 * a, w: 0.16 * u, h: 0.03 * a, fond: "discret", rayon: 0.015 * u }),
    )
    // Les deux anneaux entrelacés, posés sur le coussin.
    for (const [k, dx] of [0.075, 0.115].entries()) {
      const cx = ex + dx * u, cy = y1 - 0.095 * a
      els.push(rond(`d_anneau${k}`, f, cx, cy, 0.03 * u, { fond: "accent" }), rond(`d_creux${k}`, f, cx, cy, 0.021 * u, { fond: k === 0 ? "surface" : "surface", opacite: 0.95 }))
    }
    els.push(D({ id: "d_maillon", genre: "pastille", x: ex + 0.086 * u, y: y1 - 0.104 * a, w: 0.006 * u, h: 0.018 * a, fond: "accent", rayon: 0.003 * u }))
    // En tête, un diamant taillé (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        D({ id: "d_table_diamant", genre: "pastille", x: kx - 0.018 * u, y: ky - 0.012 * a, w: 0.036 * u, h: 0.01 * a, fond: "accent", rayon: 0.002 * u }),
        losange("d_pointe_diamant", f, kx, ky + 0.006 * a, 0.026 * u, "accent"),
      )
    }
    return els
  },
}

// ── 346. Pièce montée ────────────────────────────────────────────────────────
// Le pâtissier des grands jours : un rose dragée, une pièce montée à trois étages de choux au pied, un petit chou en tête.
const piecemontee: Theme = {
  id: "piecemontee", nom: "Pièce montée", ambiance: "Festif",
  description: "Le pâtissier des grands jours : un rose dragée, un gâteau de mariage à trois étages au pied, crème et framboise, ses perles de sucre et ses deux colombes au sommet, un chou caramélisé en tête.",
  pourQui: "Gâteaux de mariage, pièces montées et wedding cakes, pâtissiers de réception, desserts de baptême",
  palette: { fond: "#FCF0F0", surface: "#FFFFFF", texte: "#2A1618", primaire: "#9A3350", accent: "#7A5418", discret: "#5E4648" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const cx = X(f, 0.96) - 0.12 * u
    // Le plateau, puis trois étages qui rétrécissent, chacun avec sa bande de framboise.
    els.push(D({ id: "d_plateau", genre: "pastille", x: cx - 0.12 * u, y: y1 - 0.012 * a, w: 0.24 * u, h: 0.012 * a, fond: "discret", rayon: 0.006 * u }))
    let y = y1 - 0.012 * a
    for (const [k, [w, h]] of ([[0.2, 0.06], [0.15, 0.05], [0.1, 0.045]] as const).entries()) {
      y -= h * a
      els.push(
        D({ id: `d_etage${k}`, genre: "pastille", x: cx - (w / 2) * u, y, w: w * u, h: h * a, fond: "surface", rayon: 0.006 * u }),
        D({ id: `d_bande${k}`, genre: "pastille", x: cx - (w / 2) * u, y: y + h * a * 0.62, w: w * u, h: 0.008 * a, fond: "primaire" }),
      )
      const n = 5 - k
      for (let p = 0; p < n; p++) els.push(rond(`d_perle${k}_${p}`, f, cx - (w / 2) * u + ((p + 0.5) * w * u) / n, y + 0.012 * a, 0.0035 * u, { fond: "accent" }))
    }
    // Deux colombes au sommet : deux ronds et leurs ailes.
    for (const [k, dx] of [-0.014, 0.014].entries()) {
      els.push(
        rond(`d_colombe${k}`, f, cx + dx * u, y - 0.012 * a, 0.009 * u, { fond: "discret" }),
        D({ id: `d_aile${k}`, genre: "pastille", x: cx + dx * u - 0.004 * u, y: y - 0.03 * a, w: 0.008 * u, h: 0.016 * a, fond: "discret", rayon: 0.004 * u, rotation: k ? 30 : -30 }),
      )
    }
    // En tête, un chou caramélisé (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(rond("d_chou_tete", f, kx, ky, 0.017 * u, { fond: "accent" }), D({ id: "d_caramel_tete", genre: "pastille", x: kx - 0.014 * u, y: ky - 0.016 * a, w: 0.028 * u, h: 0.008 * a, fond: "primaire", rayon: 0.004 * u }))
    }
    return els
  },
}

// ── 347. Faire-part ──────────────────────────────────────────────────────────
// La papeterie de faire-part : un vert sauge pâle, une enveloppe ouverte au pied et sa carte qui dépasse, un cachet de cire, une plume en tête.
const fairepart: Theme = {
  id: "fairepart", nom: "Faire-part", ambiance: "Élégant",
  description: "La papeterie de faire-part : un vert sauge pâle, une enveloppe blanche ouverte au pied dont dépasse une carte bordée d'or, un cachet de cire rouge sur le rabat, un brin d'eucalyptus à côté, une plume en tête.",
  pourQui: "Faire-part de mariage et de naissance, papeteries de fête, calligraphes, cartons d'invitation",
  palette: { fond: "#EEF2EC", surface: "#FFFFFF", texte: "#1A2219", primaire: "#355E3F", accent: "#9A2F2A", discret: "#4E5A4E" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La carte qui dépasse, l'enveloppe, son rabat en losange coupé, le cachet.
    const ex = xD - 0.2 * u, ey = y1 - 0.11 * a
    els.push(
      D({ id: "d_carte", genre: "pastille", x: ex + 0.02 * u, y: ey - 0.05 * a, w: 0.16 * u, h: 0.09 * a, fond: "surface", bordure: "primaire", epaisseur: 0.002 * u }),
      D({ id: "d_filet_carte", genre: "trait", x: ex + 0.04 * u, y: ey - 0.03 * a, w: 0.12 * u, h: 0.002 * a, fond: "primaire", opacite: 0.7 }),
      D({ id: "d_enveloppe", genre: "pastille", x: ex, y: ey, w: 0.2 * u, h: 0.11 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_pli0", genre: "trait", x: ex, y: ey + 0.06 * a, w: 0.116 * u, h: 0.002 * a, fond: "surface", opacite: 0.5, rotation: -28 }),
      D({ id: "d_pli1", genre: "trait", x: ex + 0.084 * u, y: ey + 0.06 * a, w: 0.116 * u, h: 0.002 * a, fond: "surface", opacite: 0.5, rotation: 28 }),
      rond("d_cachet", f, ex + 0.1 * u, ey + 0.04 * a, 0.016 * u, { fond: "accent" }),
      rond("d_empreinte", f, ex + 0.1 * u, ey + 0.04 * a, 0.008 * u, { fond: "surface", opacite: 0.35 }),
    )
    // Le brin d'eucalyptus à gauche : la tige, cinq feuilles rondes.
    const bx = xD - 0.27 * u
    els.push(D({ id: "d_tige", genre: "pastille", x: bx, y: y1 - 0.14 * a, w: 0.004 * u, h: 0.14 * a, fond: "primaire" }))
    for (let k = 0; k < 5; k++) els.push(rond(`d_feuille${k}`, f, bx + (k % 2 ? 0.014 : -0.012) * u, y1 - 0.125 * a + k * 0.026 * a, 0.011 * u, { fond: "primaire", opacite: 0.8 }))
    // En tête, une plume (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.045 * a
      els.push(
        D({ id: "d_plume_tete", genre: "pastille", x: kx, y: ky, w: 0.05 * u, h: 0.014 * a, fond: "primaire", rayon: 0.007 * u, rotation: -30 }),
        D({ id: "d_calame_tete", genre: "trait", x: kx - 0.012 * u, y: ky + 0.018 * a, w: 0.02 * u, h: 0.002 * a, fond: "texte", rotation: -30 }),
      )
    }
    return els
  },
}

// ── 348. Smoking ─────────────────────────────────────────────────────────────
// Le loueur de costumes : un noir d'encre, un plastron de smoking au pied avec son nœud papillon et ses boutons, un cintre en tête.
const smoking: Theme = {
  id: "smoking", nom: "Smoking", ambiance: "Élégant",
  description: "Le loueur de costumes : un noir d'encre, le buste d'un smoking au pied, revers satinés, chemise blanche, nœud papillon champagne et trois boutons, une pochette pliée, un cintre en tête.",
  pourQui: "Location de costumes et de smokings, tailleurs de cérémonie, prêt-à-porter homme, tenues de soirée",
  palette: { fond: "#15161A", surface: "#22242A", texte: "#F4F1EA", primaire: "#E0C08A", accent: "#D8A0A8", discret: "#B5B3AE" },
  polices: POLICES_FORTES,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const cx = X(f, 0.96) - 0.11 * u, top = y1 - 0.2 * a
    // La veste, la chemise, les revers, le nœud, les boutons, la pochette.
    els.push(
      D({ id: "d_veste", genre: "pastille", x: cx - 0.1 * u, y: top, w: 0.2 * u, h: 0.2 * a, fond: "surface", rayon: 0.02 * u }),
      D({ id: "d_chemise", genre: "pastille", x: cx - 0.03 * u, y: top, w: 0.06 * u, h: 0.2 * a, fond: "texte" }),
      D({ id: "d_revers0", genre: "pastille", x: cx - 0.056 * u, y: top + 0.01 * a, w: 0.014 * u, h: 0.13 * a, fond: "discret", opacite: 0.5, rotation: -12 }),
      D({ id: "d_revers1", genre: "pastille", x: cx + 0.042 * u, y: top + 0.01 * a, w: 0.014 * u, h: 0.13 * a, fond: "discret", opacite: 0.5, rotation: 12 }),
      losange("d_noeud0", f, cx - 0.018 * u, top + 0.022 * a, 0.024 * u, "primaire"),
      losange("d_noeud1", f, cx + 0.018 * u, top + 0.022 * a, 0.024 * u, "primaire"),
      rond("d_noeud_centre", f, cx, top + 0.022 * a, 0.008 * u, { fond: "primaire" }),
      D({ id: "d_pochette", genre: "pastille", x: cx + 0.055 * u, y: top + 0.06 * a, w: 0.026 * u, h: 0.012 * a, fond: "accent", rayon: 0.002 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(rond(`d_bouton${k}`, f, cx, top + 0.07 * a + k * 0.036 * a, 0.0045 * u, { fond: "fond" }))
    // En tête, un cintre (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(
        D({ id: "d_crochet_tete", genre: "pastille", x: kx - 0.003 * u, y: ky - 0.026 * a, w: 0.006 * u, h: 0.016 * a, fond: "primaire", rayon: 0.003 * u }),
        D({ id: "d_cintre0_tete", genre: "trait", x: kx - 0.032 * u, y: ky - 0.002 * a, w: 0.034 * u, h: 0.003 * a, fond: "primaire", rotation: -22 }),
        D({ id: "d_cintre1_tete", genre: "trait", x: kx - 0.002 * u, y: ky - 0.002 * a, w: 0.034 * u, h: 0.003 * a, fond: "primaire", rotation: 22 }),
        D({ id: "d_barre_tete", genre: "trait", x: kx - 0.034 * u, y: ky + 0.01 * a, w: 0.068 * u, h: 0.003 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 349. Voile ───────────────────────────────────────────────────────────────
// La boutique de robes de mariée : un blanc nacré rosé, une robe sur son mannequin au pied, un voile de tulle, une couronne de fleurs en tête.
const voile: Theme = {
  id: "voile", nom: "Voile", ambiance: "Élégant",
  description: "La boutique de robes de mariée : un blanc nacré rosé, une robe longue sur son mannequin au pied, bustier, ceinture de satin vieux rose et jupe évasée, un voile de tulle translucide qui retombe, une couronne de petites fleurs en tête.",
  pourQui: "Boutiques de robes de mariée, créatrices de robes, essayages de mariée, accessoires et voiles",
  palette: { fond: "#FBF4F4", surface: "#FFFFFF", texte: "#261A1C", primaire: "#8E3A52", accent: "#4F5E7A", discret: "#5E5052" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const cx = X(f, 0.96) - 0.1 * u, top = y1 - 0.24 * a
    // Le voile de tulle derrière, la tête du mannequin, le bustier, la ceinture, la jupe évasée, le pied.
    els.push(
      D({ id: "d_tulle", genre: "pastille", x: cx - 0.07 * u, y: top + 0.01 * a, w: 0.14 * u, h: 0.2 * a, fond: "discret", opacite: 0.18, rayon: 0.06 * u }),
      rond("d_tete_mannequin", f, cx, top + 0.014 * a, 0.012 * u, { fond: "discret" }),
      D({ id: "d_cou", genre: "pastille", x: cx - 0.004 * u, y: top + 0.024 * a, w: 0.008 * u, h: 0.012 * a, fond: "discret" }),
      D({ id: "d_bustier", genre: "pastille", x: cx - 0.024 * u, y: top + 0.036 * a, w: 0.048 * u, h: 0.05 * a, fond: "surface", rayon: 0.01 * u }),
      D({ id: "d_ceinture", genre: "pastille", x: cx - 0.026 * u, y: top + 0.084 * a, w: 0.052 * u, h: 0.01 * a, fond: "primaire", rayon: 0.003 * u }),
      D({ id: "d_jupe", genre: "pastille", x: cx - 0.07 * u, y: top + 0.094 * a, w: 0.14 * u, h: 0.12 * a, fond: "surface", rayon: 0.05 * u }),
      D({ id: "d_pli_jupe", genre: "trait", x: cx - 0.001 * u, y: top + 0.1 * a, w: 0.002 * u, h: 0.1 * a, fond: "discret", opacite: 0.3 }),
      D({ id: "d_pied_mannequin", genre: "pastille", x: cx - 0.03 * u, y: y1 - 0.012 * a, w: 0.06 * u, h: 0.012 * a, fond: "discret", rayon: 0.006 * u }),
    )
    // En tête, une couronne de cinq petites fleurs (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.045 * a
      const pos = [[0, 0], [0.018, -0.008], [0.036, -0.011], [0.054, -0.008], [0.072, 0]] as const
      pos.forEach(([dx, dy], k) => els.push(rond(`d_fleur${k}_tete`, f, kx + dx * u, ky + dy * a, 0.008 * u, { fond: k % 2 ? "accent" : "primaire" })))
    }
    return els
  },
}

// ── 350. Photomaton ──────────────────────────────────────────────────────────
// Le photomaton de fête : un jaune beurre, une bande de quatre photos au pied, des accessoires sur bâton, un flash en tête.
const photomaton: Theme = {
  id: "photomaton", nom: "Photomaton", ambiance: "Festif",
  description: "Le photomaton de fête : un jaune beurre, une bande verticale de quatre photos au pied avec leurs sourires, une moustache et des lunettes sur leurs bâtons à côté, un flash d'appareil en tête.",
  pourQui: "Photomatons et bornes photo de mariage, animations photo de soirée, photographes d'événements",
  palette: { fond: "#FBF3DA", surface: "#FFFFFF", texte: "#221C0A", primaire: "#B0323C", accent: "#1F5A7A", discret: "#5A5236" },
  polices: POLICES_FORTES,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La bande : le papier, quatre vignettes, un visage rond et un sourire dans chacune.
    const bx = xD - 0.08 * u, top = y1 - 0.26 * a
    els.push(D({ id: "d_bande", genre: "pastille", x: bx, y: top, w: 0.07 * u, h: 0.26 * a, fond: "surface", rotation: 4 }))
    for (let k = 0; k < 4; k++) {
      const vy = top + 0.01 * a + k * 0.062 * a
      els.push(
        D({ id: `d_vignette${k}`, genre: "pastille", x: bx + 0.007 * u, y: vy, w: 0.056 * u, h: 0.054 * a, fond: k % 2 ? "accent" : "primaire", opacite: 0.85, rotation: 4 }),
        rond(`d_visage${k}`, f, bx + 0.035 * u + k * 0.004 * u, vy + 0.024 * a, 0.012 * u, { fond: "surface" }),
      )
    }
    // Les accessoires : une moustache et des lunettes sur leurs bâtons.
    const mx = xD - 0.2 * u
    els.push(
      D({ id: "d_baton0", genre: "pastille", x: mx, y: y1 - 0.12 * a, w: 0.004 * u, h: 0.12 * a, fond: "discret" }),
      D({ id: "d_moustache0", genre: "pastille", x: mx - 0.03 * u, y: y1 - 0.13 * a, w: 0.032 * u, h: 0.016 * a, fond: "texte", rayon: 0.008 * u, rotation: -10 }),
      D({ id: "d_moustache1", genre: "pastille", x: mx + 0.002 * u, y: y1 - 0.13 * a, w: 0.032 * u, h: 0.016 * a, fond: "texte", rayon: 0.008 * u, rotation: 10 }),
      D({ id: "d_baton1", genre: "pastille", x: mx - 0.07 * u, y: y1 - 0.09 * a, w: 0.004 * u, h: 0.09 * a, fond: "discret" }),
      rond("d_verre0", f, mx - 0.084 * u, y1 - 0.1 * a, 0.013 * u, { fond: "primaire" }),
      rond("d_verre1", f, mx - 0.052 * u, y1 - 0.1 * a, 0.013 * u, { fond: "primaire" }),
      D({ id: "d_pont", genre: "pastille", x: mx - 0.074 * u, y: y1 - 0.102 * a, w: 0.012 * u, h: 0.004 * a, fond: "primaire" }),
    )
    // En tête, un flash (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_flash_tete", genre: "pastille", x: kx, y: ky, w: 0.04 * u, h: 0.026 * a, fond: "texte", rayon: 0.004 * u }),
        rond("d_objectif_tete", f, kx + 0.02 * u, ky + 0.013 * a, 0.008 * u, { fond: "fond" }),
        D({ id: "d_eclair_tete", genre: "pastille", x: kx + 0.006 * u, y: ky - 0.008 * a, w: 0.012 * u, h: 0.008 * a, fond: "primaire", rayon: 0.002 * u }),
      )
    }
    return els
  },
}

// ── 351. Platine ─────────────────────────────────────────────────────────────
// Le DJ d'animation : un violet nuit, une platine et son disque au pied, deux enceintes à côté, un casque en tête.
const platine: Theme = {
  id: "platine", nom: "Platine", ambiance: "Festif",
  description: "Le DJ d'animation : un violet de nuit, une platine au pied avec son disque, son étiquette rose et son bras de lecture, une enceinte à deux haut-parleurs à côté, des notes de lumière, un casque en tête.",
  pourQui: "DJ de mariage et d'anniversaire, animateurs de soirée, sonorisation et éclairage d'événements",
  palette: { fond: "#1A1430", surface: "#261E42", texte: "#F3EEFB", primaire: "#F0A6C8", accent: "#8FD3E0", discret: "#BDB4D2" },
  polices: POLICES_FORTES,
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La platine : le socle, le disque, ses sillons, l'étiquette, le bras.
    const px = xD - 0.2 * u, py = y1 - 0.12 * a
    els.push(D({ id: "d_socle_platine", genre: "pastille", x: px, y: py, w: 0.2 * u, h: 0.12 * a, fond: "surface", rayon: 0.01 * u }))
    const dx = px + 0.075 * u, dy = py + 0.06 * a
    els.push(
      rond("d_disque", f, dx, dy, 0.05 * u, { fond: "fond" }),
      rond("d_sillon", f, dx, dy, 0.036 * u, { bordure: "discret", epaisseur: 0.0015 * u, opacite: 0.5 }),
      rond("d_etiquette_disque", f, dx, dy, 0.016 * u, { fond: "primaire" }),
      rond("d_axe", f, dx, dy, 0.003 * u, { fond: "fond" }),
      rond("d_pivot", f, px + 0.17 * u, py + 0.022 * a, 0.008 * u, { fond: "discret" }),
      D({ id: "d_bras_lecture", genre: "pastille", x: px + 0.14 * u, y: py + 0.06 * a, w: 0.05 * u, h: 0.005 * a, fond: "discret", rotation: -60 }),
      D({ id: "d_curseur", genre: "pastille", x: px + 0.15 * u, y: py + 0.09 * a, w: 0.03 * u, h: 0.008 * a, fond: "accent", rayon: 0.004 * u }),
    )
    // L'enceinte : le caisson, deux haut-parleurs.
    const ex = xD - 0.28 * u
    els.push(D({ id: "d_enceinte", genre: "pastille", x: ex, y: y1 - 0.15 * a, w: 0.065 * u, h: 0.15 * a, fond: "surface", rayon: 0.006 * u }))
    for (const [k, [dy2, r]] of ([[0.04, 0.014], [0.1, 0.022]] as const).entries()) {
      els.push(rond(`d_hautparleur${k}`, f, ex + 0.0325 * u, y1 - 0.15 * a + dy2 * a, r * u, { fond: "accent", opacite: 0.85 }), rond(`d_membrane${k}`, f, ex + 0.0325 * u, y1 - 0.15 * a + dy2 * a, r * 0.4 * u, { fond: "fond" }))
    }
    // En tête, un casque (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_arceau_tete", genre: "cadre", x: kx, y: ky, w: 0.05 * u, h: 0.05 * a, rayon: 0.025 * u, bordure: "primaire", epaisseur: 0.005 * u }),
        D({ id: "d_coque0_tete", genre: "pastille", x: kx - 0.004 * u, y: ky + 0.024 * a, w: 0.014 * u, h: 0.024 * a, fond: "primaire", rayon: 0.005 * u }),
        D({ id: "d_coque1_tete", genre: "pastille", x: kx + 0.04 * u, y: ky + 0.024 * a, w: 0.014 * u, h: 0.024 * a, fond: "primaire", rayon: 0.005 * u }),
      )
    }
    return els
  },
}

// ── 352. Chandelier ──────────────────────────────────────────────────────────
// La salle de réception : un vert bouteille profond, un chandelier à cinq bougies au pied, une table nappée, des guirlandes de lumière en tête.
const chandelier: Theme = {
  id: "chandelier", nom: "Chandelier", ambiance: "Élégant",
  description: "La salle de réception : un vert bouteille profond, un grand chandelier doré à cinq bougies allumées au pied sur une table nappée d'ivoire, une guirlande de petites lumières qui court en tête.",
  pourQui: "Salles de réception et de mariage, domaines pour événements, location de salles, organisateurs de réceptions",
  palette: { fond: "#12261E", surface: "#1C3429", texte: "#F3EFE2", primaire: "#E3BE72", accent: "#E8A6A0", discret: "#B9C2B6" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.13 * u
    // La table nappée.
    els.push(
      D({ id: "d_nappe", genre: "pastille", x: xD - 0.28 * u, y: y1 - 0.04 * a, w: 0.28 * u, h: 0.04 * a, fond: "texte", opacite: 0.9, rayon: 0.004 * u }),
      D({ id: "d_ourlet_nappe", genre: "trait", x: xD - 0.28 * u, y: y1 - 0.01 * a, w: 0.28 * u, h: 0.002 * a, fond: "primaire", opacite: 0.8 }),
    )
    // Le chandelier : le pied, la tige, la traverse, cinq bobèches, cinq bougies et leurs flammes.
    const base = y1 - 0.04 * a
    els.push(
      D({ id: "d_pied_chandelier", genre: "pastille", x: cx - 0.03 * u, y: base - 0.012 * a, w: 0.06 * u, h: 0.012 * a, fond: "primaire", rayon: 0.006 * u }),
      D({ id: "d_tige_chandelier", genre: "pastille", x: cx - 0.004 * u, y: base - 0.1 * a, w: 0.008 * u, h: 0.09 * a, fond: "primaire" }),
      D({ id: "d_traverse", genre: "pastille", x: cx - 0.1 * u, y: base - 0.1 * a, w: 0.2 * u, h: 0.008 * a, fond: "primaire", rayon: 0.004 * u }),
    )
    for (let k = 0; k < 5; k++) {
      const bx = cx + (k - 2) * 0.045 * u, hb = (k === 2 ? 0.07 : 0.05) * a, yb = base - 0.1 * a - (k === 2 ? 0.02 * a : 0)
      els.push(
        D({ id: `d_bobeche${k}`, genre: "pastille", x: bx - 0.01 * u, y: yb - 0.006 * a, w: 0.02 * u, h: 0.008 * a, fond: "primaire", rayon: 0.003 * u }),
        D({ id: `d_bougie${k}`, genre: "pastille", x: bx - 0.005 * u, y: yb - 0.006 * a - hb, w: 0.01 * u, h: hb, fond: "texte" }),
        D({ id: `d_flamme${k}`, genre: "pastille", x: bx - 0.004 * u, y: yb - 0.026 * a - hb, w: 0.008 * u, h: 0.018 * a, fond: "accent", rayon: 0.004 * u }),
      )
      if (k !== 2) els.push(D({ id: `d_bras${k}`, genre: "pastille", x: bx - 0.003 * u, y: yb, w: 0.006 * u, h: 0.008 * a, fond: "primaire" }))
    }
    // En tête, une guirlande de lumières (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      els.push(D({ id: "d_fil_guirlande_tete", genre: "trait", x: kx, y: ky, w: 0.12 * u, h: 0.002 * a, fond: "discret", opacite: 0.6 }))
      for (let k = 0; k < 5; k++) els.push(rond(`d_lumiere${k}_tete`, f, kx + 0.012 * u + k * 0.024 * u, ky + 0.008 * a + (k % 2) * 0.006 * a, 0.0055 * u, { fond: "primaire" }))
    }
    return els
  },
}

export const THEMES_CEREMONIES: readonly Theme[] = [alliance, piecemontee, fairepart, smoking, voile, photomaton, platine, chandelier]
