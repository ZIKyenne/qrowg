// themesComptoirs.ts — la collection « Comptoirs » : huit styles de plus pour la restauration (v760).
//
// Les bars et les restaurants d'abord : huit tables que la banque servait mal, chacune avec son objet dessiné. Le bol
// fumant des ramen, le poke vu du dessus, la voûte du four à bois, les brochettes du grill, le plateau de la cantine,
// le sachet d'infusion, les bocaux du vrac, la gaufre. Mêmes règles que themes.ts : contrastes vérifiés par le banc,
// décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni
// cosinus. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 177. Bouillon ────────────────────────────────────────────────────────────
// Les ramen : un rouge laqué, un bol fumant dans le coin, ses baguettes posées en travers.
const bouillon: Theme = {
  id: "bouillon", nom: "Bouillon", ambiance: "Chaleureux",
  description: "Les ramen : un rouge laqué profond, un bol fumant dans le coin, des baguettes posées en travers, trois volutes de vapeur.",
  pourQui: "Bars à ramen, comptoirs à nouilles, phở et udon, cantines asiatiques, soupes du midi",
  palette: { fond: "#8E1B1B", surface: "#6E1212", texte: "#FFF3E6", primaire: "#FFD27A", accent: "#FFFFFF", discret: "#F2CFC2" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.032, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.084, "texte", { interligne: 1, poids: 600 }),
    titre: ST("titre", 0.052, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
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
    // Le bol : un demi-disque retourné (le creux en haut), son pied, une bande claire au bord.
    const cx = X(f, 0.83), w = 0.24 * u, yB = y1 - 0.03 * a
    els.push(
      dessin("d_bol", f, cx, yB - (w / 2) * A(f) * 0.5, w, "forme:demi", "surface", { rotation: 180 }),
      D({ id: "d_bord", genre: "pastille", x: cx - w / 2, y: yB - (w / 2) * A(f) * 0.5 - 0.006 * a, w, h: 0.012 * a, fond: "primaire", rayon: 0.006 * u }),
      D({ id: "d_pied", genre: "pastille", x: cx - 0.04 * u, y: yB + 0.004 * a, w: 0.08 * u, h: 0.01 * a, fond: "surface", rayon: 0.003 * u }),
    )
    // Les baguettes, en travers au-dessus du bol.
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_bag${k}`, genre: "trait", x: cx - 0.13 * u, y: yB - (w / 2) * A(f) * 0.5 - (0.03 + k * 0.016) * a, w: 0.2 * u, h: 0.005 * a, fond: "accent", rotation: -16 }))
    // La vapeur : trois volutes au-dessus (absentes avec une photo, qui prend le haut).
    if (!c.photo) for (let k = 0; k < 3; k++) els.push(dessin(`d_vap${k}`, f, cx + (k - 1) * 0.045 * u, yB - (w / 2) * A(f) - (0.07 + (k % 2) * 0.02) * a, 0.05 * u, "vague:2", "discret", { rotation: 90, opacite: 0.6 }))
    return els
  },
}

// ── 178. Poke ────────────────────────────────────────────────────────────────
// Le poke : un blanc frais, un bol vu du dessus dans le coin, ses garnitures en quartiers de couleur.
const poke: Theme = {
  id: "poke", nom: "Poke", ambiance: "Minimal",
  description: "Le poke et les bowls : un blanc frais, un bol vu du dessus dans le coin, ses garnitures rangées en quartiers de couleur.",
  pourQui: "Bars à poke, bowls et salades composées, cantines saines, comptoirs du midi, traiteurs à emporter",
  palette: { fond: "#F7FBF6", surface: "#FFFFFF", texte: "#173328", primaire: "#0F6B4E", accent: "#C2410C", discret: "#4A5F55" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.09, "texte", { interligne: 0.96 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.06, "primaire"),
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
    // Le bol : un grand disque cerclé, quatre quartiers de garniture, une pincée de sésame au centre.
    const r = 0.11 * u, cx = X(f, 0.95) - r, cy = y1 - r * A(f) - 0.01 * a
    els.push(rond("d_bol", f, cx, cy, r, { fond: "surface", bordure: "primaire", epaisseur: 0.004 * u }))
    const q: [number, number, "primaire" | "accent" | "discret"][] = [[-1, -1, "primaire"], [1, -1, "accent"], [-1, 1, "accent"], [1, 1, "primaire"]]
    q.forEach(([sx, sy, role], k) => els.push(rond(`d_q${k}`, f, cx + sx * r * 0.4, cy + sy * r * 0.4 * A(f), r * 0.3, { fond: role, opacite: k % 3 ? 0.85 : 0.7 })))
    els.push(rond("d_sesame", f, cx, cy, r * 0.16, { fond: "texte" }))
    // Des grains de riz épars en tête (absents avec une photo).
    if (!c.photo) for (let k = 0; k < 5; k++) els.push(D({ id: `d_riz${k}`, genre: "pastille", x: X(f, 0.07 + k * 0.05), y: bornes(c, 0).y0 + (0.03 + (k % 2) * 0.015) * a, w: 0.016 * u, h: 0.007 * a, fond: "primaire", rayon: 0.0035 * u, rotation: k % 2 ? 25 : -20, opacite: 0.5 }))
    return els
  },
}

// ── 179. Four à bois ─────────────────────────────────────────────────────────
// La pizza napolitaine : un noir de suie, la voûte de briques du four dans le coin, les braises orangées dedans.
const four: Theme = {
  id: "four", nom: "Four à bois", ambiance: "Chaleureux",
  description: "La pizza au feu de bois : un noir de suie, la voûte de briques du four dans le coin, les braises orangées qui rougeoient dedans.",
  pourQui: "Pizzerias napolitaines, camions pizza, fours à bois, boulangeries au feu de bois, tables italiennes",
  palette: { fond: "#1C1714", surface: "#3A2C24", texte: "#FFF4E8", primaire: "#FF9B4A", accent: "#F2C14E", discret: "#D6C3B4" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.032, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.094, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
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
    // La voûte : un dôme de briques (demi-disque), sa bouche sombre, la sole au pied.
    const w = 0.26 * u, cx = X(f, 0.95) - w / 2, yS = y1 - 0.02 * a
    els.push(
      dessin("d_dome", f, cx, yS - (w / 2) * A(f) * 0.5, w, "forme:demi", "primaire", { opacite: 0.9 }),
      dessin("d_bouche", f, cx, yS - (w * 0.24) * A(f) * 0.5 + 0.001 * a, w * 0.48, "forme:demi", "fond"),
      D({ id: "d_sole", genre: "pastille", x: cx - w * 0.6, y: yS, w: w * 1.2, h: 0.01 * a, fond: "discret", rayon: 0.003 * u }),
    )
    // Les joints de briques : deux rangs de traits courts sur le dôme.
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_j${k}`, genre: "trait", x: cx - w * 0.36 + k * w * 0.24, y: yS - (w / 2) * A(f) * 0.62, w: 0.002 * u, h: 0.018 * a, fond: "fond", opacite: 0.6 }))
    // Les braises dans la bouche.
    for (let k = 0; k < 3; k++) els.push(losange(`d_br${k}`, f, cx + (k - 1) * w * 0.1, yS - 0.012 * a, 0.018 * u, "accent"))
    // Des étincelles qui montent, en tête (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      const pts: [number, number, number][] = [[0.08, 0.04, 0.02], [0.15, 0.07, 0.014], [0.24, 0.03, 0.017]]
      pts.forEach(([x, y, s], k) => els.push(dessin(`d_et${k}`, f, X(f, x), y0 + y * a, s * u, "forme:etincelle", k === 1 ? "accent" : "primaire")))
    }
    return els
  },
}

