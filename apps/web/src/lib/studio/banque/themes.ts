// themes.ts — la banque de styles du Studio (v457).
//
// Dix-huit directions franches, chacune avec SA palette (contrastes vérifiés
// par le banc), SES polices et SON décor — et, en tête, deux styles qui prennent
// les couleurs et la police de la PAGE (« Encadrée », « Directe » : les modèles
// d'origine, refaits ici en v520). Un thème se décline seul sur les
// sept annonces et les quatre formats (composition.ts) : pour en ajouter un,
// il suffit d'une entrée ici — ou dans themesSuite.ts (v553), où la banque continue. Les décors n'emploient que des rôles de couleur
// (jamais une valeur libre) et restent dans le cadre. Module PUR.

import { FORMATS, type Element, type FormatId, type Role } from "../scene"
import type { CtxDecor, StyleTexte, Theme, RoleTexte } from "./composition"

import { A, U, X, D, rond, losange, dessin, cadre, ST, bornes, type Textes } from "./outilsDeDecor"
import { THEMES_SUITE } from "./themesSuite"
import { THEMES_DU_MONDE } from "./themesDuMonde"
import { THEMES_OBJETS } from "./themesObjets"
import { THEMES_DE_SAISON } from "./themesDeSaison"
import { THEMES_DE_SORTIE } from "./themesDeSortie"
import { THEMES_DU_CALENDRIER } from "./themesDuCalendrier"
import { THEMES_DE_TABLE } from "./themesDeTable"
import { THEMES_DE_LOISIR } from "./themesDeLoisir"
import { THEMES_DE_COMMERCE } from "./themesDeCommerce"
import { THEMES_SIGNATURE } from "./themesSignature"
import { THEMES_AVANT_GARDE } from "./themesAvantGarde"
import { THEMES_EDITIONS } from "./themesEditions"
import { THEMES_ATELIERS } from "./themesAteliers"
import { THEMES_NUANCIER } from "./themesNuancier"
import { THEMES_ESCALES } from "./themesEscales"
import { THEMES_FABRIQUE } from "./themesFabrique"
import { THEMES_TERRAINS } from "./themesTerrains"
import { THEMES_QUARTIER } from "./themesQuartier"
import { THEMES_SERVICES } from "./themesServices"
import { THEMES_METIERS } from "./themesMetiers"
import { THEMES_FETES } from "./themesFetes"
import { THEMES_COMPTOIRS } from "./themesComptoirs"
import { THEMES_COMPTOIR_DE_BAR } from "./themesComptoirDeBar"
import { THEMES_REGIONS } from "./themesRegions"
import { THEMES_SORTIES } from "./themesSorties"
import { THEMES_MAISON } from "./themesMaison"
import { THEMES_PROXIMITE } from "./themesProximite"
import { THEMES_SOINS } from "./themesSoins"
import { THEMES_EN_ROUTE } from "./themesEnRoute"
import { THEMES_ETABLI } from "./themesEtabli"
import { THEMES_RECOLTE } from "./themesRecolte"
import { THEMES_ECHAPPEES } from "./themesEchappees"
import { THEMES_CONFIANCE } from "./themesConfiance"
import { THEMES_GOURMANDISES } from "./themesGourmandises"
import { THEMES_CABINETS } from "./themesCabinets"
import { THEMES_CLUBS } from "./themesClubs"
import { THEMES_COMPAGNONS } from "./themesCompagnons"
import { THEMES_GUICHETS } from "./themesGuichets"
import { THEMES_TABLES_DU_MONDE } from "./themesTablesDuMonde"
import { THEMES_INTERIEURS } from "./themesInterieurs"
import { THEMES_GOURMETS } from "./themesGourmets"
import { THEMES_DEPANNAGE } from "./themesDepannage"
import { THEMES_CEREMONIES } from "./themesCeremonies"
import { THEMES_VOISINAGE } from "./themesVoisinage"
import { THEMES_ROUTES } from "./themesRoutes"
import { THEMES_NUMERIQUE } from "./themesNumerique"
import { THEMES_DEHORS } from "./themesDehors"
import { THEMES_NUITS } from "./themesNuits"
import { THEMES_SENSATIONS } from "./themesSensations"
import { THEMES_MAINS } from "./themesMains"
import { THEMES_DOUCEURS } from "./themesDouceurs"
import { THEMES_PATRIMOINE } from "./themesPatrimoine"
import { THEMES_DECOUVERTES } from "./themesDecouvertes"
import { THEMES_ALTITUDE } from "./themesAltitude"
import { THEMES_COMMUNE } from "./themesCommune"

// ── Aux couleurs de la page : Encadrée ───────────────────────────────────────
// Ni palette ni polices : la page les donne. Les couleurs d'une page sont libres ;
// le moteur garde chaque texte lisible sur ce qui est réellement dessous (`lisibles`).
const encadree: Theme = {
  id: "encadree", nom: "Encadrée", ambiance: "Vos couleurs",
  description: "Un cadre aux couleurs de votre page, les titres centrés en grand. Le ton d'une affiche de bar.",
  pourQui: "Tous les commerces : elle prend les couleurs et la police de votre page",
  polices: "page",
  textes: {
    etiquette: ST("corps", 0.03, "accent", { majuscules: true, espacement: 0.14, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { poids: 600 }),
    titre: ST("titre", 0.056, "texte", { poids: 600 }),
    cle: ST("corps", 0.05, "primaire", { poids: 600 }),
    sous: ST("corps", 0.04, "discret", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.036, "texte", { poids: 600 }),
  },
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  filet: { couleur: "primaire", largeur: 0.16, epaisseur: 0.003 },
  // v546 : la date ou le prix dans un cartouche, comme le cadre du style.
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.13, y: 0.04 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [cadre("d_cadre", 0.06 * u, y0, y1, { bordure: "primaire", epaisseur: 0.006 * u, rayon: 0.01 * u })]
  },
}

