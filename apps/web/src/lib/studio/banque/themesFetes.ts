// themesFetes.ts — la collection « Fêtes de l'année » : huit styles de saison de plus (v758).
//
// Huit rendez-vous que le calendrier du Studio ne servait pas : l'Épiphanie, la Chandeleur, le 1er Mai, la fête des
// mères, la fête des pères, la rentrée, les Journées du patrimoine et le Black Friday. Comme themesDeSaison.ts et
// themesDuCalendrier.ts, ils vont avec une DATE : `saison.ts` dit quand les proposer en tête de la galerie. Mêmes
// règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les
// coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 169. Galette ─────────────────────────────────────────────────────────────
// L'Épiphanie : un doré de feuilletage, la couronne en tête, le bord festonné d'une galette au pied.
const galette: Theme = {
  id: "galette", nom: "Galette", ambiance: "De saison",
  description: "L'Épiphanie : un doré de pâte feuilletée, une couronne de papier en tête, le bord festonné d'une galette au pied.",
  pourQui: "Boulangeries et pâtisseries, salons de thé, bistrots, crèches et associations : la galette des rois de janvier",
  palette: { fond: "#F6E2B3", surface: "#E9C77E", texte: "#3A2410", primaire: "#874308", accent: "#A82A1C", discret: "#5E4A2E" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.106, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.064, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La couronne : un bandeau, cinq pointes en losange, une fève ronde au centre (absente avec une photo).
    if (!c.photo) {
      const w = 0.2 * u, h = 0.03 * a, x0 = 0.5 - w / 2, yB = y0 + 0.07 * a
      for (let k = 0; k < 5; k++) els.push(losange(`d_pt${k}`, f, x0 + (k + 0.5) * w / 5, yB, 0.034 * u, "surface"))
      els.push(
        D({ id: "d_bandeau", genre: "pastille", x: x0, y: yB, w, h, fond: "surface", rayon: 0.004 * u }),
        rond("d_feve", f, 0.5, yB + h / 2, 0.009 * u, { fond: "accent" }),
      )
    }
    // Le bord de la galette : des festons en demi-cercles, côte à côte, au pied.
    const n = 12, l = 1 / n
    for (let k = 0; k < n; k++) els.push(dessin(`d_fe${k}`, f, (k + 0.5) * l, y1 - (l / 2) * A(f), l, "forme:demi", "surface"))
    return els
  },
}

// ── 170. Chandeleur ──────────────────────────────────────────────────────────
// La Chandeleur : un crème de pâte, une pile de crêpes dans le coin, des grains de sucre qui tombent.
const chandeleur: Theme = {
  id: "chandeleur", nom: "Chandeleur", ambiance: "De saison",
  description: "La Chandeleur : un crème de pâte à crêpes, une pile de crêpes dorées dans le coin, des grains de sucre qui tombent.",
  pourQui: "Crêperies, salons de thé, boulangeries, cantines et écoles, épiceries : les crêpes du 2 février",
  palette: { fond: "#FFF4DC", surface: "#EFC77D", texte: "#3B2416", primaire: "#9C4A0C", accent: "#2E6A99", discret: "#5F4B3A" },
  polices: { titre: "pacifico", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.09, "primaire", { interligne: 1.2 }),
    titre: ST("titre", 0.052, "primaire"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La pile : des ellipses dorées empilées, légèrement décalées, une assiette dessous.
    const cx = X(f, 0.86), w = 0.18 * u, h = 0.022 * a, yA = y1 - 0.02 * a
    els.push(D({ id: "d_assiette", genre: "cadre", x: cx - w * 0.62, y: yA - h * 0.5, w: w * 1.24, h: h * 1.2, rayon: w * 0.6, fond: "fond", bordure: "discret", epaisseur: 0.002 * u }))
    for (let k = 0; k < 6; k++) {
      const dx = (k % 2 ? 0.006 : -0.006) * u
      els.push(D({ id: `d_cr${k}`, genre: "cadre", x: cx - w / 2 + dx, y: yA - h - k * h * 0.55, w, h, rayon: w / 2, fond: "surface", bordure: "primaire", epaisseur: 0.0015 * u }))
    }
    // Le sucre : des grains blancs et bleus, en tête (absents avec une photo).
    if (!c.photo) {
      const grains: [number, number, number][] = [[0.08, 0.03, 0.006], [0.17, 0.07, 0.004], [0.3, 0.02, 0.005], [0.66, 0.05, 0.004], [0.78, 0.02, 0.006], [0.9, 0.08, 0.005]]
      grains.forEach(([x, y, r], k) => els.push(losange(`d_g${k}`, f, X(f, x), y0 + (y + 0.01) * a, r * 2.4 * u, k % 2 ? "accent" : "surface")))
    }
    return els
  },
}

