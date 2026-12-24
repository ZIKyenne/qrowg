// themesProximite.ts — la collection « Proximité » : huit styles pour les services du quartier (v771).
//
// Ceux qu'on va voir près de chez soi : l'atelier de couture, l'encadreur, l'entreprise de ménage, le magasin de
// jouets, l'audioprothésiste, le soutien scolaire, l'agence d'assurance, l'horloger. Mêmes règles que themes.ts :
// contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve,
// jamais sur la photo ; aucun sinus ni cosinus (les aiguilles et les index du cadran sont des constantes écrites).
// Titres en Cormorant : ils gardent le corps des noms longs quand le programme se pose en colonnes sur l'écran 16:9
// (v762). Les décors porteurs restent dans le cadre : l'écran en deux efface ce qui en sort (v769). Module PUR.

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

// ── 217. Bobine ──────────────────────────────────────────────────────────────
// L'atelier de couture : un rose poudré, une bobine de fil et son aiguille au pied, trois boutons en tête.
const bobine: Theme = {
  id: "bobine", nom: "Bobine", ambiance: "Chaleureux",
  description: "L'atelier de couture : un rose poudré, une grosse bobine de fil framboise et son aiguille enfilée au pied, trois boutons cousus en tête.",
  pourQui: "Ateliers et cours de couture, couturières, tricot et crochet, boutiques de laine et de tissus",
  palette: { fond: "#F7EEF0", surface: "#FFFFFF", texte: "#2B1820", primaire: "#A1264A", accent: "#2F5E73", discret: "#5E4650" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La bobine : deux joues de bois, le fil enroulé entre elles, rayé de quelques spires claires.
    const w = 0.11 * u, hJ = 0.022 * a, hF = 0.15 * a, x = X(f, 0.95) - w, yB = y1
    els.push(D({ id: "d_fil", genre: "pastille", x: x + 0.01 * u, y: yB - hJ - hF, w: w - 0.02 * u, h: hF, fond: "primaire" }))
    for (let k = 0; k < 5; k++) els.push(D({ id: `d_spire${k}`, genre: "trait", x: x + 0.01 * u, y: yB - hJ - hF + (k + 0.5) * (hF / 5), w: w - 0.02 * u, h: 0.003 * a, fond: "surface", opacite: 0.5 }))
    els.push(
      D({ id: "d_joue0", genre: "pastille", x, y: yB - hJ, w, h: hJ, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_joue1", genre: "pastille", x, y: yB - 2 * hJ - hF, w, h: hJ, fond: "discret", rayon: 0.004 * u }),
    )
    // L'aiguille, penchée à côté de la bobine, et le fil qui ondule jusqu'à elle.
    els.push(
      D({ id: "d_aiguille", genre: "trait", x: X(f, 0.72), y: y1 - 0.17 * a, w: 0.005 * u, h: 0.16 * a, fond: "texte", rotation: 28 }),
      dessin("d_fil_libre", f, X(f, 0.79), y1 - 0.05 * a, 0.12 * u, "vague:3", "primaire"),
    )
    // En tête, trois boutons à quatre trous (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) {
        const cx = X(f, 0.08 + k * 0.045), cy = y0 + (0.04 - (k % 2) * 0.012) * a, r = (0.016 - (k % 2) * 0.004) * u, t = r * 0.35
        els.push(rond(`d_bt${k}`, f, cx, cy, r, { fond: k === 1 ? "accent" : "primaire" }))
        for (const [i, [dx, dy]] of ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).entries()) els.push(rond(`d_tr${k}_${i}`, f, cx + dx * t, cy + dy * t * A(f), r * 0.16, { fond: "fond" }))
      }
    }
    return els
  },
}