// ── Aux couleurs de la page : Directe ────────────────────────────────────────
const directe: Theme = {
  id: "directe", nom: "Directe", ambiance: "Vos couleurs",
  description: "Alignée à gauche, une étiquette de couleur, la photo du commerce quand elle existe. Le ton d'un message aux habitués.",
  pourQui: "Tous les commerces : elle prend les couleurs et la police de votre page",
  polices: "page",
  textes: {
    etiquette: ST("corps", 0.028, "fond", { majuscules: true, espacement: 0.08, poids: 600 }),
    hero: ST("titre", 0.11, "texte", { poids: 600, interligne: 1.04 }),
    titre: ST("titre", 0.058, "texte", { poids: 600 }),
    cle: ST("corps", 0.05, "primaire", { poids: 600 }),
    sous: ST("corps", 0.04, "texte", { poids: 600 }),
    texte: ST("corps", 0.034, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.032, "texte", { poids: 600 }),
  },
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "haut", liste: "empile", separateur: "discret", photo: "haut",
  marge: { x: 0.1, y: 0.03 }, decorEcran: true,
  // Un seul signe : une barre de la couleur de la page, sur toute la hauteur du bord gauche.
  decor: f => [D({ id: "d_barre", genre: "pastille", x: 0, y: 0, w: 0.024 * U(f), h: 1, fond: "primaire" })],
}

// ── 1. Néon ──────────────────────────────────────────────────────────────────
const neon: Theme = {
  id: "neon", nom: "Néon", ambiance: "Festif",
  description: "Une enseigne lumineuse dans la nuit : titres manuscrits qui brillent, halos rose et cyan.",
  pourQui: "Bars de nuit, clubs, karaokés, soirées",
  palette: { fond: "#0B0717", surface: "#171030", texte: "#FBF7FF", primaire: "#FF3FA4", accent: "#3EF0FF", discret: "#BBAEE0" },
  polices: { titre: "pacifico", corps: "dmsans", accent: "unbounded" },
  textes: {
    etiquette: ST("accent", 0.024, "accent", { majuscules: true, espacement: 0.16, lueur: "accent" }),
    hero: ST("titre", 0.095, "texte", { lueur: "primaire" }),
    titre: ST("titre", 0.058, "texte", { lueur: "primaire" }),
    cle: ST("accent", 0.034, "accent", { majuscules: true, espacement: 0.04, lueur: "accent" }),
    sous: ST("corps", 0.036, "discret"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.027, "discret"),
    signature: ST("accent", 0.024, "primaire", { majuscules: true, espacement: 0.12, lueur: "primaire" }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "accent" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  photoEffet: "teinte",
  photosPossibles: ["plein", "bord"],
  picto: { couleur: "accent" },
  // v545 : l'enseigne en haut, les informations en bas ; la date ou le prix dans un tube.
  miseEnPage: "ecarte", remplissageStory: 0.94, cle: { forme: "encadre", trait: "accent", pilule: true },
  marge: { x: 0.14, y: 0.03 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      rond("d_halo1", f, X(f, 0.15), y0 + 0.08, 0.42 * u, { fond: "primaire", degrade: { de: "primaire", vers: "fond", radial: true, deOpacite: 0.38, versOpacite: 0 } }),
      rond("d_halo2", f, X(f, 0.88), y1 - 0.1, 0.45 * u, { fond: "accent", degrade: { de: "accent", vers: "fond", radial: true, deOpacite: 0.26, versOpacite: 0 } }),
      cadre("d_tube", 0.06 * u, y0, y1, { bordure: "primaire", epaisseur: 0.005 * u, rayon: 0.04 * u, lueur: "primaire" }),
      cadre("d_tube2", 0.085 * u, y0 + 0.012 * u * A(f), y1 - 0.012 * u * A(f), { bordure: "accent", epaisseur: 0.0018 * u, rayon: 0.03 * u, opacite: 0.7 }),
      dessin("d_et1", f, X(f, 0.875), y0 + 0.075, 0.045 * u, "forme:etincelle", "accent"),
      dessin("d_et2", f, X(f, 0.125), y1 - 0.085, 0.036 * u, "forme:etincelle", "primaire"),
      dessin("d_et3", f, X(f, 0.845), y1 - 0.05, 0.022 * u, "forme:etincelle", "accent", { opacite: 0.8 }),
    ]
  },
}

// ── 2. Affiche brute ─────────────────────────────────────────────────────────
const affiche: Theme = {
  id: "affiche", nom: "Affiche brute", ambiance: "Brut",
  description: "Le ton d'une affiche collée sur un mur : capitales condensées énormes, rouge franc, machine à écrire.",
  pourQui: "Burgers, street-food, concerts, bars de quartier",
  palette: { fond: "#F1ECE2", surface: "#E4DCCB", texte: "#121212", primaire: "#E2361C", accent: "#121212", discret: "#55504A" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.026, "fond", { majuscules: true, espacement: 0.06 }),
    hero: ST("titre", 0.15, "texte", { majuscules: true, interligne: 0.98, bloc: 2 }),
    titre: ST("titre", 0.068, "texte", { majuscules: true }),
    cle: ST("accent", 0.036, "primaire", { majuscules: true }),
    sous: ST("corps", 0.036, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("accent", 0.023, "discret"),
    signature: ST("titre", 0.042, "texte", { majuscules: true, espacement: 0.03 }),
  },
  etiquette: { forme: "pastille", fond: "accent" },
  align: "left", vertical: "haut", liste: "empile", separateur: "texte", photo: "bord",
  photosPossibles: ["plein", "bord"],
  cle: { forme: "macaron", dents: 16, fond: "primaire", texte: "fond" }, calendrier: {},
  miseEnPage: "ecarte",
  filet: { couleur: "primaire", largeur: 0.3, epaisseur: 0.008 },
  marge: { x: 0.08, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.01), u = U(f)
    return [
      // Dans le coin, hors de la ligne des titres : à 0,24 il mordait sur « SOIRÉE » et « PROGRAMME ».
      rond("d_soleil", f, X(f, 0.95), y0 + 0.04, 0.14 * u, { fond: "primaire" }),
      D({ id: "d_barre_h", genre: "trait", x: 0.08 * u, y: y0, w: 1 - 0.16 * u, h: 0.01, fond: "texte" }),
      D({ id: "d_barre_b", genre: "trait", x: 0.08 * u, y: y1 - 0.004, w: 1 - 0.16 * u, h: 0.004, fond: "texte" }),
    ]
  },
}

