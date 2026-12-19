// themesDuCalendrier.ts — six styles de plus dans la banque du Studio (v567).
//
// Six autres rendez-vous de l'année, après ceux de themesDeSaison.ts : le
// carnaval, Pâques, la Fête de la musique, le 14 Juillet, la fête de la bière,
// le beaujolais nouveau. `saison.ts` dit quand proposer chacun.
// Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles
// de couleur seulement, aucune voix écrite dans la couleur du fond. Module PUR.

import type { Element, Role } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

const enStory = (f: string) => f === "story" || f === "rappel"
type Semis = readonly (readonly [x: number, y: number, taille: number, couleur: Role, o: number])[]

// ── 57. Carnaval ─────────────────────────────────────────────────────────────
const CONFETTIS: Semis = [
  [0.06, 0.04, 0.03, "primaire", 0.95], [0.16, 0.1, 0.018, "accent", 0.9], [0.28, 0.03, 0.022, "texte", 0.7], [0.72, 0.04, 0.024, "accent", 0.9], [0.84, 0.11, 0.016, "texte", 0.7], [0.94, 0.05, 0.032, "primaire", 0.95],
  [0.05, 0.94, 0.028, "accent", 0.9], [0.15, 0.88, 0.016, "primaire", 0.9], [0.27, 0.97, 0.02, "texte", 0.7], [0.74, 0.96, 0.022, "primaire", 0.95], [0.86, 0.89, 0.016, "texte", 0.7], [0.95, 0.95, 0.03, "accent", 0.9],
]
const carnaval: Theme = {
  id: "carnaval", nom: "Carnaval", ambiance: "De saison",
  description: "Mardi gras : un violet de velours, des confettis jaunes et verts dans les coins, un titre qui danse.",
  pourQui: "Carnavals, Mardi gras, soirées déguisées, bals masqués, fêtes d'école",
  palette: { fond: "#4E2380", surface: "#3B1963", texte: "#FFFFFF", primaire: "#FFD23F", accent: "#3DDC97", discret: "#D9C9EE" },
  polices: { titre: "pacifico", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.052, "accent"),
    hero: ST("titre", 0.092, "primaire", { interligne: 1.22 }),
    titre: ST("titre", 0.05, "primaire"),
    cle: ST("corps", 0.036, "accent", { majuscules: true, poids: 600 }),
    sous: ST("accent", 0.054, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    // Un confetti sur deux est rond, l'autre carré sur la pointe.
    return CONFETTIS.map(([x, y, t, couleur, o], i) => i % 2 === 0
      ? rond(`d_c${i}`, f, X(f, x), y0 + (y1 - y0) * y, (t / 2) * u, { fond: couleur, opacite: o })
      : { ...losange(`d_c${i}`, f, X(f, x), y0 + (y1 - y0) * y, t * u, couleur), opacite: o })
  },
}

// ── 58. Pâques ───────────────────────────────────────────────────────────────
const paques: Theme = {
  id: "paques", nom: "Pâques", ambiance: "De saison",
  description: "Un matin de printemps : vert tendre, des œufs jaunes, lilas et orangés posés au pied de la page.",
  pourQui: "Pâques, chasses aux œufs, brunchs de printemps, chocolatiers, menus de fête",
  palette: { fond: "#EEF4DC", surface: "#F6D25E", texte: "#263A2B", primaire: "#6C3F99", accent: "#B4501A", discret: "#56695A" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "accent"),
    hero: ST("titre", 0.106, "primaire", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.054, "primaire"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.036, "texte"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  reserve: f => ({ bas: enStory(f) ? 0.07 : 0.1 }),
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02)
    // Un œuf : un ovale plus haut que large, légèrement penché, à moitié sorti de la page.
    const oeuf = (id: string, cx0: number, w0: number, fond: Role, rotation: number, o: number): Element => {
      const cx = X(f, cx0), w = w0 * U(f), h = w * 1.3 * A(f)
      return D({ id, genre: "cadre", x: cx - w / 2, y: y1 - h * 0.62, w, h, rayon: w / 2, fond, rotation, opacite: o })
    }
    return [
      oeuf("d_o1", 0.1, 0.15, "surface", -12, 1), oeuf("d_o2", 0.25, 0.1, "primaire", 10, 0.55), oeuf("d_o3", 0.9, 0.15, "accent", 12, 0.6), oeuf("d_o4", 0.75, 0.1, "surface", -8, 1), oeuf("d_o5", 0.5, 0.08, "primaire", 4, 0.35),
    ]
  },
}

