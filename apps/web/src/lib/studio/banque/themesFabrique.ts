// themesFabrique.ts — la collection « Fabrique » : huit styles de plus dans la banque du Studio (v719).
//
// Huit objets de métier : une rose des vents sur un parchemin, un échantillon de peinture, une cible de
// fléchettes, un mètre ruban, un blouson d'université, une bande de chantier, un patchwork et un papier peint
// Régence. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement,
// dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, cadre, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 129. Rose des vents ──────────────────────────────────────────────────────
// Une carte marine : un parchemin, une rose des vents dans le coin, un chemin pointillé jusqu'à la croix.
const boussole: Theme = {
  id: "boussole", nom: "Rose des vents", ambiance: "Rétro",
  description: "Une carte marine : un parchemin, une rose des vents dans le coin, un chemin pointillé qui mène à la croix.",
  pourQui: "Écoles de voile, clubs nautiques, chasses au trésor, librairies de voyage, capitaineries et bars de port",
  palette: { fond: "#F1E4C8", surface: "#FAF1DD", texte: "#2A2118", primaire: "#1F4E6B", accent: "#B5432A", discret: "#5A4C3B" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.031, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.052, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.09 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = [cadre("d_bord", X(f, 0.04), y0, y1, { bordure: "primaire", epaisseur: 0.003 * u })]
    // La rose : deux étoiles à huit branches décalées d'un huitième de tour, un cœur clair.
    const cx = X(f, 0.935), cy = y1 - 0.05 * a
    els.push(
      dessin("d_rose1", f, cx, cy, 0.12 * u, "eclat:8", "primaire", { opacite: 0.9 }),
      dessin("d_rose2", f, cx, cy, 0.08 * u, "eclat:8", "accent", { rotation: 22.5 }),
      rond("d_roseC", f, cx, cy, 0.01 * u, { fond: "surface" }),
    )
    // Le chemin du trésor, en tête : des tirets qui montent et descendent, puis la croix.
    if (!c.photo) {
      const pts: [number, number][] = [[0.08, 0.06], [0.2, 0.035], [0.32, 0.07], [0.44, 0.04], [0.56, 0.065], [0.68, 0.035], [0.8, 0.06]]
      for (let k = 0; k < pts.length - 1; k++) {
        const [xa, ya] = pts[k], [xb, yb] = pts[k + 1]
        for (let t = 0; t < 4; t++) {
          const p = (t + 0.25) / 4
          els.push(D({ id: `d_ch${k}_${t}`, genre: "pastille", x: X(f, xa + (xb - xa) * p) - 0.008 * u, y: y0 + (ya + (yb - ya) * p) * a, w: 0.016 * u, h: 0.0035 * a, fond: "discret", rayon: 0.002 * u }))
        }
      }
      const xx = X(f, 0.86), yx = y0 + 0.05 * a, l = 0.04 * u, e = 0.007 * u
      els.push(
        D({ id: "d_croix1", genre: "pastille", x: xx - l / 2, y: yx - e / 2, w: l, h: e, fond: "accent", rotation: 45 }),
        D({ id: "d_croix2", genre: "pastille", x: xx - l / 2, y: yx - e / 2, w: l, h: e, fond: "accent", rotation: -45 }),
      )
    }
    return els
  },
}