// ── 3. Palace (Art déco) ─────────────────────────────────────────────────────
const palace: Theme = {
  id: "palace", nom: "Palace", ambiance: "Élégant",
  description: "Art déco vert bouteille et or : double filet doré, losanges aux angles, capitales très espacées.",
  pourQui: "Bars à cocktails, hôtels, caves, tables gastronomiques",
  palette: { fond: "#0F1E1A", surface: "#16291F", texte: "#F3EBD8", primaire: "#CDAA63", accent: "#CDAA63", discret: "#A9B8AE" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "cormorant" },
  textes: {
    etiquette: ST("corps", 0.024, "accent", { majuscules: true, espacement: 0.32, poids: 600 }),
    hero: ST("titre", 0.092, "texte", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("accent", 0.05, "primaire", { poids: 600 }),
    sous: ST("accent", 0.042, "discret", { poids: 600 }),
    texte: ST("corps", 0.031, "texte"),
    discret: ST("corps", 0.025, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.3, poids: 600 }),
  },
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "primaire", photo: "haut",
  filet: { couleur: "primaire", largeur: 0.14, epaisseur: 0.002 },
  // v545 : le titre en haut du cadre doré, le reste en pied ; la date dans un cartouche.
  miseEnPage: "ecarte", remplissageStory: 0.94, cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.045 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const i = 0.014 * u * A(f)
    return [
      cadre("d_or1", 0.05 * u, y0, y1, { bordure: "primaire", epaisseur: 0.003 * u }),
      cadre("d_or2", 0.068 * u, y0 + i, y1 - i, { bordure: "primaire", epaisseur: 0.0012 * u }),
      losange("d_l1", f, X(f, 0.05), y0, 0.026 * u, "primaire"), losange("d_l2", f, X(f, 0.95), y0, 0.026 * u, "primaire"),
      losange("d_l3", f, X(f, 0.05), y1, 0.026 * u, "primaire"), losange("d_l4", f, X(f, 0.95), y1, 0.026 * u, "primaire"),
      losange("d_c1", f, X(f, 0.5), y0, 0.03 * u, "fond"), losange("d_c2", f, X(f, 0.5), y0, 0.018 * u, "primaire"),
      losange("d_c3", f, X(f, 0.5), y1, 0.03 * u, "fond"), losange("d_c4", f, X(f, 0.5), y1, 0.018 * u, "primaire"),
    ]
  },
}

// ── 4. Ardoise ───────────────────────────────────────────────────────────────
const ardoise: Theme = {
  id: "ardoise", nom: "Ardoise", ambiance: "Chaleureux",
  description: "L'ardoise du bistrot écrite à la craie : écriture manuscrite, jaune craie, double trait dessiné.",
  pourQui: "Bistrots, brasseries, plat du jour, caves à manger",
  palette: { fond: "#23292A", surface: "#2E3537", texte: "#F3F0E8", primaire: "#F4C95D", accent: "#F3F0E8", discret: "#B4BAB6" },
  polices: { titre: "caveat", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.052, "primaire"),
    hero: ST("titre", 0.125, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.068, "texte"),
    cle: ST("accent", 0.072, "primaire"),
    sous: ST("accent", 0.05, "discret"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.027, "discret"),
    signature: ST("titre", 0.052, "texte"),
  },
  etiquette: { forme: "filet", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "encadre", trait: "primaire" },
  filet: { couleur: "primaire", largeur: 0.2, epaisseur: 0.004 },
  marge: { x: 0.13, y: 0.04 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      rond("d_poussiere1", f, 0.25, (y0 + y1) / 2 - 0.1, 0.5 * (f === "paysage" ? 0.8 : 1), { fond: "texte", degrade: { de: "texte", vers: "fond", radial: true, deOpacite: 0.07, versOpacite: 0 } }),
      rond("d_poussiere2", f, 0.8, y1 - 0.12, 0.4 * (f === "paysage" ? 0.8 : 1), { fond: "texte", degrade: { de: "texte", vers: "fond", radial: true, deOpacite: 0.05, versOpacite: 0 } }),
      cadre("d_craie1", 0.05 * u, y0, y1, { bordure: "texte", epaisseur: 0.004 * u, rayon: 0.012 * u, opacite: 0.55 }),
      cadre("d_craie2", 0.068 * u, y0 + 0.012 * u * A(f), y1 - 0.012 * u * A(f), { bordure: "texte", epaisseur: 0.0016 * u, rayon: 0.01 * u, opacite: 0.35 }),
    ]
  },
}

