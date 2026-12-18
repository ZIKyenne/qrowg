// themesSuite.ts — la suite de la banque de styles du Studio (v553).
//
// Six directions de plus, pensées pour des commerces que les vingt premières
// servaient mal : le bistrot à nappe vichy, l'épicerie au papier kraft, le bar
// de nuit feutré, le bar à rhum, le bar des soirs de match, le café-journal.
// Mêmes règles que themes.ts : une palette aux contrastes vérifiés par le banc,
// des décors en rôles de couleur seulement, rien hors du cadre. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, D, rond, dessin, cadre, ST, bornes, type Textes } from "./outilsDeDecor"

const enStory = (f: string) => f === "story" || f === "rappel"

// ── 19. Bistrot ──────────────────────────────────────────────────────────────
const bistrot: Theme = {
  id: "bistrot", nom: "Bistrot", ambiance: "Chaleureux",
  description: "La nappe vichy et l'ardoise du jour : crème, bordeaux, une main d'écriture pour le mot du patron.",
  pourQui: "Bistrots, brasseries, bouchons, tables de quartier",
  palette: { fond: "#F7EFDD", surface: "#EFE3C8", texte: "#2A1915", primaire: "#8A1F2D", accent: "#1F4D3A", discret: "#6B574C" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.05, "primaire"),
    hero: ST("titre", 0.1, "texte", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("titre", 0.046, "primaire"),
    sous: ST("accent", 0.046, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.038, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  filet: { couleur: "primaire", largeur: 0.14, epaisseur: 0.003 },
  picto: { couleur: "primaire" },
  cle: { forme: "encadre", trait: "primaire" },
  marge: f => (enStory(f) ? { x: 0.12, y: 0.03 } : { x: 0.12, y: 0.085 }),
  decor: (f, c) => {
    // La nappe vichy : deux rangées de carreaux en haut, une en bas, puis un double filet.
    const n = 16, cote = 1 / n, h = cote * A(f)
    const yH = enStory(f) ? Math.max(0, c.haut - 2 * h - 0.008) : 0
    const yB = enStory(f) ? Math.min(1 - h, c.bas + 0.008) : 1 - h
    const els: Element[] = [
      D({ id: "d_nappe_h", genre: "pastille", x: 0, y: yH, w: 1, h: 2 * h, fond: "primaire", opacite: 0.16 }),
      D({ id: "d_nappe_b", genre: "pastille", x: 0, y: yB, w: 1, h, fond: "primaire", opacite: 0.16 }),
    ]
    for (let i = 0; i < n; i++) {
      els.push(D({ id: `d_v${i}`, genre: "pastille", x: i * cote, y: yH + (i % 2) * h, w: cote, h, fond: "primaire", opacite: 0.55 }))
      if (i % 2 === 0) els.push(D({ id: `d_w${i}`, genre: "pastille", x: i * cote, y: yB, w: cote, h, fond: "primaire", opacite: 0.55 }))
    }
    els.push(
      D({ id: "d_filet_h", genre: "trait", x: 0.08, y: yH + 2 * h + 0.012, w: 0.84, h: 0.0022, fond: "primaire" }),
      D({ id: "d_filet_b", genre: "trait", x: 0.08, y: yB - 0.014, w: 0.84, h: 0.0022, fond: "primaire" }),
    )
    return els
  },
}

// ── 20. Kraft ────────────────────────────────────────────────────────────────
const kraft: Theme = {
  id: "kraft", nom: "Kraft", ambiance: "Brut",
  description: "Le papier d'emballage et le tampon encreur : noir franc, rouge de cachet, lettres de machine à écrire.",
  pourQui: "Épiceries, torréfacteurs, marchés, food-trucks, artisans",
  palette: { fond: "#D8BE94", surface: "#CDB083", texte: "#1F1711", primaire: "#1F1711", accent: "#8E2414", discret: "#4A3A2B" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.026, "accent", { majuscules: true, espacement: 0.1 }),
    hero: ST("titre", 0.125, "texte", { majuscules: true, interligne: 1.0, bloc: 1.5 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "accent", { majuscules: true }),
    sous: ST("accent", 0.028, "texte", { majuscules: true }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.022, "discret"),
    signature: ST("accent", 0.026, "texte", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "haut", liste: "empile", separateur: "texte", photo: "haut",
  photoEffet: "nb",
  miseEnPage: "ecarte", remplissageStory: 0.94,
  cle: { forme: "encadre", trait: "accent" },
  marge: { x: 0.11, y: 0.035 },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    return [
      // Le cadre du colis : un trait épais, un trait fin, quatre agrafes aux coins. (Un tampon encreur a été
      // essayé : en haut il passait sous le titre, en bas sous l'heure d'une ligne de programme.)
      cadre("d_cadre", 0.05, y0, y1, { bordure: "primaire", epaisseur: 0.007 }),
      cadre("d_cadre2", 0.066, y0 + 0.016 * A(f), y1 - 0.016 * A(f), { bordure: "primaire", epaisseur: 0.0014, opacite: 0.7 }),
      ...[[0.05, y0], [0.95, y0], [0.05, y1], [0.95, y1]].map(([x, y], i) => D({ id: `d_agrafe${i}`, genre: "pastille", x: x - 0.011, y: y - 0.011 * A(f), w: 0.022, h: 0.022 * A(f), fond: "accent" })),
    ]
  },
}

// ── 21. Minuit ───────────────────────────────────────────────────────────────
const minuit: Theme = {
  id: "minuit", nom: "Minuit", ambiance: "Élégant",
  description: "Un ciel de nuit et un croissant de lune : bleu profond, or pâle, des capitales fines et espacées.",
  pourQui: "Bars à cocktails, rooftops, hôtels, soirées feutrées",
  palette: { fond: "#0B1230", surface: "#16204D", texte: "#F5EFDE", primaire: "#E0BC62", accent: "#AFC0FF", discret: "#AEB5D2" },
  polices: { titre: "cormorant-leger", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.3, poids: 600 }),
    hero: ST("titre", 0.118, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.064, "texte"),
    cle: ST("corps", 0.03, "primaire", { majuscules: true, espacement: 0.14, poids: 600 }),
    sous: ST("accent", 0.046, "accent"),
    texte: ST("corps", 0.031, "texte"),
    discret: ST("corps", 0.025, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.26, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  photosPossibles: ["plein", "bord"],
  filet: { couleur: "primaire", largeur: 0.1, epaisseur: 0.0018 },
  miseEnPage: "ecarte", remplissageStory: 0.94,
  cle: { forme: "encadre", trait: "primaire", pilule: true },
  marge: { x: 0.13, y: 0.035 },
  // Le titre commence sous la lune.
  reserve: f => (enStory(f) ? {} : { haut: 0.06 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    // Le ciel : une lueur en haut, le croissant (un disque d'or mordu par un disque de nuit), des étoiles.
    const etoiles: [number, number, number, number][] = [[0.14, 0.07, 0.022, 0.9], [0.3, 0.16, 0.012, 0.6], [0.62, 0.05, 0.014, 0.7], [0.9, 0.2, 0.018, 0.8], [0.1, 0.3, 0.01, 0.5], [0.88, 0.86, 0.016, 0.7], [0.12, 0.9, 0.02, 0.8], [0.5, 0.95, 0.01, 0.5]]
    return [
      rond("d_lueur", f, 0.86, y0 + 0.06, 0.5, { fond: "surface", degrade: { de: "accent", vers: "fond", radial: true, deOpacite: 0.22, versOpacite: 0 } }),
      rond("d_lune", f, 0.86, y0 + 0.05 * A(f) + 0.012, 0.045, { fond: "primaire" }),
      rond("d_ombre", f, 0.841, y0 + 0.043 * A(f) + 0.012, 0.039, { fond: "fond" }),
      ...etoiles.map(([x, y, cote, o], i) => dessin(`d_e${i}`, f, x, y0 + (y1 - y0) * y, cote, "forme:etincelle", i % 3 === 0 ? "primaire" : "accent", { opacite: o })),
      D({ id: "d_horizon", genre: "trait", x: 0.2, y: y1 - 0.012, w: 0.6, h: 0.0014, fond: "primaire", opacite: 0.6 }),
    ]
  },
}

// ── 22. Tropique ─────────────────────────────────────────────────────────────
const tropique: Theme = {
  id: "tropique", nom: "Tropique", ambiance: "Festif",
  description: "Le soleil qui se couche derrière la jungle : vert profond, corail, un titre qui danse.",
  pourQui: "Bars à rhum, tiki bars, plages, guinguettes, soirées d'été",
  palette: { fond: "#0E3B31", surface: "#16503F", texte: "#FFF5E2", primaire: "#FF8A66", accent: "#FFD166", discret: "#C4DDCB" },
  polices: { titre: "pacifico", corps: "dmsans", accent: "dmsans-noir" },
  textes: {
    etiquette: ST("accent", 0.024, "fond", { majuscules: true, espacement: 0.1 }),
    hero: ST("titre", 0.092, "texte"),
    // La main d'écriture pour le grand titre seulement : en petit (lignes d'un programme), elle se lisait mal.
    titre: ST("accent", 0.044, "texte", { majuscules: true, espacement: 0.02 }),
    cle: ST("accent", 0.038, "accent", { majuscules: true, espacement: 0.03 }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.027, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "accent" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  // Le soleil déborde du carré : sur l'écran 16:9, des marges d'une autre teinte en font un panneau (comme Pop).
  ecran: "surface",
  marge: { x: 0.12, y: 0.035 },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    return [
      // Le soleil couchant en haut à droite, ses anneaux, et les collines de feuillage en bas.
      rond("d_soleil", f, 0.86, y0 + 0.03, 0.2, { fond: "primaire", opacite: 0.9 }),
      rond("d_anneau1", f, 0.86, y0 + 0.03, 0.26, { bordure: "accent", epaisseur: 0.002, opacite: 0.55 }),
      rond("d_anneau2", f, 0.86, y0 + 0.03, 0.32, { bordure: "accent", epaisseur: 0.0014, opacite: 0.3 }),
      rond("d_colline1", f, 0.08, y1 + 0.02, 0.26, { fond: "surface" }),
      rond("d_colline2", f, 0.9, y1 + 0.05, 0.22, { fond: "surface" }),
      dessin("d_vague", f, 0.18, y0 + 0.05, 0.2, "vague:4", "accent", { opacite: 0.7 }),
    ]
  },
}

// ── 23. Tribune ──────────────────────────────────────────────────────────────
const tribune: Theme = {
  id: "tribune", nom: "Tribune", ambiance: "Brut",
  description: "La pelouse et ses lignes blanches : vert terrain, jaune d'arbitre, des capitales de tableau d'affichage.",
  pourQui: "Bars sportifs, pubs, soirées de match, clubs",
  palette: { fond: "#0C4A2C", surface: "#0F5A36", texte: "#FFFFFF", primaire: "#FFD92E", accent: "#FFFFFF", discret: "#CFE6D6" },
  polices: { titre: "anton", corps: "dmsans", accent: "dmsans-noir" },
  textes: {
    etiquette: ST("accent", 0.025, "fond", { majuscules: true, espacement: 0.1 }),
    hero: ST("titre", 0.13, "texte", { majuscules: true, interligne: 1.0, bloc: 1.6 }),
    titre: ST("titre", 0.062, "texte", { majuscules: true }),
    cle: ST("titre", 0.05, "primaire", { majuscules: true, espacement: 0.02 }),
    sous: ST("corps", 0.036, "texte", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.027, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  dateEnTete: true,
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.04 },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    const milieu = (y0 + y1) / 2
    return [
      // Les bandes de tonte, puis le tracé du terrain : la touche, la ligne médiane, le rond central.
      ...[0, 1, 2, 3].map(i => D({ id: `d_tonte${i}`, genre: "pastille", x: 0, y: y0 + ((y1 - y0) / 4) * i, w: 1, h: (y1 - y0) / 8, fond: "surface", opacite: 0.7 })),
      cadre("d_touche", 0.055, y0, y1, { bordure: "accent", epaisseur: 0.004, opacite: 0.5 }),
      D({ id: "d_mediane", genre: "trait", x: 0.055, y: milieu, w: 0.89, h: 0.0028, fond: "accent", opacite: 0.22 }),
      rond("d_rond", f, 0.5, milieu, 0.2, { bordure: "accent", epaisseur: 0.004, opacite: 0.22 }),
    ]
  },
}

// ── 24. Gazette ──────────────────────────────────────────────────────────────
const gazette: Theme = {
  id: "gazette", nom: "Gazette", ambiance: "Rétro",
  description: "La une d'un journal du matin : papier ivoire, encre noire, un seul rouge pour ce qui compte.",
  pourQui: "Cafés, librairies, bistrots, caves, commerces de quartier",
  palette: { fond: "#F3EEE1", surface: "#E8E0CD", texte: "#161412", primaire: "#161412", accent: "#A8261B", discret: "#55504A" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.022, "accent", { majuscules: true, espacement: 0.12 }),
    hero: ST("titre", 0.112, "texte", { interligne: 1.02, accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("titre", 0.048, "accent"),
    sous: ST("accent", 0.026, "texte", { majuscules: true, espacement: 0.04 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.021, "discret"),
    signature: ST("accent", 0.024, "texte", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "haut", liste: "empile", separateur: "texte", photo: "haut",
  photoEffet: "nb",
  miseEnPage: "colonnes", calendrier: { formats: ["post", "a4"] },
  marge: { x: 0.09, y: 0.03 },
  reserve: { haut: 0.035, bas: 0.02 },
  decor: (_f, c) => {
    const { y0, y1 } = bornes(c, 0.02)
    return [
      // La manchette : un filet gras, un filet maigre ; le même, inversé, au pied de page.
      D({ id: "d_gras_h", genre: "trait", x: 0.09, y: y0 + 0.004, w: 0.82, h: 0.007, fond: "primaire" }),
      D({ id: "d_maigre_h", genre: "trait", x: 0.09, y: y0 + 0.018, w: 0.82, h: 0.0016, fond: "primaire" }),
      D({ id: "d_maigre_b", genre: "trait", x: 0.09, y: y1 - 0.02, w: 0.82, h: 0.0016, fond: "primaire" }),
      D({ id: "d_gras_b", genre: "trait", x: 0.09, y: y1 - 0.011, w: 0.82, h: 0.007, fond: "primaire" }),
      D({ id: "d_puce", genre: "pastille", x: 0.09, y: y0 + 0.004, w: 0.12, h: 0.007, fond: "accent" }),
    ]
  },
}

export const THEMES_SUITE: readonly Theme[] = [bistrot, kraft, minuit, tropique, tribune, gazette]