// ── 130. Échantillon ─────────────────────────────────────────────────────────
// Un échantillon de peinture : un vert profond pleine page, sa bande de nuances, son étiquette blanche au pied.
const echantillon: Theme = {
  id: "echantillon", nom: "Échantillon", ambiance: "Minimal",
  description: "Un échantillon de peinture : un vert profond pleine page, sa bande de nuances sur le côté, son étiquette blanche au pied.",
  pourQui: "Peintres en bâtiment, magasins de peinture, décorateurs, architectes d'intérieur, papeteries et ateliers de restauration",
  palette: { fond: "#2E5E4E", surface: "#F4F1EA", texte: "#F7F4EC", primaire: "#F2C14E", accent: "#E07A5F", discret: "#CFE0D8" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.03, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.094, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.11, y: 0.07 },
  // L'étiquette blanche tient le pied : le texte s'arrête au-dessus (en story, elle vit sous le bandeau d'Instagram).
  reserve: f => (f === "story" || f === "rappel" ? {} : { bas: 0.1 * A(f) }),
  decorEcran: true,
  decor: (f, c) => {
    const u = U(f), a = u * A(f)
    const story = f === "story" || f === "rappel"
    const hE = (story ? 0.07 : 0.11) * a, yE = story ? 1 - hE : Math.min(1, c.bas + 0.03) - hE
    const els: Element[] = [
      D({ id: "d_etiquette", genre: "pastille", x: 0, y: yE, w: 1, h: story ? hE : 1 - yE, fond: "surface" }),
      D({ id: "d_ligne1", genre: "trait", x: X(f, 0.08), y: yE + hE * 0.34, w: 0.22 * u, h: 0.006 * a, fond: "fond" }),
      D({ id: "d_ligne2", genre: "trait", x: X(f, 0.08), y: yE + hE * 0.6, w: 0.14 * u, h: 0.004 * a, fond: "fond", opacite: 0.6 }),
      D({ id: "d_pastilleA", genre: "pastille", x: X(f, 0.84), y: yE + hE * 0.25, w: 0.05 * u, h: hE * 0.5, fond: "primaire" }),
      D({ id: "d_pastilleB", genre: "pastille", x: X(f, 0.9), y: yE + hE * 0.25, w: 0.05 * u, h: hE * 0.5, fond: "accent" }),
    ]
    // La bande de nuances, sur le bord droit : du plus clair au plus franc.
    const y0 = story ? Math.max(0.03, c.haut) : Math.max(0.02, c.haut - 0.02), y1 = yE - 0.02 * a, n = 5, hN = (y1 - y0) / n
    for (let k = 0; k < n; k++) {
      if (c.photo && k < 2) continue
      els.push(D({ id: `d_nuance${k}`, genre: "pastille", x: X(f, 0.955), y: y0 + k * hN, w: 0.045 * u, h: hN - 0.004, fond: "surface", opacite: 0.12 + k * 0.12 }))
    }
    return els
  },
}