// ── 5. Éditorial ─────────────────────────────────────────────────────────────
const editorial: Theme = {
  id: "editorial", nom: "Éditorial", ambiance: "Minimal",
  description: "Une page de magazine : grand titre à empattements, italique terracotta, filets fins, beaucoup d'air.",
  pourQui: "Cafés, concept-stores, salons, boutiques, librairies",
  palette: { fond: "#F7F3EC", surface: "#EDE6DA", texte: "#171614", primaire: "#B4492B", accent: "#171614", discret: "#6A655D" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.023, "primaire", { majuscules: true, espacement: 0.22, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { interligne: 1.02, accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("accent", 0.05, "primaire"),
    sous: ST("accent", 0.042, "discret"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.025, "discret"),
    signature: ST("corps", 0.023, "texte", { majuscules: true, espacement: 0.22, poids: 600 }),
  },
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "bas", liste: "empile", separateur: "discret", photo: "bord",
  photosPossibles: ["plein", "bord"],
  // v548 : la soirée à date ferme pose sa tuile calendrier dans la colonne de gauche — sur le post et
  // l'affiche seulement : en story, sur le carré et à l'écran, elle coûtait près d'un cinquième du titre.
  miseEnPage: "colonnes", calendrier: { formats: ["post", "a4"] },
  marge: { x: 0.09, y: 0.06 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f)
    return [
      // Le filet court d'un bord à l'autre ; le bloc reste à l'aplomb du texte.
      D({ id: "d_regle_h", genre: "trait", x: 0.09 * u, y: y0 + 0.015, w: 1 - 0.18 * u, h: 0.0016, fond: "texte" }),
      D({ id: "d_bloc", genre: "pastille", x: c.zone.x, y: y0 + 0.024, w: 0.07 * u, h: 0.007, fond: "primaire" }),
    ]
  },
}

// ── 6. Pop ───────────────────────────────────────────────────────────────────
const pop: Theme = {
  id: "pop", nom: "Pop", ambiance: "Festif",
  description: "Jaune soleil, rose bonbon et bleu nuit : titres ronds en relief, pastilles et confettis.",
  pourQui: "Glaciers, brunchs, bubble tea, crêperies, familles",
  palette: { fond: "#FFE14D", surface: "#FFF3B0", texte: "#1E1A5F", primaire: "#D81B72", accent: "#1E1A5F", discret: "#3F3A86" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "unbounded" },
  textes: {
    etiquette: ST("accent", 0.022, "fond", { majuscules: true, espacement: 0.06 }),
    hero: ST("titre", 0.082, "texte", { ombre: "primaire", bloc: 1.4 }),
    titre: ST("titre", 0.044, "texte"),
    cle: ST("accent", 0.038, "primaire"),
    sous: ST("corps", 0.038, "texte", { poids: 600 }),
    texte: ST("corps", 0.034, "texte"),
    discret: ST("corps", 0.028, "discret", { poids: 600 }),
    signature: ST("accent", 0.026, "texte"),
  },
  etiquette: { forme: "pastille", fond: "accent" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "accent", photo: "haut",
  cle: { forme: "macaron", dents: 14, fond: "accent", texte: "fond" }, calendrier: { bande: "accent" }, ecran: "surface",
  picto: { couleur: "accent" },
  bandeau: { fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.04 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const points: Element[] = []
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) points.push(rond(`d_pt${i}${j}`, f, (0.07 + i * 0.045) * u, y0 + 0.02 + j * 0.045 * u * A(f), 0.008 * u, { fond: "accent", opacite: 0.35 }))
    return [
      // Rentré dans l'angle : plus grand et plus bas, il passait sous les titres courts (« Nos horaires », « Ce soir »).
      rond("d_rose", f, 1.0, y0 - 0.03, 0.25 * u, { fond: "primaire" }),
      // Rentré dans l'angle (v516) : plus large, il avalait le début du nom du commerce quand celui-ci tient sur une ligne.
      rond("d_bleu", f, 0.0, y1 + 0.005, 0.15 * u, { fond: "accent" }),
      D({ id: "d_bande", genre: "pastille", x: 1 - 0.38 * u, y: y1 - 0.05, w: 0.5 * u, h: 0.04, fond: "surface", rayon: 0.02 * u, rotation: -14 }),
      ...points,
    ]
  },
}

// ── 7. Suisse ────────────────────────────────────────────────────────────────
const suisse: Theme = {
  id: "suisse", nom: "Suisse", ambiance: "Minimal",
  description: "La grille du design suisse : blanc, noir, un carré rouge, une linéale grasse alignée à gauche.",
  pourQui: "Boutiques, cafés de spécialité, ateliers, salons de coiffure",
  palette: { fond: "#FFFFFF", surface: "#F2F2F2", texte: "#0E0E0E", primaire: "#E8341C", accent: "#0E0E0E", discret: "#5E5E5E" },
  polices: { titre: "dmsans-noir", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.024, "primaire", { majuscules: true }),
    hero: ST("titre", 0.118, "texte", { poids: 600, interligne: 1.0 }),
    titre: ST("titre", 0.058, "texte", { poids: 600 }),
    cle: ST("titre", 0.046, "primaire", { poids: 600 }),
    sous: ST("corps", 0.04, "texte"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.022, "discret"),
    signature: ST("corps", 0.028, "texte", { poids: 600 }),
  },
  etiquette: { forme: "texte" },
  align: "left", vertical: "bas", liste: "colonnes", separateur: "texte", photo: "haut",
  photoEffet: "nb",
  photosPossibles: ["plein", "bord"],
  calendrier: { lignes: ["story", "a4"] },
  miseEnPage: "ecarte", coupure: "avant-titre",
  // v546 : le prix, ou la date hors soirée, sur un aplat franc.
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.08, y: 0.03 }, decorEcran: true,
  // Hors story, le carré et son filet occupent le haut : l'étiquette commence dessous.
  reserve: f => (f === "story" || f === "rappel" ? {} : { haut: 0.16 * A(f) + 0.02 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f), cote = 0.16 * u
    return [
      // Le carré reste à l'aplomb du texte (la grille) ; la trame tient le bord droit, le filet va d'un bord à l'autre.
      D({ id: "d_carre", genre: "pastille", x: c.zone.x, y: y0, w: cote, h: cote * A(f), fond: "primaire" }),
      D({ id: "d_trame", genre: "dessin", dessin: "points:8x4", couleur: "texte", x: 1 - 0.4 * u, y: y0, w: 0.32 * u, h: cote * A(f), opacite: 0.55 }),
      D({ id: "d_lig", genre: "trait", x: 0.08 * u, y: y0 + cote * A(f) + 0.02, w: 1 - 0.16 * u, h: 0.0012, fond: "discret", opacite: 0.25 }),
    ]
  },
}

// ── 8. Terroir ───────────────────────────────────────────────────────────────
const terroir: Theme = {
  id: "terroir", nom: "Terroir", ambiance: "Chaleureux",
  description: "Papier kraft, tampon et écriture à la main : l'étiquette d'un bon produit.",
  pourQui: "Boulangeries, épiceries fines, fromagers, primeurs, caves",
  palette: { fond: "#EADDC4", surface: "#F4EBDA", texte: "#3B2B1C", primaire: "#8E3B1E", accent: "#4A6532", discret: "#6B5641" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.056, "accent"),
    hero: ST("titre", 0.098, "texte"),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("accent", 0.066, "primaire"),
    sous: ST("accent", 0.05, "discret"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.042, "texte"),
  },
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "accent" },
  cle: { forme: "encadre", trait: "primaire", pilule: true },
  filet: { couleur: "accent", largeur: 0.16, epaisseur: 0.003 },
  marge: { x: 0.13, y: 0.045 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      cadre("d_k1", 0.05 * u, y0, y1, { bordure: "primaire", epaisseur: 0.003 * u, rayon: 0.025 * u }),
      cadre("d_k2", 0.064 * u, y0 + 0.011 * u * A(f), y1 - 0.011 * u * A(f), { bordure: "primaire", epaisseur: 0.0012 * u, rayon: 0.02 * u, opacite: 0.7 }),
      rond("d_tampon", f, X(f, 0.84), y0 + 0.07, 0.085 * u, { bordure: "primaire", epaisseur: 0.003 * u, opacite: 0.35, rotation: -12 }),
      rond("d_tampon2", f, X(f, 0.84), y0 + 0.07, 0.068 * u, { bordure: "primaire", epaisseur: 0.0012 * u, opacite: 0.35 }),
    ]
  },
}

