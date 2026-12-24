// themesRegions.ts — la collection « Régions » : huit styles de terroir de plus (v764).
//
// Les tables et les comptoirs qui se réclament d'une région : la Provence et sa lavande, l'Alsace et ses colombages,
// la Normandie et ses pommiers, l'Auvergne et ses volcans, la Corse et son maquis, la Camargue et sa croix, le
// Nord et son beffroi, Marseille et ses calanques. Mêmes règles que themes.ts : contrastes vérifiés par le banc,
// décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni
// cosinus. Titres en Cormorant (DM Serif pour Beffroi) : ce sont eux qui gardent le corps des noms longs quand le programme se
// pose en colonnes sur l'écran 16:9 (v762). Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

const textesDe = (titre: "texte" | "primaire", accent: "accent" | "primaire", h = 0.1, t = 0.06, poids?: 600): Textes => ({
  etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
  hero: ST("titre", h, titre, { interligne: 0.98, ...(poids ? { poids } : {}) }),
  titre: ST("titre", t, titre, poids ? { poids } : {}),
  cle: ST("corps", 0.034, "primaire", { poids: 600 }),
  sous: ST("accent", 0.056, accent),
  texte: ST("corps", 0.033, "texte"),
  discret: ST("corps", 0.03, "discret"),
  signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
})

