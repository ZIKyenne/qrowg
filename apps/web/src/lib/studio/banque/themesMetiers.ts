// themesMetiers.ts — la collection « Métiers » : huit styles de plus dans la banque du Studio (v756).
//
// Huit métiers que la banque ne servait pas encore : le miel qui coule d'un apiculteur, le bleu de travail d'un
// plombier, les dos de livres d'une médiathèque, le bouchon d'un pêcheur, les repères d'un imprimeur, le tracé d'un
// cabinet de soins, les cercles d'un tour de potier et le souffle d'un studio de yoga. Mêmes règles que themes.ts :
// contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve,
// jamais sur la photo ; aucun sinus ni cosinus. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, cadre, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 161. Miel ────────────────────────────────────────────────────────────────
// Un apiculteur : un crème de cire, le miel qui coule du haut en gouttes rondes, des abeilles en pointillé.
const miel: Theme = {
  id: "miel", nom: "Miel", ambiance: "Chaleureux",
  description: "Un apiculteur : un crème de cire, le miel doré qui coule du haut en longues gouttes, une ruche de pastilles au pied.",
  pourQui: "Apiculteurs et mielleries, épiceries fines, marchés de producteurs, salons de thé, boulangeries et pains d'épices",
  palette: { fond: "#FFF6E0", surface: "#F7D57A", texte: "#3B2A0E", primaire: "#8A5A00", accent: "#B5740A", discret: "#6A5634" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.062, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le miel qui coule : une nappe en tête, des coulures de longueurs inégales finies en goutte (absent avec une photo).
    if (!c.photo) {
      const h = 0.032 * a
      els.push(D({ id: "d_nappe", genre: "pastille", x: 0, y: y0, w: 1, h, fond: "surface" }))
      const coulures: [number, number, number][] = [[0.08, 0.08, 0.03], [0.2, 0.045, 0.022], [0.34, 0.1, 0.034], [0.62, 0.055, 0.024], [0.78, 0.11, 0.032], [0.92, 0.05, 0.022]]
      coulures.forEach(([x, l, w], k) => {
        const cx = X(f, x), ww = w * u
        els.push(D({ id: `d_co${k}`, genre: "pastille", x: cx - ww / 2, y: y0 + h * 0.5, w: ww, h: l * a, fond: "surface", rayon: ww / 2 }))
      })
    }
    // La ruche, au pied à droite : des pastilles en quinconce, comme les alvéoles d'un cadre.
    const p = 0.03 * u, xs = X(f, 0.95)
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) {
      const cx = xs - (i + 0.5 + j * 0.5) * p * 1.08, cy = y1 - (0.03 + j * 0.026) * a
      els.push(rond(`d_al${j}_${i}`, f, cx, cy, p * 0.48, { fond: (i + j) % 3 ? "surface" : "accent", opacite: 0.9 }))
    }
    return els
  },
}