// ── 180. Brochette ───────────────────────────────────────────────────────────
// Le grill oriental : un sable chaud, des brochettes en biais dans le coin, des morceaux grillés sur la pique.
const brochette: Theme = {
  id: "brochette", nom: "Brochette", ambiance: "Chaleureux",
  description: "Les grillades en brochettes : un sable chaud, trois piques en biais dans le coin, des morceaux grillés et des poivrons enfilés.",
  pourQui: "Grills libanais et orientaux, mezze, yakitori, souvlaki, brochetteries, traiteurs du Levant",
  palette: { fond: "#F4E6CF", surface: "#E2C394", texte: "#2E1C10", primaire: "#8A3A12", accent: "#2F6B2F", discret: "#5C4634" },
  polices: { titre: "archivo", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.086, "texte", { majuscules: true, interligne: 0.94 }),
    titre: ST("titre", 0.054, "texte", { majuscules: true }),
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
    // Trois piques parallèles, de plus en plus basses, chacune avec ses morceaux alternés.
    for (let p = 0; p < 3; p++) {
      const x0 = X(f, 0.7) + p * 0.035 * u, yP = y1 - (0.07 + p * 0.05) * a, l = 0.24 * u
      els.push(D({ id: `d_pq${p}`, genre: "trait", x: x0, y: yP, w: l, h: 0.003 * a, fond: "discret", rotation: -24 }))
      for (let k = 0; k < 4; k++) {
        const t = 0.2 + k * 0.18, x = x0 + l * (0.5 + (t - 0.5) * 0.914), y = yP + l * (t - 0.5) * -0.407 * A(f)
        els.push(D({ id: `d_m${p}_${k}`, genre: "pastille", x: x - 0.016 * u, y: y - 0.014 * a, w: 0.032 * u, h: 0.028 * a, fond: k % 2 ? "accent" : "primaire", rayon: 0.006 * u, rotation: -24 }))
      }
    }
    // Trois petites flammes du grill, en tête (absentes avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) els.push(dessin(`d_fl${k}`, f, X(f, 0.07 + k * 0.06), bornes(c, 0).y0 + 0.045 * a, 0.04 * u, "picto:feu", k === 1 ? "accent" : "primaire", { opacite: 0.8 }))
    return els
  },
}

