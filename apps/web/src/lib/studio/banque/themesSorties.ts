// themesSorties.ts — la collection « Sorties » : huit styles de loisirs en famille (v766).
//
// Les lieux où l'on sort le mercredi et le week-end : le chapiteau du cirque, l'aquarium, la salle d'escalade, le
// parc de trampolines, l'accrobranche, la ferme pédagogique, la base de canoë-kayak, la ludothèque. Mêmes règles que
// themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la
// réserve, jamais sur la photo ; aucun sinus ni cosinus. Titres en Cormorant ou DM Serif italique : ils gardent le
// corps des noms longs quand le programme se pose en colonnes sur l'écran 16:9 (v762). Module PUR.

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

// ── 201. Chapiteau ───────────────────────────────────────────────────────────
// Le cirque : un bleu de piste, le chapiteau rayé rouge et blanc au pied, son fanion, des étoiles.
const chapiteau: Theme = {
  id: "chapiteau", nom: "Chapiteau", ambiance: "Festif",
  description: "Le cirque : un bleu de piste profond, le chapiteau rayé rouge et blanc au pied avec son fanion, des étoiles dorées en tête.",
  pourQui: "Cirques et écoles de cirque, spectacles de rue, festivals jeune public, arbres de Noël, fêtes de quartier",
  palette: { fond: "#13234A", surface: "#1E3366", texte: "#FFF7EC", primaire: "#FFD166", accent: "#FF8C82", discret: "#C9D2E8" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La toile : six bandes verticales alternées sous un toit en demi-disque, l'entrée sombre, le mât et le fanion.
    const w = 0.26 * u, x0 = X(f, 0.96) - w, hM = 0.1 * a, yB = y1, n = 6, l = w / n
    for (let k = 0; k < n; k++) els.push(D({ id: `d_bd${k}`, genre: "pastille", x: x0 + k * l, y: yB - hM, w: l, h: hM, fond: k % 2 ? "texte" : "accent" }))
    els.push(
      dessin("d_toit", f, x0 + w / 2, yB - hM - (w / 2) * A(f), w, "forme:demi", "accent"),
      dessin("d_entree", f, x0 + w / 2, yB - 0.06 * a, 0.08 * u, "forme:demi", "fond"),
      D({ id: "d_mat", genre: "trait", x: x0 + w / 2 - 0.0015 * u, y: yB - hM - (w / 2) * A(f) - 0.05 * a, w: 0.003 * u, h: 0.06 * a, fond: "primaire" }),
      D({ id: "d_fanion", genre: "pastille", x: x0 + w / 2, y: yB - hM - (w / 2) * A(f) - 0.05 * a, w: 0.03 * u, h: 0.016 * a, fond: "primaire" }),
    )
    // Des étoiles en tête (absentes avec une photo).
    if (!c.photo) for (let k = 0; k < 4; k++) els.push(dessin(`d_et${k}`, f, X(f, 0.07 + k * 0.045), bornes(c, 0).y0 + (0.035 + (k % 2) * 0.016) * a, (0.024 - (k % 2) * 0.006) * u, "picto:etoile", "primaire"))
    return els
  },
}