// ── 59. Fanfare ──────────────────────────────────────────────────────────────
const fanfare: Theme = {
  id: "fanfare", nom: "Fanfare", ambiance: "De saison",
  description: "La rue le soir du 21 juin : un orange vif, des notes qui s'envolent, des capitales qui portent loin.",
  pourQui: "Fête de la musique, scènes ouvertes, fanfares, concerts en terrasse, bœufs",
  palette: { fond: "#F47A1F", surface: "#D9620C", texte: "#1A1440", primaire: "#1A1440", accent: "#FFF3D6", discret: "#3E2A20" },
  polices: { titre: "archivo", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "texte"),
    hero: ST("titre", 0.092, "texte", { majuscules: true, interligne: 1.02, bloc: 1.4 }),
    titre: ST("titre", 0.048, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "texte", { majuscules: true, poids: 600 }),
    sous: ST("accent", 0.056, "texte"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "texte", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "texte" },
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const note = (id: string, cx: number, cy: number, cote: number, rotation: number, o: number): Element => dessin(id, f, X(f, cx), cy, cote * u, "picto:note", "surface", { rotation, opacite: o })
    return [
      note("d_n1", 0.09, y0 + 0.07 * a, 0.2, -18, 1), note("d_n2", 0.9, y0 + 0.05 * a, 0.13, 16, 0.9), note("d_n3", 0.26, y0 + 0.02, 0.08, 10, 0.8),
      note("d_n4", 0.91, y1 - 0.08 * a, 0.2, 14, 1), note("d_n5", 0.1, y1 - 0.05 * a, 0.13, -22, 0.9), note("d_n6", 0.74, y1 - 0.02, 0.08, -8, 0.8),
    ]
  },
}