// ── 181. Plateau ─────────────────────────────────────────────────────────────
// La cantine : un bleu de self, le plateau à compartiments dans le coin, son couvert posé à côté.
const plateau: Theme = {
  id: "plateau", nom: "Plateau", ambiance: "Minimal",
  description: "La cantine et le self : un bleu tendre, un plateau à compartiments dans le coin, la fourchette et le couteau posés à côté.",
  pourQui: "Cantines scolaires, restaurants d'entreprise, selfs, restauration collective, menus de la semaine",
  palette: { fond: "#E8F0FA", surface: "#FFFFFF", texte: "#14243D", primaire: "#1F4E99", accent: "#B4321F", discret: "#45556B" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.088, "texte", { interligne: 0.96 }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.06, "primaire"),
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
    // Le plateau : un cadre arrondi, deux petits compartiments en haut, un grand en bas.
    const w = 0.24 * u, h = 0.15 * a, x = X(f, 0.95) - w, y = y1 - h - 0.01 * a, e = 0.012 * u
    els.push(D({ id: "d_plateau", genre: "cadre", x, y, w, h, rayon: 0.016 * u, fond: "primaire", bordure: "primaire", epaisseur: 0.002 * u }))
    const ch = (h - 3 * e * A(f)) / 2, cw = (w - 3 * e) / 2
    els.push(
      D({ id: "d_c1", genre: "pastille", x: x + e, y: y + e * A(f), w: cw, h: ch, fond: "surface", rayon: 0.008 * u }),
      D({ id: "d_c2", genre: "pastille", x: x + 2 * e + cw, y: y + e * A(f), w: cw, h: ch, fond: "surface", rayon: 0.008 * u }),
      D({ id: "d_c3", genre: "pastille", x: x + e, y: y + 2 * e * A(f) + ch, w: w - 2 * e, h: ch, fond: "surface", rayon: 0.008 * u }),
      rond("d_pomme", f, x + e + cw / 2, y + e * A(f) + ch / 2, Math.min(cw, ch / A(f)) * 0.28, { fond: "accent" }),
    )
    // Le couvert, à gauche du plateau : fourchette (manche et dents) et couteau.
    const xc = x - 0.05 * u
    els.push(
      D({ id: "d_fourch", genre: "trait", x: xc, y: y + 0.02 * a, w: 0.004 * u, h: h - 0.02 * a, fond: "discret" }),
      D({ id: "d_dents", genre: "pastille", x: xc - 0.008 * u, y, w: 0.02 * u, h: 0.03 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_couteau", genre: "pastille", x: xc + 0.022 * u, y, w: 0.01 * u, h, fond: "discret", rayon: 0.005 * u }),
    )
    // Les jours de la semaine, cinq pastilles en tête (absentes avec une photo).
    if (!c.photo) for (let k = 0; k < 5; k++) els.push(rond(`d_j${k}`, f, X(f, 0.08 + k * 0.045), bornes(c, 0).y0 + 0.04 * a, 0.012 * u, { fond: k === 2 ? "accent" : "primaire", opacite: k === 2 ? 1 : 0.35 }))
    return els
  },
}

// ── 182. Infusion ────────────────────────────────────────────────────────────
// La tisanerie : un vert sauge, un sachet d'infusion suspendu à son fil dans le coin, des feuilles autour.
const infusion: Theme = {
  id: "infusion", nom: "Infusion", ambiance: "Élégant",
  description: "Le thé et les tisanes : un vert sauge apaisé, un sachet d'infusion suspendu à son fil dans le coin, son étiquette, des feuilles autour.",
  pourQui: "Maisons de thé, tisaneries, herboristeries, bars à matcha, salons de thé et épiceries de thés en vrac",
  palette: { fond: "#DDE7D6", surface: "#F6F1E3", texte: "#1E2E22", primaire: "#2F5A3A", accent: "#8C3B2E", discret: "#4B5A4E" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.032, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { interligne: 0.96, poids: 600 }),
    titre: ST("titre", 0.058, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "accent"),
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
    // Le sachet : un carré clair aux coins un peu arrondis, son fil, son étiquette en bas.
    const cx = X(f, 0.86), w = 0.13 * u, h = 0.14 * a, yS = y1 - h - 0.01 * a, yE = yS - 0.1 * a
    els.push(
      D({ id: "d_fil", genre: "trait", x: cx - 0.0015 * u, y: yE + 0.04 * a, w: 0.003 * u, h: yS - yE - 0.04 * a, fond: "primaire" }),
      D({ id: "d_etq", genre: "pastille", x: cx - 0.035 * u, y: yE, w: 0.07 * u, h: 0.045 * a, fond: "accent", rayon: 0.004 * u, rotation: -6 }),
      D({ id: "d_sachet", genre: "cadre", x: cx - w / 2, y: yS, w, h, rayon: 0.01 * u, fond: "surface", bordure: "primaire", epaisseur: 0.003 * u }),
      dessin("d_feuilleS", f, cx, yS + h / 2, 0.07 * u, "picto:feuille", "primaire"),
    )
    // Des feuilles éparses autour.
    const fe: [number, number, number, number][] = [[0.73, -0.04, 0.05, -30], [0.75, -0.11, 0.04, 30]]
    fe.forEach(([x, dy, s, r], k) => els.push(dessin(`d_f${k}`, f, X(f, x), y1 + dy * a, s * u, "picto:feuille", "primaire", { rotation: r, opacite: 0.75 })))
    // En tête, une branche de trois feuilles (absente avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) els.push(dessin(`d_t${k}`, f, X(f, 0.07 + k * 0.05), bornes(c, 0).y0 + (0.04 + (k % 2) * 0.01) * a, 0.04 * u, "picto:feuille", "primaire", { rotation: -20 + k * 20, opacite: 0.6 }))
    return els
  },
}

