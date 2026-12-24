// themesQuartier.ts — la collection « Quartier » : huit styles de plus dans la banque du Studio (v752).
//
// Huit commerces et lieux de quartier que la banque ne servait pas encore : la croix verte d'une officine, l'atelier
// d'un garage, le hublot d'une laverie, la route d'une auto-école, les empreintes d'un cabinet vétérinaire, le rideau
// d'un théâtre, la nuit d'un camping et les roues d'un atelier vélo. Mêmes règles que themes.ts : contrastes vérifiés
// par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ;
// aucun sinus ni cosinus. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, cadre, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 145. Officine ────────────────────────────────────────────────────────────
// Une pharmacie : un blanc net, la croix verte en tête, un filet vert, une rangée de petites croix au pied.
const officine: Theme = {
  id: "officine", nom: "Officine", ambiance: "Minimal",
  description: "Une pharmacie : un blanc net, la croix verte en tête, un filet vert tout autour, de petites croix au pied.",
  pourQui: "Pharmacies et parapharmacies, herboristeries, opticiens, laboratoires, cabinets de santé et magasins bio",
  palette: { fond: "#F4F8F5", surface: "#E2EEE6", texte: "#10362A", primaire: "#0B7046", accent: "#0B7046", discret: "#3F5A50" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.03, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.092, "texte", { interligne: 1 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = [cadre("d_filet", X(f, 0.04), y0, y1, { bordure: "primaire", epaisseur: 0.003 * u, rayon: 0.02 * u })]
    // Une croix : deux barres égales, centre (cx, cy), branche de longueur l.
    const croix = (id: string, cx: number, cy: number, l: number, role: "primaire", opacite = 1) => {
      const b = l / 3
      els.push(
        D({ id: `${id}_h`, genre: "pastille", x: cx - l / 2, y: cy - (b / 2) * A(f), w: l, h: b * A(f), fond: role, opacite }),
        D({ id: `${id}_v`, genre: "pastille", x: cx - b / 2, y: cy - (l / 2) * A(f), w: b, h: l * A(f), fond: role, opacite }),
      )
    }
    if (!c.photo) croix("d_croix", X(f, 0.86), y0 + 0.075 * a, 0.075 * u, "primaire")
    const n = 7, xa = X(f, 0.12), xb = X(f, 0.88)
    for (let k = 0; k < n; k++) croix(`d_pc${k}`, xa + (k + 0.5) * (xb - xa) / n, y1 - 0.03 * a, 0.022 * u, "primaire", 0.3)
    return els
  },
}

// ── 146. Garage ──────────────────────────────────────────────────────────────
// Un atelier mécanique : un gris d'asphalte, une bande de sculpture de pneu en tête et au pied, le jaune des balisages.
const garage: Theme = {
  id: "garage", nom: "Garage", ambiance: "Brut",
  description: "Un atelier mécanique : un gris d'asphalte, des bandes de pneu crantées en tête et au pied, un jaune de balisage.",
  pourQui: "Garages et carrosseries, contrôles techniques, centres auto, concessions motos, lavages auto et dépanneurs",
  palette: { fond: "#1E2124", surface: "#2E3236", texte: "#F2F2F0", primaire: "#F5B700", accent: "#F5B700", discret: "#B9BDC2" },
  polices: { titre: "anton", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.033, "primaire", { majuscules: true, espacement: 0.02 }),
    hero: ST("titre", 0.118, "texte", { majuscules: true, interligne: 0.96 }),
    titre: ST("titre", 0.07, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.044, "primaire", { majuscules: true }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.11, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Une bande de pneu : un ruban sombre, des crans en losange alternés en deux rangs.
    const bande = (id: string, y: number) => {
      const h = 0.05 * a, xa = X(f, 0.04), xb = X(f, 0.96)
      els.push(D({ id: `${id}_r`, genre: "pastille", x: xa, y, w: xb - xa, h, fond: "surface", rayon: 0.008 * u }))
      const p = 0.03 * u, m = Math.floor((xb - xa) / p), cw = 0.014 * u
      for (let k = 0; k < m; k++) {
        const cx = xa + (k + 0.5) * (xb - xa) / m
        els.push(D({ id: `${id}${k}`, genre: "pastille", x: cx - cw / 2, y: y + (k % 2 ? 0.12 : 0.52) * h, w: cw, h: 0.36 * h, fond: "discret", rotation: 30, opacite: 0.55 }))
      }
    }
    if (!c.photo) bande("d_pH", y0)
    bande("d_pB", y1 - 0.05 * a)
    // Le balisage jaune, le long du bord gauche.
    els.push(D({ id: "d_balise", genre: "pastille", x: X(f, 0.04), y: y0 + 0.08 * a, w: 0.012 * u, h: y1 - y0 - 0.16 * a, fond: "primaire" }))
    return els
  },
}

// ── 147. Hublot ──────────────────────────────────────────────────────────────
// Une laverie : un bleu lessive très clair, le grand hublot d'une machine dans un coin, des bulles qui montent.
const hublot: Theme = {
  id: "hublot", nom: "Hublot", ambiance: "Minimal",
  description: "Une laverie : un bleu lessive très clair, le hublot d'une machine dans le coin, des bulles qui montent le long du bord.",
  pourQui: "Laveries et pressings, retoucheries, blanchisseries, services de ménage, droguerie et boutiques zéro déchet",
  palette: { fond: "#E8F2F8", surface: "#D2E5F1", texte: "#12324A", primaire: "#1B6698", accent: "#D23A56", discret: "#3E5B74" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "dmsans" },
  echelle: 0.94,
  textes: {
    etiquette: ST("corps", 0.03, "primaire", { majuscules: true, espacement: 0.05, poids: 600 }),
    hero: ST("titre", 0.084, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.05, "texte"),
    cle: ST("corps", 0.034, "accent", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "accent" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le hublot : un anneau épais, une vitre plus claire, un reflet.
    const cx = X(f, 0.87), cy = y1 - 0.11 * a, r = 0.095 * u
    els.push(
      rond("d_hA", f, cx, cy, r, { fond: "surface", bordure: "primaire", epaisseur: 0.014 * u }),
      rond("d_hV", f, cx, cy, r * 0.62, { bordure: "primaire", epaisseur: 0.003 * u, opacite: 0.6 }),
      D({ id: "d_hR", genre: "pastille", x: cx - r * 0.38, y: cy - r * 0.42 * A(f), w: r * 0.16, h: r * 0.34 * A(f), fond: "fond", rayon: r * 0.08, rotation: 35 }),
    )
    // Les bulles, le long du bord gauche, de plus en plus petites en montant.
    const bulles: [number, number, number][] = [[0.05, 0.86, 0.022], [0.085, 0.74, 0.015], [0.045, 0.64, 0.011], [0.075, 0.55, 0.008], [0.05, 0.47, 0.006]]
    bulles.forEach(([x, y, rr], k) => els.push(rond(`d_b${k}`, f, X(f, x), y0 + (y1 - y0) * y, rr * u, { bordure: "primaire", epaisseur: 0.0025 * u, opacite: 0.75 })))
    if (!c.photo) els.push(rond("d_bH", f, X(f, 0.9), y0 + 0.05 * a, 0.012 * u, { bordure: "primaire", epaisseur: 0.0025 * u, opacite: 0.75 }))
    return els
  },
}

// ── 148. Route ───────────────────────────────────────────────────────────────
// Une auto-école : un bitume, les pointillés blancs des marquages sur les deux bords, un panneau rond cerclé de rouge.
const route: Theme = {
  id: "route", nom: "Route", ambiance: "Brut",
  description: "Une auto-école : un bitume, les pointillés blancs des marquages au sol sur les deux bords, un panneau cerclé de rouge.",
  pourQui: "Auto-écoles et moto-écoles, transports et taxis, sécurité routière, livraisons, location de véhicules",
  palette: { fond: "#2A2C30", surface: "#3A3D42", texte: "#FFFFFF", primaire: "#FFFFFF", accent: "#FF5A5F", discret: "#C4C7CC" },
  polices: { titre: "archivo", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.03, "accent", { majuscules: true, espacement: 0.06 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "texte", { poids: 600 }),
    sous: ST("corps", 0.042, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "texte" },
  marge: { x: 0.12, y: 0.085 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les marquages : des tirets blancs le long des deux bords, une ligne continue à l'extérieur.
    const w = 0.012 * u, l = 0.05 * a, p = 0.09 * a, n = Math.floor((y1 - y0) / p)
    for (const [cote, x] of [["G", X(f, 0.06)], ["D", X(f, 0.94) - w]] as const) {
      for (let k = 0; k < n; k++) els.push(D({ id: `d_t${cote}${k}`, genre: "pastille", x, y: y0 + (k + 0.5) * (y1 - y0) / n - l / 2, w, h: l, fond: "texte", opacite: 0.9 }))
      els.push(D({ id: `d_l${cote}`, genre: "pastille", x: cote === "G" ? X(f, 0.03) : X(f, 0.97) - w * 0.6, y: y0, w: w * 0.6, h: y1 - y0, fond: "discret", opacite: 0.5 }))
    }
    // Le panneau rond : cerclé de rouge, fond blanc, une barre sombre (sens interdit), en tête.
    if (!c.photo) {
      const cx = 0.5, cy = y0 + 0.07 * a, r = 0.04 * u
      els.push(
        rond("d_pan", f, cx, cy, r, { fond: "texte", bordure: "accent", epaisseur: 0.009 * u }),
        D({ id: "d_panB", genre: "pastille", x: cx - r * 0.55, y: cy - r * 0.14 * A(f), w: r * 1.1, h: r * 0.28 * A(f), fond: "fond" }),
      )
    }
    return els
  },
}

// ── 149. Patte ───────────────────────────────────────────────────────────────
// Un cabinet vétérinaire : un crème tendre, une piste d'empreintes au pied, deux pas égarés en tête.
const patte: Theme = {
  id: "patte", nom: "Patte", ambiance: "Chaleureux",
  description: "Un cabinet vétérinaire : un crème tendre, une piste d'empreintes de pattes au pied, deux pas égarés en tête.",
  pourQui: "Vétérinaires, toiletteurs, animaleries, pensions et éducateurs canins, refuges et cafés à chats",
  palette: { fond: "#FFF4E6", surface: "#F6E2C8", texte: "#3A2416", primaire: "#A9480C", accent: "#2C7465", discret: "#6B5444" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.03, "accent", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { interligne: 1 }),
    titre: ST("titre", 0.06, "texte"),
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
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Une empreinte : un coussinet, quatre doigts en arc au-dessus. Taille s en fraction de la largeur.
    const empreinte = (id: string, cx: number, cy: number, s: number, op: number) => {
      els.push(D({ id: `${id}_c`, genre: "cadre", x: cx - s * 0.5, y: cy - s * 0.1 * A(f), w: s, h: s * 0.8 * A(f), rayon: s * 0.4, fond: "primaire", opacite: op }))
      const doigts: [number, number][] = [[-0.52, -0.3], [-0.18, -0.58], [0.18, -0.58], [0.52, -0.3]]
      doigts.forEach(([dx, dy], k) => els.push(rond(`${id}_d${k}`, f, cx + dx * s, cy + dy * s * A(f), s * 0.18, { fond: "primaire", opacite: op })))
    }
    // La piste, au pied, de droite à gauche, de plus en plus pâle : elle passe sous le texte, jamais dessus.
    const pas: [number, number][] = [[0.9, 0.05], [0.81, 0.09], [0.72, 0.05], [0.63, 0.09]]
    pas.forEach(([x, dy], k) => empreinte(`d_e${k}`, X(f, x), y1 - dy * a, 0.036 * u, 0.85 - k * 0.17))
    if (!c.photo) {
      empreinte("d_eH1", X(f, 0.86), y0 + 0.06 * a, 0.04 * u, 0.5)
      empreinte("d_eH2", X(f, 0.93), y0 + 0.12 * a, 0.04 * u, 0.35)
    }
    return els
  },
}

// ── 150. Rideau ──────────────────────────────────────────────────────────────
// Un théâtre : un velours bordeaux, les plis du rideau sur les deux côtés, un lambrequin or à franges en tête.
const rideau: Theme = {
  id: "rideau", nom: "Rideau", ambiance: "Élégant",
  description: "Un théâtre : un velours bordeaux, les plis du rideau sur les deux côtés, un lambrequin à franges dorées en tête.",
  pourQui: "Théâtres et cafés-théâtres, salles de spectacle, cabarets, cours de théâtre, magiciens et soirées d'impro",
  palette: { fond: "#4A0D14", surface: "#5E1520", texte: "#FBF1E0", primaire: "#E8C26A", accent: "#E8C26A", discret: "#DCC6B4" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.033, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { interligne: 0.96, poids: 600 }),
    titre: ST("titre", 0.066, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "filet", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les plis : des bandes plus claires, étroites, de part et d'autre.
    const lp = 0.022 * u
    for (let k = 0; k < 3; k++) {
      els.push(D({ id: `d_pG${k}`, genre: "pastille", x: (k * 2 + 0.5) * lp, y: y0, w: lp, h: y1 - y0, fond: "surface", rayon: lp / 2 }))
      els.push(D({ id: `d_pD${k}`, genre: "pastille", x: 1 - (k * 2 + 1.5) * lp, y: y0, w: lp, h: y1 - y0, fond: "surface", rayon: lp / 2 }))
    }
    // Le lambrequin : une bande sombre, un galon or, des franges en gouttes (absent avec une photo).
    if (!c.photo) {
      const h = 0.04 * a
      els.push(
        D({ id: "d_lam", genre: "pastille", x: 0, y: y0, w: 1, h, fond: "surface" }),
        D({ id: "d_galon", genre: "pastille", x: 0, y: y0 + h, w: 1, h: 0.004 * a, fond: "primaire" }),
      )
      const n = Math.floor(1 / (0.04 * u)), r = 0.008 * u
      for (let k = 0; k < n; k++) els.push(rond(`d_fr${k}`, f, (k + 0.5) / n, y0 + h + 0.004 * a + r * A(f), r, { fond: "primaire" }))
    }
    // Le bord de scène : un filet or au pied.
    els.push(D({ id: "d_scene", genre: "pastille", x: X(f, 0.15), y: y1 - 0.025 * a, w: X(f, 0.85) - X(f, 0.15), h: 0.003 * a, fond: "primaire" }))
    return els
  },
}

// ── 151. Bivouac ─────────────────────────────────────────────────────────────
// Un camping : un bleu de nuit, des étoiles semées en tête, une rangée de sapins au pied, une lune.
const bivouac: Theme = {
  id: "bivouac", nom: "Bivouac", ambiance: "Chaleureux",
  description: "Un camping : un bleu de nuit, des étoiles semées en tête, une lune, une rangée de sapins au pied.",
  pourQui: "Campings et glampings, gîtes et refuges, bases de loisirs, randonnées, colonies et festivals en plein air",
  palette: { fond: "#18283A", surface: "#22364C", texte: "#F4EFE3", primaire: "#F2B84B", accent: "#F2B84B", discret: "#B8C4CF" },
  polices: { titre: "archivo", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.03, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.058, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les sapins, au pied : une rangée de tailles alternées, en rôle discret.
    const n = 9, xa = X(f, 0.04), xb = X(f, 0.96)
    for (let k = 0; k < n; k++) {
      const s = (k % 3 === 1 ? 0.075 : 0.055) * u
      els.push(dessin(`d_s${k}`, f, xa + (k + 0.5) * (xb - xa) / n, y1 - (s / 2) * A(f), s, "picto:sapin", "discret", { opacite: 0.75 }))
    }
    // Les étoiles et la lune, en tête (absentes avec une photo : la photo prend la place).
    if (!c.photo) {
      const etoiles: [number, number, number][] = [[0.08, 0.03, 0.006], [0.2, 0.07, 0.004], [0.33, 0.02, 0.005], [0.62, 0.05, 0.004], [0.72, 0.02, 0.006], [0.92, 0.09, 0.004]]
      etoiles.forEach(([x, y, r], k) => els.push(dessin(`d_et${k}`, f, X(f, x), y0 + (y + 0.02) * a, r * 4 * u, "forme:etincelle", "texte", { opacite: 0.85 })))
      els.push(dessin("d_lune", f, X(f, 0.86), y0 + 0.045 * a, 0.06 * u, "picto:lune", "primaire"))
    }
    return els
  },
}

// ── 152. Guidon ──────────────────────────────────────────────────────────────
// Un atelier vélo : un crème de maillot, une roue à rayons dans le coin, une chaîne en pointillé au pied.
const guidon: Theme = {
  id: "guidon", nom: "Guidon", ambiance: "Rétro",
  description: "Un atelier vélo : un crème de maillot, une roue à rayons dans le coin, une chaîne en pointillé tendue jusqu'à elle.",
  pourQui: "Ateliers et magasins de vélos, locations, cafés cyclistes, clubs et sorties à vélo, coursiers et vélos cargos",
  palette: { fond: "#EFE8D6", surface: "#E0D6BE", texte: "#1F3A2E", primaire: "#1F5C45", accent: "#C4431D", discret: "#4E5A50" },
  polices: { titre: "anton", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.03, "accent", { majuscules: true, espacement: 0.12, poids: 600 }),
    hero: ST("titre", 0.112, "primaire", { majuscules: true, interligne: 0.96 }),
    titre: ST("titre", 0.066, "primaire", { majuscules: true }),
    cle: ST("corps", 0.034, "accent", { poids: 600 }),
    sous: ST("accent", 0.052, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Une roue : un pneu, des rayons fins, un moyeu.
    const roue = (id: string, cx: number, cy: number, r: number) => els.push(
      rond(`${id}_p`, f, cx, cy, r, { bordure: "primaire", epaisseur: 0.008 * u }),
      dessin(`${id}_r`, f, cx, cy, 2 * r * 0.9, "rayons:16", "primaire", { opacite: 0.35 }),
      rond(`${id}_m`, f, cx, cy, r * 0.12, { fond: "accent" }),
    )
    const r = 0.075 * u, cyB = y1 - r * A(f) - 0.01 * a
    roue("d_rD", X(f, 0.89), cyB, r)
    // La chaîne : des maillons en pointillé tendus vers la roue, sous le texte.
    const xa = X(f, 0.5), xb = X(f, 0.89) - r * 1.25, m = Math.max(1, Math.floor((xb - xa) / (0.022 * u)))
    for (let k = 0; k < m; k++) els.push(D({ id: `d_ch${k}`, genre: "pastille", x: xa + k * (xb - xa) / m, y: cyB + r * 0.3 * A(f), w: (xb - xa) / m * 0.6, h: 0.006 * a, fond: "discret", rayon: 0.003 * u }))
    if (!c.photo) els.push(D({ id: "d_filetH", genre: "pastille", x: X(f, 0.06), y: y0 + 0.02 * a, w: X(f, 0.94) - X(f, 0.06), h: 0.004 * a, fond: "primaire" }))
    return els
  },
}

export const THEMES_QUARTIER: readonly Theme[] = [officine, garage, hublot, route, patte, rideau, bivouac, guidon]
