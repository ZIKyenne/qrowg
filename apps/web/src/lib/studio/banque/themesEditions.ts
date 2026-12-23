// themesEditions.ts — la collection « Éditions » : huit styles de plus dans la banque du Studio (v703).
//
// Huit objets imprimés de plus : une carte postale par avion, une affiche Memphis, un marbre veiné d'or,
// une faïence bleue, un vitrail, un origami, une affiche néo-brutale et un halo de lumière. Mêmes règles que
// themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords ou les
// coins, jamais sur la photo ; aucun sinus ni cosinus (le serveur et le navigateur doivent tomber sur le
// même chiffre). Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 97. Carte postale ────────────────────────────────────────────────────────
// Une carte par avion : un liseré de chevrons rouges et bleus, un timbre dentelé, un cachet ondulé.
const cartePostale: Theme = {
  id: "carte-postale", nom: "Carte postale", ambiance: "Rétro",
  description: "Une carte par avion : un liseré de chevrons rouges et bleus, un timbre en coin et un cachet ondulé.",
  pourQui: "Hôtels, maisons d'hôtes, offices de tourisme, crêperies, cafés de gare et épiceries de voyage",
  palette: { fond: "#F7F1E3", surface: "#EADFC8", texte: "#1F2A44", primaire: "#B3282D", accent: "#1F4C8F", discret: "#545A66" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.028, "accent", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.106, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.06, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("accent", 0.06, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.044, "accent"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.13, y: 0.07 }, decorEcran: true,
  decor: (f, c) => {
    const u = U(f), a = u * A(f)
    // Le liseré : des chevrons inclinés, rouges et bleus en alternance, le long des quatre bords.
    const pas = 0.06 * u, n = Math.ceil(1 / pas) + 1, nV = Math.ceil(1 / (pas * A(f))) + 1
    const bande = 0.022 * u, bandeH = bande * A(f)
    const chev = (id: string, x: number, y: number, role: "primaire" | "accent"): Element =>
      D({ id, genre: "pastille", x, y, w: pas * 0.5, h: bandeH, fond: role, rotation: -35 })
    const els: Element[] = [
      ...Array.from({ length: n }, (_, i) => chev(`d_h${i}`, i * pas, 0.004, i % 2 ? "accent" : "primaire")),
      ...Array.from({ length: n }, (_, i) => chev(`d_b${i}`, i * pas, 1 - bandeH - 0.004, i % 2 ? "primaire" : "accent")),
      ...Array.from({ length: nV }, (_, i) => D({ id: `d_g${i}`, genre: "pastille", x: 0.004 * u, y: i * pas * A(f), w: bande, h: pas * 0.5 * A(f), fond: i % 2 ? "accent" : "primaire", rotation: -35 })),
      ...Array.from({ length: nV }, (_, i) => D({ id: `d_d${i}`, genre: "pastille", x: 1 - bande - 0.004 * u, y: i * pas * A(f), w: bande, h: pas * 0.5 * A(f), fond: i % 2 ? "primaire" : "accent", rotation: -35 })),
    ]
    // Le timbre et son cachet, en haut à droite : la photo prend le haut, ils s'effacent.
    if (!c.photo) {
      const { y0 } = bornes(c, 0.02), cote = 0.085 * u
      els.push(
        D({ id: "d_timbre", genre: "pastille", x: X(f, 0.925) - cote / 2, y: y0 + 0.02 * a, w: cote, h: cote * 1.2 * A(f), fond: "surface", bordure: "accent", epaisseur: 0.003 * u }),
        D({ id: "d_timbre2", genre: "cadre", x: X(f, 0.925) - cote * 0.36, y: y0 + 0.02 * a + cote * 0.14 * A(f), w: cote * 0.72, h: cote * 0.92 * A(f), bordure: "primaire", epaisseur: 0.002 * u, opacite: 0.8 }),
        dessin("d_cachet", f, X(f, 0.925), y0 + 0.02 * a + cote * 0.6 * A(f), cote * 0.5, "picto:coeur", "primaire", { opacite: 0.85 }),
      )
    }
    return els
  },
}

// ── 98. Memphis ──────────────────────────────────────────────────────────────
// Une affiche des années 80 : des confettis, une vague, un damier de points, des couleurs franches.
const memphis: Theme = {
  id: "memphis", nom: "Memphis", ambiance: "Festif",
  description: "Une affiche des années 80 : une vague, des confettis, une trame de points et des couleurs franches sur un blanc cassé.",
  pourQui: "Bars à jeux, anniversaires, cafés d'étudiants, salles de sport, boutiques de jouets et soirées rétro",
  palette: { fond: "#FBF8F1", surface: "#FFE36E", texte: "#16161D", primaire: "#C2187A", accent: "#0F6FB0", discret: "#4A4858" },
  polices: { titre: "archivo", corps: "dmsans", accent: "dmsans-noir" },
  textes: {
    etiquette: ST("accent", 0.028, "texte", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.094, "texte", { majuscules: true, interligne: 1.0 }),
    titre: ST("titre", 0.052, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "primaire", { majuscules: true }),
    sous: ST("corps", 0.04, "accent", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.024, "texte", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "surface" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "texte", photo: "medaillon",
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.13, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = [
      // La vague rose en pied, à gauche ; la trame bleue en pied, à droite.
      dessin("d_vague", f, X(f, 0.075), y1 - 0.03 * a, 0.12 * u, "vague:4", "primaire"),
      dessin("d_trame", f, X(f, 0.92), y1 - 0.06 * a, 0.1 * u, "points:4x4", "accent", { opacite: 0.8 }),
      // Le demi-disque jaune qui sort du bord droit, et des confettis.
      rond("d_soleil", f, X(f, 1.0), y1 - 0.24 * a, 0.09 * u, { fond: "surface" }),
      D({ id: "d_conf1", genre: "pastille", x: X(f, 0.05), y: y1 - 0.2 * a, w: 0.05 * u, h: 0.012 * a, fond: "accent", rotation: 30 }),
      D({ id: "d_conf2", genre: "pastille", x: X(f, 0.93), y: y1 - 0.36 * a, w: 0.04 * u, h: 0.012 * a, fond: "primaire", rotation: -40 }),
    ]
    if (!c.photo) els.push(
      dessin("d_vague2", f, X(f, 0.88), y0 + 0.03 * a, 0.16 * u, "vague:3", "accent"),
      rond("d_rond", f, X(f, 0.06), y0 + 0.05 * a, 0.035 * u, { bordure: "primaire", epaisseur: 0.008 * u }),
      D({ id: "d_conf3", genre: "pastille", x: X(f, 0.1), y: y0 + 0.14 * a, w: 0.045 * u, h: 0.012 * a, fond: "surface", rotation: -25 }),
    )
    return els
  },
}

// ── 99. Marbre ───────────────────────────────────────────────────────────────
// Un comptoir de marbre blanc : des veines grises et dorées qui traversent les coins, un titre fin.
const marbre: Theme = {
  id: "marbre", nom: "Marbre", ambiance: "Élégant",
  description: "Un comptoir de marbre blanc : des veines grises et dorées qui traversent les coins, un titre fin et un or discret.",
  pourQui: "Pâtisseries fines, bijouteries, salons de coiffure haut de gamme, instituts, boutiques de luxe et épiceries fines",
  palette: { fond: "#F6F4F0", surface: "#E7E3DC", texte: "#1E1C1A", primaire: "#8A6A24", accent: "#5E5A55", discret: "#5A5650" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.116, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.064, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.056, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.26, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  filet: { couleur: "primaire", largeur: 0.08 },
  marge: { x: 0.14, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    // Une veine : un trait très fin, long, incliné, qui traverse un coin.
    const veine = (id: string, x: number, y: number, l: number, r: number, role: "accent" | "primaire", ep: number, op: number) =>
      D({ id, genre: "trait", x: X(f, x) - (l * u) / 2, y, w: l * u, h: ep, fond: role, rotation: r, opacite: op })
    const els: Element[] = [
      D({ id: "d_lumiere", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "fond", degrade: { de: "fond", vers: "surface", angle: 150 } }),
      veine("d_v1", 0.04, y1 - 0.06 * a, 0.24, -32, "accent", 0.0016, 0.6),
      veine("d_v6", 0.03, y1 - 0.13 * a, 0.16, -52, "accent", 0.0012, 0.4),
      veine("d_v7", 0.97, y1 - 0.04 * a, 0.12, -30, "primaire", 0.0012, 0.6),
      veine("d_v2", 0.07, y1 - 0.02 * a, 0.14, -38, "primaire", 0.0012, 0.7),
      veine("d_v3", 0.95, y1 - 0.12 * a, 0.2, 52, "accent", 0.0012, 0.35),
    ]
    if (!c.photo) els.push(
      veine("d_v4", 0.95, y0 + 0.05 * a, 0.2, -28, "accent", 0.0014, 0.4),
      veine("d_v5", 0.96, y0 + 0.08 * a, 0.14, -22, "primaire", 0.0012, 0.7),
    )
    return els
  },
}

// ── 100. Faïence ─────────────────────────────────────────────────────────────
// Un carreau de faïence : un blanc émaillé, des carreaux bleus aux coins, une rosace en losange.
const faience: Theme = {
  id: "faience", nom: "Faïence", ambiance: "Chaleureux",
  description: "Un mur de faïence : un blanc émaillé, des carreaux bleus aux quatre coins, une rosace en losange et un titre à empattements.",
  pourQui: "Poissonneries, crêperies, salons de thé, cafés portugais, épiceries fines et brasseries de bord de mer",
  palette: { fond: "#F8F7F2", surface: "#DCE6F2", texte: "#13294B", primaire: "#1D4E8F", accent: "#B5532C", discret: "#4A5568" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.108, "texte", { interligne: 1.02, accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.06, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("accent", 0.05, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.034, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.15, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.0), u = U(f)
    const k = 0.075 * u
    // Un carreau : un carré bleu clair, un losange bleu au centre, un filet bleu autour.
    const carreau = (id: string, x: number, y: number): Element[] => [
      D({ id, genre: "pastille", x, y, w: k, h: k * A(f), fond: "surface", bordure: "primaire", epaisseur: 0.002 * u }),
      losange(`${id}_l`, f, x + k / 2, y + (k * A(f)) / 2, k * 0.44, "primaire"),
      rond(`${id}_r`, f, x + k / 2, y + (k * A(f)) / 2, k * 0.09, { fond: "surface" }),
    ]
    const g = X(f, 0.0), d = X(f, 1.0) - k
    const els: Element[] = [
      ...carreau("d_c1", g, y1 - k * A(f)), ...carreau("d_c2", g + k, y1 - k * A(f)), ...carreau("d_c3", g, y1 - 2 * k * A(f)),
      ...carreau("d_c4", d, y1 - k * A(f)), ...carreau("d_c5", d - k, y1 - k * A(f)), ...carreau("d_c6", d, y1 - 2 * k * A(f)),
    ]
    if (!c.photo) els.push(
      ...carreau("d_c7", g, y0), ...carreau("d_c8", g + k, y0), ...carreau("d_c9", g, y0 + k * A(f)),
      ...carreau("d_c10", d, y0), ...carreau("d_c11", d - k, y0), ...carreau("d_c12", d, y0 + k * A(f)),
    )
    return els
  },
}

// ── 101. Vitrail ─────────────────────────────────────────────────────────────
// Un vitrail de nuit : des verres de couleur sertis de plomb noir dans les marges, une ogive autour du texte.
const VERRES: readonly (readonly [x: number, y: number, w: number, h: number, role: "primaire" | "accent" | "surface"])[] = [
  [0.0, 0.0, 0.07, 0.14, "primaire"], [0.0, 0.14, 0.07, 0.18, "accent"], [0.0, 0.32, 0.07, 0.12, "surface"], [0.0, 0.44, 0.07, 0.2, "primaire"],
  [0.0, 0.64, 0.07, 0.14, "surface"], [0.0, 0.78, 0.07, 0.22, "accent"],
  [0.93, 0.0, 0.07, 0.2, "accent"], [0.93, 0.2, 0.07, 0.12, "primaire"], [0.93, 0.32, 0.07, 0.18, "surface"], [0.93, 0.5, 0.07, 0.14, "accent"],
  [0.93, 0.64, 0.07, 0.16, "primaire"], [0.93, 0.8, 0.07, 0.2, "surface"],
]
const vitrail: Theme = {
  id: "vitrail", nom: "Vitrail", ambiance: "Élégant",
  description: "Un vitrail de nuit : des verres rubis, saphir et ambre sertis de plomb dans les marges, une ogive dorée autour du texte.",
  pourQui: "Caves voûtées, restaurants médiévaux, salles de concert, chapelles converties, soirées gothiques et salons d'orgue",
  palette: { fond: "#0D0F17", surface: "#1E4F7A", texte: "#F3EEE2", primaire: "#E0B354", accent: "#A9283C", discret: "#BDB6A8" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { majuscules: true, espacement: 0.03, interligne: 1.04 }),
    titre: ST("titre", 0.062, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.26, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "primaire", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.0), u = U(f), h = y1 - y0
    return [
      // Les verres, sertis : chaque pièce a un filet du fond autour (le plomb).
      ...VERRES.map(([x, y, w, hh, role], i) => D({ id: `d_verre${i}`, genre: "pastille", x: X(f, x < 0.5 ? x : x + w) - (x < 0.5 ? 0 : w * u), y: y0 + y * h, w: w * u, h: hh * h, fond: role, bordure: "fond", epaisseur: 0.006 * u, opacite: 0.85 })),
      // Le cadre de plomb doré, aux coins arrondis (un rayon plus grand mordait les titres des coins).
      D({ id: "d_ogive", genre: "cadre", x: X(f, 0.09), y: y0 + 0.01, w: 1 - 2 * X(f, 0.09), h: h - 0.02, rayon: 0.12 * u, bordure: "primaire", epaisseur: 0.0024 * u, opacite: c.photo ? 0.5 : 0.85 }),
    ]
  },
}

// ── 102. Origami ─────────────────────────────────────────────────────────────
// Un papier plié : des triangles de couleur qui sortent des coins, en aplats, sur un gris très clair.
const origami: Theme = {
  id: "origami", nom: "Origami", ambiance: "Minimal",
  description: "Un papier plié : des triangles corail, sauge et encre qui sortent des coins, en aplats, sur un gris très clair.",
  pourQui: "Restaurants asiatiques, boutiques de papeterie, écoles, ateliers créatifs, agences et salons de thé",
  palette: { fond: "#EFEFEA", surface: "#DADAD2", texte: "#1B1D24", primaire: "#B8432F", accent: "#3D6B5A", discret: "#4E515A" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("corps", 0.028, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("corps", 0.04, "accent", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "texte", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.14, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.01), u = U(f)
    // Un triangle : un carré tourné de 45°, à moitié hors du bord.
    const pli = (id: string, cx: number, cy: number, cote: number, role: "primaire" | "accent" | "texte" | "surface", op = 1) =>
      D({ id, genre: "pastille", x: cx - (cote * u) / 2, y: cy - (cote * u * A(f)) / 2, w: cote * u, h: cote * u * A(f), fond: role, rotation: 45, opacite: op })
    const els: Element[] = [
      pli("d_p1", X(f, 0.0), y1, 0.2, "primaire"),
      pli("d_p2", X(f, 0.0), y1 - 0.16, 0.12, "texte"),
      pli("d_p3", X(f, 1.0), y1 - 0.08, 0.18, "accent", 0.9),
    ]
    if (!c.photo) els.push(
      pli("d_p4", X(f, 1.0), y0, 0.2, "surface"),
      pli("d_p5", X(f, 1.0), y0 + 0.13, 0.1, "primaire", 0.9),
    )
    return els
  },
}

// ── 103. Contraste ───────────────────────────────────────────────────────────
// Une affiche néo-brutale : un jaune franc, un cadre noir épais, une ombre portée décalée, aucun arrondi.
const contraste: Theme = {
  id: "contraste", nom: "Contraste", ambiance: "Brut",
  description: "Une affiche néo-brutale : un jaune franc, un cadre noir épais avec son ombre décalée, des capitales massives.",
  pourQui: "Burgers, food trucks, salles d'escalade, friperies, start-ups, bars à jeux et soirées de lancement",
  palette: { fond: "#FFE04B", surface: "#FFF4B8", texte: "#111111", primaire: "#111111", accent: "#5B2BD9", discret: "#3A3420" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.028, "texte", { majuscules: true, espacement: 0.04 }),
    hero: ST("titre", 0.096, "texte", { majuscules: true, interligne: 1.0 }),
    titre: ST("titre", 0.054, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "accent", { majuscules: true }),
    sous: ST("corps", 0.04, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "texte", photo: "haut",
  photoEffet: "nb",
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.12, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.01), u = U(f), a = u * A(f)
    const x = 0.05 * u, dx = 0.018 * u, dy = 0.018 * a
    return [
      // L'ombre portée d'abord (noire, décalée en bas à droite), puis la feuille claire, puis son cadre épais.
      D({ id: "d_ombre", genre: "pastille", x: x + dx, y: y0 + dy, w: 1 - 2 * x, h: y1 - y0, fond: "texte" }),
      D({ id: "d_feuille", genre: "pastille", x, y: y0, w: 1 - 2 * x, h: y1 - y0, fond: "surface", bordure: "texte", epaisseur: 0.008 * u }),
      // Un tampon violet en pied à gauche, une étoile violette posée à cheval sur le coin haut droit.
      ...(c.photo ? [] : [dessin("d_etoile", f, 1 - x, y0, 0.09 * u, "eclat:12", "accent")]),
      D({ id: "d_tampon", genre: "pastille", x: x + 0.03 * u, y: y1 - 0.035 * a, w: 0.14 * u, h: 0.012 * a, fond: "accent" }),
    ]
  },
}

// ── 104. Halo ────────────────────────────────────────────────────────────────
// Une nuit électrique : un violet profond, deux halos cyan et magenta qui débordent des coins, un titre net.
const halo: Theme = {
  id: "halo", nom: "Halo", ambiance: "Festif",
  description: "Une nuit électrique : un violet profond, deux halos cyan et magenta qui débordent des coins, un titre net et lumineux.",
  pourQui: "Clubs, soirées gaming, salles de concert, studios de danse, bowlings et lancements de produit",
  palette: { fond: "#120A2A", surface: "#24154F", texte: "#F4F1FF", primaire: "#5CE1E6", accent: "#FF6AD5", discret: "#BDB5DA" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.029, "primaire", { majuscules: true, espacement: 0.05 }),
    hero: ST("titre", 0.088, "texte", { interligne: 1.04, lueur: "accent" }),
    titre: ST("titre", 0.05, "texte"),
    cle: ST("accent", 0.036, "primaire", { majuscules: true }),
    sous: ST("corps", 0.04, "accent", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.12 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire", pilule: true },
  marge: { x: 0.13, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = [
      D({ id: "d_nuit", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "fond", degrade: { de: "surface", vers: "fond", radial: true, versOpacite: 1 } }),
      rond("d_halo1", f, X(f, 0.02), y1 - 0.02 * a, 0.24 * u, { fond: "accent", opacite: 0.16 }),
      rond("d_anneau1", f, X(f, 0.02), y1 - 0.02 * a, 0.16 * u, { bordure: "accent", epaisseur: 0.003 * u, opacite: 0.6 }),
    ]
    if (!c.photo) els.push(
      rond("d_halo2", f, X(f, 0.98), y0 + 0.02 * a, 0.28 * u, { fond: "primaire", opacite: 0.14 }),
      rond("d_anneau2", f, X(f, 0.98), y0 + 0.02 * a, 0.18 * u, { bordure: "primaire", epaisseur: 0.003 * u, opacite: 0.6 }),
    )
    return els
  },
}

export const THEMES_EDITIONS: readonly Theme[] = [cartePostale, memphis, marbre, faience, vitrail, origami, contraste, halo]