// ── 9. Coucher de soleil ─────────────────────────────────────────────────────
const soleil: Theme = {
  id: "soleil", nom: "Coucher de soleil", ambiance: "Festif",
  description: "Un dégradé corail-violet, un grand soleil et une italique solaire : l'heure de l'apéritif.",
  pourQui: "Rooftops, plages, bars d'été, guinguettes",
  palette: { fond: "#D9533A", surface: "#4E2378", texte: "#FFFFFF", primaire: "#FFE39A", accent: "#FFFFFF", discret: "#FFE4EE" },
  polices: { titre: "dmserif-i", corps: "dmsans", accent: "unbounded" },
  textes: {
    etiquette: ST("accent", 0.021, "texte", { majuscules: true, espacement: 0.14 }),
    hero: ST("titre", 0.118, "texte", { accentue: { police: "dmserif", ligne: "premiere" } }),
    titre: ST("titre", 0.06, "texte"),
    cle: ST("accent", 0.032, "primaire", { majuscules: true, espacement: 0.03 }),
    sous: ST("corps", 0.036, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.027, "discret"),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.1 }),
  },
  etiquette: { forme: "contour", trait: "texte" },
  align: "center", vertical: "bas", liste: "colonnes", separateur: "discret", photo: "plein",
  photosPossibles: ["bord"], ecran: "surface",
  // v545 : le soleil tient le haut, la composition reste en bas ; la date ou le prix en pilule pleine.
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.11, y: 0.03 }, decorEcran: true,
  decor: (f, c) => {
    // En story, le soleil plus petit et plus haut : à la taille du post, il descendait sur l'étiquette.
    const story = f === "story" || f === "rappel"
    const cy = story ? c.haut - 0.01 : c.haut + 0.02
    const r = (story ? 0.17 : 0.24) * U(f)
    return [
      // Avec une photo, le ciel devient un voile : opaque, il la recouvrait entièrement — la photo
      // choisie n'apparaissait jamais dans ce style (vu sur planche, v518).
      D({ id: "d_ciel", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "fond", degrade: { de: "fond", vers: "surface", angle: 180, ...(c.photo ? { deOpacite: 0.3, versOpacite: 0.88 } : {}) } }),
      ...(c.photo ? [] : [
        rond("d_halo", f, 0.5, cy, r * 1.9, { fond: "primaire", degrade: { de: "primaire", vers: "fond", radial: true, deOpacite: 0.3, versOpacite: 0 } }),
        rond("d_soleil", f, 0.5, cy, r, { fond: "primaire", degrade: { de: "primaire", vers: "fond", angle: 180, deOpacite: 0.95, versOpacite: 0.1 } }),
      ]),
    ]
  },
}

// ── 10. Rétro 70 ─────────────────────────────────────────────────────────────
const retro: Theme = {
  id: "retro", nom: "Rétro 70", ambiance: "Rétro",
  description: "Crème, orange et brun : bandes seventies, grosses lettres en relief et signature cursive.",
  pourQui: "Bars à vinyles, brunchs, disquaires, cafés vintage",
  palette: { fond: "#F5E6C8", surface: "#EBD4A8", texte: "#3D1F10", primaire: "#E2671E", accent: "#B8331B", discret: "#6E4A2E" },
  polices: { titre: "archivo", corps: "dmsans", accent: "pacifico" },
  textes: {
    etiquette: ST("accent", 0.042, "accent"),
    hero: ST("titre", 0.088, "texte", { ombre: "primaire", bloc: 1.5 }),
    titre: ST("titre", 0.048, "texte"),
    cle: ST("accent", 0.05, "primaire"),
    sous: ST("corps", 0.036, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.027, "discret"),
    signature: ST("accent", 0.042, "accent"),
  },
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "primaire", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "macaron", dents: 12, fond: "primaire", texte: "fond", pilule: true },
  marge: f => (f === "story" || f === "rappel" ? { x: 0.11, y: 0.02 } : { x: 0.11, y: 0.075 }), decorEcran: true,
  decor: f => {
    const y = f === "story" || f === "rappel" ? 0.86 : 0.915
    const e = f === "story" || f === "rappel" ? 0.022 : 0.016
    return [
      D({ id: "d_r1", genre: "pastille", x: 0, y, w: 1, h: e, fond: "primaire" }),
      D({ id: "d_r2", genre: "pastille", x: 0, y: y + e * 1.3, w: 1, h: e, fond: "accent" }),
      D({ id: "d_r3", genre: "pastille", x: 0, y: y + e * 2.6, w: 1, h: e, fond: "texte" }),
      dessin("d_rayons", f, 0.5, f === "story" || f === "rappel" ? 0.06 : 0.0, 0.78 * U(f), "rayons:18", "primaire", { opacite: 0.1 }),
      rond("d_disque", f, 0.5, f === "story" || f === "rappel" ? 0.06 : 0.0, 0.2 * U(f), { fond: "primaire", opacite: 0.18 }),
    ]
  },
}

// ── 11. Galerie (noir et blanc) ──────────────────────────────────────────────
const galerie: Theme = {
  id: "galerie", nom: "Galerie", ambiance: "Élégant",
  description: "Noir profond, italique majestueuse, filets d'un cheveu : le chic d'un vernissage.",
  pourQui: "Tables gastronomiques, coiffeurs, galeries, mode, vins",
  palette: { fond: "#0C0C0C", surface: "#1A1A1A", texte: "#F5F5F2", primaire: "#F5F5F2", accent: "#D2D2CD", discret: "#A0A09B" },
  polices: { titre: "dmserif-i", corps: "dmsans", accent: "dmserif" },
  textes: {
    etiquette: ST("corps", 0.021, "discret", { majuscules: true, espacement: 0.38, poids: 600 }),
    hero: ST("titre", 0.122, "texte", { interligne: 1.0, accentue: { police: "dmserif", ligne: "premiere" } }),
    titre: ST("titre", 0.06, "texte"),
    cle: ST("accent", 0.045, "texte"),
    sous: ST("titre", 0.042, "accent"),
    texte: ST("corps", 0.031, "accent"),
    discret: ST("corps", 0.025, "discret"),
    signature: ST("corps", 0.021, "texte", { majuscules: true, espacement: 0.38, poids: 600 }),
  },
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  photosPossibles: ["plein", "bord"],
  miseEnPage: "ecarte", coupure: "avant-titre",
  filet: { couleur: "texte", largeur: 0.08, epaisseur: 0.0015 },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0), u = U(f)
    return [
      D({ id: "d_h", genre: "trait", x: 0.08 * u, y: y0 + 0.01, w: 1 - 0.16 * u, h: 0.0012, fond: "texte", opacite: 0.6 }),
      D({ id: "d_b", genre: "trait", x: 0.08 * u, y: y1 - 0.01, w: 1 - 0.16 * u, h: 0.0012, fond: "texte", opacite: 0.6 }),
      D({ id: "d_v", genre: "trait", x: 0.5 - 0.0006 * u, y: y0 + 0.01, w: 0.0012 * u, h: 0.035, fond: "texte", opacite: 0.6 }),
    ]
  },
}

