// themesSuite.ts — la suite de la banque de styles du Studio (v553).
//
// Six directions de plus, pensées pour des commerces que les vingt premières
// servaient mal : le bistrot à nappe vichy, l'épicerie au papier kraft, le bar
// de nuit feutré, le bar à rhum, le bar des soirs de match, le café-journal.
// Mêmes règles que themes.ts : une palette aux contrastes vérifiés par le banc,
// des décors en rôles de couleur seulement, rien hors du cadre. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, dessin, cadre, ST, bornes, type Textes } from "./outilsDeDecor"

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
  marge: f => (enStory(f) ? { x: 0.12, y: 0.03 } : { x: 0.12, y: 0.085 }), decorEcran: true,
  decor: (f, c) => {
    // La nappe vichy : deux rangées de carreaux en haut, une en bas, puis un double filet.
    const u = U(f), n = 2 * Math.round(8 / u), cote = 1 / n, h = cote * A(f)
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
      D({ id: "d_filet_h", genre: "trait", x: 0.08 * u, y: yH + 2 * h + 0.012, w: 1 - 0.16 * u, h: 0.0022, fond: "primaire" }),
      D({ id: "d_filet_b", genre: "trait", x: 0.08 * u, y: yB - 0.014, w: 1 - 0.16 * u, h: 0.0022, fond: "primaire" }),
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
  marge: { x: 0.11, y: 0.035 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      // Le cadre du colis : un trait épais, un trait fin, quatre agrafes aux coins. (Un tampon encreur a été
      // essayé : en haut il passait sous le titre, en bas sous l'heure d'une ligne de programme.)
      cadre("d_cadre", 0.05 * u, y0, y1, { bordure: "primaire", epaisseur: 0.007 * u }),
      cadre("d_cadre2", 0.066 * u, y0 + 0.016 * u * A(f), y1 - 0.016 * u * A(f), { bordure: "primaire", epaisseur: 0.0014 * u, opacite: 0.7 }),
      ...[[0.05, y0], [0.95, y0], [0.05, y1], [0.95, y1]].map(([x, y], i) => D({ id: `d_agrafe${i}`, genre: "pastille", x: X(f, x) - 0.011 * u, y: y - 0.011 * u * A(f), w: 0.022 * u, h: 0.022 * u * A(f), fond: "accent" })),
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
  marge: { x: 0.13, y: 0.035 }, decorEcran: true,
  // Le titre commence sous la lune.
  reserve: f => (enStory(f) ? {} : { haut: 0.06 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    // Le ciel : une lueur en haut, le croissant (un disque d'or mordu par un disque de nuit), des étoiles.
    const etoiles: [number, number, number, number][] = [[0.14, 0.07, 0.03, 0.9], [0.3, 0.16, 0.02, 0.6], [0.62, 0.05, 0.022, 0.7], [0.9, 0.2, 0.026, 0.8], [0.1, 0.3, 0.02, 0.5], [0.88, 0.86, 0.024, 0.7], [0.12, 0.9, 0.028, 0.8], [0.5, 0.95, 0.02, 0.5]]
    return [
      rond("d_lueur", f, X(f, 0.86), y0 + 0.06, 0.5 * u, { fond: "surface", degrade: { de: "accent", vers: "fond", radial: true, deOpacite: 0.22, versOpacite: 0 } }),
      rond("d_lune", f, X(f, 0.86), y0 + 0.05 * u * A(f) + 0.012, 0.045 * u, { fond: "primaire" }),
      rond("d_ombre", f, X(f, 0.86) - 0.019 * u, y0 + 0.043 * u * A(f) + 0.012, 0.039 * u, { fond: "fond" }),
      ...etoiles.map(([x, y, cote, o], i) => dessin(`d_e${i}`, f, x, y0 + (y1 - y0) * y, cote * u, "forme:etincelle", i % 3 === 0 ? "primaire" : "accent", { opacite: o })),
      D({ id: "d_horizon", genre: "trait", x: 0.5 - 0.3 * u, y: y1 - 0.012, w: 0.6 * u, h: 0.0014, fond: "primaire", opacite: 0.6 }),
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
  marge: { x: 0.12, y: 0.035 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      // Le soleil couchant en haut à droite, ses anneaux, et les collines de feuillage en bas.
      rond("d_soleil", f, X(f, 0.86), y0 + 0.03, 0.2 * u, { fond: "primaire", opacite: 0.9 }),
      rond("d_anneau1", f, X(f, 0.86), y0 + 0.03, 0.26 * u, { bordure: "accent", epaisseur: 0.002 * u, opacite: 0.55 }),
      rond("d_anneau2", f, X(f, 0.86), y0 + 0.03, 0.32 * u, { bordure: "accent", epaisseur: 0.0014 * u, opacite: 0.3 }),
      rond("d_colline1", f, X(f, 0.08), y1 + 0.02, 0.26 * u, { fond: "surface" }),
      rond("d_colline2", f, X(f, 0.9), y1 + 0.05, 0.22 * u, { fond: "surface" }),
      dessin("d_vague", f, X(f, 0.18), y0 + 0.05, 0.2 * u, "vague:4", "accent", { opacite: 0.7 }),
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
  marge: { x: 0.12, y: 0.04 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const milieu = (y0 + y1) / 2
    return [
      // Les bandes de tonte, puis le tracé du terrain : la touche, la ligne médiane, le rond central.
      ...[0, 1, 2, 3].map(i => D({ id: `d_tonte${i}`, genre: "pastille", x: 0, y: y0 + ((y1 - y0) / 4) * i, w: 1, h: (y1 - y0) / 8, fond: "surface", opacite: 0.7 })),
      cadre("d_touche", 0.055 * u, y0, y1, { bordure: "accent", epaisseur: 0.004 * u, opacite: 0.5 }),
      D({ id: "d_mediane", genre: "trait", x: 0.055 * u, y: milieu, w: 1 - 0.11 * u, h: 0.0028, fond: "accent", opacite: 0.22 }),
      rond("d_rond", f, 0.5, milieu, 0.2 * u, { bordure: "accent", epaisseur: 0.004 * u, opacite: 0.22 }),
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
  marge: { x: 0.09, y: 0.03 }, decorEcran: true,
  reserve: { haut: 0.035, bas: 0.02 },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), x = 0.09 * u, w = 1 - 0.18 * u
    return [
      // La manchette : un filet gras, un filet maigre ; le même, inversé, au pied de page.
      // Sur l'écran, les filets vont d'un bord à l'autre ; la puce rouge reste à l'aplomb du texte.
      D({ id: "d_gras_h", genre: "trait", x, y: y0 + 0.004, w, h: 0.007, fond: "primaire" }),
      D({ id: "d_maigre_h", genre: "trait", x, y: y0 + 0.018, w, h: 0.0016, fond: "primaire" }),
      D({ id: "d_maigre_b", genre: "trait", x, y: y1 - 0.02, w, h: 0.0016, fond: "primaire" }),
      D({ id: "d_gras_b", genre: "trait", x, y: y1 - 0.011, w, h: 0.007, fond: "primaire" }),
      D({ id: "d_puce", genre: "pastille", x: c.zone.x, y: y0 + 0.004, w: 0.12 * u, h: 0.007, fond: "accent" }),
    ]
  },
}

// ── 25. Marinière ────────────────────────────────────────────────────────────
const mariniere: Theme = {
  id: "mariniere", nom: "Marinière", ambiance: "Chaleureux",
  description: "Le tricot rayé et la bouée du port : blanc d'écume, bleu marine, une touche de rouge.",
  pourQui: "Restaurants de bord de mer, crêperies, poissonneries, bars de plage",
  palette: { fond: "#FAF8F1", surface: "#E9EEF5", texte: "#14274A", primaire: "#17305C", accent: "#C8372B", discret: "#55627C" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.052, "accent"),
    hero: ST("titre", 0.092, "primaire", { majuscules: true, interligne: 1.02, bloc: 1.4 }),
    titre: ST("titre", 0.048, "texte", { majuscules: true }),
    cle: ST("titre", 0.036, "accent", { majuscules: true, espacement: 0.03 }),
    sous: ST("accent", 0.048, "primaire"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.028, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "accent", texte: "fond", pilule: true },
  marge: f => (enStory(f) ? { x: 0.12, y: 0.03 } : { x: 0.12, y: 0.1 }), decorEcran: true,
  decor: (f, c) => {
    // Les rayures du tricot : quatre en haut, trois en bas, de bord à bord.
    const e = 0.011 * U(f) * A(f) + 0.004, pas = e * 2
    const yH = enStory(f) ? Math.max(0, c.haut - 4 * pas) : 0.012
    const yB = enStory(f) ? Math.min(1 - 3 * pas, c.bas + 0.012) : 1 - 3 * pas - 0.004
    return [
      ...[0, 1, 2, 3].map(i => D({ id: `d_rh${i}`, genre: "pastille", x: 0, y: yH + i * pas, w: 1, h: e, fond: "primaire" })),
      ...[0, 1, 2].map(i => D({ id: `d_rb${i}`, genre: "pastille", x: 0, y: yB + i * pas, w: 1, h: e, fond: "primaire" })),
    ]
  },
}

// ── 26. Vinyle ───────────────────────────────────────────────────────────────
const vinyle: Theme = {
  id: "vinyle", nom: "Vinyle", ambiance: "Rétro",
  description: "Un trente-trois tours qui dépasse de sa pochette : noir chaud, orange vif, des lettres larges.",
  pourQui: "Concerts, DJ sets, bars musicaux, disquaires, soirées dansantes",
  palette: { fond: "#16120E", surface: "#241D17", texte: "#F6EEDF", primaire: "#FF6B2C", accent: "#F2C14E", discret: "#B9AC9A" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.022, "accent", { majuscules: true, espacement: 0.14 }),
    hero: ST("titre", 0.086, "texte", { majuscules: true, interligne: 1.02, bloc: 1.4 }),
    titre: ST("titre", 0.046, "texte", { majuscules: true }),
    cle: ST("accent", 0.034, "primaire", { majuscules: true }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.021, "discret"),
    signature: ST("accent", 0.024, "primaire", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "haut", liste: "empile", separateur: "discret", photo: "haut",
  miseEnPage: "ecarte", remplissageStory: 0.94,
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  // Le disque déborde du carré : sur l'écran 16:9, des marges d'une autre teinte en font un panneau.
  ecran: "surface",
  marge: { x: 0.1, y: 0.035 }, decorEcran: true, menuEnColonne: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    // Le disque, à droite, à mi-hauteur, aux trois quarts hors du cadre : sillons, étiquette, trou.
    const cy = (y0 + y1) / 2, cx = 1 + 0.12 * u
    return [
      rond("d_disque", f, cx, cy, 0.42 * u, { fond: "surface" }),
      ...[0.37, 0.32, 0.27, 0.22].map((r, i) => rond(`d_sillon${i}`, f, cx, cy, r * u, { bordure: "discret", epaisseur: 0.0012 * u, opacite: 0.35 })),
      rond("d_etiquette", f, cx, cy, 0.15 * u, { fond: "primaire" }),
      D({ id: "d_barre", genre: "pastille", x: c.zone.x, y: y0 + 0.004, w: 0.16 * u, h: 0.006, fond: "primaire" }),
    ]
  },
}

// ── 27. Dragée ───────────────────────────────────────────────────────────────
const dragee: Theme = {
  id: "dragee", nom: "Dragée", ambiance: "Minimal",
  description: "Une vitrine de pâtissier : rose poudré, menthe, framboise, des bulles toutes rondes.",
  pourQui: "Glaciers, pâtisseries, salons de thé, brunchs, confiseries",
  palette: { fond: "#FCEAE6", surface: "#CDE9DB", texte: "#43203B", primaire: "#B52C63", accent: "#1F6F5C", discret: "#7A5670" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("accent", 0.023, "fond", { majuscules: true, espacement: 0.12, poids: 600 }),
    hero: ST("titre", 0.104, "primaire", { accentue: { police: "dmserif-i", ligne: "premiere" } }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.038, "accent", { poids: 600 }),
    sous: ST("corps", 0.036, "texte", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.038, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "surface", texte: "accent", pilule: true },
  // Les bulles débordent du carré : même parti que Vinyle sur l'écran 16:9.
  ecran: "surface",
  marge: { x: 0.13, y: 0.04 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      // Les bulles : menthe en haut à gauche, framboise pâle en bas à droite, deux petites pour l'équilibre.
      rond("d_b1", f, X(f, 0.02), y0 + 0.02, 0.2 * u, { fond: "surface" }),
      rond("d_b2", f, X(f, 0.98), y1 - 0.02, 0.24 * u, { fond: "primaire", opacite: 0.14 }),
      rond("d_b3", f, X(f, 0.9), y0 + 0.07, 0.045 * u, { fond: "primaire", opacite: 0.3 }),
      rond("d_b4", f, X(f, 0.1), y1 - 0.075, 0.035 * u, { fond: "surface" }),
      rond("d_b5", f, X(f, 0.82), y0 + 0.035, 0.02 * u, { fond: "accent", opacite: 0.5 }),
    ]
  },
}

// ── 28. Chalet ───────────────────────────────────────────────────────────────
const chalet: Theme = {
  id: "chalet", nom: "Chalet", ambiance: "Chaleureux",
  description: "Les sommets derrière la fenêtre : crème, rouge d'alpage, brun de vieux bois, une main d'écriture.",
  pourQui: "Restaurants de montagne, raclettes et fondues, marchés de Noël, bars d'altitude",
  palette: { fond: "#F5EEE1", surface: "#E4D8C2", texte: "#33231A", primaire: "#A8261D", accent: "#33231A", discret: "#6C5A4C" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.052, "primaire"),
    hero: ST("titre", 0.1, "texte"),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("titre", 0.046, "primaire"),
    sous: ST("accent", 0.048, "primaire"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.036, "texte"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  filet: { couleur: "primaire", largeur: 0.12, epaisseur: 0.003 },
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.13, y: 0.035 }, decorEcran: true,
  reserve: f => ({ bas: enStory(f) ? 0.06 : 0.11 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    // La chaîne : des carrés posés sur la pointe, à demi sous le bord — il n'en reste que les sommets.
    const pic = (id: string, cx: number, cote: number, fond: "surface" | "primaire", o = 1): Element =>
      D({ id, genre: "pastille", x: (cx - cote / 2) * u, y: y1 - (cote / 2) * u * A(f), w: cote * u, h: cote * u * A(f), fond, rotation: 45, opacite: o })
    return [
      // Sur l'écran, la chaîne se répète une fois : elle va d'un bord à l'autre.
      ...(f === "paysage" ? [0, 1] : [0]).flatMap(k => [
        pic(`d_pic1${k}`, k + 0.16, 0.2, "surface"), pic(`d_pic2${k}`, k + 0.4, 0.3, "surface"), pic(`d_pic3${k}`, k + 0.66, 0.22, "surface"), pic(`d_pic4${k}`, k + 0.88, 0.28, "surface"),
        pic(`d_pic5${k}`, k + 0.28, 0.12, "primaire", 0.85), pic(`d_pic6${k}`, k + 0.78, 0.1, "primaire", 0.85),
      ]),
      D({ id: "d_filet_h", genre: "trait", x: 0.08 * u, y: y0 + 0.006, w: 1 - 0.16 * u, h: 0.003, fond: "primaire" }),
      D({ id: "d_filet_h2", genre: "trait", x: 0.08 * u, y: y0 + 0.014, w: 1 - 0.16 * u, h: 0.0012, fond: "primaire" }),
    ]
  },
}

// ── 29. Cuivre ───────────────────────────────────────────────────────────────
const cuivre: Theme = {
  id: "cuivre", nom: "Cuivre", ambiance: "Brut",
  description: "La plaque rivetée d'une cuve de brasseur : anthracite, cuivre, des capitales de fonderie.",
  pourQui: "Brasseries artisanales, bars et caves à bières, distilleries, ateliers",
  palette: { fond: "#1C1E20", surface: "#2A2D30", texte: "#F3EEE6", primaire: "#D0844A", accent: "#E9C9A6", discret: "#B4ADA3" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.023, "primaire", { majuscules: true, espacement: 0.14 }),
    hero: ST("titre", 0.125, "texte", { majuscules: true, interligne: 1.0, bloc: 1.5 }),
    titre: ST("titre", 0.06, "texte", { majuscules: true }),
    cle: ST("accent", 0.034, "primaire", { majuscules: true }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.021, "discret"),
    signature: ST("accent", 0.024, "primaire", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "filet", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  photoEffet: "nb",
  picto: { couleur: "primaire" },
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.14, y: 0.045 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const b = 0.06 * u, m = 0.03 * u, dy = m * A(f)
    return [
      // La plaque : un panneau à peine plus clair, son liseré de cuivre, un rivet à chaque coin.
      D({ id: "d_plaque", genre: "pastille", x: b, y: y0, w: 1 - 2 * b, h: y1 - y0, fond: "surface", rayon: 0.012 * u }),
      cadre("d_lisere", b, y0, y1, { bordure: "primaire", epaisseur: 0.004 * u, rayon: 0.012 * u }),
      ...[[b + m, y0 + dy], [1 - b - m, y0 + dy], [b + m, y1 - dy], [1 - b - m, y1 - dy]].map(([x, y], i) => rond(`d_rivet${i}`, f, x, y, 0.011 * u, { fond: "primaire" })),
    ]
  },
}

// ── 30. Fiesta ───────────────────────────────────────────────────────────────
const fiesta: Theme = {
  id: "fiesta", nom: "Fiesta", ambiance: "Festif",
  description: "Une guirlande de fanions au-dessus de la table : crème, fuchsia, turquoise, un titre qui claque.",
  pourQui: "Bars à tapas, restaurants mexicains et espagnols, anniversaires, fêtes de quartier",
  palette: { fond: "#FFF4DA", surface: "#FFE2A8", texte: "#2B1B3D", primaire: "#C2185B", accent: "#0B7A75", discret: "#6B5A72" },
  polices: { titre: "archivo", corps: "dmsans", accent: "pacifico" },
  textes: {
    etiquette: ST("accent", 0.04, "accent"),
    hero: ST("titre", 0.088, "primaire", { majuscules: true, interligne: 1.02, bloc: 1.4 }),
    titre: ST("titre", 0.046, "texte", { majuscules: true }),
    cle: ST("titre", 0.036, "accent", { majuscules: true }),
    sous: ST("accent", 0.04, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.027, "primaire", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "accent", texte: "fond", pilule: true },
  marge: f => (enStory(f) ? { x: 0.12, y: 0.03 } : { x: 0.12, y: 0.1 }), decorEcran: true,
  decor: (f, c) => {
    // La guirlande : neuf carrés sur la pointe, à demi cachés par le haut — il en reste des fanions.
    const u = U(f), n = Math.round(9 / u), pas = 1 / n, cote = pas * 0.62
    const yH = enStory(f) ? Math.max(0, c.haut - 0.045) : 0
    const roles = ["primaire", "accent", "surface"] as const
    const fanions: Element[] = []
    for (let i = 0; i < n; i++) fanions.push(D({ id: `d_fanion${i}`, genre: "pastille", x: (i + 0.5) * pas - cote / 2, y: yH + 0.012 - (cote / 2) * A(f), w: cote, h: cote * A(f), fond: roles[i % 3], rotation: 45 }))
    return [
      ...fanions,
      // Le cache et le fil : ce qui dépasse au-dessus du fil disparaît sous le fond.
      D({ id: "d_cache", genre: "pastille", x: 0, y: Math.max(0, yH - 0.1), w: 1, h: yH + 0.012 - Math.max(0, yH - 0.1), fond: "fond" }),
      D({ id: "d_fil", genre: "trait", x: 0, y: yH + 0.01, w: 1, h: 0.003, fond: "texte" }),
      rond("d_confetti1", f, X(f, 0.1), 0.93, 0.012 * u, { fond: "accent" }),
      rond("d_confetti2", f, X(f, 0.9), 0.9, 0.016 * u, { fond: "primaire" }),
      rond("d_confetti3", f, X(f, 0.84), 0.95, 0.011 * u, { fond: "accent" }),
    ]
  },
}

export const THEMES_SUITE: readonly Theme[] = [bistrot, kraft, minuit, tropique, tribune, gazette, mariniere, vinyle, dragee, chalet, cuivre, fiesta]