// ── 131. Fléchettes ──────────────────────────────────────────────────────────
// Une cible de pub : un vert de feutre sombre, ses anneaux rouges et verts dans le coin, trois fléchettes en vol.
const flechettes: Theme = {
  id: "flechettes", nom: "Fléchettes", ambiance: "Chaleureux",
  description: "Une cible de pub : un noir de comptoir, ses anneaux rouges et verts dans le coin, trois fléchettes en plein vol.",
  pourQui: "Bars à fléchettes, pubs, tournois du jeudi, lancer de haches, clubs de tir à l'arc et salles de jeux",
  palette: { fond: "#1B1F1A", surface: "#262B24", texte: "#F3EEDF", primaire: "#4DBA74", accent: "#E0483C", discret: "#BDB8A6" },
  polices: { titre: "anton", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.032, "accent", { majuscules: true, espacement: 0.04, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.062, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "accent" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.14, y: 0.09 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    // La cible, à moitié hors de l'image, dans le coin bas gauche : les anneaux du plus grand au plus petit.
    const cx = X(f, 0.0), cy = y1 + 0.03 * a
    const anneaux: [number, "accent" | "primaire" | "texte" | "fond" | "surface"][] = [[0.16, "accent"], [0.15, "fond"], [0.128, "texte"], [0.1, "primaire"], [0.09, "fond"], [0.064, "texte"], [0.032, "accent"], [0.016, "primaire"]]
    const els: Element[] = anneaux.map(([r, fond], k) => rond(`d_an${k}`, f, cx, cy, r * u, { fond, opacite: fond === "texte" ? 0.9 : 1 }))
    // Trois fléchettes en vol, en tête à droite : un fût, une pointe, un empennage.
    const fleche = (id: string, x: number, y: number) => {
      const l = 0.085 * u, e = 0.007 * a
      els.push(
        D({ id, genre: "pastille", x: x - l / 2, y: y - e / 2, w: l, h: e, fond: "texte", rotation: -32 }),
        D({ id: `${id}_emp`, genre: "pastille", x: x + l * 0.3, y: y - 0.04 * a, w: 0.03 * u, h: 0.03 * a, fond: "accent", rotation: 13 }),
      )
    }
    if (!c.photo) { fleche("d_fl1", X(f, 0.92), y0 + 0.04 * a); fleche("d_fl2", X(f, 0.94), y0 + 0.085 * a) }
    fleche("d_fl3", X(f, 0.93), y1 - 0.05 * a)
    return els
  },
}

// ── 132. Mètre ruban ─────────────────────────────────────────────────────────
// Un mètre ruban jaune déroulé le long du bord et du pied, ses graduations, un papier de patron.
const metre: Theme = {
  id: "metre", nom: "Mètre ruban", ambiance: "Brut",
  description: "Un mètre ruban jaune déroulé le long du bord gauche, ses graduations noires, sur un papier de patron couleur craie.",
  pourQui: "Couturières et retoucheries, menuisiers, magasins de bricolage, tailleurs, cordonniers et artisans du bâtiment",
  palette: { fond: "#F4F1E8", surface: "#FFFFFF", texte: "#1C1C1C", primaire: "#8A4B12", accent: "#F2C230", discret: "#555149" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.03, "primaire", { majuscules: true, espacement: 0.02 }),
    hero: ST("titre", 0.098, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.042, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.08 }, decorEcran: true,
  decor: (f, c) => {
    const u = U(f), a = u * A(f), w = 0.07 * u, x0 = X(f, 0.03)
    const story = f === "story" || f === "rappel"
    const yA = story ? 0 : Math.max(0, c.haut - 0.04), yB = story ? 1 : Math.min(1, c.bas + 0.04)
    const els: Element[] = [D({ id: "d_ruban", genre: "pastille", x: x0, y: yA, w, h: yB - yA, fond: "accent" })]
    // Les graduations : un trait tous les centimètres, plus long tous les cinq.
    const pas = 0.022 * a, n = Math.floor((yB - yA) / pas)
    for (let k = 1; k < n; k++) {
      const long = k % 5 === 0
      els.push(D({ id: `d_g${k}`, genre: "trait", x: x0, y: yA + k * pas, w: (long ? 0.4 : 0.22) * w, h: 0.0022, fond: "texte" }))
    }
    // Le crochet de métal au bout, et le trait de craie du patron, au pied.
    els.push(
      D({ id: "d_crochet", genre: "pastille", x: x0 - 0.004 * u, y: yB - 0.02 * a, w: w + 0.008 * u, h: 0.02 * a, fond: "discret" }),
      D({ id: "d_craie", genre: "trait", x: X(f, 0.16), y: Math.min(0.975, c.bas + 0.01), w: X(f, 0.94) - X(f, 0.16), h: 0.003, fond: "primaire", opacite: 0.6 }),
    )
    return els
  },
}

// ── 133. Université ──────────────────────────────────────────────────────────
// Un blouson d'université : un bordeaux de laine, des côtes rayées or et crème en tête et au pied, deux étoiles.
const varsity: Theme = {
  id: "varsity", nom: "Université", ambiance: "Rétro",
  description: "Un blouson d'université : un bordeaux de laine, des côtes rayées or et crème en tête et au pied, deux étoiles brodées.",
  pourQui: "Bars étudiants, associations et BDE, friperies américaines, clubs de sport universitaires et soirées de rentrée",
  palette: { fond: "#5B1A1F", surface: "#6E2429", texte: "#F5ECD7", primaire: "#E9B949", accent: "#F5ECD7", discret: "#E6D3B8" },
  polices: { titre: "anton", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.116, "texte", { majuscules: true, interligne: 0.96 }),
    titre: ST("titre", 0.064, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.14, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les côtes : trois rayures, or, crème, or, d'un bord à l'autre.
    const cotes = (id: string, y: number) => {
      const h = 0.012 * a
      for (const [k, fond] of [[0, "primaire"], [1, "accent"], [2, "primaire"]] as const) els.push(D({ id: `${id}${k}`, genre: "pastille", x: 0, y: y + k * h * 1.6, w: 1, h, fond }))
    }
    if (!c.photo) cotes("d_cH", y0 + 0.005)
    cotes("d_cB", y1 - 0.012 * a * 4.2)
    // Deux étoiles brodées de part et d'autre du titre, dans les marges.
    els.push(
      dessin("d_etG", f, X(f, 0.07), 0.5, 0.06 * u, "forme:etincelle", "primaire"),
      dessin("d_etD", f, X(f, 0.93), 0.5, 0.06 * u, "forme:etincelle", "primaire"),
    )
    return els
  },
}

// ── 134. Chantier ────────────────────────────────────────────────────────────
// Une palissade de chantier : un jaune de sécurité, des bandes noires et jaunes en tête et au pied, des capitales.
const chantier: Theme = {
  id: "chantier", nom: "Chantier", ambiance: "Brut",
  description: "Une palissade de chantier : un jaune de sécurité, des bandes rayées noir et jaune en tête et au pied, de grosses capitales.",
  pourQui: "Entreprises du bâtiment, maçons, travaux publics, magasins en travaux, réouvertures après chantier et salons de l'habitat",
  palette: { fond: "#FFCE1F", surface: "#FFE27A", texte: "#111111", primaire: "#111111", accent: "#D9480F", discret: "#3B3420" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.03, "texte", { majuscules: true, espacement: 0.02 }),
    hero: ST("titre", 0.118, "texte", { majuscules: true, interligne: 0.96 }),
    titre: ST("titre", 0.066, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "texte", { poids: 600 }),
    sous: ST("corps", 0.042, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.12, y: 0.11 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Une bande rayée : un aplat noir, puis des rayures jaunes inclinées qui débordent sur le jaune du fond
    // (le débord ne se voit pas, jaune sur jaune : seules les rayures sur le noir restent).
    const bande = (id: string, y: number) => {
      const h = 0.05 * a
      els.push(D({ id, genre: "pastille", x: 0, y, w: 1, h, fond: "texte" }))
      const n = f === "paysage" ? 26 : 15, pas = 1 / n
      for (let k = -1; k <= n; k++) els.push(D({ id: `${id}_r${k + 1}`, genre: "pastille", x: k * pas + pas * 0.25, y: y - h * 0.6, w: pas * 0.5, h: h * 2.2, fond: "fond", rotation: 35 }))
    }
    if (!c.photo) bande("d_bH", y0)
    bande("d_bB", y1 - 0.05 * a)
    return els
  },
}

// ── 135. Patchwork ───────────────────────────────────────────────────────────
// Un patchwork : un lin clair, des carrés de tissu rouille, sarcelle et crème cousus dans deux coins, un point avant.
const patchwork: Theme = {
  id: "patchwork", nom: "Patchwork", ambiance: "Chaleureux",
  description: "Un patchwork : un lin clair, des carrés de tissu rouille, sarcelle et crème cousus dans deux coins, un point avant tout autour.",
  pourQui: "Ateliers de patchwork, boutiques de tissus, salons de thé cosy, maisons d'hôtes, marchés de Noël et brocantes",
  palette: { fond: "#F5EBDD", surface: "#FFFAF2", texte: "#2D2A26", primaire: "#9E3D22", accent: "#3E6B6A", discret: "#5B544B" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.06, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface", pilule: true },
  marge: { x: 0.15, y: 0.09 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le point avant : des tirets le long du haut et du bas.
    const n = f === "paysage" ? 48 : 30, xa = X(f, 0.05), xb = X(f, 0.95), pas = (xb - xa) / n
    for (let k = 0; k < n; k++) {
      els.push(D({ id: `d_pB${k}`, genre: "trait", x: xa + k * pas, y: y1 - 0.004, w: pas * 0.55, h: 0.0028, fond: "discret", opacite: 0.75 }))
      if (!c.photo) els.push(D({ id: `d_pH${k}`, genre: "trait", x: xa + k * pas, y: y0 + 0.002, w: pas * 0.55, h: 0.0028, fond: "discret", opacite: 0.75 }))
    }
    // Les carrés cousus : un damier de trois tissus en L, chacun bordé d'une couture claire.
    const cote = 0.04 * u, h = cote * A(f)
    const coin = (id: string, x: number, y: number, sx: 1 | -1, sy: 1 | -1) => {
      const cases: [number, number, "primaire" | "accent" | "surface"][] = [[0, 0, "primaire"], [1, 0, "accent"], [0, 1, "accent"], [2, 0, "surface"], [0, 2, "surface"], [1, 1, "primaire"]]
      cases.forEach(([i, j, fond], k) => {
        const xx = sx > 0 ? x + i * cote : x - (i + 1) * cote, yy = sy > 0 ? y + j * h : y - (j + 1) * h
        els.push(D({ id: `${id}${k}`, genre: "pastille", x: xx, y: yy, w: cote, h, fond, bordure: "fond", epaisseur: 0.003 * u }))
      })
    }
    if (!c.photo) coin("d_qH", X(f, 0.05), y0 + 0.012 * a, 1, 1)
    coin("d_qB", X(f, 0.95), y1 - 0.012 * a, -1, -1)
    return els
  },
}

// ── 136. Régence ─────────────────────────────────────────────────────────────
// Un papier peint Régence : des rayures vert d'eau, un cartouche crème au centre cerclé d'un double filet bronze.
const regence: Theme = {
  id: "regence", nom: "Régence", ambiance: "Élégant",
  ecranEnDeux: false, // v725 : les rayures verticales couvrent tout le fond : le post les amincit, elles ne se raccordent pas
  description: "Un papier peint Régence : de larges rayures vert d'eau, un cartouche crème au centre, cerclé d'un double filet bronze.",
  pourQui: "Salons de thé, pâtisseries fines, hôtels particuliers, tapissiers, antiquaires et boutiques de décoration",
  palette: { fond: "#DDEBE3", surface: "#FBF8F1", texte: "#22302A", primaire: "#6B4F1D", accent: "#B08D3C", discret: "#4E5B54" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.108, "texte", { interligne: 1.0, poids: 600 }),
    titre: ST("titre", 0.064, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.09 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les rayures : une bande claire tous les dixièmes de largeur, sur toute la hauteur.
    const n = f === "paysage" ? 18 : 10, pas = 1 / n
    for (let k = 0; k < n; k++) els.push(D({ id: `d_r${k}`, genre: "pastille", x: k * pas + pas * 0.5, y: 0, w: pas * 0.5, h: 1, fond: "surface", opacite: 0.45 }))
    // Le cartouche : un panneau crème plein, deux filets bronze.
    const x = X(f, 0.08)
    els.push(
      D({ id: "d_cartouche", genre: "pastille", x, y: y0, w: 1 - 2 * x, h: y1 - y0, fond: "surface", rayon: 0.03 * u }),
      cadre("d_filet1", x + 0.012 * u, y0 + 0.012 * a, y1 - 0.012 * a, { bordure: "accent", epaisseur: 0.004 * u, rayon: 0.024 * u }),
      cadre("d_filet2", x + 0.024 * u, y0 + 0.024 * a, y1 - 0.024 * a, { bordure: "accent", epaisseur: 0.0015 * u, rayon: 0.018 * u }),
    )
    return els
  },
}

export const THEMES_FABRIQUE: readonly Theme[] = [boussole, echantillon, flechettes, metre, varsity, chantier, patchwork, regence]