// ── 162. Bleu de travail ─────────────────────────────────────────────────────
// Un artisan : un bleu de travail, des coutures surpiquées en pointillé orange, l'étiquette cousue au pied.
const bleuDeTravail: Theme = {
  id: "bleu-de-travail", nom: "Bleu de travail", ambiance: "Brut",
  description: "Un artisan : la toile d'un bleu de travail, des coutures surpiquées orange tout autour, une étiquette cousue au pied.",
  pourQui: "Plombiers, électriciens, serruriers, chauffagistes, dépanneurs, multiservices et artisans du bâtiment",
  palette: { fond: "#1F3B63", surface: "#284A78", texte: "#F4F1EA", primaire: "#FF9F43", accent: "#FF9F43", discret: "#C3CEDF" },
  polices: { titre: "archivo", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.031, "primaire", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La surpiqûre : des points allongés tout autour, à distance égale du bord.
    const xa = X(f, 0.045), xb = X(f, 0.955), pas = 0.03 * u, l = 0.016 * u, e = 0.004 * u
    const nH = Math.floor((xb - xa) / pas), nV = Math.floor((y1 - y0) / (pas * A(f)))
    for (let k = 0; k < nH; k++) {
      const x = xa + k * (xb - xa) / nH
      if (!c.photo) els.push(D({ id: `d_sH${k}`, genre: "pastille", x, y: y0, w: l, h: e * A(f), fond: "primaire" }))
      els.push(D({ id: `d_sB${k}`, genre: "pastille", x, y: y1 - e * A(f), w: l, h: e * A(f), fond: "primaire" }))
    }
    for (let k = 0; k < nV; k++) {
      const y = y0 + k * (y1 - y0) / nV
      els.push(D({ id: `d_sG${k}`, genre: "pastille", x: xa, y, w: e, h: l * A(f), fond: "primaire" }))
      els.push(D({ id: `d_sD${k}`, genre: "pastille", x: xb - e, y, w: e, h: l * A(f), fond: "primaire" }))
    }
    // L'étiquette cousue, au pied à droite : un rectangle orange, deux points de couture.
    const w = 0.1 * u, h = 0.035 * a, x = X(f, 0.92) - w, y = y1 - h - 0.02 * a
    els.push(
      D({ id: "d_et", genre: "pastille", x, y, w, h, fond: "primaire" }),
      rond("d_etP1", f, x + w * 0.12, y + h / 2, 0.004 * u, { fond: "fond" }),
      rond("d_etP2", f, x + w * 0.88, y + h / 2, 0.004 * u, { fond: "fond" }),
    )
    return els
  },
}

// ── 163. Rayonnage ───────────────────────────────────────────────────────────
// Une médiathèque : un papier ivoire, une étagère de dos de livres au pied, un marque-page en tête.
const rayonnage: Theme = {
  id: "rayonnage", nom: "Rayonnage", ambiance: "Chaleureux",
  description: "Une médiathèque : un papier ivoire, une étagère de dos de livres de toutes hauteurs au pied, un marque-page en tête.",
  pourQui: "Bibliothèques et médiathèques, cafés-lectures, clubs de lecture, écoles et associations culturelles",
  palette: { fond: "#F8F2E2", surface: "#E8DCC0", texte: "#2A2420", primaire: "#7A2E2E", accent: "#2F5D62", discret: "#5E554B" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.031, "accent", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.062, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "accent", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'étagère : une planche, des livres serrés de hauteurs et de couleurs variées, un livre penché.
    const xa = X(f, 0.55), xb = X(f, 0.95), yP = y1 - 0.008 * a
    els.push(D({ id: "d_planche", genre: "pastille", x: xa - 0.01 * u, y: yP, w: xb - xa + 0.02 * u, h: 0.008 * a, fond: "discret" }))
    const livres: [number, number, "primaire" | "accent" | "surface" | "discret"][] = [[0.026, 0.09, "primaire"], [0.02, 0.075, "surface"], [0.03, 0.1, "accent"], [0.018, 0.08, "discret"], [0.028, 0.095, "primaire"], [0.022, 0.07, "surface"], [0.03, 0.088, "accent"]]
    let x = xa
    livres.forEach(([w, h, fond], k) => {
      els.push(D({ id: `d_li${k}`, genre: "pastille", x, y: yP - h * a, w: w * u, h: h * a, fond, rayon: 0.003 * u }))
      x += w * u + 0.003 * u
    })
    if (x < xb - 0.03 * u) els.push(D({ id: "d_liP", genre: "pastille", x: x + 0.012 * u, y: yP - 0.085 * a, w: 0.024 * u, h: 0.085 * a, fond: "primaire", rotation: 14, rayon: 0.003 * u }))
    // Le marque-page, qui pend du bord haut (absent avec une photo).
    if (!c.photo) {
      const w = 0.035 * u, h = 0.11 * a, xm = X(f, 0.86)
      els.push(
        D({ id: "d_mp", genre: "pastille", x: xm, y: y0, w, h, fond: "primaire" }),
        D({ id: "d_mpE", genre: "pastille", x: xm + w / 2 - (w * 0.5) / 2, y: y0 + h - w * 0.25 * A(f), w: w * 0.5, h: w * 0.5 * A(f), fond: "fond", rotation: 45 }),
      )
    }
    return els
  },
}

