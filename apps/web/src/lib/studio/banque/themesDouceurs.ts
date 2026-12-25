// themesDouceurs.ts — la collection « Douceurs de France » : huit styles pour les spécialités sucrées régionales (v820).
//
// Le pain d'épices, la madeleine, le canelé, le kouign-amann, le berlingot, la praline rose, le pruneau, la
// châtaigne. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans
// les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus : les angles sont des constantes
// écrites. Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, ST, bornes, type Textes } from "./outilsDeDecor"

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

const FINES = { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" } as const
const SERIFS = { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" } as const
const RONDES = { titre: "unbounded", corps: "dmsans", accent: "cormorant-i" } as const
const LARGES = { titre: "archivo", corps: "dmsans", accent: "cormorant-i" } as const

// Un trait droit : une pastille fine centrée sur son milieu, tournée d'un angle écrit à la main.
const trait = (id: string, mx: number, my: number, longueur: number, epaisseur: number, rotation: number, fond: Element["fond"], o: Partial<Element> = {}): Element =>
  D({ id, genre: "pastille", x: mx - epaisseur / 2, y: my - longueur / 2, w: epaisseur, h: longueur, fond, rotation, ...o })

// ── 409. Pain d'épices ───────────────────────────────────────────────────────
// Le pain d'épices : un miel clair, un pain au pied et son glaçage, deux tranches, deux bâtons de cannelle, une badiane en tête.
const paindepices: Theme = {
  id: "paindepices", nom: "Pain d'épices", ambiance: "Chaleureux",
  description: "La maison du pain d'épices : un miel clair, un pain bombé au pied avec son glaçage blanc qui coule, deux tranches coupées devant, deux bâtons de cannelle croisés, une étoile de badiane en tête.",
  pourQui: "Maisons du pain d'épices, nonnettes, biscuiteries de pain d'épices, marchés de l'Avent",
  palette: { fond: "#F6E6CC", surface: "#FFFAF0", texte: "#2C1A0A", primaire: "#86420F", accent: "#2B5A3A", discret: "#5E4630" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.19 * u
    // Le pain bombé, son glaçage et ses coulures.
    els.push(
      D({ id: "d_pain", genre: "pastille", x: px, y: y1 - 0.09 * a, w: 0.19 * u, h: 0.09 * a, fond: "primaire", rayon: 0.03 * u }),
      D({ id: "d_glacage", genre: "pastille", x: px + 0.01 * u, y: y1 - 0.092 * a, w: 0.17 * u, h: 0.022 * a, fond: "surface", rayon: 0.011 * u }),
    )
    for (const [k, [dx, h]] of ([[0.03, 0.03], [0.08, 0.022], [0.13, 0.034]] as const).entries()) {
      els.push(D({ id: `d_coulure${k}`, genre: "pastille", x: px + dx * u, y: y1 - 0.08 * a, w: 0.012 * u, h: h * a, fond: "surface", rayon: 0.006 * u }))
    }
    // Deux tranches, à gauche, et leurs fruits confits.
    for (const [k, dx] of [0.29, 0.245].entries()) {
      const tx = xD - dx * u
      els.push(D({ id: `d_tranche${k}`, genre: "pastille", x: tx, y: y1 - 0.06 * a, w: 0.03 * u, h: 0.06 * a, fond: "primaire", opacite: 0.8, rayon: 0.006 * u }))
      els.push(rond(`d_confit${k}`, f, tx + 0.015 * u, y1 - 0.03 * a, 0.004 * u, { fond: "accent" }))
    }
    // Deux bâtons de cannelle croisés, devant le pain.
    els.push(
      trait("d_cannelle0", px + 0.02 * u, y1 - 0.11 * a, 0.08 * a, 0.012 * u, 60, "discret", { rayon: 0.006 * u }),
      trait("d_cannelle1", px + 0.04 * u, y1 - 0.11 * a, 0.08 * a, 0.012 * u, 75, "discret", { rayon: 0.006 * u }),
    )
    // En tête, une étoile de badiane (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      for (const [k, r] of [0, 45, 90, -45].entries()) els.push(trait(`d_badiane${k}_tete`, kx, ky, 0.044 * a, 0.012 * u, r, "primaire", { rayon: 0.006 * u }))
      els.push(rond("d_coeur_badiane_tete", f, kx, ky, 0.005 * u, { fond: "fond" }))
    }
    return els
  },
}

// ── 410. Madeleine ───────────────────────────────────────────────────────────
// La madeleine : un crème doré, deux madeleines striées au pied, leur bosse, une tasse de thé et sa soucoupe, une petite madeleine en tête.
const madeleine: Theme = {
  id: "madeleine", nom: "Madeleine", ambiance: "Rétro",
  description: "La biscuiterie de madeleines : un crème doré, deux madeleines au pied avec leurs stries en coquille et leur bosse, une tasse de thé bleue posée sur sa soucoupe à côté, une petite madeleine en tête.",
  pourQui: "Madeleines artisanales, biscuiteries de madeleines, salons de goûter, maisons de gâteaux de voyage",
  palette: { fond: "#FBF0DA", surface: "#FFFDF7", texte: "#2A1E0E", primaire: "#93560F", accent: "#34497A", discret: "#5E5038" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux madeleines en coquille : le corps, la bosse, les stries en éventail.
    for (const [k, [dx, dy]] of ([[0.13, 0.02], [0.07, 0.06]] as const).entries()) {
      const mx = xD - dx * u, my = y1 - dy * a
      els.push(
        D({ id: `d_madeleine${k}`, genre: "pastille", x: mx - 0.055 * u, y: my - 0.045 * a, w: 0.11 * u, h: 0.045 * a, fond: "primaire", rayon: 0.022 * u }),
        rond(`d_bosse${k}`, f, mx, my - 0.04 * a, 0.016 * u, { fond: "primaire" }),
      )
      for (const [j, r] of [-40, -20, 0, 20, 40].entries()) els.push(trait(`d_strie${k}${j}`, mx + j * 0.016 * u - 0.032 * u, my - 0.022 * a, 0.03 * a, 0.003 * u, r, "surface", { opacite: 0.55 }))
    }
    // La tasse de thé, à gauche : la soucoupe, la tasse, l'anse.
    const tx = xD - 0.27 * u
    els.push(
      D({ id: "d_soucoupe", genre: "pastille", x: tx - 0.03 * u, y: y1 - 0.012 * a, w: 0.1 * u, h: 0.012 * a, fond: "accent", rayon: 0.006 * u }),
      D({ id: "d_tasse", genre: "pastille", x: tx, y: y1 - 0.06 * a, w: 0.05 * u, h: 0.048 * a, fond: "accent", rayon: 0.012 * u }),
      rond("d_anse", f, tx + 0.055 * u, y1 - 0.038 * a, 0.01 * u, { bordure: "accent", epaisseur: 0.004 * u }),
    )
    // En tête, une petite madeleine (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        D({ id: "d_madeleine_tete", genre: "pastille", x: kx - 0.024 * u, y: ky - 0.01 * a, w: 0.048 * u, h: 0.022 * a, fond: "primaire", rayon: 0.011 * u }),
        rond("d_bosse_tete", f, kx, ky - 0.01 * a, 0.008 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 411. Canelé ──────────────────────────────────────────────────────────────
// Le canelé : un brun caramel profond, trois canelés cannelés au pied, leur dessus bombé, un moule de cuivre, une gousse de vanille en tête.
const canele: Theme = {
  id: "canele", nom: "Canelé", ambiance: "Élégant",
  description: "La maison du canelé : un brun caramel profond, trois canelés dorés au pied avec leurs cannelures et leur dessus bombé, un petit moule de cuivre retourné à côté, une gousse de vanille en tête.",
  pourQui: "Maisons du canelé, pâtissiers bordelais, comptoirs de gâteaux régionaux",
  palette: { fond: "#2A150C", surface: "#3A2016", texte: "#F6EADC", primaire: "#E8A85E", accent: "#9CC8B0", discret: "#CBB6A4" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Trois canelés : le corps, ses cannelures, le dessus bombé.
    for (const [k, [dx, w, h]] of ([[0.07, 0.06, 0.07], [0.15, 0.07, 0.085], [0.225, 0.056, 0.065]] as const).entries()) {
      const cx = xD - dx * u
      els.push(
        D({ id: `d_canele${k}`, genre: "pastille", x: cx - w / 2 * u, y: y1 - h * a, w: w * u, h: h * a, fond: "primaire", rayon: 0.01 * u }),
        D({ id: `d_dessus${k}`, genre: "pastille", x: cx - w / 2 * u, y: y1 - (h + 0.01) * a, w: w * u, h: 0.02 * a, fond: "primaire", rayon: 0.01 * u }),
      )
      for (let j = 1; j < 4; j++) els.push(D({ id: `d_cannelure${k}${j}`, genre: "pastille", x: cx - w / 2 * u + j * w / 4 * u, y: y1 - h * a + 0.012 * a, w: 0.003 * u, h: (h - 0.016) * a, fond: "fond", opacite: 0.45 }))
    }
    // Le moule de cuivre retourné, à gauche.
    const mx = xD - 0.29 * u
    els.push(
      D({ id: "d_moule", genre: "pastille", x: mx, y: y1 - 0.045 * a, w: 0.04 * u, h: 0.045 * a, fond: "discret", opacite: 0.7, rayon: 0.006 * u }),
      D({ id: "d_bord_moule", genre: "pastille", x: mx - 0.005 * u, y: y1 - 0.008 * a, w: 0.05 * u, h: 0.008 * a, fond: "discret" }),
    )
    // En tête, une gousse de vanille (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        trait("d_vanille_tete", kx, ky, 0.07 * a, 0.007 * u, 55, "discret", { rayon: 0.0035 * u }),
        rond("d_fleur_vanille_tete", f, kx + 0.03 * u, ky - 0.022 * a, 0.007 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 412. Kouign-amann ────────────────────────────────────────────────────────
// Le kouign-amann : un beurre clair, un grand kouign au pied et sa spirale caramélisée, une plaquette de beurre demi-sel, une hermine en tête.
const kouign: Theme = {
  id: "kouign", nom: "Kouign-amann", ambiance: "Chaleureux",
  description: "Le kouign-amann : un jaune beurre clair, un grand gâteau rond au pied avec sa spirale feuilletée caramélisée, une part coupée devant, une plaquette de beurre demi-sel dans son papier bleu, une hermine bretonne en tête.",
  pourQui: "Kouign-amann, gâteaux bretons, palets et galettes au beurre, biscuiteries de Bretagne",
  palette: { fond: "#FFF2D2", surface: "#FFFFFF", texte: "#1E1A10", primaire: "#1E487A", accent: "#9A4214", discret: "#4E4A3A" },
  polices: RONDES,
  textes: textesDe("accent", 0.096, 0.06),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), kx = xD - 0.11 * u, ky = y1 - 0.075 * a
    // Le gâteau et sa spirale : des cercles concentriques caramélisés.
    els.push(rond("d_kouign", f, kx, ky, 0.075 * u, { fond: "accent" }))
    for (const [k, r] of [0.058, 0.04, 0.022].entries()) els.push(rond(`d_spirale${k}`, f, kx, ky, r * u, { bordure: "fond", epaisseur: 0.004 * u, opacite: 0.7 }))
    els.push(rond("d_coeur_kouign", f, kx, ky, 0.006 * u, { fond: "fond", opacite: 0.7 }))
    // La plaquette de beurre demi-sel dans son papier bleu, à gauche.
    const bx = xD - 0.3 * u
    els.push(
      D({ id: "d_papier_beurre", genre: "pastille", x: bx, y: y1 - 0.045 * a, w: 0.09 * u, h: 0.045 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_etiquette_beurre", genre: "pastille", x: bx + 0.02 * u, y: y1 - 0.034 * a, w: 0.05 * u, h: 0.022 * a, fond: "surface", rayon: 0.002 * u }),
    )
    // En tête, une hermine (absente avec une photo) : la queue en losange et ses trois points.
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, hx = X(f, 0.09), hy = y0 + 0.05 * a
      els.push(losange("d_hermine_tete", f, hx, hy, 0.022 * u, "primaire"))
      for (const [k, dx] of [-0.012, 0, 0.012].entries()) els.push(rond(`d_point_hermine${k}_tete`, f, hx + dx * u, hy - 0.026 * a, 0.004 * u, { fond: "primaire" }))
    }
    return els
  },
}

// ── 413. Berlingot ───────────────────────────────────────────────────────────
// Le berlingot : un bleu dragée, un bocal au pied et ses berlingots rayés, d'autres tombés, le couvercle, un berlingot en tête.
const berlingot: Theme = {
  id: "berlingot", nom: "Berlingot", ambiance: "Festif",
  description: "La confiserie de berlingots : un bleu dragée très pâle, un grand bocal de verre au pied rempli de berlingots rayés framboise et menthe, son couvercle, trois berlingots tombés devant, un berlingot bicolore en tête.",
  pourQui: "Berlingots, sucres d'orge, bonbons cuits au chaudron, confiseurs à l'ancienne",
  palette: { fond: "#EDF3F9", surface: "#FFFFFF", texte: "#142030", primaire: "#A2264F", accent: "#1C6656", discret: "#4A5462" },
  polices: LARGES,
  textes: textesDe("primaire", 0.11, 0.066),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.15 * u
    // Le bocal : le verre, le couvercle et sa poignée.
    els.push(
      D({ id: "d_bocal", genre: "pastille", x: bx, y: y1 - 0.15 * a, w: 0.13 * u, h: 0.15 * a, fond: "surface", opacite: 0.85, rayon: 0.02 * u }),
      D({ id: "d_couvercle", genre: "pastille", x: bx - 0.005 * u, y: y1 - 0.165 * a, w: 0.14 * u, h: 0.018 * a, fond: "discret", rayon: 0.006 * u }),
      rond("d_poignee_couvercle", f, bx + 0.065 * u, y1 - 0.172 * a, 0.008 * u, { fond: "discret" }),
    )
    // Les berlingots dans le bocal, en quinconce, framboise et menthe.
    for (const [k, [dx, dy]] of ([[0.025, 0.025], [0.065, 0.025], [0.105, 0.025], [0.045, 0.06], [0.085, 0.06], [0.025, 0.095], [0.065, 0.095], [0.105, 0.095]] as const).entries()) {
      els.push(losange(`d_berlingot${k}`, f, bx + dx * u, y1 - dy * a, 0.026 * u, k % 2 ? "accent" : "primaire"))
    }
    // Trois berlingots tombés devant, à gauche.
    for (const [k, dx] of [0.28, 0.24, 0.2].entries()) els.push(losange(`d_tombe${k}`, f, xD - dx * u, y1 - 0.012 * a, 0.022 * u, k === 1 ? "accent" : "primaire"))
    // En tête, un berlingot bicolore (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        losange("d_berlingot_tete", f, kx, ky, 0.036 * u, "primaire"),
        losange("d_raie_tete", f, kx, ky, 0.016 * u, "accent"),
      )
    }
    return els
  },
}

// ── 414. Praline ─────────────────────────────────────────────────────────────
// La praline rose : un rose dragée, une brioche aux pralines au pied, ses éclats roses, un cornet de pralines renversé, une amande en tête.
const praline: Theme = {
  id: "praline", nom: "Praline", ambiance: "Festif",
  description: "La praline rose : un rose dragée, une brioche dorée aux pralines au pied, piquée d'éclats roses, un cornet de papier renversé d'où roulent des pralines entières, une amande en tête.",
  pourQui: "Pralines roses, brioches aux pralines, tartes aux pralines, chocolatiers de pralines",
  palette: { fond: "#FCEBEF", surface: "#FFFFFF", texte: "#2A1218", primaire: "#A8264F", accent: "#6A4A1E", discret: "#5E4650" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.11 * u, by = y1 - 0.06 * a
    // La brioche : le dôme doré et ses éclats roses.
    els.push(
      D({ id: "d_brioche", genre: "pastille", x: bx - 0.1 * u, y: by - 0.04 * a, w: 0.2 * u, h: 0.1 * a, fond: "accent", opacite: 0.85, rayon: 0.05 * u }),
    )
    for (const [k, [dx, dy]] of ([[-0.06, -0.01], [-0.02, -0.025], [0.03, -0.015], [0.065, 0.005], [-0.04, 0.02], [0.01, 0.015], [0.045, 0.035], [-0.075, 0.035]] as const).entries()) {
      els.push(rond(`d_eclat${k}`, f, bx + dx * u, by + dy * a, 0.008 * u, { fond: "primaire" }))
    }
    // Le cornet renversé et les pralines qui roulent, à gauche.
    const cx = xD - 0.29 * u
    els.push(trait("d_cornet", cx + 0.02 * u, y1 - 0.03 * a, 0.06 * a, 0.03 * u, -60, "surface", { rayon: 0.004 * u }))
    for (const [k, dx] of [0.05, 0.07, 0.085].entries()) els.push(rond(`d_praline${k}`, f, cx + dx * u, y1 - 0.01 * a, 0.009 * u, { fond: "primaire" }))
    // En tête, une amande (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        trait("d_amande_tete", kx, ky, 0.04 * a, 0.022 * u, 30, "primaire", { rayon: 0.011 * u }),
        trait("d_sillon_amande_tete", kx, ky, 0.026 * a, 0.003 * u, 30, "surface", { opacite: 0.7 }),
      )
    }
    return els
  },
}

// ── 415. Pruneau ─────────────────────────────────────────────────────────────
// Le pruneau : un mauve pâle, un panier de prunes d'ente au pied, leurs feuilles, des pruneaux fourrés devant, une prune en tête.
const pruneau: Theme = {
  id: "pruneau", nom: "Pruneau", ambiance: "Chaleureux",
  description: "Le pruneau : un mauve pâle, un panier tressé au pied rempli de prunes d'ente violettes et de leurs feuilles vertes, trois pruneaux fourrés alignés devant, une prune et sa feuille en tête.",
  pourQui: "Pruneaux d'Agen, pruneaux fourrés, producteurs de prunes, confiseurs de fruits",
  palette: { fond: "#F3ECF5", surface: "#FFFFFF", texte: "#1E1424", primaire: "#4E2A5E", accent: "#2E663A", discret: "#574A5E" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.18 * u
    // Les prunes qui dépassent du panier, et leurs feuilles.
    for (const [k, [dx, dy]] of ([[0.03, 0.075], [0.07, 0.085], [0.11, 0.08], [0.15, 0.072], [0.05, 0.1], [0.095, 0.105], [0.13, 0.098]] as const).entries()) {
      els.push(rond(`d_prune${k}`, f, px + dx * u, y1 - dy * a, 0.02 * u, { fond: "primaire" }))
    }
    for (const [k, [dx, dy]] of ([[0.02, 0.115], [0.16, 0.112]] as const).entries()) els.push(losange(`d_feuille${k}`, f, px + dx * u, y1 - dy * a, 0.022 * u, "accent"))
    // Le panier tressé.
    els.push(D({ id: "d_panier", genre: "pastille", x: px, y: y1 - 0.075 * a, w: 0.18 * u, h: 0.075 * a, fond: "discret", rayon: 0.012 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_tresse${k}`, genre: "pastille", x: px + 0.008 * u, y: y1 - 0.062 * a + k * 0.02 * a, w: 0.164 * u, h: 0.004 * a, fond: "fond", opacite: 0.45 }))
    // Trois pruneaux fourrés, à gauche.
    for (let k = 0; k < 3; k++) {
      const fx = xD - 0.3 * u + k * 0.035 * u
      els.push(
        D({ id: `d_pruneau${k}`, genre: "pastille", x: fx, y: y1 - 0.024 * a, w: 0.03 * u, h: 0.024 * a, fond: "texte", rayon: 0.012 * u }),
        D({ id: `d_fourrage${k}`, genre: "pastille", x: fx + 0.008 * u, y: y1 - 0.028 * a, w: 0.014 * u, h: 0.008 * a, fond: "primaire", opacite: 0.6, rayon: 0.004 * u }),
      )
    }
    // En tête, une prune et sa feuille (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(
        rond("d_prune_tete", f, kx, ky, 0.018 * u, { fond: "primaire" }),
        losange("d_feuille_tete", f, kx + 0.014 * u, ky - 0.02 * a, 0.016 * u, "accent"),
      )
    }
    return els
  },
}

// ── 416. Châtaigne ───────────────────────────────────────────────────────────
// La châtaigne : un brun clair d'automne, une poêle à marrons au pied, ses trous et ses châtaignes, une bogue ouverte, une châtaigne en tête.
const chataigne: Theme = {
  id: "chataigne", nom: "Châtaigne", ambiance: "Chaleureux",
  description: "La châtaigne : un brun clair d'automne, une poêle à marrons percée au pied sur ses braises, des châtaignes luisantes dedans, une bogue verte ouverte à côté, un cornet de marrons chauds, une châtaigne en tête.",
  pourQui: "Marchands de marrons chauds, crème de marrons, marrons glacés, castanéiculteurs, fêtes de la châtaigne",
  palette: { fond: "#F3E7D6", surface: "#FFFBF4", texte: "#24160C", primaire: "#6A3614", accent: "#3E5A1E", discret: "#5A4634" },
  polices: LARGES,
  textes: textesDe("primaire", 0.11, 0.066),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.2 * u, py = y1 - 0.08 * a
    // Les braises, la poêle percée et son long manche.
    for (let k = 0; k < 4; k++) els.push(rond(`d_braise${k}`, f, px + 0.03 * u + k * 0.04 * u, y1 - 0.012 * a, 0.012 * u, { fond: "primaire", opacite: 0.45 }))
    els.push(D({ id: "d_poele", genre: "pastille", x: px, y: py, w: 0.17 * u, h: 0.045 * a, fond: "texte", rayon: 0.012 * u }))
    for (let k = 0; k < 5; k++) els.push(rond(`d_trou${k}`, f, px + 0.025 * u + k * 0.03 * u, py + 0.03 * a, 0.004 * u, { fond: "fond", opacite: 0.6 }))
    els.push(D({ id: "d_manche_poele", genre: "pastille", x: px + 0.17 * u, y: py + 0.008 * a, w: 0.025 * u, h: 0.008 * a, fond: "texte", rayon: 0.004 * u }))
    // Les châtaignes dans la poêle : le corps, la pointe, le hile clair.
    for (const [k, dx] of [0.035, 0.07, 0.105, 0.14].entries()) {
      const cx = px + dx * u, cy = py - 0.008 * a
      els.push(
        rond(`d_chataigne${k}`, f, cx, cy, 0.016 * u, { fond: "primaire" }),
        losange(`d_pointe${k}`, f, cx, cy - 0.016 * a, 0.01 * u, "primaire"),
        D({ id: `d_hile${k}`, genre: "pastille", x: cx - 0.01 * u, y: cy + 0.008 * a, w: 0.02 * u, h: 0.006 * a, fond: "surface", opacite: 0.6, rayon: 0.003 * u }),
      )
    }
    // La bogue ouverte, à gauche : la coque verte et ses piquants.
    const bx = xD - 0.27 * u, by = y1 - 0.03 * a
    els.push(rond("d_bogue", f, bx, by, 0.024 * u, { fond: "accent" }))
    for (const [k, [dx, dy]] of ([[-0.03, 0], [0.03, 0], [0, -0.03], [-0.021, -0.021], [0.021, -0.021]] as const).entries()) {
      els.push(losange(`d_piquant${k}`, f, bx + dx * u, by + dy * a, 0.01 * u, "accent"))
    }
    els.push(rond("d_fruit_bogue", f, bx, by - 0.004 * a, 0.01 * u, { fond: "primaire" }))
    // En tête, une châtaigne (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(
        rond("d_chataigne_tete", f, kx, ky, 0.016 * u, { fond: "primaire" }),
        losange("d_pointe_tete", f, kx, ky - 0.017 * a, 0.012 * u, "primaire"),
      )
    }
    return els
  },
}

export const THEMES_DOUCEURS: readonly Theme[] = [paindepices, madeleine, canele, kouign, berlingot, praline, pruneau, chataigne]