// ── 171. Muguet ──────────────────────────────────────────────────────────────
// Le 1er Mai : un vert tendre, un brin de muguet dans le coin (une feuille, une tige, des clochettes blanches).
const muguet: Theme = {
  id: "muguet", nom: "Muguet", ambiance: "De saison",
  description: "Le 1er Mai : un vert tendre, un brin de muguet dans le coin, sa grande feuille et ses clochettes blanches.",
  pourQui: "Fleuristes, jardineries, marchés, boulangeries et cafés : le muguet du 1er Mai et les beaux jours",
  palette: { fond: "#EEF6E8", surface: "#FFFFFF", texte: "#1F3A22", primaire: "#2E6A33", accent: "#2E6A33", discret: "#4F6150" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.032, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { interligne: 0.96, poids: 600 }),
    titre: ST("titre", 0.066, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xT = X(f, 0.88), yBas = y1 - 0.01 * a, hT = 0.2 * a
    // La feuille : une longue pastille arrondie, penchée, derrière la tige.
    els.push(D({ id: "d_feuille", genre: "pastille", x: xT + 0.005 * u, y: yBas - hT * 0.9, w: 0.05 * u, h: hT * 0.9, fond: "primaire", rayon: 0.025 * u, rotation: 10, opacite: 0.85 }))
    // La tige, courbée en deux segments.
    els.push(
      D({ id: "d_tige1", genre: "trait", x: xT, y: yBas - hT, w: 0.004 * u, h: hT, fond: "primaire" }),
      D({ id: "d_tige2", genre: "trait", x: xT - 0.002 * u, y: yBas - hT, w: 0.004 * u, h: 0.03 * a, fond: "primaire", rotation: -30 }),
    )
    // Les clochettes, le long de la tige, de plus en plus petites vers le haut.
    for (let k = 0; k < 6; k++) {
      const r = (0.02 - k * 0.002) * u, y = yBas - hT * (0.3 + k * 0.135)
      els.push(
        D({ id: `d_pc${k}`, genre: "trait", x: xT - 0.04 * u, y: y - r * A(f) * 1.2, w: 0.04 * u, h: 0.002 * a, fond: "primaire", rotation: -14 }),
        rond(`d_cl${k}`, f, xT - 0.045 * u, y, r, { fond: "surface", bordure: "primaire", epaisseur: 0.0015 * u }),
      )
    }
    return els
  },
}

// ── 172. Tendresse ───────────────────────────────────────────────────────────
// La fête des mères : un rose poudré, des cœurs semés en tête, un ruban noué au pied.
const tendresse: Theme = {
  id: "tendresse", nom: "Tendresse", ambiance: "De saison",
  description: "La fête des mères : un rose poudré, de petits cœurs semés en tête, un ruban prune noué au pied.",
  pourQui: "Fleuristes, chocolatiers, parfumeries, instituts, restaurants et salons de thé : la fête des mères",
  palette: { fond: "#FBE7E4", surface: "#F4CBC6", texte: "#43202A", primaire: "#A3244A", accent: "#6E3F8E", discret: "#694650" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.062, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.06, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les cœurs, en tête (absents avec une photo).
    if (!c.photo) {
      const coeurs: [number, number, number, "primaire" | "accent" | "surface"][] = [[0.1, 0.05, 0.075, "primaire"], [0.22, 0.1, 0.045, "accent"], [0.79, 0.04, 0.05, "accent"], [0.9, 0.09, 0.075, "primaire"]]
      coeurs.forEach(([x, y, s, r], k) => els.push(dessin(`d_c${k}`, f, X(f, x), y0 + y * a, s * u, "picto:coeur", r)))
    }
    // Le ruban : un trait horizontal, deux boucles en losange, deux pans penchés.
    const yR = y1 - 0.04 * a
    els.push(
      D({ id: "d_rG", genre: "pastille", x: X(f, 0.04), y: yR - 0.003 * a, w: 0.5 - 0.04 * u - X(f, 0.04), h: 0.006 * a, fond: "accent" }),
      D({ id: "d_rD", genre: "pastille", x: 0.5 + 0.04 * u, y: yR - 0.003 * a, w: X(f, 0.96) - 0.5 - 0.04 * u, h: 0.006 * a, fond: "accent" }),
      losange("d_bG", f, 0.5 - 0.024 * u, yR, 0.034 * u, "accent"),
      losange("d_bD", f, 0.5 + 0.024 * u, yR, 0.034 * u, "accent"),
      rond("d_noeud", f, 0.5, yR, 0.008 * u, { fond: "primaire" }),
    )
    return els
  },
}

