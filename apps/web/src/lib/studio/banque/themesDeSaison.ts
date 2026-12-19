// themesDeSaison.ts — six styles de plus dans la banque du Studio (v564).
//
// Chacun porte un MOMENT de l'année plutôt qu'un métier : Noël, le réveillon, la
// Saint-Valentin, la Saint-Patrick, Halloween, l'été. Un bar les sort une semaine
// par an, puis revient à son style habituel.
// Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles
// de couleur seulement, aucune voix écrite dans la couleur du fond. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, rond, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

const enStory = (f: string) => f === "story" || f === "rappel"
/** Un semis : des points toujours aux mêmes places, entre deux hauteurs. */
type Grain = readonly [x: number, y: number, taille: number, opacite: number]

// ── 45. Noël ─────────────────────────────────────────────────────────────────
const NEIGE: readonly Grain[] = [[0.08, 0.04, 0.009, 0.8], [0.2, 0.12, 0.006, 0.55], [0.33, 0.03, 0.007, 0.6], [0.46, 0.09, 0.005, 0.5], [0.6, 0.02, 0.008, 0.7], [0.72, 0.1, 0.006, 0.55], [0.85, 0.05, 0.009, 0.8], [0.94, 0.14, 0.006, 0.5], [0.04, 0.2, 0.006, 0.45], [0.96, 0.27, 0.005, 0.4]]
const noel: Theme = {
  id: "noel", nom: "Noël", ambiance: "De saison",
  description: "Un rouge de fête, des sapins au pied de l'image, quelques flocons et un doré de guirlande.",
  pourQui: "Fêtes de fin d'année, marchés de Noël, menus de fête, vin chaud, fermetures des fêtes",
  palette: { fond: "#7A1622", surface: "#5E0F19", texte: "#FFF6E5", primaire: "#F2C96B", accent: "#F2C96B", discret: "#E8C9C3" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "pacifico" },
  textes: {
    etiquette: ST("accent", 0.04, "primaire"),
    hero: ST("titre", 0.108, "texte", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("corps", 0.036, "primaire", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.036, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.05 }, decorEcran: true,
  reserve: f => ({ haut: enStory(f) ? 0.03 : 0.05, bas: enStory(f) ? 0.09 : 0.11 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const sapin = (id: string, cx: number, cote: number, o: number): Element => dessin(id, f, X(f, cx), y1 - (cote / 2) * u * A(f) * 0.86, cote * u, "picto:sapin", "surface", { opacite: o })
    return [
      ...NEIGE.map(([x, y, r, o], i) => rond(`d_n${i}`, f, x, y0 + (y1 - y0) * y, r * u, { fond: "texte", opacite: o })),
      sapin("d_s1", 0.1, 0.24, 1), sapin("d_s2", 0.27, 0.15, 0.8), sapin("d_s3", 0.9, 0.24, 1), sapin("d_s4", 0.73, 0.15, 0.8), sapin("d_s5", 0.5, 0.11, 0.6),
    ]
  },
}

// ── 46. Réveillon ────────────────────────────────────────────────────────────
const CONFETTIS: readonly Grain[] = [[0.07, 0.05, 0.05, 0.9], [0.19, 0.13, 0.024, 0.6], [0.3, 0.04, 0.03, 0.7], [0.44, 0.1, 0.018, 0.5], [0.58, 0.03, 0.036, 0.8], [0.7, 0.12, 0.022, 0.55], [0.83, 0.06, 0.044, 0.9], [0.94, 0.15, 0.02, 0.5], [0.05, 0.92, 0.03, 0.6], [0.16, 0.97, 0.02, 0.45], [0.86, 0.95, 0.034, 0.7], [0.95, 0.88, 0.02, 0.5]]
const reveillon: Theme = {
  id: "reveillon", nom: "Réveillon", ambiance: "De saison",
  description: "Minuit moins une : un noir bleuté, une pluie d'étincelles dorées, un titre fin et de grandes capitales.",
  pourQui: "Réveillons, soirées du Nouvel An, anniversaires du lieu, soirées de gala, cotillons",
  palette: { fond: "#0A0C16", surface: "#161A2B", texte: "#F7F1E3", primaire: "#E3C16F", accent: "#E3C16F", discret: "#A9A7B8" },
  polices: { titre: "cormorant-leger", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.3, poids: 600 }),
    hero: ST("titre", 0.13, "texte", { majuscules: true, interligne: 1.02, accentue: { police: "cormorant-i", ligne: "derniere" } }),
    titre: ST("titre", 0.066, "texte", { majuscules: true }),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
    sous: ST("accent", 0.05, "primaire"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.023, "primaire", { majuscules: true, espacement: 0.24, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  reserve: f => ({ haut: enStory(f) ? 0.04 : 0.07, bas: 0.03 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    return CONFETTIS.map(([x, y, cote, o], i) => dessin(`d_c${i}`, f, x, y0 + (y1 - y0) * y, cote * U(f), "forme:etincelle", "primaire", { opacite: o }))
  },
}

// ── 47. Billet doux ──────────────────────────────────────────────────────────
const billetDoux: Theme = {
  id: "billetdoux", nom: "Billet doux", ambiance: "De saison",
  description: "Un rose poudré, des cœurs qui s'échappent des coins, une écriture ronde et un rouge framboise.",
  pourQui: "Saint-Valentin, dîners à deux, fête des mères, salons de thé, pâtisseries, fleuristes",
  palette: { fond: "#FBE3E8", surface: "#F6C9D3", texte: "#4A0E1E", primaire: "#B0143F", accent: "#B0143F", discret: "#7A4A56" },
  polices: { titre: "pacifico", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.05, "primaire"),
    hero: ST("titre", 0.092, "primaire", { interligne: 1.22 }),
    titre: ST("titre", 0.05, "primaire"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("accent", 0.054, "texte"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.046, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.14, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const coeur = (id: string, cx: number, cy: number, cote: number, rotation: number, o: number): Element => dessin(id, f, X(f, cx), cy, cote * u, "picto:coeur", "primaire", { rotation, opacite: o })
    return [
      coeur("d_k1", 0.07, y0 + 0.06 * a, 0.2, -18, 0.28), coeur("d_k2", 0.22, y0 + 0.02, 0.1, 12, 0.2), coeur("d_k3", 0.05, y0 + 0.2 * a, 0.08, 20, 0.18),
      coeur("d_k4", 0.93, y1 - 0.06 * a, 0.2, 16, 0.28), coeur("d_k5", 0.78, y1 - 0.02, 0.1, -14, 0.2), coeur("d_k6", 0.95, y1 - 0.2 * a, 0.08, -22, 0.18),
    ]
  },
}

// ── 48. Trèfle ───────────────────────────────────────────────────────────────
const trefle: Theme = {
  id: "trefle", nom: "Trèfle", ambiance: "De saison",
  description: "Un vert tendre semé de trèfles, des capitales grasses et un orangé de bière ambrée.",
  pourQui: "Saint-Patrick, soirées irlandaises, concerts folk, bières de printemps, jeux et quiz",
  palette: { fond: "#E6F2DC", surface: "#CFE5BF", texte: "#12301F", primaire: "#176B3A", accent: "#A8500A", discret: "#4F6654" },
  polices: { titre: "archivo", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.05, "accent"),
    hero: ST("titre", 0.09, "primaire", { majuscules: true, interligne: 1.02, bloc: 1.4 }),
    titre: ST("titre", 0.048, "primaire", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, poids: 600 }),
    sous: ST("accent", 0.054, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const t = (id: string, cx: number, cy: number, cote: number, rotation: number, o: number): Element => dessin(id, f, X(f, cx), cy, cote * u, "picto:trefle", "primaire", { rotation, opacite: o })
    return [
      t("d_t1", 0.08, y0 + 0.06 * a, 0.2, -20, 0.3), t("d_t2", 0.9, y0 + 0.04 * a, 0.12, 25, 0.22), t("d_t3", 0.25, y0 + 0.02, 0.08, 10, 0.18),
      t("d_t4", 0.92, y1 - 0.07 * a, 0.2, 15, 0.3), t("d_t5", 0.1, y1 - 0.04 * a, 0.12, -30, 0.22), t("d_t6", 0.75, y1 - 0.02, 0.08, -10, 0.18),
    ]
  },
}

// ── 49. Frisson ──────────────────────────────────────────────────────────────
const frisson: Theme = {
  id: "frisson", nom: "Frisson", ambiance: "De saison",
  description: "Une nuit violette, une lune orange, deux fantômes au pied de l'image : la soirée qui fait peur pour rire.",
  pourQui: "Halloween, soirées déguisées, escape games, soirées jeux, nuits du film d'horreur",
  palette: { fond: "#170F22", surface: "#2A1B3D", texte: "#F6EEFF", primaire: "#FF8A1F", accent: "#C4A1FF", discret: "#B3A6C6" },
  polices: { titre: "anton", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.052, "accent"),
    hero: ST("titre", 0.136, "primaire", { majuscules: true, interligne: 1.0, bloc: 1.5 }),
    titre: ST("titre", 0.064, "primaire", { majuscules: true }),
    cle: ST("corps", 0.036, "texte", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "accent", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.11, y: 0.05 }, decorEcran: true,
  reserve: f => ({ haut: enStory(f) ? 0.05 : 0.09, bas: enStory(f) ? 0.07 : 0.09 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const fantome = (id: string, cx: number, cote: number, rotation: number, o: number): Element => dessin(id, f, X(f, cx), y1 - (cote / 2) * a * 0.8, cote * u, "picto:fantome", "accent", { rotation, opacite: o })
    return [
      // La lune, en haut à droite, et son halo ; une photo prend sa place.
      ...(c.photo ? [] : [rond("d_halo", f, X(f, 0.86), y0 + 0.07 * a + 0.02, 0.13 * u, { fond: "primaire", opacite: 0.14 }), rond("d_lune", f, X(f, 0.86), y0 + 0.07 * a + 0.02, 0.075 * u, { fond: "primaire" })]),
      fantome("d_f1", 0.86, 0.17, 8, 0.55), fantome("d_f2", 0.7, 0.1, -10, 0.35),
    ]
  },
}

// ── 50. Plage ────────────────────────────────────────────────────────────────
const plage: Theme = {
  id: "plage", nom: "Plage", ambiance: "De saison",
  description: "Un bleu de ciel d'août, un grand soleil dans le coin, des vagues au pied et un corail de parasol.",
  pourQui: "Soirées d'été, terrasses, bars de plage, glaciers, campings, fêtes de village",
  palette: { fond: "#D4ECF7", surface: "#FFD45E", texte: "#0E3A5B", primaire: "#B8321A", accent: "#0B5F8F", discret: "#3F6178" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "pacifico" },
  textes: {
    etiquette: ST("accent", 0.04, "primaire"),
    hero: ST("titre", 0.074, "texte", { majuscules: true, interligne: 1.06, bloc: 1.3 }),
    titre: ST("titre", 0.04, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, poids: 600 }),
    sous: ST("corps", 0.036, "primaire", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "accent", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.11, y: 0.05 }, decorEcran: true,
  reserve: f => ({ haut: enStory(f) ? 0.05 : 0.1, bas: enStory(f) ? 0.05 : 0.07 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), rangs = f === "paysage" ? 4 : 2
    return [
      // Le soleil sort du coin haut droit ; une photo prend sa place.
      ...(c.photo ? [] : [rond("d_halo", f, X(f, 0.93), y0 + 0.02, 0.24 * u, { fond: "surface", opacite: 0.4 }), rond("d_soleil", f, X(f, 0.93), y0 + 0.02, 0.16 * u, { fond: "surface" })]),
      // Deux rangs de vagues au pied.
      // Sur l'écran, quatre longueurs de vague au lieu de deux : la houle garde sa taille.
      ...Array.from({ length: rangs }, (_, i) => dessin(`d_v${i + 1}`, f, (i + 0.5) / rangs, y1 - 0.045 * u * A(f), 1 / rangs, "vague:5", "accent", { opacite: 0.55 })),
    ]
  },
}

export const THEMES_DE_SAISON: readonly Theme[] = [noel, reveillon, billetDoux, trefle, frisson, plage]