// ── 12. Plein cadre ──────────────────────────────────────────────────────────
const pleinCadre: Theme = {
  id: "plein-cadre", nom: "Plein cadre", ambiance: "Photo",
  description: "Votre photo bord à bord, un voile sombre et le texte posé dessus. Sans photo : un fond profond dégradé.",
  pourQui: "Restaurants, cafés, tout commerce qui a une belle photo",
  palette: { fond: "#101010", surface: "#2A2622", texte: "#FFFFFF", primaire: "#F2C14E", accent: "#FFFFFF", discret: "#D9D9D9" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("accent", 0.023, "fond", { majuscules: true, espacement: 0.1, poids: 600 }),
    hero: ST("titre", 0.108, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("accent", 0.044, "primaire", { poids: 600 }),
    sous: ST("corps", 0.038, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.027, "discret"),
    signature: ST("accent", 0.026, "texte", { poids: 600 }),
  },
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "bas", liste: "empile", separateur: "discret", photo: "plein",
  photosPossibles: ["bord"],
  cle: { forme: "bandeau", fond: "primaire", texte: "fond" },
  // v545 : l'étiquette en haut de la photo, le titre et le reste en pied.
  miseEnPage: "ecarte", coupure: "avant-titre", remplissageStory: 0.94,
  marge: { x: 0.09, y: 0.03 }, decorEcran: true,
  decor: (f, c) => c.photo ? [] : [
    D({ id: "d_fond", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "surface", degrade: { de: "surface", vers: "fond", angle: 160 } }),
    rond("d_lumiere", f, X(f, 0.8), c.haut + 0.05, 0.5 * U(f), { fond: "primaire", degrade: { de: "primaire", vers: "fond", radial: true, deOpacite: 0.22, versOpacite: 0 } }),
  ],
}

// ── 13. Billet ───────────────────────────────────────────────────────────────
const billet: Theme = {
  id: "billet", nom: "Billet", ambiance: "Festif",
  description: "Un billet de spectacle sur fond indigo : capitales condensées, perforation et talon numéroté.",
  pourQui: "Concerts, soirées à thème, spectacles, matchs, quiz",
  palette: { fond: "#2B2D7C", surface: "#F7F1E3", texte: "#1C1C3A", primaire: "#D8402A", accent: "#2B2D7C", discret: "#5A586F" },
  polices: { titre: "anton", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.023, "primaire", { majuscules: true, espacement: 0.08 }),
    hero: ST("titre", 0.115, "texte", { majuscules: true, interligne: 1.0, bloc: 1.6 }),
    titre: ST("titre", 0.058, "texte", { majuscules: true }),
    cle: ST("accent", 0.032, "primaire", { majuscules: true }),
    sous: ST("corps", 0.034, "texte", { poids: 600 }),
    texte: ST("corps", 0.031, "texte"),
    discret: ST("accent", 0.021, "discret"),
    signature: ST("titre", 0.036, "accent", { majuscules: true, espacement: 0.04 }),
  },
  etiquette: { forme: "contour", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  calendrier: {},
  picto: { couleur: "primaire" },
  dateEnTete: true, cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.04 }, decorEcran: true,
  reserve: { haut: 0.08 },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const yP = y0 + 0.08
    // Sur l'écran, le billet prend toute la largeur : plus de tirets, à la même taille.
    const tirets: Element[] = [], n = Math.round((1 - 0.2 * u) / (0.05 * u))
    for (let i = 0; i < n; i++) tirets.push(D({ id: `d_t${i}`, genre: "trait", x: (0.1 + i * 0.05) * u, y: yP, w: 0.025 * u, h: 0.0025, fond: "discret", opacite: 0.5 }))
    return [
      D({ id: "d_billet", genre: "pastille", x: 0.07 * u, y: y0, w: 1 - 0.14 * u, h: y1 - y0, fond: "surface", rayon: 0.03 * u }),
      rond("d_encoche1", f, 0.07 * u, yP, 0.035 * u, { fond: "fond" }),
      rond("d_encoche2", f, 1 - 0.07 * u, yP, 0.035 * u, { fond: "fond" }),
      ...tirets,
      D({ id: "d_liseré", genre: "cadre", x: 0.095 * u, y: y0 + 0.012 * u * A(f), w: 1 - 0.19 * u, h: y1 - y0 - 0.024 * u * A(f), bordure: "primaire", epaisseur: 0.0015 * u, rayon: 0.02 * u, opacite: 0.6 }),
    ]
  },
}

// ── 14. Riviera ──────────────────────────────────────────────────────────────
const riviera: Theme = {
  id: "riviera", nom: "Riviera", ambiance: "Chaleureux",
  description: "Le store rayé d'une terrasse au soleil : bleu méditerranée, safran et une main d'écriture.",
  pourQui: "Restaurants italiens, pizzerias, terrasses, cuisine méditerranéenne",
  palette: { fond: "#FBF5EA", surface: "#F1E6D2", texte: "#1D2A44", primaire: "#1F4E9C", accent: "#B86E12", discret: "#56627A" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.052, "accent"),
    hero: ST("titre", 0.098, "primaire", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("titre", 0.05, "accent"),
    sous: ST("accent", 0.048, "discret"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.04, "primaire"),
  },
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  cle: { forme: "bandeau", fond: "primaire", texte: "fond" },
  picto: { couleur: "primaire" },
  miseEnPage: "ecarte",
  filet: { couleur: "accent", largeur: 0.14, epaisseur: 0.003 },
  marge: f => (f === "story" || f === "rappel" ? { x: 0.11, y: 0.02 } : { x: 0.11, y: 0.1 }), decorEcran: true,
  decor: f => {
    const store = f === "story" || f === "rappel" ? 0.07 : 0.045
    // Sur l'écran, le store aligne davantage de festons : ils gardent leur taille.
    const n = 2 * Math.round(5 / U(f)), pas = 1 / n
    const els: Element[] = [D({ id: "d_store", genre: "pastille", x: 0, y: 0, w: 1, h: store, fond: "primaire" })]
    for (let i = 0; i < n; i++) {
      els.push(rond(`d_feston${i}`, f, (i + 0.5) * pas, store, pas / 2, { fond: i % 2 ? "primaire" : "surface" }))
      if (i % 2 === 0) els.push(D({ id: `d_raie${i}`, genre: "pastille", x: i * pas, y: 0, w: pas, h: store, fond: "surface" }))
    }
    els.push(D({ id: "d_pied", genre: "pastille", x: 0, y: 1 - store * 0.4, w: 1, h: store * 0.4, fond: "primaire" }))
    return els
  },
}