// ── 173. Cravate ─────────────────────────────────────────────────────────────
// La fête des pères : un bleu marine de costume, une cravate rayée en tête, une fine rayure tennis sur les côtés.
const cravate: Theme = {
  id: "cravate", nom: "Cravate", ambiance: "De saison",
  description: "La fête des pères : un bleu marine de costume, une cravate rayée moutarde en tête, des rayures fines sur les côtés.",
  pourQui: "Cavistes, barbiers, boutiques de mode, bars, brasseries et restaurants : la fête des pères de juin",
  palette: { fond: "#1C2738", surface: "#263449", texte: "#F2EEE6", primaire: "#E2B655", accent: "#E2B655", discret: "#BCC3CE" },
  polices: { titre: "archivo", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.032, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les rayures tennis : trois filets fins de chaque côté, sur toute la hauteur.
    for (let k = 0; k < 3; k++) {
      els.push(D({ id: `d_rG${k}`, genre: "trait", x: X(f, 0.02 + k * 0.018), y: y0, w: 0.0015 * u, h: y1 - y0, fond: "discret", opacite: 0.35 }))
      els.push(D({ id: `d_rD${k}`, genre: "trait", x: X(f, 0.98 - k * 0.018), y: y0, w: 0.0015 * u, h: y1 - y0, fond: "discret", opacite: 0.35 }))
    }
    // La cravate, en tête : le nœud (un losange), la lame (une pastille longue et un losange pour la pointe).
    if (!c.photo) {
      const cx = 0.5, w = 0.04 * u, yN = y0 + 0.012 * a
      els.push(
        D({ id: "d_lame", genre: "pastille", x: cx - w / 2, y: yN + 0.02 * a, w, h: 0.07 * a, fond: "primaire" }),
        losange("d_pointe", f, cx, yN + 0.09 * a, w * 0.72, "primaire"),
        losange("d_noeudC", f, cx, yN + 0.012 * a, w * 0.75, "primaire"),
      )
      for (let k = 0; k < 3; k++) els.push(D({ id: `d_rayC${k}`, genre: "pastille", x: cx - w / 2, y: yN + (0.032 + k * 0.02) * a, w, h: 0.005 * a, fond: "fond", opacite: 0.6, rotation: -20 }))
    }
    return els
  },
}

// ── 174. Rentrée ─────────────────────────────────────────────────────────────
// La rentrée : un papier de cahier, des lignes bleues, la marge rouge, un crayon au pied.
const rentree: Theme = {
  id: "rentree", nom: "Rentrée", ambiance: "De saison",
  description: "La rentrée : un papier de cahier à lignes bleues, la marge rouge à gauche, un crayon taillé posé au pied.",
  pourQui: "Papeteries et librairies, écoles et associations, cours et soutien scolaire, cantines, salles de sport : septembre",
  palette: { fond: "#FBFAF4", surface: "#DCE6F3", texte: "#1D2740", primaire: "#1F5AA0", accent: "#C8363A", discret: "#4E5668" },
  polices: { titre: "archivo", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.06, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La marge rouge, à gauche, sur toute la hauteur.
    els.push(D({ id: "d_marge", genre: "trait", x: X(f, 0.09), y: y0, w: 0.003 * u, h: y1 - y0, fond: "accent", opacite: 0.8 }))
    // Les lignes bleues, en tête et au pied seulement (le texte garde un fond net).
    const pas = 0.035 * a
    for (let k = 0; k < 3; k++) {
      if (!c.photo) els.push(D({ id: `d_lH${k}`, genre: "trait", x: 0, y: y0 + (k + 1) * pas, w: 1, h: 0.002 * a, fond: "surface" }))
      els.push(D({ id: `d_lB${k}`, genre: "trait", x: 0, y: y1 - (k + 1) * pas, w: 1, h: 0.002 * a, fond: "surface" }))
    }
    // Le crayon, au pied à droite : un corps jaune-orangé (l'accent), la bague, la pointe.
    const yC = y1 - 0.065 * a, h = 0.026 * a, x0 = X(f, 0.6), x1 = X(f, 0.9)
    els.push(
      D({ id: "d_cray", genre: "pastille", x: x0, y: yC, w: x1 - x0, h, fond: "primaire" }),
      D({ id: "d_bague", genre: "pastille", x: x0, y: yC, w: 0.025 * u, h, fond: "discret" }),
      losange("d_pointe", f, x1, yC + h / 2, h / A(f) * 0.72, "primaire"),
      rond("d_mine", f, x1 + h / A(f) * 0.42, yC + h / 2, 0.004 * u, { fond: "texte" }),
    )
    return els
  },
}

