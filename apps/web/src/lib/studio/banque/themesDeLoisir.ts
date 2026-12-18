// themesDeLoisir.ts — six styles de plus dans la banque du Studio (v571).
//
// Six lieux où l'on vient jouer, chanter ou se dépenser : la salle de billard, le
// bowling, le brunch du dimanche, le karaoké, la salle de sport, la soirée quiz.
// Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles
// de couleur seulement, aucune voix écrite dans la couleur du fond. Module PUR.

import type { Element, Role } from "../scene"
import type { Theme } from "./composition"
import { A, D, rond, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

const enStory = (f: string) => f === "story" || f === "rappel"

// ── 69. Billard ──────────────────────────────────────────────────────────────
const BILLES: readonly (readonly [dx: number, rang: number, couleur: Role])[] = [[0, 0, "primaire"], [-0.5, 1, "accent"], [0.5, 1, "texte"], [-1, 2, "texte"], [0, 2, "surface"], [1, 2, "primaire"]]
const billard: Theme = {
  id: "billard", nom: "Billard", ambiance: "Élégant",
  description: "Le tapis vert d'une salle de billard : un liseré doré comme une bande, six billes rangées en triangle au pied de l'image.",
  pourQui: "Salles de billard, bars à fléchettes, académies de billard, tournois de pool et de snooker",
  palette: { fond: "#0D5B3A", surface: "#083F28", texte: "#FBF6E6", primaire: "#F4C542", accent: "#F2A65A", discret: "#C9DCCB" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.26, poids: 600 }),
    hero: ST("titre", 0.11, "texte", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    sous: ST("accent", 0.054, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.023, "primaire", { majuscules: true, espacement: 0.2, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.14, y: 0.05 },
  // Le triangle fait trois rangs de billes d'un rayon proportionnel à la LARGEUR.
  reserve: f => ({ haut: 0.03, bas: Math.min(0.17, 0.16 * A(f) + 0.02) }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    const r = 0.026, pas = r * 2.05
    const base = y1 - 0.012 - r * A(f)
    return [
      D({ id: "d_bande", genre: "cadre", x: 0.045, y: y0, w: 0.91, h: y1 - y0, bordure: "primaire", epaisseur: 0.003, rayon: 0.02, opacite: 0.8 }),
      // La pointe du triangle en haut, la base posée sur le bas de la page.
      ...BILLES.map(([dx, rang, couleur], i) => rond(`d_b${i}`, f, 0.5 + dx * pas, base - (2 - rang) * pas * 0.88 * A(f), r, { fond: couleur })),
    ]
  },
}

// ── 70. Bowling ──────────────────────────────────────────────────────────────
const bowling: Theme = {
  id: "bowling", nom: "Bowling", ambiance: "Rétro",
  description: "Un bowling des années 60 : crème, rouge et pétrole, deux bandes de piste en haut, une boule qui roule dans le coin.",
  pourQui: "Bowlings, pistes de quilles, complexes de loisirs, anniversaires, soirées entre collègues",
  palette: { fond: "#FCE9C9", surface: "#F3D9AC", texte: "#1F2A44", primaire: "#C22A20", accent: "#0E6E7A", discret: "#5B5648" },
  polices: { titre: "pacifico", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.022, "accent", { majuscules: true, espacement: 0.16 }),
    hero: ST("titre", 0.094, "primaire", { interligne: 1.22 }),
    titre: ST("titre", 0.05, "primaire"),
    cle: ST("corps", 0.036, "accent", { majuscules: true, poids: 600 }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.12 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "accent", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 },
  reserve: f => ({ haut: 0.045, bas: enStory(f) ? 0.05 : 0.07 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    const cx = 0.9, cy = y1 - 0.03 * A(f), r = 0.15
    return [
      D({ id: "d_piste1", genre: "pastille", x: 0, y: y0, w: 1, h: 0.012, fond: "primaire" }),
      D({ id: "d_piste2", genre: "pastille", x: 0, y: y0 + 0.017, w: 1, h: 0.005, fond: "accent" }),
      // La boule : un disque rouge et ses trois trous.
      rond("d_boule", f, cx, cy, r, { fond: "primaire" }),
      rond("d_t1", f, cx - 0.055, cy - 0.075 * A(f), 0.016, { fond: "fond" }),
      rond("d_t2", f, cx - 0.005, cy - 0.095 * A(f), 0.016, { fond: "fond" }),
      rond("d_t3", f, cx - 0.015, cy - 0.04 * A(f), 0.016, { fond: "fond" }),
    ]
  },
}

// ── 71. Brunch ───────────────────────────────────────────────────────────────
const brunch: Theme = {
  id: "brunch", nom: "Brunch", ambiance: "Chaleureux",
  description: "Un dimanche matin : un jaune de beurre, un œuf au plat dans le coin, une écriture à la main pour le mot doux.",
  pourQui: "Brunchs, petits-déjeuners, tables du dimanche, œufs et pancakes, cafés-cantines",
  palette: { fond: "#FFE9A8", surface: "#FFFFFF", texte: "#3B2A1A", primaire: "#C4421A", accent: "#2F6B3A", discret: "#6B5536" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "accent"),
    hero: ST("titre", 0.112, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("accent", 0.056, "primaire"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "texte", { majuscules: true, espacement: 0.14, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.11, y: 0.05 },
  reserve: f => ({ bas: enStory(f) ? 0.07 : 0.1 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Un œuf au plat : deux disques blancs qui se chevauchent, un jaune décentré.
    const oeuf = (p: string, cx: number, cy: number, r: number): Element[] => [
      rond(`d_${p}b1`, f, cx, cy, r, { fond: "surface" }),
      rond(`d_${p}b2`, f, cx - r * 0.55, cy + r * 0.35 * A(f), r * 0.72, { fond: "surface" }),
      rond(`d_${p}j`, f, cx - r * 0.12, cy + r * 0.05 * A(f), r * 0.42, { fond: "primaire" }),
    ]
    return [...oeuf("b", 0.93, y1 - 0.02 * A(f), 0.15), ...(c.photo ? [] : oeuf("h", 0.96, y0 + 0.02 * A(f), 0.07))]
  },
}

// ── 72. Karaoké ──────────────────────────────────────────────────────────────
const BARRES: readonly number[] = [0.3, 0.55, 0.8, 0.5, 0.95, 0.65, 0.4, 0.75, 1, 0.6, 0.35, 0.7, 0.9, 0.5, 0.8, 0.45, 0.6, 0.3]
const karaoke: Theme = {
  id: "karaoke", nom: "Karaoké", ambiance: "Festif",
  description: "Une scène de karaoké : un violet de projecteur, un égaliseur rose et cyan qui danse au pied de l'image.",
  pourQui: "Karaokés, soirées micro ouvert, blind tests chantés, bars musicaux, scènes ouvertes",
  palette: { fond: "#31105E", surface: "#431A7C", texte: "#FFFFFF", primaire: "#FF5FA2", accent: "#5FE3FF", discret: "#CDB9E8" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.054, "accent"),
    hero: ST("titre", 0.074, "texte", { majuscules: true, interligne: 1.06, bloc: 1.3 }),
    titre: ST("titre", 0.04, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "accent", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 },
  // L'égaliseur monte jusqu'à un huitième de la LARGEUR : la réserve suit le format.
  reserve: f => ({ bas: Math.min(0.15, 0.125 * A(f) + 0.025) }),
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02)
    const n = BARRES.length, pas = 0.84 / n, w = pas * 0.6, max = 0.125 * A(f)
    return BARRES.map((h, i) => D({ id: `d_e${i}`, genre: "pastille", x: 0.08 + i * pas + (pas - w) / 2, y: y1 - h * max, w, h: h * max, fond: i % 3 === 1 ? "accent" : "primaire", rayon: w / 2, opacite: 0.9 }))
  },
}

// ── 73. Tonus ────────────────────────────────────────────────────────────────
const tonus: Theme = {
  id: "tonus", nom: "Tonus", ambiance: "Brut",
  description: "Une salle de sport : un citron électrique, du noir plein, deux bandes en biais qui filent hors de la page.",
  pourQui: "Salles de sport, studios de yoga et de pilates, box de crossfit, coachs, clubs et associations sportives",
  palette: { fond: "#D7FF3A", surface: "#C2EC1F", texte: "#0E0E0E", primaire: "#0E0E0E", accent: "#3B2BD9", discret: "#3C4416" },
  polices: { titre: "archivo", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.024, "accent", { majuscules: true, espacement: 0.18 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 0.98, bloc: 1.4 }),
    titre: ST("titre", 0.052, "texte", { majuscules: true }),
    cle: ST("corps", 0.036, "accent", { majuscules: true, poids: 600 }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.14 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.1, y: 0.05 },
  reserve: f => ({ haut: 0.04, bas: enStory(f) ? 0.06 : 0.09 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    return [
      D({ id: "d_biais1", genre: "pastille", x: 0.58, y: y1 - 0.035, w: 0.6, h: 0.022, fond: "texte", rotation: -18 }),
      D({ id: "d_biais2", genre: "pastille", x: 0.66, y: y1 - 0.008, w: 0.6, h: 0.01, fond: "accent", rotation: -18 }),
      D({ id: "d_barre", genre: "pastille", x: 0.1, y: y0 + 0.004, w: 0.14, h: 0.008, fond: "texte" }),
      // Une photo prend la place de la trame.
      ...(c.photo ? [] : [dessin("d_trame", f, 0.85, y0 + 0.055 * A(f), 0.1, "points:5x5", "texte", { opacite: 0.5 })]),
    ]
  },
}

// ── 74. Quiz ─────────────────────────────────────────────────────────────────
const quiz: Theme = {
  id: "quiz", nom: "Quiz", ambiance: "Festif",
  description: "Un plateau de jeu télévisé : un bleu roi, des rayons de projecteur, quatre buzzers alignés au pied de l'image.",
  pourQui: "Soirées quiz, blind tests, jeux de culture générale, lotos, soirées jeux d'équipe",
  palette: { fond: "#1746D1", surface: "#2A5BEA", texte: "#FFFFFF", primaire: "#FFD23F", accent: "#9BE7FF", discret: "#D5DEFA" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "archivo" },
  textes: {
    etiquette: ST("accent", 0.024, "primaire", { majuscules: true, espacement: 0.18 }),
    hero: ST("titre", 0.112, "texte", { interligne: 0.98 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { majuscules: true, poids: 600 }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.14 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.13, y: 0.05 },
  reserve: f => ({ bas: Math.min(0.1, 0.07 * A(f) + 0.025) }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    const r = 0.03, couleurs: readonly Role[] = ["primaire", "accent", "texte", "primaire"]
    return [
      dessin("d_rayons", f, 0.5, y0, 1.5, "rayons:16", "surface", { opacite: 0.55 }),
      // Un buzzer : un socle clair, un bouton de couleur.
      ...couleurs.flatMap((couleur, i) => {
        const cx = 0.32 + i * 0.12, cy = y1 - 0.012 - r * A(f)
        return [rond(`d_s${i}`, f, cx, cy, r, { bordure: "texte", epaisseur: 0.004, opacite: 0.7 }), rond(`d_z${i}`, f, cx, cy, r * 0.62, { fond: couleur })]
      }),
    ]
  },
}

export const THEMES_DE_LOISIR: readonly Theme[] = [billard, bowling, brunch, karaoke, tonus, quiz]