// ── 202. Aquarium ────────────────────────────────────────────────────────────
// L'aquarium : un bleu lagon, des poissons en losange et queue au pied, des algues, des bulles qui montent.
const aquarium: Theme = {
  id: "aquarium", nom: "Aquarium", ambiance: "Minimal",
  description: "L'aquarium : un bleu lagon clair, trois poissons colorés au pied, des algues qui ondulent, des bulles qui montent.",
  pourQui: "Aquariums et centres de la mer, animaleries aquariophiles, sorties scolaires, musées de sciences",
  palette: { fond: "#E3F4F7", surface: "#FFFFFF", texte: "#0F2F3A", primaire: "#0A6A80", accent: "#C2410C", discret: "#3F5C64" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les algues : de longues pastilles arrondies, un peu penchées.
    const algues: [number, number, number][] = [[0.66, 0.16, 8], [0.69, 0.11, -10], [0.96, 0.14, -6]]
    algues.forEach(([x, h, r], k) => els.push(D({ id: `d_al${k}`, genre: "pastille", x: X(f, x), y: y1 - h * a, w: 0.016 * u, h: h * a, fond: "primaire", rayon: 0.008 * u, rotation: r, opacite: 0.6 })))
    // Trois poissons : un corps en losange, une queue en losange plus petit, un œil.
    const poissons: [number, number, number, "accent" | "primaire"][] = [[0.8, 0.06, 0.06, "accent"], [0.88, 0.14, 0.045, "primaire"], [0.76, 0.17, 0.035, "accent"]]
    poissons.forEach(([x, dy, s, role], k) => {
      const cx = X(f, x), cy = y1 - dy * a
      els.push(
        losange(`d_po${k}`, f, cx, cy, s * u, role),
        losange(`d_qu${k}`, f, cx + s * u * 0.62, cy, s * u * 0.5, role),
        rond(`d_oe${k}`, f, cx - s * u * 0.2, cy - 0.004 * a, s * u * 0.08, { fond: "surface" }),
      )
    })
    // Des bulles en tête (absentes avec une photo).
    if (!c.photo) for (let k = 0; k < 5; k++) els.push(rond(`d_bu${k}`, f, X(f, 0.07 + k * 0.035), bornes(c, 0).y0 + (0.05 - (k % 3) * 0.012) * a, (0.006 + (k % 2) * 0.004) * u, { fond: "surface", bordure: "primaire", epaisseur: 0.002 * u }))
    return els
  },
}

// ── 203. Prises ──────────────────────────────────────────────────────────────
// La salle d'escalade : un gris béton chaud, un pan de mur couvert de prises colorées dans le coin, une corde.
const prises: Theme = {
  id: "prises", nom: "Prises", ambiance: "Brut",
  description: "La salle d'escalade : un gris béton chaud, un pan de mur incliné constellé de prises de couleur dans le coin, la corde qui pend.",
  pourQui: "Salles d'escalade et de bloc, clubs de grimpe, falaises équipées, magasins de montagne",
  palette: { fond: "#E6E2DC", surface: "#F6F4F0", texte: "#1F1D1A", primaire: "#2E5C8A", accent: "#C23B22", discret: "#4E4A44" },
  polices: { titre: "dmserif-i", corps: "dmsans", accent: "dmserif-i" },
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le pan : un panneau clair penché, ses prises en ronds et en losanges de couleurs.
    const w = 0.24 * u, h = 0.26 * a, x = X(f, 0.97) - w, y = y1 - h
    els.push(D({ id: "d_pan", genre: "pastille", x, y, w, h, fond: "surface", rayon: 0.006 * u, rotation: -6 }))
    const pr: [number, number, number, "primaire" | "accent" | "discret"][] = [[0.2, 0.15, 0.018, "accent"], [0.62, 0.22, 0.014, "primaire"], [0.4, 0.4, 0.02, "primaire"], [0.78, 0.48, 0.016, "accent"], [0.25, 0.62, 0.015, "discret"], [0.58, 0.72, 0.02, "accent"], [0.36, 0.88, 0.016, "primaire"]]
    pr.forEach(([tx, ty, r, role], k) => els.push(k % 2 ? losange(`d_pr${k}`, f, x + tx * w, y + ty * h, r * 2.2 * u, role) : rond(`d_pr${k}`, f, x + tx * w, y + ty * h, r * u, { fond: role })))
    // La corde, qui pend du haut du pan.
    els.push(D({ id: "d_corde", genre: "trait", x: x - 0.025 * u, y, w: 0.004 * u, h: h * 0.9, fond: "accent", rotation: 4 }))
    // En tête, un mousqueton et sa dégaine (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(
        D({ id: "d_mq", genre: "cadre", x: X(f, 0.07), y: y0 + 0.025 * a, w: 0.028 * u, h: 0.05 * a, rayon: 0.014 * u, fond: "fond", bordure: "primaire", epaisseur: 0.004 * u }),
        D({ id: "d_deg", genre: "pastille", x: X(f, 0.07) + 0.035 * u, y: y0 + 0.042 * a, w: 0.06 * u, h: 0.012 * a, fond: "accent", rayon: 0.006 * u }),
      )
    }
    return els
  },
}