// ── 15. Fournil ──────────────────────────────────────────────────────────────
const fournil: Theme = {
  id: "fournil", nom: "Fournil", ambiance: "Chaleureux",
  description: "Crème de farine et brun de croûte : la voûte du four en fond, une italique gourmande, des grains de blé.",
  pourQui: "Boulangeries, pâtisseries, viennoiseries, salons de thé",
  palette: { fond: "#F6EEDF", surface: "#EBDCC0", texte: "#3A2416", primaire: "#9C4E1A", accent: "#6B4A2B", discret: "#6E5844" },
  polices: { titre: "dmserif-i", corps: "dmsans", accent: "cormorant" },
  textes: {
    etiquette: ST("accent", 0.03, "primaire", { majuscules: true, espacement: 0.22 }),
    hero: ST("titre", 0.11, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("accent", 0.052, "primaire"),
    sous: ST("titre", 0.044, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.032, "primaire", { majuscules: true, espacement: 0.2 }),
  },
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  picto: { couleur: "primaire" },
  cle: { forme: "macaron", fond: "primaire", texte: "fond", pilule: true },
  filet: { couleur: "primaire", largeur: 0.1, epaisseur: 0.0025 },
  marge: { x: 0.13, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const grains: Element[] = []
    for (let i = -2; i <= 2; i++) grains.push(D({ id: `d_grain${i + 2}`, genre: "pastille", x: 0.5 + (i * 0.045 - 0.009) * u, y: y1 - 0.012 - 0.009 * u * A(f), w: 0.018 * u, h: 0.03 * u * A(f), fond: "primaire", rayon: 0.009 * u, rotation: i * 14, opacite: 0.75 }))
    return [
      // La chaleur du four : un halo sans bord (un disque net coupait le titre).
      rond("d_four", f, 0.5, (y0 + y1) / 2 - 0.04, 0.62 * u, { fond: "surface", degrade: { de: "surface", vers: "fond", radial: true, deOpacite: 1, versOpacite: 0 } }),
      D({ id: "d_ciel", genre: "trait", x: 0.1 * u, y: y0 + 0.012, w: 1 - 0.2 * u, h: 0.0016, fond: "primaire", opacite: 0.6 }),
      D({ id: "d_sol", genre: "trait", x: 0.1 * u, y: y1 - 0.03, w: 1 - 0.2 * u, h: 0.0016, fond: "primaire", opacite: 0.6 }),
      ...grains,
    ]
  },
}

// ── 16. Grand cru ────────────────────────────────────────────────────────────
const grandCru: Theme = {
  id: "grand-cru", nom: "Grand cru", ambiance: "Élégant",
  ecranEnDeux: false, // v725 : l'arche entoure le texte : coupée en deux, la signature la traversait
  description: "Bordeaux profond, or rosé et capitales gravées : l'arche d'une cave voûtée, la sérénité d'un millésime.",
  pourQui: "Caves, bars à vin, cavistes, domaines, dégustations",
  palette: { fond: "#2A0E16", surface: "#3D1722", texte: "#F6EADB", primaire: "#D9B27C", accent: "#EBCFA6", discret: "#C7A9A0" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.34, poids: 600 }),
    hero: ST("titre", 0.112, "texte", { interligne: 1.0, accentue: { police: "cormorant-i", ligne: "derniere" } }),
    titre: ST("titre", 0.062, "texte"),
    cle: ST("accent", 0.05, "primaire"),
    sous: ST("accent", 0.044, "accent"),
    texte: ST("corps", 0.031, "texte"),
    discret: ST("corps", 0.025, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.32, poids: 600 }),
  },
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "primaire", photo: "medaillon",
  dateEnTete: true,
  filet: { couleur: "primaire", largeur: 0.06, epaisseur: 0.002 },
  marge: { x: 0.17, y: 0.05 }, decorEcran: true, menuEnColonne: true,
  reserve: { haut: 0.05, bas: 0.03 },
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      rond("d_lueur", f, 0.5, (y0 + y1) / 2, 0.55 * u, { fond: "surface", degrade: { de: "surface", vers: "fond", radial: true, deOpacite: 0.9, versOpacite: 0 } }),
      // L'arche de la cave : un cadre aux angles très arrondis, doublé d'un filet.
      cadre("d_arche", 0.5 - 0.42 * u, y0, y1, { bordure: "primaire", epaisseur: 0.0028 * u, rayon: 0.42 * u }),
      cadre("d_arche2", 0.5 - 0.4 * u, y0 + 0.012 * u * A(f), y1 - 0.012 * u * A(f), { bordure: "primaire", epaisseur: 0.001 * u, rayon: 0.4 * u, opacite: 0.55 }),
      rond("d_cachet", f, 0.5, y1, 0.026 * u, { fond: "fond", bordure: "primaire", epaisseur: 0.0022 * u }),
      losange("d_cachet_l", f, 0.5, y1, 0.016 * u, "primaire"),
    ]
  },
}

