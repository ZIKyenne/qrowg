// themesComptoirDeBar.ts — la collection « Comptoir de bar » : huit styles de plus pour les bars (v762).
//
// Les bars d'abord : huit façons d'être un bar que la banque ne dessinait pas encore. Le shaker du mixologue, la
// ligne de toits du bar panoramique, la pile de sous-bocks du bar à bières, le comptoir de zinc et ses tabourets du
// bar-tabac, la planche de l'apéro, les boules de la pétanque, le baby-foot, les agrumes pressés du bar à jus. Mêmes
// règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les
// coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus. Titres tenus à 0,09 au plus : le programme garde
// ses colonnes sur l'écran 16:9. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 185. Shaker ──────────────────────────────────────────────────────────────
// La mixologie : un bleu nuit, un shaker chromé dans le coin, sa passoire, des zestes et des glaçons.
const shaker: Theme = {
  id: "shaker", nom: "Shaker", ambiance: "Élégant",
  description: "La mixologie : un bleu nuit profond, un shaker chromé dans le coin, sa passoire et son bouchon, des glaçons et un zeste.",
  pourQui: "Bars de mixologie, bartenders, ateliers de création de boissons, cartes de signatures maison",
  palette: { fond: "#0E1A30", surface: "#1C2C45", texte: "#F3F6FA", primaire: "#C9D6E6", accent: "#F2B33D", discret: "#A9B6C8" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.09, "texte", { interligne: 0.98, poids: 600 }),
    titre: ST("titre", 0.056, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "accent", { poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "accent" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le shaker : un corps évasé (deux pastilles), une passoire, un bouchon, un reflet.
    const cx = X(f, 0.88), w = 0.09 * u, hC = 0.17 * a, yB = y1 - 0.01 * a
    els.push(
      D({ id: "d_corps", genre: "pastille", x: cx - w / 2, y: yB - hC, w, h: hC, fond: "primaire", rayon: 0.012 * u }),
      D({ id: "d_bague", genre: "pastille", x: cx - w * 0.56, y: yB - hC - 0.012 * a, w: w * 1.12, h: 0.016 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_passoire", genre: "pastille", x: cx - w * 0.38, y: yB - hC - 0.05 * a, w: w * 0.76, h: 0.04 * a, fond: "primaire", rayon: 0.01 * u }),
      D({ id: "d_bouchon", genre: "pastille", x: cx - w * 0.18, y: yB - hC - 0.072 * a, w: w * 0.36, h: 0.024 * a, fond: "discret", rayon: 0.008 * u }),
      D({ id: "d_reflet", genre: "trait", x: cx - w * 0.28, y: yB - hC + 0.02 * a, w: 0.006 * u, h: hC - 0.04 * a, fond: "fond", opacite: 0.35 }),
    )
    // Des glaçons au pied, à gauche du shaker, et un zeste d'orange.
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_gl${k}`, genre: "cadre", x: cx - w / 2 - (0.07 + k * 0.045) * u, y: yB - (0.035 + (k % 2) * 0.012) * a, w: 0.034 * u, h: 0.034 * u * A(f), rayon: 0.006 * u, fond: "surface", bordure: "discret", epaisseur: 0.0015 * u, rotation: k * 12 - 10 }))
    els.push(dessin("d_zeste", f, cx - w / 2 - 0.2 * u, yB - 0.03 * a, 0.05 * u, "forme:demi", "accent", { rotation: -20 }))
    // Trois étoiles en tête (absentes avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) els.push(dessin(`d_et${k}`, f, X(f, 0.07 + k * 0.05), bornes(c, 0).y0 + (0.035 + (k % 2) * 0.015) * a, (0.022 - k * 0.004) * u, "forme:etincelle", "accent"))
    return els
  },
}

// ── 186. Skyline ─────────────────────────────────────────────────────────────
// Le bar panoramique : un crépuscule violet, la ligne des toits au pied, des fenêtres allumées, la lune.
const skyline: Theme = {
  id: "skyline", nom: "Skyline", ambiance: "Festif",
  description: "Le bar tout en haut : un crépuscule violet, la ligne des toits de la ville au pied, ses fenêtres allumées, un croissant de lune.",
  pourQui: "Bars panoramiques, toits-terrasses, skybars d'hôtel, afterworks en hauteur, soirées en ville",
  palette: { fond: "#2A1747", surface: "#3D2463", texte: "#FFF1F6", primaire: "#FFB86B", accent: "#FF7BAC", discret: "#D9C7EA" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.032, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { interligne: 0.96, poids: 600 }),
    titre: ST("titre", 0.062, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La ligne des toits, à droite : des immeubles de hauteurs variées, quelques fenêtres allumées.
    const hauts = [0.08, 0.13, 0.1, 0.17, 0.09, 0.12], x0 = X(f, 0.6), l = X(f, 1) - x0, pas = l / hauts.length, yS = y1 + 0.02 * a
    hauts.forEach((h, k) => {
      const x = x0 + k * pas, hh = h * a
      els.push(D({ id: `d_im${k}`, genre: "pastille", x, y: yS - hh, w: pas - 0.004 * u, h: hh, fond: "surface" }))
      for (let r = 0; r < Math.floor(h / 0.04); r++) if ((k + r) % 2 === 0) els.push(D({ id: `d_fe${k}_${r}`, genre: "pastille", x: x + pas * 0.3, y: yS - hh + (0.02 + r * 0.035) * a, w: pas * 0.3, h: 0.014 * a, fond: "primaire", opacite: 0.85 }))
    })
    els.push(D({ id: "d_antenne", genre: "trait", x: x0 + 3.5 * pas - 0.002 * u, y: yS - 0.21 * a, w: 0.003 * u, h: 0.04 * a, fond: "surface" }))
    // La lune et des étoiles en tête (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(dessin("d_lune", f, X(f, 0.09), y0 + 0.045 * a, 0.05 * u, "picto:lune", "primaire"))
      for (let k = 0; k < 3; k++) els.push(dessin(`d_st${k}`, f, X(f, 0.17 + k * 0.05), y0 + (0.03 + (k % 2) * 0.02) * a, 0.016 * u, "forme:etincelle", "discret"))
    }
    return els
  },
}

// ── 187. Sous-bock ───────────────────────────────────────────────────────────
// Le bar à bières : un vert de houblon, une pile de sous-bocks ronds dans le coin, leurs bords dentelés.
const sousbock: Theme = {
  id: "sousbock", nom: "Sous-bock", ambiance: "Rétro",
  description: "Le bar à bières : un vert houblon franc, des sous-bocks ronds éparpillés dans le coin, cerclés et frappés d'une étoile.",
  pourQui: "Bars à bières, bars de quartier, tireuses et pressions, soirées dégustation, salles de concert",
  palette: { fond: "#1F3B2C", surface: "#2C5240", texte: "#FFF6E0", primaire: "#F5C451", accent: "#F28C4B", discret: "#CFDCCB" },
  polices: { titre: "archivo", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.032, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.082, "texte", { majuscules: true, interligne: 0.94 }),
    titre: ST("titre", 0.05, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Trois sous-bocks qui se chevauchent : un disque, un cercle intérieur, une étoile au centre.
    const bocks: [number, number, number, "primaire" | "accent" | "discret"][] = [[0.8, 0.12, 0.07, "accent"], [0.9, 0.05, 0.08, "primaire"], [0.7, 0.04, 0.06, "discret"]]
    bocks.forEach(([x, dy, r, role], k) => {
      const cx = X(f, x), cy = y1 - dy * a - r * u * A(f) * 0.3
      els.push(
        rond(`d_sb${k}`, f, cx, cy, r * u, { fond: role }),
        rond(`d_in${k}`, f, cx, cy, r * u * 0.78, { fond: role, bordure: "fond", epaisseur: 0.003 * u }),
        dessin(`d_es${k}`, f, cx, cy, r * u * 0.8, "picto:etoile", "fond", { opacite: 0.8 }),
      )
    })
    // En tête, une rangée de bulles qui montent (absente avec une photo).
    if (!c.photo) for (let k = 0; k < 5; k++) els.push(rond(`d_bu${k}`, f, X(f, 0.07 + k * 0.04), bornes(c, 0).y0 + (0.05 - (k % 3) * 0.012) * a, (0.007 + (k % 2) * 0.004) * u, { fond: "fond", bordure: "primaire", epaisseur: 0.002 * u }))
    return els
  },
}

// ── 188. Zinc ────────────────────────────────────────────────────────────────
// Le bar-tabac : un gris zinc, le comptoir et ses tabourets au pied, le losange rouge de la carotte en tête.
const zinc: Theme = {
  id: "zinc", nom: "Zinc", ambiance: "Rétro",
  description: "Le café du coin : un gris zinc patiné, le comptoir et trois tabourets au pied, le losange rouge du bar-tabac en tête.",
  pourQui: "Bars-tabacs, cafés-PMU, cafés de village, bars de gare, cafés du commerce, comptoirs de quartier",
  palette: { fond: "#D9DDE0", surface: "#F2F3F4", texte: "#1B1F23", primaire: "#2E3A44", accent: "#B3261E", discret: "#434C55" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.086, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.052, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le comptoir : un plateau de zinc (un liseré clair dessus), son bandeau, à droite.
    const x0 = X(f, 0.6), x1 = X(f, 0.97), yC = y1 - 0.1 * a
    els.push(
      D({ id: "d_plateau", genre: "pastille", x: x0, y: yC, w: x1 - x0, h: 0.016 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_lisere", genre: "trait", x: x0 + 0.01 * u, y: yC + 0.003 * a, w: x1 - x0 - 0.02 * u, h: 0.003 * a, fond: "surface", opacite: 0.7 }),
      D({ id: "d_bandeau", genre: "pastille", x: x0 + 0.02 * u, y: yC + 0.016 * a, w: x1 - x0 - 0.04 * u, h: 0.03 * a, fond: "discret", opacite: 0.35 }),
    )
    // Trois tabourets : une assise ronde, un pied, un repose-pied.
    for (let k = 0; k < 3; k++) {
      const cx = x0 + (x1 - x0) * (0.2 + k * 0.3)
      els.push(
        D({ id: `d_as${k}`, genre: "pastille", x: cx - 0.03 * u, y: yC + 0.055 * a, w: 0.06 * u, h: 0.012 * a, fond: "accent", rayon: 0.006 * u }),
        D({ id: `d_pi${k}`, genre: "trait", x: cx - 0.002 * u, y: yC + 0.067 * a, w: 0.004 * u, h: 0.05 * a, fond: "primaire" }),
        D({ id: `d_rp${k}`, genre: "trait", x: cx - 0.018 * u, y: yC + 0.095 * a, w: 0.036 * u, h: 0.003 * a, fond: "primaire" }),
      )
    }
    // Le losange rouge du tabac, en tête (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(
        losange("d_carotte", f, X(f, 0.09), y0 + 0.05 * a, 0.06 * u, "accent"),
        D({ id: "d_filet", genre: "trait", x: X(f, 0.09) - 0.02 * u, y: y0 + 0.05 * a - 0.0015 * a, w: 0.04 * u, h: 0.003 * a, fond: "surface" }),
      )
    }
    return els
  },
}

// ── 189. Planche ─────────────────────────────────────────────────────────────
// L'apéro : un bleu ardoise, une planche de bois à poignée dans le coin, fromages en triangles et olives.
const planche: Theme = {
  id: "planche", nom: "Planche", ambiance: "Chaleureux",
  description: "L'apéro à partager : un bleu ardoise, une planche de bois à poignée dans le coin, des triangles de fromage, des olives, un brin de romarin.",
  pourQui: "Bars à planches, apéros et afterworks, tapas à la française, cavistes à grignoter, terrasses du soir",
  palette: { fond: "#26323D", surface: "#384757", texte: "#F7F1E6", primaire: "#E0A15A", accent: "#A9C97A", discret: "#C9CFD5" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.086, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.052, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.062, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La planche : un rectangle arrondi couleur bois, sa poignée percée, posé de biais.
    const w = 0.26 * u, h = 0.1 * a, x = X(f, 0.93) - w, y = y1 - h - 0.02 * a
    els.push(
      D({ id: "d_planche", genre: "pastille", x, y, w, h, fond: "primaire", rayon: 0.014 * u, rotation: -6 }),
      D({ id: "d_poignee", genre: "pastille", x: x + w - 0.01 * u, y: y + h * 0.3, w: 0.06 * u, h: h * 0.4, fond: "primaire", rayon: 0.02 * u, rotation: -6 }),
      rond("d_trou", f, x + w + 0.032 * u, y + h * 0.48, 0.008 * u, { fond: "fond" }),
    )
    // Deux triangles de fromage, des olives, un brin.
    els.push(
      dessin("d_fro1", f, x + w * 0.22, y + h * 0.45, 0.07 * u, "forme:demi", "texte", { rotation: 200 }),
      dessin("d_fro2", f, x + w * 0.42, y + h * 0.5, 0.06 * u, "forme:demi", "texte", { rotation: 160 }),
    )
    for (let k = 0; k < 4; k++) els.push(rond(`d_ol${k}`, f, x + w * (0.62 + (k % 2) * 0.1), y + h * (0.35 + Math.floor(k / 2) * 0.32), 0.012 * u, { fond: "accent" }))
    els.push(dessin("d_romarin", f, x + w * 0.85, y + h * 0.55, 0.05 * u, "picto:feuille", "accent", { rotation: 30 }))
    // En tête, trois olives sur une pique (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, xp = X(f, 0.07)
      els.push(D({ id: "d_pique", genre: "trait", x: xp, y: y0 + 0.045 * a, w: 0.14 * u, h: 0.003 * a, fond: "discret" }))
      for (let k = 0; k < 3; k++) els.push(rond(`d_po${k}`, f, xp + (0.03 + k * 0.035) * u, y0 + 0.046 * a, 0.012 * u, { fond: "accent" }))
    }
    return els
  },
}

// ── 190. Pétanque ────────────────────────────────────────────────────────────
// La pétanque : un sable de boulodrome, trois boules et le cochonnet au pied, le cercle tracé au sol.
const petanque: Theme = {
  id: "petanque", nom: "Pétanque", ambiance: "Chaleureux",
  description: "La partie de boules : un sable de boulodrome, trois boules d'acier et le cochonnet au pied, le cercle de lancer tracé au sol.",
  pourQui: "Bars avec terrain de boules, boulodromes, clubs de pétanque, concours du dimanche, fêtes de village",
  palette: { fond: "#EADBB8", surface: "#F6EEDB", texte: "#2C2416", primaire: "#2F4858", accent: "#B0411E", discret: "#57492F" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.084, "texte", { interligne: 0.96 }),
    titre: ST("titre", 0.05, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.062, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le cercle tracé au sol, aplati par la perspective.
    const cx = X(f, 0.8), cy = y1 - 0.05 * a, rw = 0.13 * u
    els.push(D({ id: "d_cercle", genre: "cadre", x: cx - rw, y: cy - 0.03 * a, w: 2 * rw, h: 0.06 * a, rayon: rw, fond: "fond", bordure: "discret", epaisseur: 0.002 * u, opacite: 0.7 }))
    // Trois boules d'acier (un reflet chacune, deux stries), le cochonnet rouge.
    const boules: [number, number][] = [[-0.06, -0.02], [0.05, -0.035], [0.11, 0.0]]
    boules.forEach(([dx, dy], k) => {
      const bx = cx + dx * u, by = cy + dy * a, r = 0.04 * u
      els.push(
        rond(`d_bo${k}`, f, bx, by, r, { fond: "primaire" }),
        D({ id: `d_st${k}`, genre: "trait", x: bx - r * 0.8, y: by - 0.002 * a, w: r * 1.6, h: 0.002 * a, fond: "surface", opacite: 0.5 }),
        rond(`d_rf${k}`, f, bx - r * 0.35, by - r * 0.35 * A(f), r * 0.22, { fond: "surface", opacite: 0.8 }),
      )
    })
    els.push(rond("d_cochonnet", f, cx - 0.005 * u, cy + 0.02 * a, 0.012 * u, { fond: "accent" }))
    // En tête, le mètre ruban déroulé (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(D({ id: "d_metre", genre: "pastille", x: X(f, 0.07), y: y0 + 0.04 * a, w: 0.16 * u, h: 0.012 * a, fond: "accent", rayon: 0.002 * u, opacite: 0.85 }))
      for (let k = 0; k < 6; k++) els.push(D({ id: `d_gr${k}`, genre: "trait", x: X(f, 0.07) + (0.015 + k * 0.026) * u, y: y0 + 0.04 * a, w: 0.002 * u, h: 0.006 * a, fond: "surface" }))
    }
    return els
  },
}

// ── 191. Baby-foot ───────────────────────────────────────────────────────────
// Le baby-foot : un vert de terrain, la table vue du dessus dans le coin, ses barres et ses joueurs rouges et bleus.
const babyfoot: Theme = {
  id: "babyfoot", nom: "Baby-foot", ambiance: "Festif",
  description: "Le baby-foot du fond de salle : un vert de terrain, la table vue du dessus dans le coin, ses barres, ses joueurs rouges et bleus, la balle.",
  pourQui: "Bars à jeux de comptoir, bars étudiants, tournois de baby-foot, salles de pause, foyers de jeunes",
  palette: { fond: "#14532D", surface: "#1C6B3B", texte: "#F4FBF6", primaire: "#FFE066", accent: "#FF8A80", discret: "#CFE8D6" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.032, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.082, "texte", { interligne: 1, poids: 600 }),
    titre: ST("titre", 0.05, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.046, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La table : un cadre clair, la ligne médiane, le rond central.
    const w = 0.28 * u, h = 0.16 * a, x = X(f, 0.95) - w, y = y1 - h - 0.01 * a
    els.push(
      D({ id: "d_table", genre: "cadre", x, y, w, h, rayon: 0.008 * u, fond: "surface", bordure: "discret", epaisseur: 0.003 * u }),
      D({ id: "d_mediane", genre: "trait", x: x + w / 2 - 0.0015 * u, y, w: 0.003 * u, h, fond: "discret", opacite: 0.6 }),
      rond("d_rond", f, x + w / 2, y + h / 2, 0.03 * u, { fond: "surface", bordure: "discret", epaisseur: 0.002 * u, opacite: 0.6 }),
    )
    // Quatre barres verticales et leurs joueurs, rouges à gauche, jaunes à droite, la balle.
    const barres: [number, number, "accent" | "primaire"][] = [[0.18, 2, "accent"], [0.38, 3, "primaire"], [0.62, 3, "accent"], [0.82, 2, "primaire"]]
    barres.forEach(([t, n, role], b) => {
      const bx = x + w * t
      els.push(D({ id: `d_ba${b}`, genre: "trait", x: bx - 0.0015 * u, y: y - 0.015 * a, w: 0.003 * u, h: h + 0.03 * a, fond: "discret" }))
      for (let k = 0; k < n; k++) els.push(D({ id: `d_jo${b}_${k}`, genre: "pastille", x: bx - 0.008 * u, y: y + h * (k + 0.5) / n - 0.012 * a, w: 0.016 * u, h: 0.024 * a, fond: role, rayon: 0.004 * u }))
    })
    els.push(rond("d_balle", f, x + w * 0.5, y + h * 0.3, 0.008 * u, { fond: "texte" }))
    // En tête, le score à la craie : quatre bâtons et un trait barré (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 4; k++) els.push(D({ id: `d_sc${k}`, genre: "trait", x: X(f, 0.07) + k * 0.014 * u, y: y0 + 0.03 * a, w: 0.003 * u, h: 0.035 * a, fond: "discret" }))
      els.push(D({ id: "d_scb", genre: "trait", x: X(f, 0.065), y: y0 + 0.046 * a, w: 0.055 * u, h: 0.003 * a, fond: "primaire", rotation: -18 }))
    }
    return els
  },
}

// ── 192. Pressé ──────────────────────────────────────────────────────────────
// Le bar à jus : un orange vitaminé, deux demi-agrumes vus en coupe dans le coin, leurs quartiers, une paille.
const presse: Theme = {
  id: "presse", nom: "Pressé", ambiance: "Festif",
  description: "Le bar à jus : un blanc pulpe éclatant, deux demi-agrumes en coupe dans le coin avec leurs quartiers, une paille rayée.",
  pourQui: "Bars à jus et smoothies, jus frais pressés, brunchs vitaminés, salles de sport, kiosques de marché",
  palette: { fond: "#FFF6EC", surface: "#FFFFFF", texte: "#3A1F08", primaire: "#C2410C", accent: "#3F7D20", discret: "#5E4632" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.082, "texte", { interligne: 1, poids: 600 }),
    titre: ST("titre", 0.05, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.062, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Deux demi-agrumes en coupe : l'écorce, la pulpe claire, six quartiers en losanges autour du cœur.
    const fruits: [number, number, number, "primaire" | "accent"][] = [[0.83, 0.08, 0.085, "primaire"], [0.66, 0.03, 0.06, "accent"]]
    fruits.forEach(([x, dy, r, role], k) => {
      const cx = X(f, x), cy = y1 - dy * a - r * u * A(f)
      els.push(
        rond(`d_ec${k}`, f, cx, cy, r * u, { fond: role }),
        rond(`d_pu${k}`, f, cx, cy, r * u * 0.86, { fond: "surface" }),
      )
      const q: [number, number][] = [[0, -1], [0.87, -0.5], [0.87, 0.5], [0, 1], [-0.87, 0.5], [-0.87, -0.5]]
      q.forEach(([sx, sy], i) => els.push(losange(`d_q${k}_${i}`, f, cx + sx * r * u * 0.52, cy + sy * r * u * 0.52 * A(f), r * u * 0.3, role)))
      els.push(rond(`d_co${k}`, f, cx, cy, r * u * 0.1, { fond: "surface" }))
    })
    // La paille rayée, plantée derrière le grand fruit.
    const xp = X(f, 0.93)
    els.push(D({ id: "d_paille", genre: "pastille", x: xp, y: y1 - 0.3 * a, w: 0.014 * u, h: 0.16 * a, fond: "accent", rayon: 0.007 * u, rotation: 12 }))
    // En tête, des gouttes de jus (absentes avec une photo).
    if (!c.photo) for (let k = 0; k < 4; k++) els.push(rond(`d_go${k}`, f, X(f, 0.07 + k * 0.045), bornes(c, 0).y0 + (0.035 + (k % 2) * 0.015) * a, (0.01 - (k % 2) * 0.003) * u, { fond: k % 2 ? "accent" : "primaire" }))
    return els
  },
}

export const THEMES_COMPTOIR_DE_BAR: readonly Theme[] = [shaker, skyline, sousbock, zinc, planche, petanque, babyfoot, presse]