// ── 204. Trampoline ──────────────────────────────────────────────────────────
// Le parc de trampolines : un jaune vif, la toile tendue vue de biais et ses ressorts, une balle en l'air.
const trampoline: Theme = {
  id: "trampoline", nom: "Trampoline", ambiance: "Festif",
  description: "Le parc de trampolines : un jaune soleil, une toile tendue vue de biais avec ses ressorts et ses pieds, une balle qui rebondit.",
  pourQui: "Parcs de trampolines, salles de jeux pour enfants, anniversaires sportifs, centres de loisirs",
  palette: { fond: "#FFF3C4", surface: "#FFFFFF", texte: "#2A2110", primaire: "#1F4FA0", accent: "#C0262D", discret: "#5A4A22" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "caveat" },
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La toile : un ovale aplati sombre cerclé de bleu, des ressorts en petits traits, quatre pieds.
    const cx = X(f, 0.82), w = 0.28 * u, h = 0.05 * a, y = y1 - 0.06 * a
    els.push(D({ id: "d_toile", genre: "cadre", x: cx - w / 2, y, w, h, rayon: w / 2, fond: "texte", bordure: "primaire", epaisseur: 0.006 * u }))
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_pied${k}`, genre: "trait", x: cx - w * 0.4 + k * w * 0.27, y: y + h / 2, w: 0.004 * u, h: 0.06 * a, fond: "primaire" }))
    // La balle en l'air, au-dessus de la toile, et sa trace pointillée.
    els.push(rond("d_balle", f, cx + 0.03 * u, y - 0.12 * a, 0.022 * u, { fond: "accent" }))
    for (let k = 0; k < 3; k++) els.push(rond(`d_tr${k}`, f, cx + (0.02 - k * 0.02) * u, y - (0.08 - k * 0.025) * a, 0.005 * u, { fond: "discret", opacite: 0.5 }))
    // En tête, des traits de mouvement (absents avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) els.push(D({ id: `d_mv${k}`, genre: "pastille", x: X(f, 0.07), y: bornes(c, 0).y0 + (0.03 + k * 0.016) * a, w: (0.08 - k * 0.02) * u, h: 0.007 * a, fond: k === 1 ? "accent" : "primaire", rayon: 0.0035 * u }))
    return els
  },
}

// ── 205. Canopée ─────────────────────────────────────────────────────────────
// L'accrobranche : un vert de sous-bois, deux troncs reliés par un pont de singe dans le coin, des feuilles.
const canopee: Theme = {
  id: "canopee", nom: "Canopée", ambiance: "Chaleureux",
  description: "L'accrobranche : un vert de sous-bois profond, deux troncs reliés par un pont de cordes dans le coin, une tyrolienne, des feuilles.",
  pourQui: "Parcs accrobranche, tyroliennes, parcs de loisirs en forêt, centres de plein air, sorties de groupe",
  palette: { fond: "#173A2A", surface: "#245038", texte: "#F2F6EE", primaire: "#F2C14E", accent: "#9ED36A", discret: "#C4D4C2" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Deux troncs, une plateforme sur chacun, le pont de cordes entre les deux (deux câbles, des planches).
    const xa = X(f, 0.66), xb = X(f, 0.92), yP = y1 - 0.16 * a, e = 0.024 * u
    for (const [k, x] of [xa, xb].entries()) els.push(
      D({ id: `d_tr${k}`, genre: "pastille", x: x - e / 2, y: yP - 0.08 * a, w: e, h: y1 - yP + 0.08 * a, fond: "surface" }),
      D({ id: `d_pf${k}`, genre: "pastille", x: x - 0.03 * u, y: yP, w: 0.06 * u, h: 0.01 * a, fond: "primaire", rayon: 0.002 * u }),
    )
    els.push(
      D({ id: "d_cab1", genre: "trait", x: xa, y: yP - 0.03 * a, w: xb - xa, h: 0.002 * a, fond: "discret" }),
      D({ id: "d_cab2", genre: "trait", x: xa, y: yP + 0.012 * a, w: xb - xa, h: 0.002 * a, fond: "discret" }),
    )
    for (let k = 1; k < 7; k++) els.push(D({ id: `d_pl${k}`, genre: "pastille", x: xa + (xb - xa) * k / 7 - 0.006 * u, y: yP + 0.006 * a, w: 0.012 * u, h: 0.012 * a, fond: "primaire" }))
    // Des feuilles sur les troncs.
    const fe: [number, number, number][] = [[0.64, -0.26, -20], [0.69, -0.28, 25], [0.9, -0.27, -30], [0.95, -0.25, 20]]
    fe.forEach(([x, dy, r], k) => els.push(dessin(`d_fe${k}`, f, X(f, x), y1 + dy * a, 0.05 * u, "picto:feuille", "accent", { rotation: r })))
    // En tête, la tyrolienne : un câble en biais et sa poulie (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(
        D({ id: "d_tyro", genre: "trait", x: X(f, 0.05), y: y0 + 0.045 * a, w: 0.2 * u, h: 0.003 * a, fond: "discret", rotation: 8 }),
        rond("d_poulie", f, X(f, 0.12), y0 + 0.042 * a, 0.012 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 206. Basse-cour ──────────────────────────────────────────────────────────
// La ferme pédagogique : un vert pomme, la grange rouge au toit en pointe dans le coin, sa porte en croix, la clôture.
const bassecour: Theme = {
  id: "bassecour", nom: "Basse-cour", ambiance: "Chaleureux",
  description: "La ferme pédagogique : un vert pomme tendre, la grange rouge dans le coin avec sa porte en croix, la clôture de bois, le soleil.",
  pourQui: "Fermes pédagogiques, mini-fermes, centres équestres pour enfants, cueillettes à la ferme, sorties scolaires",
  palette: { fond: "#EEF6DE", surface: "#FFFFFF", texte: "#22301A", primaire: "#A3271F", accent: "#2F6A2A", discret: "#4D5A41" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "caveat" },
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La grange : un corps rouge, un toit en losange tronqué, la porte blanche en croix.
    const w = 0.16 * u, h = 0.12 * a, cx = X(f, 0.86), x = cx - w / 2, y = y1 - h
    els.push(
      losange("d_toit", f, cx, y, w * 1.05, "primaire"),
      D({ id: "d_grange", genre: "pastille", x, y, w, h, fond: "primaire" }),
      D({ id: "d_porte", genre: "cadre", x: cx - w * 0.22, y: y + h * 0.35, w: w * 0.44, h: h * 0.65, fond: "primaire", bordure: "surface", epaisseur: 0.004 * u }),
      D({ id: "d_px1", genre: "trait", x: cx - w * 0.26, y: y + h * 0.67, w: w * 0.52, h: 0.004 * a, fond: "surface", rotation: 38 }),
      D({ id: "d_px2", genre: "trait", x: cx - w * 0.26, y: y + h * 0.67, w: w * 0.52, h: 0.004 * a, fond: "surface", rotation: -38 }),
      rond("d_lucarne", f, cx, y - 0.01 * a, 0.014 * u, { fond: "surface" }),
    )
    // La clôture, à gauche de la grange : des piquets et deux lisses.
    const xc = X(f, 0.6), l = x - xc - 0.01 * u
    for (let k = 0; k < 5; k++) els.push(D({ id: `d_pq${k}`, genre: "pastille", x: xc + k * l / 4.4, y: y1 - 0.06 * a, w: 0.008 * u, h: 0.06 * a, fond: "discret", rayon: 0.002 * u }))
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_li${k}`, genre: "pastille", x: xc, y: y1 - (0.045 - k * 0.022) * a, w: l, h: 0.005 * a, fond: "discret" }))
    // Le soleil en tête (absent avec une photo).
    if (!c.photo) els.push(dessin("d_soleil", f, X(f, 0.1), bornes(c, 0).y0 + 0.05 * a, 0.06 * u, "picto:soleil", "primaire"))
    return els
  },
}