// ── 183. Bocal ───────────────────────────────────────────────────────────────
// Le vrac : un papier kraft clair, une étagère de bocaux dans le pied, leurs couvercles et leurs étiquettes.
const bocal: Theme = {
  id: "bocal", nom: "Bocal", ambiance: "Chaleureux",
  description: "Le vrac et le zéro déchet : un kraft clair, une étagère de bocaux au pied, couvercles de couleur et étiquettes à la main.",
  pourQui: "Épiceries vrac, zéro déchet, conserveries, épiceries fines, coopératives et boutiques bio",
  palette: { fond: "#EFE3CC", surface: "#FBF7EE", texte: "#2B2217", primaire: "#6B4423", accent: "#3D6B4F", discret: "#5A4C3C" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.094, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.06, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'étagère : une planche, quatre bocaux posés dessus, à droite.
    const yE = y1 - 0.012 * a, x0 = X(f, 0.62), l = X(f, 0.96) - x0
    els.push(D({ id: "d_planche", genre: "pastille", x: x0 - 0.01 * u, y: yE, w: l + 0.02 * u, h: 0.012 * a, fond: "primaire", rayon: 0.002 * u }))
    const n = 4, pas = l / n
    for (let k = 0; k < n; k++) {
      const w = pas * 0.78, h = (0.1 + (k % 2) * 0.03) * a, x = x0 + k * pas + (pas - w) / 2, y = yE - h
      els.push(
        D({ id: `d_b${k}`, genre: "cadre", x, y, w, h, rayon: 0.012 * u, fond: "surface", bordure: "discret", epaisseur: 0.002 * u }),
        D({ id: `d_co${k}`, genre: "pastille", x: x + w * 0.1, y: y - 0.016 * a, w: w * 0.8, h: 0.018 * a, fond: k % 2 ? "accent" : "primaire", rayon: 0.003 * u }),
        D({ id: `d_e${k}`, genre: "pastille", x: x + w * 0.2, y: y + h * 0.4, w: w * 0.6, h: 0.022 * a, fond: "fond", rayon: 0.002 * u }),
      )
    }
    // Des grains en tête : lentilles et pois (absents avec une photo).
    if (!c.photo) for (let k = 0; k < 6; k++) els.push(rond(`d_gr${k}`, f, X(f, 0.07 + k * 0.035), bornes(c, 0).y0 + (0.035 + (k % 3) * 0.008) * a, 0.009 * u, { fond: k % 2 ? "accent" : "primaire", opacite: 0.7 }))
    return els
  },
}