// ── 164. Flotteur ────────────────────────────────────────────────────────────
// La pêche : un vert d'étang, un bouchon rouge et blanc sur sa ligne, des ronds dans l'eau au pied.
const flotteur: Theme = {
  id: "flotteur", nom: "Flotteur", ambiance: "Rétro",
  description: "La pêche : un vert d'étang, un bouchon rouge et blanc suspendu à sa ligne, des ronds dans l'eau au pied.",
  pourQui: "Magasins et clubs de pêche, étangs et gîtes au bord de l'eau, guinguettes, bases nautiques, poissonneries de rivière",
  palette: { fond: "#1F4A44", surface: "#2A5C55", texte: "#F3EEDC", primaire: "#F2C14E", accent: "#E5484D", discret: "#BFD1C9" },
  polices: { titre: "anton", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.118, "texte", { majuscules: true, interligne: 0.94 }),
    titre: ST("titre", 0.07, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le bouchon, à droite : la ligne qui descend du haut, un corps rouge sur blanc, une antenne.
    const cx = X(f, 0.9), r = 0.028 * u, cy = y1 - 0.075 * a
    els.push(
      D({ id: "d_ligne", genre: "pastille", x: cx - 0.0012 * u, y: c.photo ? cy - 0.2 * a : y0, w: 0.0024 * u, h: cy - (c.photo ? cy - 0.2 * a : y0) - r * A(f) * 1.4, fond: "discret", opacite: 0.7 }),
      D({ id: "d_ant", genre: "pastille", x: cx - 0.003 * u, y: cy - r * A(f) * 1.6, w: 0.006 * u, h: r * A(f) * 0.7, fond: "accent" }),
      rond("d_bB", f, cx, cy, r, { fond: "texte" }),
      D({ id: "d_bR", genre: "pastille", x: cx - r, y: cy - r * A(f), w: 2 * r, h: r * A(f), fond: "accent", rayon: r }),
    )
    // Les ronds dans l'eau, autour du bouchon : trois anneaux de plus en plus pâles.
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_eau${k}`, genre: "cadre", x: cx - r * (2 + k * 1.2), y: cy + r * A(f) * 0.9 - 0.004 * a * (k + 1), w: r * (4 + k * 2.4), h: 0.012 * a * (k + 1), rayon: r * (2 + k * 1.2), bordure: "discret", epaisseur: 0.002 * u, opacite: 0.7 - k * 0.2 }))
    return els
  },
}

// ── 165. Quadri ──────────────────────────────────────────────────────────────
// Un imprimeur : un blanc de papier, la gamme de contrôle au pied, des repères de calage aux angles.
const quadri: Theme = {
  id: "quadri", nom: "Quadri", ambiance: "Minimal",
  description: "Un imprimeur : un blanc de papier, une gamme de contrôle cyan, magenta et noir au pied, des repères de calage aux angles.",
  pourQui: "Imprimeries et reprographies, graphistes et agences de communication, papeteries, sérigraphes et salons du livre",
  palette: { fond: "#FAFAF7", surface: "#E9E9E4", texte: "#161616", primaire: "#C2185B", accent: "#00838F", discret: "#555550" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.029, "accent", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Un repère de calage : une croix fine et un cercle, centre (cx, cy).
    const repere = (id: string, cx: number, cy: number) => {
      const r = 0.02 * u, l = 0.064 * u, e = 0.0028 * u
      els.push(
        D({ id: `${id}_h`, genre: "trait", x: cx - l / 2, y: cy - (e / 2) * A(f), w: l, h: e * A(f), fond: "texte" }),
        D({ id: `${id}_v`, genre: "trait", x: cx - e / 2, y: cy - (l / 2) * A(f), w: e, h: l * A(f), fond: "texte" }),
        rond(`${id}_c`, f, cx, cy, r, { bordure: "texte", epaisseur: e }),
      )
    }
    if (!c.photo) { repere("d_rHG", X(f, 0.06), y0 + 0.035 * a); repere("d_rHD", X(f, 0.94), y0 + 0.035 * a) }
    repere("d_rBD", X(f, 0.94), y1 - 0.035 * a)
    // La gamme de contrôle : des carrés cyan, magenta, noir, puis leurs demi-teintes et leurs quarts de teinte.
    const teintes: ["accent" | "primaire" | "texte", number][] = [["accent", 1], ["primaire", 1], ["texte", 1], ["accent", 0.5], ["primaire", 0.5], ["texte", 0.5], ["accent", 0.2], ["primaire", 0.2], ["texte", 0.2]]
    const s = 0.03 * u, x0 = X(f, 0.06)
    teintes.forEach(([fond, opacite], k) => els.push(D({ id: `d_g${k}`, genre: "pastille", x: x0 + k * s, y: y1 - 0.035 * a - (s / 2) * A(f), w: s, h: s * A(f), fond, opacite })))
    return els
  },
}

// ── 166. Pouls ───────────────────────────────────────────────────────────────
// Un cabinet de soins : un bleu-vert d'hôpital très pâle, le tracé d'un pouls au pied, une croix discrète en tête.
const pouls: Theme = {
  id: "pouls", nom: "Pouls", ambiance: "Minimal",
  description: "Un cabinet de soins : un bleu-vert très pâle, le rythme d'un pouls en barres au pied, un cœur discret en tête.",
  pourQui: "Kinés et ostéopathes, cabinets médicaux et dentaires, infirmiers, maisons de santé, centres de dépistage",
  palette: { fond: "#EEF7F6", surface: "#D5ECE9", texte: "#0F2E33", primaire: "#0E6E73", accent: "#C93A4A", discret: "#3D5A5E" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.033, "primaire", { majuscules: true, espacement: 0.05, poids: 600 }),
    hero: ST("titre", 0.092, "texte", { interligne: 1 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "surface" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le tracé : une ligne de base et des barres centrées dessus, au rythme d'un pouls (repos, pic, rebond).
    const yb = y1 - 0.045 * a, xa = X(f, 0.5), xb = X(f, 0.95)
    els.push(D({ id: "d_base", genre: "pastille", x: xa, y: yb - 0.0015 * a, w: xb - xa, h: 0.003 * a, fond: "primaire", opacite: 0.5 }))
    const RYTHME = [0.12, 0.12, 0.12, 0.45, 1, 0.3, 0.12, 0.12, 0.12, 0.12, 0.45, 1, 0.3, 0.12, 0.12]
    const pas = (xb - xa) / RYTHME.length, w = pas * 0.42
    RYTHME.forEach((v, k) => {
      const h = v * 0.075 * a
      els.push(D({ id: `d_b${k}`, genre: "pastille", x: xa + k * pas + (pas - w) / 2, y: yb - h / 2, w, h, fond: v === 1 ? "accent" : "primaire", rayon: w / 2 }))
    })
    // Le cœur, en tête (absent avec une photo).
    if (!c.photo) els.push(dessin("d_coeur", f, X(f, 0.9), y0 + 0.05 * a, 0.055 * u, "picto:coeur", "accent"))
    return els
  },
}

// ── 167. Argile ──────────────────────────────────────────────────────────────
// Un atelier de céramique : une terre cuite claire, les cercles d'un tour de potier dans le coin, des traces de doigts.
const argile: Theme = {
  id: "argile", nom: "Argile", ambiance: "Chaleureux",
  description: "Un atelier de céramique : une terre claire, les cercles concentriques d'un tour de potier dans le coin, un émail qui coule.",
  pourQui: "Céramistes et ateliers de poterie, cours de modelage, boutiques d'artisanat, cafés-ateliers, marchés de créateurs",
  palette: { fond: "#F1E2D3", surface: "#E3C9AF", texte: "#3A2418", primaire: "#9C4221", accent: "#3F6B5C", discret: "#6B5244" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.031, "accent", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { interligne: 0.96, poids: 600 }),
    titre: ST("titre", 0.066, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "accent", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le tour de potier : des anneaux concentriques, de plus en plus fins, au coin bas droit.
    const cx = X(f, 0.9), cy = y1 - 0.08 * a
    for (let k = 0; k < 5; k++) els.push(rond(`d_t${k}`, f, cx, cy, (0.025 + k * 0.022) * u, { bordure: k % 2 ? "primaire" : "surface", epaisseur: (0.006 - k * 0.0008) * u, opacite: 0.9 - k * 0.12 }))
    els.push(rond("d_tC", f, cx, cy, 0.012 * u, { fond: "primaire" }))
    // L'émail qui coule du haut, en vert (absent avec une photo).
    if (!c.photo) {
      const h = 0.018 * a
      els.push(D({ id: "d_em", genre: "pastille", x: 0, y: y0, w: 1, h, fond: "accent" }))
      const g: [number, number][] = [[0.12, 0.03], [0.3, 0.05], [0.52, 0.025], [0.74, 0.045], [0.9, 0.03]]
      g.forEach(([x, l], k) => els.push(D({ id: `d_eg${k}`, genre: "pastille", x: X(f, x) - 0.009 * u, y: y0 + h * 0.5, w: 0.018 * u, h: l * a, fond: "accent", rayon: 0.009 * u })))
    }
    return els
  },
}

// ── 168. Souffle ─────────────────────────────────────────────────────────────
// Un studio de yoga : un sauge très doux, un soleil levant en demi-cercles concentriques au pied, du calme partout.
const souffle: Theme = {
  id: "souffle", nom: "Souffle", ambiance: "Minimal",
  description: "Un studio de yoga : un vert sauge très doux, un soleil levant en demi-cercles concentriques au pied, beaucoup d'air.",
  pourQui: "Studios de yoga et de pilates, méditation, sophrologues, retraites et stages, salons de massage, salons de thé calmes",
  palette: { fond: "#EEF1E8", surface: "#D9E1CF", texte: "#24301F", primaire: "#4F6B3A", accent: "#B85C38", discret: "#56604E" },
  polices: { titre: "cormorant-leger", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.033, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { interligne: 0.96 }),
    titre: ST("titre", 0.068, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le soleil levant : des demi-cercles concentriques posés sur une ligne d'horizon, dans le coin bas gauche.
    const cx = X(f, 0.13), yH = y1 - 0.02 * a
    for (let k = 3; k >= 0; k--) {
      const r = (0.035 + k * 0.03) * u
      els.push(dessin(`d_s${k}`, f, cx, yH - r * A(f), 2 * r, "forme:demi", k === 0 ? "accent" : "surface", { opacite: k === 0 ? 1 : 1 - k * 0.18 }))
    }
    els.push(D({ id: "d_hor", genre: "pastille", x: X(f, 0.04), y: yH, w: X(f, 0.96) - X(f, 0.04), h: 0.003 * a, fond: "primaire", opacite: 0.6 }))
    // Trois points de respiration, en tête (absents avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) els.push(rond(`d_r${k}`, f, 0.5 + (k - 1) * 0.03 * u, y0 + 0.04 * a, (0.004 + k * 0.002) * u, { fond: "primaire", opacite: 0.5 + k * 0.2 }))
    return els
  },
}

export const THEMES_METIERS: readonly Theme[] = [miel, bleuDeTravail, rayonnage, flotteur, quadri, pouls, argile, souffle]