// ── 207. Pagaie ──────────────────────────────────────────────────────────────
// La base de canoë-kayak : un vert d'eau, un kayak de biais au pied, deux pagaies croisées, des vaguelettes.
const pagaie: Theme = {
  id: "pagaie", nom: "Pagaie", ambiance: "Minimal",
  description: "La rivière : un vert d'eau frais, un kayak orange de biais au pied, deux pagaies croisées, des vaguelettes en tête.",
  pourQui: "Bases de canoë-kayak, loueurs de paddle et de barques, descentes de rivière, campings au bord de l'eau",
  palette: { fond: "#E2F2EC", surface: "#FFFFFF", texte: "#10302A", primaire: "#0F6455", accent: "#B4460F", discret: "#3E5A53" },
  polices: { titre: "dmserif-i", corps: "dmsans", accent: "dmserif-i" },
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le kayak : une longue pastille orange penchée, son hiloire sombre.
    const cx = X(f, 0.8), w = 0.3 * u
    els.push(
      D({ id: "d_kayak", genre: "pastille", x: cx - w / 2, y: y1 - 0.06 * a, w, h: 0.035 * a, fond: "accent", rayon: 0.0175 * a / A(f), rotation: -10 }),
      D({ id: "d_hiloire", genre: "pastille", x: cx - 0.035 * u, y: y1 - 0.055 * a, w: 0.07 * u, h: 0.016 * a, fond: "texte", rayon: 0.008 * a / A(f), rotation: -10 }),
    )
    // Deux pagaies croisées au-dessus : un manche, une pale à chaque bout.
    for (const [k, r] of [40, -40].entries()) {
      const yC = y1 - 0.17 * a, l = 0.22 * u
      els.push(D({ id: `d_ma${k}`, genre: "trait", x: cx - l / 2, y: yC, w: l, h: 0.004 * a, fond: "primaire", rotation: r }))
    }
    for (const [k, [dx, dy]] of ([[-0.08, -0.07], [0.08, 0.07], [0.08, -0.07], [-0.08, 0.07]] as [number, number][]).entries()) els.push(losange(`d_pa${k}`, f, cx + dx * u, y1 - 0.17 * a + dy * a * 0.9, 0.035 * u, "primaire"))
    // En tête, des vaguelettes (absentes avec une photo).
    if (!c.photo) for (let k = 0; k < 2; k++) els.push(dessin(`d_va${k}`, f, X(f, 0.12), bornes(c, 0).y0 + (0.03 + k * 0.02) * a, 0.14 * u, "vague:3", "primaire", { opacite: k ? 0.5 : 0.8 }))
    return els
  },
}