// ── 184. Gaufre ──────────────────────────────────────────────────────────────
// Le goûter : un jaune beurre, une gaufre quadrillée dans le coin, deux fraises posées dessus.
const gaufre: Theme = {
  id: "gaufre", nom: "Gaufre", ambiance: "Festif",
  description: "Le goûter : un jaune beurre gourmand, une gaufre quadrillée dans le coin, ses fraises posées dessus, du sucre en tête.",
  pourQui: "Gaufreries, stands de churros et de crêpes, goûters d'enfants, kiosques de plage, fêtes foraines et marchés de Noël",
  palette: { fond: "#FFEFB8", surface: "#E8B65A", texte: "#3A250F", primaire: "#8F4A0E", accent: "#C0263A", discret: "#5E4526" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.084, "texte", { interligne: 1, poids: 600 }),
    titre: ST("titre", 0.052, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.062, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La gaufre : un carré doré arrondi, quadrillé de 4 × 4 alvéoles plus sombres.
    const w = 0.22 * u, h = w * A(f), x = X(f, 0.95) - w, y = y1 - h - 0.01 * a, n = 4, g = w * 0.06
    els.push(D({ id: "d_gaufre", genre: "pastille", x, y, w, h, fond: "surface", rayon: 0.02 * u, rotation: -8 }))
    const cw = (w - (n + 1) * g) / n
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      els.push(D({ id: `d_al${i}_${j}`, genre: "pastille", x: x + g + i * (cw + g), y: y + (g + j * (cw + g)) * A(f), w: cw, h: cw * A(f), fond: "primaire", rayon: 0.004 * u, opacite: 0.5, rotation: -8 }))
    }
    // Deux fraises, posées sur le coin haut gauche de la gaufre.
    els.push(
      dessin("d_fr1", f, x + w * 0.2, y - 0.01 * a, 0.055 * u, "picto:coeur", "accent", { rotation: 180 }),
      dessin("d_fr2", f, x + w * 0.42, y - 0.025 * a, 0.045 * u, "picto:coeur", "accent", { rotation: 160 }),
    )
    // Du sucre glace en tête (absent avec une photo).
    if (!c.photo) for (let k = 0; k < 6; k++) els.push(losange(`d_su${k}`, f, X(f, 0.07 + k * 0.045), bornes(c, 0).y0 + (0.03 + (k % 2) * 0.02) * a, 0.014 * u, k % 2 ? "surface" : "primaire"))
    return els
  },
}

export const THEMES_COMPTOIRS: readonly Theme[] = [bouillon, poke, four, brochette, plateau, infusion, bocal, gaufre]