// ── 218. Moulure ─────────────────────────────────────────────────────────────
// L'encadreur : un lin clair, deux cadres dorés au pied, l'un penché derrière l'autre, une équerre en tête.
const moulure: Theme = {
  id: "moulure", nom: "Moulure", ambiance: "Élégant",
  description: "L'encadreur : un lin clair, deux cadres à moulure dorée au pied, le plus grand avec sa marie-louise et un petit paysage, une équerre en tête.",
  pourQui: "Encadreurs, doreurs, ateliers d'encadrement, galeries d'art de quartier, boutiques d'affiches",
  palette: { fond: "#F2EEE6", surface: "#FFFFFF", texte: "#221D16", primaire: "#7A5C14", accent: "#3D4F6B", discret: "#5A5246" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le petit cadre penché, derrière.
    els.push(D({ id: "d_cadre1", genre: "cadre", x: X(f, 0.7), y: y1 - 0.15 * a, w: 0.1 * u, h: 0.13 * a, fond: "surface", bordure: "discret", epaisseur: 0.01 * u, rotation: -7 }))
    // Le grand cadre : la moulure épaisse, la marie-louise blanche, l'image (un ciel, une colline, un soleil).
    const w = 0.17 * u, h = 0.21 * a, x = X(f, 0.96) - w, y = y1 - h, m = 0.012 * u, ml = 0.02 * u
    const xi = x + m + ml, yi = y + (m + ml) * A(f), wi = w - 2 * (m + ml), hi = h - 2 * (m + ml) * A(f)
    els.push(
      D({ id: "d_moulure", genre: "cadre", x, y, w, h, fond: "surface", bordure: "primaire", epaisseur: m }),
      D({ id: "d_ciel", genre: "pastille", x: xi, y: yi, w: wi, h: hi, fond: "accent", opacite: 0.35 }),
      dessin("d_colline", f, xi + wi * 0.55, yi + hi - (wi * 0.45) * A(f), wi * 0.9, "forme:demi", "accent"),
      rond("d_astre", f, xi + wi * 0.28, yi + hi * 0.3, wi * 0.1, { fond: "primaire" }),
    )
    // En tête, une équerre d'encadreur (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, x0 = X(f, 0.07), l = 0.07 * u, e = 0.008 * u
      els.push(
        D({ id: "d_equerre_v", genre: "pastille", x: x0, y: y0 + 0.012 * a, w: e, h: l * A(f), fond: "primaire" }),
        D({ id: "d_equerre_h", genre: "pastille", x: x0, y: y0 + 0.012 * a + l * A(f) - e * A(f), w: l, h: e * A(f), fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 219. Éponge ──────────────────────────────────────────────────────────────
// Le ménage : un vert d'eau, une éponge à grattoir au pied, des bulles qui montent, des éclats de propre.
const eponge: Theme = {
  id: "eponge", nom: "Éponge", ambiance: "Minimal",
  description: "Le ménage : un vert d'eau frais, une éponge à grattoir au pied d'où montent des bulles de savon, trois éclats de propre en tête.",
  pourQui: "Entreprises de ménage et de nettoyage, aide à domicile, repassage, conciergeries, entretien de bureaux",
  palette: { fond: "#E4F3F1", surface: "#FFFFFF", texte: "#10302E", primaire: "#0B6E66", accent: "#B03A6B", discret: "#3E5A57" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'éponge : un pavé rose aux coins arrondis, son grattoir vert dessus, quelques alvéoles.
    const w = 0.17 * u, h = 0.07 * a, x = X(f, 0.95) - w, y = y1 - h
    els.push(
      D({ id: "d_eponge", genre: "pastille", x, y, w, h, fond: "accent", rayon: 0.012 * u, rotation: -4 }),
      D({ id: "d_grattoir", genre: "pastille", x, y: y - 0.028 * a, w, h: 0.03 * a, fond: "primaire", rayon: 0.008 * u, rotation: -4 }),
    )
    for (let k = 0; k < 4; k++) els.push(rond(`d_alv${k}`, f, x + w * (0.18 + k * 0.21), y + h * (0.45 + (k % 2) * 0.2), 0.006 * u, { fond: "fond", opacite: 0.6 }))
    // Les bulles : des ronds clairs cerclés, de plus en plus petits en montant.
    const bulles: [number, number, number][] = [[0.82, 0.14, 0.026], [0.9, 0.2, 0.018], [0.77, 0.24, 0.014], [0.86, 0.28, 0.01], [0.93, 0.13, 0.012]]
    bulles.forEach(([bx, dy, r], k) => els.push(rond(`d_bulle${k}`, f, X(f, bx), y1 - dy * a, r * u, { fond: "surface", bordure: "primaire", epaisseur: 0.002 * u, opacite: 0.9 })))
    // En tête, trois éclats de propre (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(dessin(`d_propre${k}`, f, X(f, 0.075 + k * 0.035), y0 + (0.04 - (k % 2) * 0.016) * a, (0.032 - (k % 2) * 0.012) * u, "forme:etincelle", k === 1 ? "accent" : "primaire"))
    }
    return els
  },
}

// ── 220. Toupie ──────────────────────────────────────────────────────────────
// Le magasin de jouets : une crème vanille, trois cubes empilés et une toupie au pied, une balle en tête.
const toupie: Theme = {
  id: "toupie", nom: "Toupie", ambiance: "Festif",
  description: "Le magasin de jouets : une crème vanille, trois cubes de bois empilés en pyramide et une toupie rayée au pied, une balle en tête.",
  pourQui: "Magasins de jouets, jouets en bois, boutiques de puériculture, peluches et cadeaux de naissance",
  palette: { fond: "#FFF4E0", surface: "#FFFFFF", texte: "#2A1D0E", primaire: "#B4390A", accent: "#1D5FA8", discret: "#5B4A33" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les cubes : deux au sol, un troisième dessus ; une pastille ronde sur chaque face.
    const s = 0.07 * u, sh = s * A(f), x0 = X(f, 0.96) - 2 * s - 0.006 * u
    const cubes: [number, number, "primaire" | "accent" | "discret"][] = [[x0, y1 - sh, "primaire"], [x0 + s + 0.006 * u, y1 - sh, "accent"], [x0 + s / 2 + 0.003 * u, y1 - 2 * sh - 0.004 * a, "discret"]]
    cubes.forEach(([cx, cy, role], k) => els.push(
      D({ id: `d_cube${k}`, genre: "pastille", x: cx, y: cy, w: s, h: sh, fond: role, rayon: 0.006 * u }),
      rond(`d_face${k}`, f, cx + s / 2, cy + sh / 2, s * 0.22, { fond: "surface" }),
    ))
    // La toupie : un grand losange coupé de bandes, sa tige en haut, sa pointe au sol.
    const tx = X(f, 0.7), ty = y1 - 0.07 * a, ts = 0.1 * u
    els.push(
      D({ id: "d_tige", genre: "trait", x: tx - 0.003 * u, y: ty - 0.1 * a, w: 0.006 * u, h: 0.05 * a, fond: "texte" }),
      losange("d_toupie", f, tx, ty, ts, "primaire"),
      D({ id: "d_bande", genre: "pastille", x: tx - ts * 0.48, y: ty - 0.006 * a, w: ts * 0.96, h: 0.012 * a, fond: "surface" }),
    )
    // En tête, une balle à bande (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, cx = X(f, 0.09), cy = y0 + 0.04 * a, r = 0.022 * u
      els.push(
        rond("d_balle", f, cx, cy, r, { fond: "accent" }),
        D({ id: "d_balle_bande", genre: "pastille", x: cx - r, y: cy - 0.006 * a, w: 2 * r, h: 0.012 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 221. Onde ────────────────────────────────────────────────────────────────
// L'audioprothésiste : un bleu lavande pâle, des ondes concentriques au pied, un égaliseur en tête.
const onde: Theme = {
  id: "onde", nom: "Onde", ambiance: "Minimal",
  description: "L'audition : un bleu lavande pâle, une source et trois ondes qui s'ouvrent vers la droite au pied, les barres d'un égaliseur en tête.",
  pourQui: "Audioprothésistes, centres auditifs, orthophonistes, protections auditives pour musiciens",
  palette: { fond: "#EEF0F8", surface: "#FFFFFF", texte: "#1A1F33", primaire: "#3B4BA8", accent: "#B5472B", discret: "#4A5068" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Trois anneaux de plus en plus petits ; une plaque du fond cache leur moitié gauche : il reste « ))) ».
    const cx = X(f, 0.8), R = 0.1 * u, cy = y1 - R * A(f) - 0.01 * a
    for (let k = 0; k < 3; k++) {
      const r = R * (1 - k * 0.28)
      els.push(rond(`d_onde${k}`, f, cx, cy, r, { fond: "fond", bordure: k === 1 ? "accent" : "primaire", epaisseur: 0.006 * u }))
    }
    els.push(
      D({ id: "d_cache", genre: "pastille", x: cx - R - 0.01 * u, y: cy - R * A(f) - 0.01 * a, w: R + 0.01 * u, h: 2 * R * A(f) + 0.02 * a, fond: "fond" }),
      rond("d_source", f, cx, cy, 0.014 * u, { fond: "accent" }),
    )
    // En tête, les barres d'un égaliseur (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, hs = [0.03, 0.05, 0.04, 0.06, 0.025]
      hs.forEach((h, k) => els.push(D({ id: `d_eq${k}`, genre: "pastille", x: X(f, 0.07) + k * 0.014 * u, y: y0 + (0.07 - h) * a, w: 0.008 * u, h: h * a, fond: k === 3 ? "accent" : "primaire", rayon: 0.004 * u })))
    }
    return els
  },
}

// ── 222. Cartable ────────────────────────────────────────────────────────────
// Le soutien scolaire : un jaune craie, un cartable bouclé et un crayon au pied, une règle graduée en tête.
const cartable: Theme = {
  id: "cartable", nom: "Cartable", ambiance: "Rétro",
  description: "Le soutien scolaire : un jaune craie, un cartable à rabat bouclé et un crayon taillé au pied, une règle graduée en tête.",
  pourQui: "Soutien scolaire, cours particuliers, aide aux devoirs, stages de révision, écoles de langues",
  palette: { fond: "#FFF7D6", surface: "#FFFFFF", texte: "#1F2430", primaire: "#1F4E9C", accent: "#B3261E", discret: "#4C5264" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le cartable : la poignée (un cadre sans fond), le corps, le rabat plus foncé, la boucle.
    const w = 0.18 * u, h = 0.15 * a, x = X(f, 0.96) - w, y = y1 - h
    els.push(
      D({ id: "d_poignee", genre: "cadre", x: x + w * 0.36, y: y - 0.035 * a, w: w * 0.28, h: 0.05 * a, fond: "fond", bordure: "discret", epaisseur: 0.006 * u, rayon: 0.012 * u }),
      D({ id: "d_corps", genre: "pastille", x, y, w, h, fond: "primaire", rayon: 0.012 * u }),
      D({ id: "d_rabat", genre: "pastille", x, y, w, h: h * 0.55, fond: "discret", rayon: 0.012 * u }),
      D({ id: "d_boucle", genre: "pastille", x: x + w * 0.43, y: y + h * 0.45, w: w * 0.14, h: h * 0.2, fond: "surface", rayon: 0.003 * u }),
    )
    // Le crayon couché devant : le bois, la mine (un losange), la gomme.
    const cx = X(f, 0.62), cy = y1 - 0.02 * a, l = 0.14 * u
    els.push(
      losange("d_mine", f, cx, cy + 0.007 * a, 0.024 * u, "texte"),
      D({ id: "d_crayon", genre: "pastille", x: cx, y: cy, w: l, h: 0.014 * a, fond: "accent" }),
      D({ id: "d_gomme", genre: "pastille", x: cx + l, y: cy, w: 0.014 * u, h: 0.014 * a, fond: "discret", rayon: 0.003 * u }),
    )
    // En tête, une règle graduée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, x0 = X(f, 0.07), l2 = 0.16 * u
      els.push(D({ id: "d_regle", genre: "pastille", x: x0, y: y0 + 0.025 * a, w: l2, h: 0.022 * a, fond: "primaire", rayon: 0.002 * u }))
      for (let k = 1; k < 10; k++) els.push(D({ id: `d_grad${k}`, genre: "trait", x: x0 + k * (l2 / 10), y: y0 + 0.025 * a, w: 0.002 * u, h: (k % 5 ? 0.007 : 0.012) * a, fond: "surface" }))
    }
    return els
  },
}

// ── 223. Parapluie ───────────────────────────────────────────────────────────
// L'assurance : un bleu nuit, un grand parapluie doré au pied, la pluie qui tombe autour, trois gouttes en tête.
const parapluie: Theme = {
  id: "parapluie", nom: "Parapluie", ambiance: "Élégant",
  description: "L'assurance : un bleu nuit rassurant, un grand parapluie doré au bord festonné au pied, la pluie qui tombe à côté sans l'atteindre, trois gouttes en tête.",
  pourQui: "Agences d'assurance, courtiers, mutuelles, conseillers en patrimoine, agences de prévoyance",
  palette: { fond: "#15223F", surface: "#1E2F52", texte: "#F4F6FB", primaire: "#F2C14E", accent: "#8FD3C7", discret: "#C3CBDB" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La toile : un disque doré dont une plaque du fond cache la moitié basse (un dessin sous le titre s'effacerait du
    // panneau de gauche de l'écran en deux, un rond reste) ; son bord festonné par quatre petits ronds du fond ; le
    // manche et sa crosse.
    const cx = X(f, 0.82), w = 0.24 * u, base = y1 - 0.1 * a
    els.push(
      rond("d_toile", f, cx, base, w / 2, { fond: "primaire" }),
      D({ id: "d_toile_cache", genre: "pastille", x: cx - w / 2 - 0.002 * u, y: base, w: w + 0.004 * u, h: (w / 2) * A(f) + 0.002 * a, fond: "fond" }),
      D({ id: "d_manche", genre: "trait", x: cx - 0.003 * u, y: base, w: 0.006 * u, h: 0.085 * a, fond: "discret" }),
      D({ id: "d_crosse", genre: "cadre", x: cx - 0.028 * u, y: base + 0.07 * a, w: 0.031 * u, h: 0.03 * a, fond: "fond", bordure: "discret", epaisseur: 0.006 * u, rayon: 0.015 * u }),
      D({ id: "d_crosse_cache", genre: "pastille", x: cx - 0.03 * u, y: base + 0.06 * a, w: 0.026 * u, h: 0.022 * a, fond: "fond" }),
    )
    for (let k = 0; k < 4; k++) els.push(rond(`d_feston${k}`, f, cx - w / 2 + (k + 0.5) * (w / 4), base + 0.004 * a, w / 8.6, { fond: "fond" }))
    els.push(D({ id: "d_pointe", genre: "trait", x: cx - 0.002 * u, y: base - (w / 2) * A(f) - 0.02 * a, w: 0.004 * u, h: 0.025 * a, fond: "primaire" }))
    // La pluie, à gauche du parapluie : de petits traits obliques.
    const gouttes: [number, number][] = [[0.6, 0.24], [0.64, 0.16], [0.58, 0.1], [0.66, 0.06], [0.62, 0.3]]
    gouttes.forEach(([gx, dy], k) => els.push(D({ id: `d_pluie${k}`, genre: "trait", x: X(f, gx), y: y1 - dy * a, w: 0.003 * u, h: 0.03 * a, fond: "accent", rotation: 15, opacite: 0.8 })))
    // En tête, trois gouttes (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(losange(`d_goutte${k}`, f, X(f, 0.075 + k * 0.03), y0 + (0.035 + (k % 2) * 0.015) * a, (0.02 - (k % 2) * 0.006) * u, "accent"))
    }
    return els
  },
}

// ── 224. Cadran ──────────────────────────────────────────────────────────────
// L'horloger : un vert anglais, un grand cadran doré au pied (douze index, aiguilles à 10 h 10), une montre en tête.
// Les directions des index et des aiguilles sont écrites en constantes (cos et sin de 30° en 30°) : aucun calcul d'angle.
const D12: readonly (readonly [number, number])[] = [[0, -1], [0.5, -0.866], [0.866, -0.5], [1, 0], [0.866, 0.5], [0.5, 0.866], [0, 1], [-0.5, 0.866], [-0.866, 0.5], [-1, 0], [-0.866, -0.5], [-0.5, -0.866]]
const cadran: Theme = {
  id: "cadran", nom: "Cadran", ambiance: "Élégant",
  description: "L'horloger : un vert anglais profond, un grand cadran doré au pied avec ses douze index et ses aiguilles à dix heures dix, une montre de poche en tête.",
  pourQui: "Horlogers, réparation de montres, bijouteries-horlogeries, antiquaires, restaurateurs de pendules",
  palette: { fond: "#13261F", surface: "#1D352C", texte: "#F3EEDF", primaire: "#D9B45A", accent: "#E8A598", discret: "#BFC8BC" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const R = 0.11 * u, cx = X(f, 0.96) - R, cy = y1 - R * A(f)
    els.push(rond("d_cadran", f, cx, cy, R, { fond: "surface", bordure: "primaire", epaisseur: 0.008 * u }))
    // Les douze index : un point, plus gros aux quarts.
    D12.forEach(([vx, vy], k) => els.push(rond(`d_index${k}`, f, cx + vx * R * 0.78, cy + vy * R * 0.78 * A(f), (k % 3 ? 0.005 : 0.009) * u, { fond: k % 3 ? "discret" : "primaire" })))
    // Les aiguilles : un trait vertical tourné, son milieu posé à mi-longueur dans sa direction (10 h et 2 h = 10 h 10).
    const aiguille = (id: string, [vx, vy]: readonly [number, number], l: number, e: number, angle: number, role: "texte" | "primaire") => {
      const L = l * R
      return D({ id, genre: "trait", x: cx + vx * L / 2 - e / 2, y: cy + vy * L / 2 * A(f) - (L / 2) * A(f), w: e, h: L * A(f), fond: role, rotation: angle })
    }
    els.push(
      aiguille("d_heures", D12[10], 0.5, 0.008 * u, -60, "texte"),
      aiguille("d_minutes", D12[2], 0.72, 0.005 * u, 60, "texte"),
      rond("d_axe", f, cx, cy, 0.009 * u, { fond: "accent" }),
    )
    // En tête, une montre de poche et sa couronne (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, mx = X(f, 0.09), my = y0 + 0.045 * a, r = 0.022 * u
      els.push(
        D({ id: "d_couronne", genre: "pastille", x: mx - 0.005 * u, y: my - r * A(f) - 0.012 * a, w: 0.01 * u, h: 0.014 * a, fond: "primaire", rayon: 0.002 * u }),
        rond("d_montre", f, mx, my, r, { fond: "surface", bordure: "primaire", epaisseur: 0.004 * u }),
        D({ id: "d_montre_a", genre: "trait", x: mx - 0.0015 * u, y: my - r * 0.6 * A(f), w: 0.003 * u, h: r * 0.6 * A(f), fond: "primaire" }),
      )
    }
    return els
  },
}

export const THEMES_PROXIMITE: readonly Theme[] = [bobine, moulure, eponge, toupie, onde, cartable, parapluie, cadran]