// ── 60. Tricolore ────────────────────────────────────────────────────────────
const tricolore: Theme = {
  id: "tricolore", nom: "Tricolore", ambiance: "De saison",
  description: "Le bal du 14 Juillet : un blanc de papier entre une bande bleue et une bande rouge, des bouquets de feu d'artifice.",
  pourQui: "14 Juillet, bals populaires, feux d'artifice, soirs de match de l'équipe de France",
  palette: { fond: "#F9F7F0", surface: "#E9E6DB", texte: "#14213D", primaire: "#1D3F8F", accent: "#C8102E", discret: "#5A6070" },
  polices: { titre: "anton", corps: "dmsans", accent: "pacifico" },
  textes: {
    etiquette: ST("accent", 0.042, "accent"),
    hero: ST("titre", 0.132, "primaire", { majuscules: true, interligne: 1.0, bloc: 1.5 }),
    titre: ST("titre", 0.062, "primaire", { majuscules: true }),
    cle: ST("corps", 0.036, "accent", { majuscules: true, poids: 600 }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "accent", texte: "fond" },
  marge: { x: 0.15, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const feu = (id: string, cx: number, cy: number, cote: number, couleur: Role, o: number): Element => dessin(id, f, X(f, cx), cy, cote * u, "picto:feu", couleur, { opacite: o })
    return [
      D({ id: "d_bleu", genre: "pastille", x: 0, y: y0, w: 0.045 * u, h: y1 - y0, fond: "primaire" }),
      D({ id: "d_rouge", genre: "pastille", x: 1 - 0.045 * u, y: y0, w: 0.045 * u, h: y1 - y0, fond: "accent" }),
      // Une photo prend la place des deux bouquets du haut.
      ...(c.photo ? [] : [feu("d_f1", 0.17, y0 + 0.07 * a, 0.14, "accent", 0.5), feu("d_f2", 0.83, y0 + 0.06 * a, 0.1, "primaire", 0.45)]),
      feu("d_f3", 0.83, y1 - 0.07 * a, 0.14, "primaire", 0.45), feu("d_f4", 0.17, y1 - 0.06 * a, 0.1, "accent", 0.5),
    ]
  },
}

// ── 61. Bavière ──────────────────────────────────────────────────────────────
const baviere: Theme = {
  id: "baviere", nom: "Bavière", ambiance: "De saison",
  description: "La fête de la bière : des losanges bleus et blancs en tête et au pied, un brun de bretzel, des capitales de chope.",
  pourQui: "Fêtes de la bière, Oktoberfest, brasseries, soirées choucroute, bars à bières",
  palette: { fond: "#F1F5FB", surface: "#DCE7F5", texte: "#12233D", primaire: "#1E5BAA", accent: "#8F4313", discret: "#4E5E75" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "accent"),
    hero: ST("titre", 0.108, "primaire", { majuscules: true, interligne: 1.04 }),
    titre: ST("titre", 0.056, "primaire", { majuscules: true }),
    cle: ST("corps", 0.036, "accent", { majuscules: true, poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.05 }, decorEcran: true,
  reserve: f => { const r = Math.min(0.1, 0.07 * A(f) + 0.015); return { haut: r, bas: r } },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Une frise : douze losanges bleus pointe contre pointe, le blanc de la page entre eux.
    // Sur l'écran, la frise aligne davantage de losanges : ils gardent leur taille.
    const n = Math.round(12 / U(f)), pas = 1 / n, cote = pas * 0.7071
    const frise = (p: string, cy: number): Element[] => Array.from({ length: n }, (_, i) => losange(`d_${p}${i}`, f, (i + 0.5) * pas, cy, cote, "primaire"))
    const demi = (pas / 2) * A(f)
    return [...frise("h", y0 + demi), ...frise("b", y1 - demi)]
  },
}

// ── 62. Primeur ──────────────────────────────────────────────────────────────
const primeur: Theme = {
  id: "primeur", nom: "Primeur", ambiance: "De saison",
  description: "Le troisième jeudi de novembre : un violet de vin jeune, deux grappes dans les coins, une italique de comptoir.",
  pourQui: "Beaujolais nouveau, vendanges, soirées vin et fromage, caves, bars à vin",
  palette: { fond: "#5E1238", surface: "#7C1D4C", texte: "#FCEEE4", primaire: "#F4B8C8", accent: "#F4B8C8", discret: "#DDB9C6" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.26, poids: 600 }),
    hero: ST("titre", 0.13, "texte", { interligne: 1.02, accentue: { police: "cormorant-i", ligne: "derniere" } }),
    titre: ST("titre", 0.068, "texte"),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.044, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "primaire" },
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.14, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    // Une grappe : quatre rangs de grains, de quatre à un, serrés en triangle. `sens` : pointe en bas (1) ou en haut (-1).
    const grappe = (p: string, cx: number, cy: number, r: number, sens: 1 | -1): Element[] => {
      const els: Element[] = []
      for (let rang = 0; rang < 4; rang++) for (let i = 0; i < 4 - rang; i++)
        els.push(rond(`d_${p}${rang}${i}`, f, cx + (i - (3 - rang) / 2) * r * 2.1, cy + sens * rang * r * 1.85 * A(f), r, { fond: "surface", opacite: (rang + i) % 2 === 0 ? 1 : 0.7 }))
      return els
    }
    return [...grappe("g", X(f, 0.09), y0 + 0.03 * a, 0.03 * u, 1), ...grappe("h", X(f, 0.91), y1 - 0.03 * a, 0.03 * u, -1)]
  },
}

export const THEMES_DU_CALENDRIER: readonly Theme[] = [carnaval, paques, fanfare, tricolore, baviere, primeur]