// ── 17. Snack ────────────────────────────────────────────────────────────────
const snack: Theme = {
  id: "snack", nom: "Snack", ambiance: "Festif",
  description: "Rouge ketchup, jaune moutarde, damier de diner : des capitales grasses qui donnent faim.",
  pourQui: "Fast-food, burgers, tacos, kebabs, friteries, food trucks",
  palette: { fond: "#C8221B", surface: "#FFF4DE", texte: "#FFFFFF", primaire: "#FFD23F", accent: "#1B1B1B", discret: "#FFE3D6" },
  polices: { titre: "archivo", corps: "dmsans", accent: "anton" },
  textes: {
    etiquette: ST("accent", 0.03, "accent", { majuscules: true, espacement: 0.05 }),
    hero: ST("titre", 0.088, "texte", { majuscules: true, interligne: 1.0, ombre: "accent", bloc: 1.5 }),
    titre: ST("titre", 0.05, "texte", { majuscules: true }),
    cle: ST("accent", 0.05, "primaire", { majuscules: true }),
    sous: ST("corps", 0.036, "texte", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.027, "discret"),
    signature: ST("accent", 0.036, "primaire", { majuscules: true, espacement: 0.04 }),
  },
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "macaron", dents: 18, fond: "primaire", texte: "accent" },
  marge: f => (f === "story" || f === "rappel" ? { x: 0.1, y: 0.03 } : { x: 0.1, y: 0.1 }), decorEcran: true,
  decor: (f, c) => {
    // Le damier du diner, en haut et en bas : douze carreaux par rangée.
    const n = 2 * Math.round(6 / U(f)), cote = 1 / n, h = cote * A(f)
    const yH = f === "story" || f === "rappel" ? Math.max(0, c.haut - h - 0.01) : 0
    const yB = f === "story" || f === "rappel" ? Math.min(1 - h, c.bas + 0.01) : 1 - h
    const els: Element[] = []
    for (let i = 0; i < n; i++) {
      if (i % 2 === 0) els.push(D({ id: `d_dh${i}`, genre: "pastille", x: i * cote, y: yH, w: cote, h, fond: "surface" }))
      if (i % 2 === 1) els.push(D({ id: `d_db${i}`, genre: "pastille", x: i * cote, y: yB, w: cote, h, fond: "surface" }))
    }
    // Pas de disques translucides : sur le rouge, ils faisaient des taches sous le texte.
    return els
  },
}

// ── 18. Salon ────────────────────────────────────────────────────────────────
const salon: Theme = {
  id: "salon", nom: "Salon", ambiance: "Minimal",
  description: "Rose poudré, terre cuite et une grande arche dessinée : le calme d'un salon soigné.",
  pourQui: "Coiffeurs, barbiers, instituts de beauté, ongleries, spas",
  palette: { fond: "#F3E6E1", surface: "#E8D1C8", texte: "#2B2120", primaire: "#93503F", accent: "#2B2120", discret: "#6F5B57" },
  polices: { titre: "cormorant-leger", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.3, poids: 600 }),
    hero: ST("titre", 0.118, "texte", { interligne: 0.98, accentue: { police: "cormorant-i", ligne: "derniere" } }),
    titre: ST("titre", 0.064, "texte"),
    cle: ST("accent", 0.034, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("titre", 0.046, "discret"),
    texte: ST("corps", 0.031, "texte", { poids: 400 }),
    discret: ST("corps", 0.025, "discret", { poids: 400 }),
    signature: ST("accent", 0.022, "texte", { majuscules: true, espacement: 0.3, poids: 600 }),
  },
  etiquette: { forme: "texte" },
  align: "left", vertical: "bas", liste: "empile", separateur: "discret", photo: "medaillon",
  photosPossibles: ["plein", "bord"],
  filet: { couleur: "primaire", largeur: 0.12, epaisseur: 0.002 },
  // v546 : la date ou le prix dans une pilule au filet fin.
  cle: { forme: "encadre", trait: "primaire", pilule: true },
  marge: { x: 0.12, y: 0.05 }, decorEcran: true, menuEnColonne: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      // En haut à droite, assez petit pour ne jamais toucher le titre (même la story de rappel, plus haute).
      rond("d_soleil", f, X(f, 0.8), y0 + 0.06, 0.17 * u, { fond: "surface" }),
      rond("d_arche", f, X(f, 0.8), y0 + 0.06, 0.2 * u, { bordure: "primaire", epaisseur: 0.0016 * u, opacite: 0.7 }),
      D({ id: "d_ligne", genre: "trait", x: 0.07 * u, y: y0 + 0.02, w: 0.0016 * u, h: y1 - y0 - 0.04, fond: "primaire", opacite: 0.45 }),
    ]
  },
}

export const THEMES: readonly Theme[] = [encadree, directe, neon, palace, affiche, ardoise, editorial, pop, suisse, terroir, soleil, retro, galerie, pleinCadre, billet, riviera, fournil, grandCru, snack, salon, ...THEMES_SUITE, ...THEMES_DU_MONDE, ...THEMES_OBJETS, ...THEMES_DE_SAISON, ...THEMES_DE_SORTIE, ...THEMES_DU_CALENDRIER, ...THEMES_DE_TABLE, ...THEMES_DE_LOISIR, ...THEMES_DE_COMMERCE, ...THEMES_SIGNATURE, ...THEMES_AVANT_GARDE, ...THEMES_EDITIONS, ...THEMES_ATELIERS, ...THEMES_NUANCIER, ...THEMES_ESCALES, ...THEMES_FABRIQUE, ...THEMES_TERRAINS, ...THEMES_QUARTIER, ...THEMES_SERVICES, ...THEMES_METIERS, ...THEMES_FETES, ...THEMES_COMPTOIRS, ...THEMES_COMPTOIR_DE_BAR, ...THEMES_REGIONS, ...THEMES_SORTIES, ...THEMES_MAISON, ...THEMES_PROXIMITE, ...THEMES_SOINS, ...THEMES_EN_ROUTE, ...THEMES_ETABLI, ...THEMES_RECOLTE, ...THEMES_ECHAPPEES, ...THEMES_CONFIANCE, ...THEMES_GOURMANDISES, ...THEMES_CABINETS, ...THEMES_CLUBS, ...THEMES_COMPAGNONS, ...THEMES_GUICHETS, ...THEMES_TABLES_DU_MONDE, ...THEMES_INTERIEURS, ...THEMES_GOURMETS, ...THEMES_DEPANNAGE, ...THEMES_CEREMONIES, ...THEMES_VOISINAGE, ...THEMES_ROUTES, ...THEMES_NUMERIQUE, ...THEMES_DEHORS, ...THEMES_NUITS, ...THEMES_SENSATIONS, ...THEMES_MAINS, ...THEMES_DOUCEURS, ...THEMES_PATRIMOINE, ...THEMES_DECOUVERTES, ...THEMES_ALTITUDE, ...THEMES_COMMUNE]