// ── 208. Dés ─────────────────────────────────────────────────────────────────
// La ludothèque : un violet de tapis de jeu, deux dés rouges et blancs dans le coin, des pions, une carte.
const des: Theme = {
  id: "des", nom: "Dés", ambiance: "Festif",
  description: "Les jeux de société : un violet de tapis de jeu, deux dés en relief dans le coin, des pions de couleur, une carte retournée.",
  pourQui: "Ludothèques, bars à jeux de société, boutiques de jeux, soirées jeux en famille, clubs de jeu de rôle",
  palette: { fond: "#2B1E4A", surface: "#3C2B66", texte: "#F7F2FF", primaire: "#FFD166", accent: "#FF8FA3", discret: "#D2C8E8" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Deux dés : un carré arrondi clair, ses points (cinq sur l'un, trois sur l'autre), penchés différemment.
    const faces: [number, number, number, number, [number, number][]][] = [
      [0.84, 0.03, 0.1, -12, [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]],
      [0.68, 0.02, 0.075, 14, [[-1, -1], [0, 0], [1, 1]]],
    ]
    faces.forEach(([x, dy, s, r, pts], k) => {
      const w = s * u, h = w * A(f), cx = X(f, x), cy = y1 - dy * a - h / 2
      els.push(D({ id: `d_de${k}`, genre: "pastille", x: cx - w / 2, y: cy - h / 2, w, h, fond: "texte", rayon: w * 0.18, rotation: r }))
      pts.forEach(([px, py], i) => els.push(rond(`d_pt${k}_${i}`, f, cx + px * w * 0.27, cy + py * h * 0.27, w * 0.08, { fond: k ? "fond" : "accent" })))
    })
    // Une carte retournée derrière, à droite.
    els.push(D({ id: "d_carte", genre: "cadre", x: X(f, 0.95) - 0.06 * u, y: y1 - 0.2 * a, w: 0.06 * u, h: 0.09 * a, rayon: 0.006 * u, fond: "surface", bordure: "primaire", epaisseur: 0.003 * u, rotation: 10 }))
    // En tête, trois pions (absents avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) {
      const x = X(f, 0.07 + k * 0.04), y0 = bornes(c, 0).y0
      els.push(
        rond(`d_tp${k}`, f, x, y0 + 0.03 * a, 0.009 * u, { fond: k === 1 ? "accent" : "primaire" }),
        dessin(`d_cp${k}`, f, x, y0 + 0.058 * a, 0.03 * u, "forme:demi", k === 1 ? "accent" : "primaire"),
      )
    }
    return els
  },
}

export const THEMES_SORTIES: readonly Theme[] = [chapiteau, aquarium, prises, trampoline, canopee, bassecour, pagaie, des]