// ── 175. Patrimoine ──────────────────────────────────────────────────────────
// Les Journées du patrimoine : une pierre de taille claire, une arcade en plein cintre dans le coin, une clé de voûte.
const patrimoine: Theme = {
  id: "patrimoine", nom: "Patrimoine", ambiance: "De saison",
  description: "Les Journées du patrimoine : une pierre de taille claire, une arcade en plein cintre dans le coin, des assises de pierre au pied.",
  pourQui: "Monuments, musées, offices de tourisme, mairies, églises et châteaux, visites guidées de septembre",
  palette: { fond: "#EFE8DA", surface: "#DCCFB6", texte: "#2D2820", primaire: "#6A4A26", accent: "#2C4C6C", discret: "#5D5446" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { interligne: 0.96, poids: 600 }),
    titre: ST("titre", 0.066, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les assises : deux rangées de pierres décalées, au pied.
    const h = 0.022 * a, l = 0.1 * u
    for (let r = 0; r < 2; r++) {
      const y = y1 - (r + 1) * (h + 0.003 * a), dec = r % 2 ? l / 2 : 0
      for (let k = -1; k * l < 1; k++) {
        const x = k * l + dec
        if (x + l <= 0 || x >= 1) continue
        els.push(D({ id: `d_as${r}_${k + 1}`, genre: "pastille", x: Math.max(0, x), y, w: Math.min(1, x + l - 0.003 * u) - Math.max(0, x), h, fond: "surface", rayon: 0.002 * u }))
      }
    }
    // L'arcade, au coin : deux piliers, un cintre en demi-cercle évidé, la clé de voûte.
    const xa = X(f, 0.78), xb = X(f, 0.95), w = xb - xa, yS = y1 - 2 * (h + 0.003 * a), hp = 0.14 * a, e = 0.022 * u
    els.push(
      D({ id: "d_pilG", genre: "pastille", x: xa, y: yS - hp, w: e, h: hp, fond: "primaire" }),
      D({ id: "d_pilD", genre: "pastille", x: xb - e, y: yS - hp, w: e, h: hp, fond: "primaire" }),
      dessin("d_cintre", f, (xa + xb) / 2, yS - hp - (w / 2) * A(f), w, "forme:demi", "primaire"),
      dessin("d_vide", f, (xa + xb) / 2, yS - hp - ((w - 2 * e) / 2) * A(f) + 0.001 * a, w - 2 * e, "forme:demi", "fond"),
      D({ id: "d_cle", genre: "pastille", x: (xa + xb) / 2 - 0.008 * u, y: yS - hp - (w / 2) * A(f) - 0.004 * a, w: 0.016 * u, h: 0.03 * a, fond: "accent" }),
    )
    return els
  },
}

// ── 176. Dégriffe ────────────────────────────────────────────────────────────
// Le Black Friday : un noir franc, une grande étiquette de prix percée dans le coin, des prix barrés en tête.
const degriffe: Theme = {
  id: "degriffe", nom: "Dégriffe", ambiance: "De saison",
  description: "Le Black Friday : un noir franc, une grande étiquette de prix jaune percée dans le coin, des traits de prix barrés en tête.",
  pourQui: "Boutiques, magasins de quartier, concept stores, restaurants et bars : les promotions de fin novembre et les soldes",
  palette: { fond: "#111111", surface: "#262626", texte: "#FFFFFF", primaire: "#FFE14D", accent: "#FF4D4D", discret: "#BDBDBD" },
  polices: { titre: "anton", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.032, "primaire", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.104, "texte", { majuscules: true, interligne: 0.92 }),
    titre: ST("titre", 0.078, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.046, "primaire", { majuscules: true }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'étiquette : un rectangle jaune penché, son œillet, sa ficelle.
    const w = 0.13 * u, h = 0.16 * a, x = X(f, 0.94) - w, y = y1 - h - 0.02 * a
    els.push(
      D({ id: "d_etq", genre: "pastille", x, y, w, h, fond: "primaire", rayon: 0.012 * u, rotation: -12 }),
      rond("d_oeil", f, x + w / 2, y + 0.025 * a, 0.012 * u, { fond: "fond" }),
      D({ id: "d_fic", genre: "trait", x: x + w / 2 - 0.001 * u, y: y - 0.05 * a, w: 0.002 * u, h: 0.07 * a, fond: "discret", rotation: 20 }),
    )
    // Les prix barrés, en tête : trois traits gris, chacun barré de rouge (absents avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) {
      const xs = X(f, 0.06 + k * 0.13), yy = y0 + 0.04 * a, ww = 0.09 * u
      els.push(
        D({ id: `d_px${k}`, genre: "pastille", x: xs, y: yy, w: ww, h: 0.018 * a, fond: "discret", opacite: 0.55, rayon: 0.003 * u }),
        D({ id: `d_ba${k}`, genre: "trait", x: xs - 0.005 * u, y: yy + 0.008 * a, w: ww + 0.01 * u, h: 0.004 * a, fond: "accent", rotation: -8 }),
      )
    }
    return els
  },
}

export const THEMES_FETES: readonly Theme[] = [galette, chandeleur, muguet, tendresse, cravate, rentree, patrimoine, degriffe]