// ── 193. Lavande ─────────────────────────────────────────────────────────────
// La Provence : un mauve doux, des rangs de lavande qui filent vers l'horizon au pied, un soleil en tête.
const lavande: Theme = {
  id: "lavande", nom: "Lavande", ambiance: "Chaleureux",
  description: "La Provence : un mauve poudré, des rangs de lavande qui filent vers l'horizon au pied, un grand soleil en tête.",
  pourQui: "Tables provençales, mas et bastides, savonneries, marchés du Midi, épiceries du Sud",
  palette: { fond: "#EDE6F4", surface: "#FFFFFF", texte: "#2C2140", primaire: "#5B3F8C", accent: "#A8551F", discret: "#4F4561" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("texte", "primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Cinq rangs de lavande, de plus en plus courts et serrés vers le haut : chacun une file d'épis en losanges.
    for (let r = 0; r < 4; r++) {
      const y = y1 - (0.015 + r * 0.03) * a, n = 9 - r, pas = (0.36 - r * 0.05) * u / n, x0 = X(f, 0.97) - n * pas
      for (let k = 0; k < n; k++) els.push(losange(`d_l${r}_${k}`, f, x0 + (k + 0.5) * pas, y, pas * (0.75 - r * 0.08), r % 2 ? "primaire" : "discret"))
    }
    // Le soleil, en tête (absent avec une photo).
    if (!c.photo) els.push(rond("d_soleil", f, X(f, 0.1), bornes(c, 0).y0 + 0.05 * a, 0.035 * u, { fond: "accent", opacite: 0.85 }))
    return els
  },
}

// ── 194. Colombage ───────────────────────────────────────────────────────────
// L'Alsace : un blanc de chaux, une façade à colombages dans le coin (poutres en croix), un cœur découpé.
const colombage: Theme = {
  id: "colombage", nom: "Colombage", ambiance: "Chaleureux",
  description: "L'Alsace : un blanc de chaux, une façade à colombages dans le coin avec ses poutres en croix, un cœur découpé dans le volet.",
  pourQui: "Winstubs et tables alsaciennes, tartes flambées, marchés de Noël, boulangeries de l'Est, gîtes",
  palette: { fond: "#FBF6EC", surface: "#F1E3C8", texte: "#2D1D12", primaire: "#6E3A1E", accent: "#B0242B", discret: "#5A4636" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("texte", "accent", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La façade : un panneau crème, ses montants, sa traverse, deux croix de Saint-André, le cœur.
    const w = 0.24 * u, h = 0.2 * a, x = X(f, 0.97) - w, y = y1 - h, e = 0.008 * u
    els.push(D({ id: "d_facade", genre: "pastille", x, y, w, h, fond: "surface" }))
    for (const [i, xx] of [x, x + w / 2 - e / 2, x + w - e].entries()) els.push(D({ id: `d_mt${i}`, genre: "pastille", x: xx, y, w: e, h, fond: "primaire" }))
    els.push(
      D({ id: "d_sabliere", genre: "pastille", x, y, w, h: e * A(f), fond: "primaire" }),
      D({ id: "d_traverse", genre: "pastille", x, y: y + h / 2, w, h: e * A(f), fond: "primaire" }),
    )
    // Les croix de Saint-André, sous la traverse : deux traits à ±40°, assez longs pour joindre les coins.
    const diag = Math.hypot(w / 2, (h / 2) / A(f))
    for (const [i, s] of [1, -1].entries()) els.push(D({ id: `d_cx${i}`, genre: "trait", x: x + w / 4 - diag / 2 + e / 2, y: y + h * 0.75, w: diag - e, h: e * A(f) * 0.8, fond: "primaire", rotation: s * 40 }))
    els.push(dessin("d_coeur", f, x + w * 0.75, y + h * 0.27, 0.05 * u, "picto:coeur", "accent"))
    // En tête, une frise de petits cœurs (absente avec une photo).
    if (!c.photo) for (let k = 0; k < 4; k++) els.push(dessin(`d_fr${k}`, f, X(f, 0.07 + k * 0.045), bornes(c, 0).y0 + 0.04 * a, 0.026 * u, "picto:coeur", k % 2 ? "primaire" : "accent"))
    return els
  },
}

// ── 195. Pommier ─────────────────────────────────────────────────────────────
// La Normandie : un vert de prairie, un pommier rond dans le coin, ses pommes rouges, deux tombées dans l'herbe.
const pommier: Theme = {
  id: "pommier", nom: "Pommier", ambiance: "Chaleureux",
  description: "La Normandie : un vert de prairie tendre, un pommier rond dans le coin chargé de pommes rouges, deux tombées dans l'herbe.",
  pourQui: "Tables normandes, fermes et vergers, jus et produits de la pomme, crêperies du bocage, marchés du terroir",
  palette: { fond: "#EAF3DF", surface: "#FFFFFF", texte: "#1E3018", primaire: "#2F5E25", accent: "#B42318", discret: "#46583F" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "caveat" },
  textes: textesDe("texte", "primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le pommier : un tronc, une couronne de trois disques, six pommes.
    const cx = X(f, 0.84), yB = y1 - 0.005 * a
    els.push(D({ id: "d_tronc", genre: "pastille", x: cx - 0.012 * u, y: yB - 0.12 * a, w: 0.024 * u, h: 0.12 * a, fond: "discret", rayon: 0.004 * u }))
    const couronne: [number, number, number][] = [[0, -0.2, 0.085], [-0.06, -0.15, 0.065], [0.065, -0.15, 0.065]]
    couronne.forEach(([dx, dy, r], k) => els.push(rond(`d_co${k}`, f, cx + dx * u, yB + dy * a, r * u, { fond: "primaire" })))
    const pommes: [number, number][] = [[-0.05, -0.17], [0.02, -0.23], [0.06, -0.16], [-0.02, -0.13], [0.09, -0.12], [-0.08, -0.12]]
    pommes.forEach(([dx, dy], k) => els.push(rond(`d_p${k}`, f, cx + dx * u, yB + dy * a, 0.013 * u, { fond: "accent" })))
    for (let k = 0; k < 2; k++) els.push(rond(`d_tb${k}`, f, cx + (0.07 + k * 0.035) * u, yB - 0.008 * a, 0.012 * u, { fond: "accent" }))
    // En tête, des fleurs de pommier (absentes avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) els.push(dessin(`d_fl${k}`, f, X(f, 0.07 + k * 0.05), bornes(c, 0).y0 + (0.035 + (k % 2) * 0.015) * a, 0.026 * u, "forme:etincelle", "accent", { opacite: 0.75 }))
    return els
  },
}

// ── 196. Volcan ──────────────────────────────────────────────────────────────
// L'Auvergne : un vert sombre de pâture, la chaîne des puys au pied (trois cônes), un nuage en tête.
const volcan: Theme = {
  id: "volcan", nom: "Volcan", ambiance: "Élégant",
  description: "L'Auvergne : un vert sombre de pâture, la chaîne des puys au pied en trois cônes arrondis, un nuage blanc en tête.",
  pourQui: "Tables auvergnates, burons et fromageries, gîtes de montagne, randonnées, marchés du Massif central",
  palette: { fond: "#1E3328", surface: "#2B4A3A", texte: "#F3F1E7", primaire: "#E7C873", accent: "#D9E7C9", discret: "#C2CDBF" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("texte", "primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Trois puys : des demi-disques posés au pied, le plus haut au centre, son cratère clair.
    const puys: [number, number, number][] = [[0.64, 0.2, 0.4], [0.8, 0.3, 0.55], [0.95, 0.22, 0.4]]
    puys.forEach(([x, w, o], k) => els.push(dessin(`d_puy${k}`, f, X(f, x), y1 + 0.01 * a - (w * u / 2) * A(f), w * u, "forme:demi", "discret", { opacite: o })))
    // Le cratère du grand puy : un petit trait doré à son sommet.
    els.push(D({ id: "d_cratere", genre: "pastille", x: X(f, 0.8) - 0.025 * u, y: y1 + 0.01 * a - 0.15 * u * A(f) - 0.004 * a, w: 0.05 * u, h: 0.008 * a, fond: "primaire", rayon: 0.004 * u }))
    // Le nuage en tête : trois disques qui se chevauchent (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      const n: [number, number, number][] = [[0.08, 0.05, 0.02], [0.11, 0.04, 0.026], [0.145, 0.05, 0.019]]
      n.forEach(([x, y, r], k) => els.push(rond(`d_nu${k}`, f, X(f, x), y0 + y * a, r * u, { fond: "accent", opacite: 0.85 })))
    }
    return els
  },
}

// ── 197. Maquis ──────────────────────────────────────────────────────────────
// La Corse : un vert maquis profond, une côte rocheuse qui plonge dans la mer, des baies d'arbousier, l'immortelle.
const maquis: Theme = {
  id: "maquis", nom: "Maquis", ambiance: "Élégant",
  description: "La Corse : un vert maquis profond, une côte rocheuse au pied qui plonge dans le bleu, des baies d'arbousier rouges.",
  pourQui: "Tables corses, charcuteries et fromages de l'île, paillotes, épiceries insulaires, gîtes du maquis",
  palette: { fond: "#20352E", surface: "#2E4A40", texte: "#F5F0E4", primaire: "#E9B44C", accent: "#F28B6E", discret: "#C8D1C6" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("texte", "primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La mer, une bande bleue au pied, et la côte : deux rochers arrondis qui y plongent.
    els.push(D({ id: "d_mer", genre: "pastille", x: X(f, 0.55), y: y1 - 0.02 * a, w: X(f, 1) - X(f, 0.55), h: 0.04 * a, fond: "discret", opacite: 0.35 }))
    els.push(
      dessin("d_roc1", f, X(f, 0.88), y1 + 0.01 * a - 0.11 * u * A(f), 0.22 * u, "forme:demi", "discret", { opacite: 0.45 }),
      dessin("d_roc2", f, X(f, 0.73), y1 + 0.01 * a - 0.07 * u * A(f), 0.14 * u, "forme:demi", "discret", { opacite: 0.35 }),
    )
    // Les arbousiers : des baies rouges et orangées sur la côte.
    const baies: [number, number][] = [[0.84, -0.07], [0.87, -0.085], [0.9, -0.07], [0.93, -0.06], [0.72, -0.04]]
    baies.forEach(([x, dy], k) => els.push(rond(`d_ba${k}`, f, X(f, x), y1 + dy * a, 0.011 * u, { fond: k % 2 ? "primaire" : "accent" })))
    // En tête, un brin d'immortelle : trois petites fleurs jaunes (absent avec une photo).
    if (!c.photo) for (let k = 0; k < 3; k++) els.push(dessin(`d_im${k}`, f, X(f, 0.07 + k * 0.04), bornes(c, 0).y0 + (0.04 + (k % 2) * 0.012) * a, 0.024 * u, "forme:etincelle", "primaire"))
    return els
  },
}

// ── 198. Camargue ────────────────────────────────────────────────────────────
// La Camargue : un rose de salin, la croix camarguaise dans le coin (trident, cœur, ancre), l'étang.
const camargue: Theme = {
  id: "camargue", nom: "Camargue", ambiance: "Élégant",
  description: "La Camargue : un rose de salin, la croix camarguaise dans le coin avec son trident, son cœur et son ancre, l'étang, le soleil bas.",
  pourQui: "Manades et mas camarguais, tables de riz et de taureau, salins, gîtes d'étang, balades à cheval",
  palette: { fond: "#FCE9E4", surface: "#FFFFFF", texte: "#3A1C1F", primaire: "#A3344A", accent: "#2E6F86", discret: "#5E4447" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("texte", "primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'étang : un trait bleu au pied.
    els.push(D({ id: "d_etang", genre: "pastille", x: X(f, 0.62), y: y1 - 0.004 * a, w: X(f, 0.98) - X(f, 0.62), h: 0.006 * a, fond: "accent", rayon: 0.003 * u, opacite: 0.6 }))
    // La croix camarguaise : le trident (la foi), le cœur (la charité), l'ancre (l'espérance).
    const cx = X(f, 0.84), hC = 0.22 * a, yH = y1 - 0.03 * a - hC, e = 0.008 * u, bras = 0.11 * u
    els.push(
      D({ id: "d_fut", genre: "pastille", x: cx - e / 2, y: yH, w: e, h: hC, fond: "primaire" }),
      D({ id: "d_bras", genre: "pastille", x: cx - bras / 2, y: yH + hC * 0.22, w: bras, h: e * A(f), fond: "primaire" }),
      losange("d_tH", f, cx, yH, 0.03 * u, "primaire"),
      losange("d_tG", f, cx - bras / 2, yH + hC * 0.22 + e * A(f) / 2, 0.03 * u, "primaire"),
      losange("d_tD", f, cx + bras / 2, yH + hC * 0.22 + e * A(f) / 2, 0.03 * u, "primaire"),
      dessin("d_coeur", f, cx, yH + hC * 0.55, 0.06 * u, "picto:coeur", "accent"),
      dessin("d_ancre", f, cx, yH + hC - 0.03 * u * A(f), 0.12 * u, "forme:demi", "primaire", { rotation: 180 }),
      dessin("d_ancreV", f, cx, yH + hC - 0.03 * u * A(f) - 0.006 * a, 0.1 * u, "forme:demi", "fond", { rotation: 180 }),
    )
    // Le soleil bas, en tête (absent avec une photo).
    if (!c.photo) els.push(dessin("d_soleil", f, X(f, 0.1), bornes(c, 0).y0 + 0.05 * a, 0.08 * u, "forme:demi", "accent", { opacite: 0.7 }))
    return els
  },
}

// ── 199. Beffroi ─────────────────────────────────────────────────────────────
// Le Nord : un rouge de brique, le beffroi au pied (tour, cadran, flèche), un liseré de briques en tête.
const beffroi: Theme = {
  id: "beffroi", nom: "Beffroi", ambiance: "Rétro",
  description: "Le Nord : un rouge brique chaleureux, le beffroi au pied avec son cadran et sa flèche, des rangs de briques en tête.",
  pourQui: "Estaminets et tables du Nord, friteries, braderies, carnavals de Flandre, boulangeries de la région lilloise",
  palette: { fond: "#7A2E22", surface: "#94402F", texte: "#FFF3E8", primaire: "#F4C76B", accent: "#FFD9C7", discret: "#EBCDBF" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: textesDe("texte", "primaire", 0.1, 0.06),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La tour : un fût, une chambre des cloches plus large, le cadran doré, la flèche en losange.
    const cx = X(f, 0.86), w = 0.07 * u, hT = 0.22 * a, yB = y1
    els.push(
      D({ id: "d_fut", genre: "pastille", x: cx - w / 2, y: yB - hT, w, h: hT, fond: "surface" }),
      D({ id: "d_chambre", genre: "pastille", x: cx - w * 0.65, y: yB - hT - 0.05 * a, w: w * 1.3, h: 0.05 * a, fond: "surface" }),
      rond("d_cadran", f, cx, yB - hT + 0.035 * a, 0.022 * u, { fond: "primaire" }),
      losange("d_fleche", f, cx, yB - hT - 0.08 * a, 0.05 * u, "surface"),
      D({ id: "d_porte", genre: "pastille", x: cx - w * 0.2, y: yB - 0.04 * a, w: w * 0.4, h: 0.04 * a, fond: "fond", rayon: 0.01 * u }),
    )
    // Des maisons basses de part et d'autre.
    for (const [k, [dx, hh]] of ([[-0.12, 0.06], [-0.07, 0.08], [0.07, 0.07]] as [number, number][]).entries()) els.push(D({ id: `d_mai${k}`, genre: "pastille", x: cx + dx * u - 0.022 * u, y: yB - hh * a, w: 0.044 * u, h: hh * a, fond: "surface", opacite: 0.7 }))
    // En tête, deux rangs de briques (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, l = 0.03 * u, hb = 0.012 * a
      for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) els.push(D({ id: `d_bq${r}_${k}`, genre: "pastille", x: X(f, 0.06) + k * (l + 0.004 * u) + (r ? l / 2 : 0), y: y0 + 0.03 * a + r * (hb + 0.004 * a), w: l, h: hb, fond: "surface" }))
    }
    return els
  },
}

// ── 200. Calanque ────────────────────────────────────────────────────────────
// Marseille : un blanc calcaire, une crique turquoise entre deux falaises au pied, un voilier, le soleil.
const calanque: Theme = {
  id: "calanque", nom: "Calanque", ambiance: "Minimal",
  description: "Marseille et la côte : un blanc calcaire lumineux, une crique turquoise entre deux falaises au pied, un petit voilier.",
  pourQui: "Tables marseillaises, cabanons et bouillabaisses, glaciers du Vieux-Port, loueurs de bateaux, plages privées",
  palette: { fond: "#F7F4EE", surface: "#FFFFFF", texte: "#14313A", primaire: "#0D6B78", accent: "#C24D2C", discret: "#4A5A5E" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: textesDe("texte", "primaire", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La crique : l'eau turquoise, deux falaises calcaires en biais de part et d'autre.
    const x0 = X(f, 0.62), x1 = X(f, 0.98)
    els.push(D({ id: "d_eau", genre: "pastille", x: x0, y: y1 - 0.06 * a, w: x1 - x0, h: 0.06 * a, fond: "primaire", opacite: 0.8 }))
    els.push(
      dessin("d_falG", f, x0, y1 - 0.02 * a - 0.08 * u * A(f), 0.16 * u, "forme:demi", "discret", { opacite: 0.5 }),
      dessin("d_falD", f, x1, y1 - 0.02 * a - 0.12 * u * A(f), 0.24 * u, "forme:demi", "discret", { opacite: 0.5 }),
    )
    // Le voilier : une coque, un mât, une voile en demi-disque couché.
    const xv = (x0 + x1) / 2 - 0.02 * u, yv = y1 - 0.07 * a
    els.push(
      D({ id: "d_coque", genre: "pastille", x: xv - 0.045 * u, y: yv, w: 0.09 * u, h: 0.016 * a, fond: "texte", rayon: 0.008 * u }),
      D({ id: "d_mat", genre: "trait", x: xv - 0.0015 * u, y: yv - 0.11 * a, w: 0.003 * u, h: 0.11 * a, fond: "texte" }),
      dessin("d_voilure", f, xv + 0.002 * u, yv - 0.055 * a, 0.1 * u, "forme:demi", "accent", { rotation: 90 }),
    )
    // Le soleil, en tête (absent avec une photo).
    if (!c.photo) els.push(rond("d_soleil", f, X(f, 0.1), bornes(c, 0).y0 + 0.05 * a, 0.03 * u, { fond: "accent" }))
    return els
  },
}

export const THEMES_REGIONS: readonly Theme[] = [lavande, colombage, pommier, volcan, maquis, camargue, beffroi, calanque]
