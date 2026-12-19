// themesDuMonde.ts — six styles de plus dans la banque du Studio (v555).
//
// Des tables et des comptoirs que les trente-deux premiers servaient mal : la
// trattoria, la table asiatique, le pub, le coffee shop, la guinguette, la table
// orientale. Mêmes règles que themes.ts : une palette aux contrastes vérifiés
// par le banc, des décors en rôles de couleur seulement. Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, cadre, ST, bornes, type Textes } from "./outilsDeDecor"

const enStory = (f: string) => f === "story" || f === "rappel"

// ── 33. Trattoria ────────────────────────────────────────────────────────────
const trattoria: Theme = {
  id: "trattoria", nom: "Trattoria", ambiance: "Chaleureux",
  description: "Le ruban vert et rouge d'une table italienne : crème, tomate, basilic, des titres en italique.",
  pourQui: "Pizzerias, trattorias, épiceries italiennes, bars à pâtes",
  palette: { fond: "#FBF3E4", surface: "#F0E2C6", texte: "#23231F", primaire: "#B3261E", accent: "#1E6B3C", discret: "#6A5D4D" },
  polices: { titre: "dmserif-i", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("accent", 0.023, "accent", { majuscules: true, espacement: 0.16, poids: 600 }),
    hero: ST("titre", 0.108, "primaire"),
    titre: ST("titre", 0.056, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("titre", 0.044, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.04, "accent"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  filet: { couleur: "accent", largeur: 0.1, epaisseur: 0.003 },
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: f => (enStory(f) ? { x: 0.12, y: 0.035 } : { x: 0.12, y: 0.085 }), decorEcran: true,
  decor: (f, c) => {
    // Le ruban : vert, crème, rouge, de bord à bord, en haut et en bas.
    const e = 0.008 * U(f) * A(f) + 0.004
    const yH = enStory(f) ? Math.max(0, c.haut - 3 * e - 0.01) : 0.02
    const yB = enStory(f) ? Math.min(1 - 3 * e, c.bas + 0.01) : 0.98 - 3 * e
    const ruban = (p: string, y: number): Element[] => [
      D({ id: `d_${p}v`, genre: "pastille", x: 0, y, w: 1, h: e, fond: "accent" }),
      D({ id: `d_${p}c`, genre: "pastille", x: 0, y: y + e, w: 1, h: e, fond: "surface" }),
      D({ id: `d_${p}r`, genre: "pastille", x: 0, y: y + 2 * e, w: 1, h: e, fond: "primaire" }),
    ]
    return [...ruban("h", yH), ...ruban("b", yB)]
  },
}

// ── 34. Zen ──────────────────────────────────────────────────────────────────
const zen: Theme = {
  id: "zen", nom: "Zen", ambiance: "Minimal",
  description: "Une feuille de papier, un soleil rouge, un sceau : beaucoup de blanc, de l'encre, un seul rouge.",
  pourQui: "Sushis, ramens, tables asiatiques, salons de thé, bars à saké",
  palette: { fond: "#F4EFE6", surface: "#E7DFD0", texte: "#1C1A18", primaire: "#B3241A", accent: "#1C1A18", discret: "#6F675C" },
  polices: { titre: "cormorant-leger", corps: "dmsans", accent: "dmsans" },
  textes: {
    etiquette: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.22, poids: 600 }),
    hero: ST("titre", 0.128, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.066, "texte"),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("corps", 0.034, "texte", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("accent", 0.024, "texte", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  // La photo prend la place du soleil : un disque, elle aussi.
  align: "left", vertical: "bas", liste: "empile", separateur: "discret", photo: "medaillon",
  filet: { couleur: "primaire", largeur: 0.08, epaisseur: 0.004 },
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.05 }, decorEcran: true,
  reserve: f => ({ haut: enStory(f) ? 0.07 : 0.15 }),
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    return [
      // Le soleil, en haut à droite ; le trait d'encre le long de la marge ; le sceau en bas.
      ...(c.photo ? [] : [rond("d_soleil", f, X(f, 0.81), y0 + 0.03 + 0.1 * u * A(f), 0.1 * u, { fond: "primaire" })]),
      D({ id: "d_encre", genre: "pastille", x: 0.06 * u, y: y0 + 0.02, w: 0.004 * u, h: y1 - y0 - 0.04, fond: "texte" }),
      D({ id: "d_sceau", genre: "pastille", x: 1 - 0.14 * u, y: y1 - 0.02 - 0.05 * u * A(f), w: 0.05 * u, h: 0.05 * u * A(f), fond: "primaire", rayon: 0.008 * u }),
    ]
  },
}

// ── 35. Pub ──────────────────────────────────────────────────────────────────
const pub: Theme = {
  id: "pub", nom: "Pub", ambiance: "Rétro",
  description: "L'enseigne peinte d'un pub : vert bouteille, lettres dorées, un double filet et ses losanges.",
  pourQui: "Pubs, bars à whisky, tavernes, soirées de la Saint-Patrick",
  palette: { fond: "#0F2E24", surface: "#173D30", texte: "#F4ECD8", primaire: "#D9A441", accent: "#E8C987", discret: "#B5B79F" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.2, poids: 600 }),
    hero: ST("titre", 0.1, "primaire", { majuscules: true, interligne: 1.04 }),
    titre: ST("titre", 0.052, "texte", { majuscules: true }),
    cle: ST("titre", 0.042, "texte"),
    sous: ST("accent", 0.05, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "filet", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.05 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const g = 0.014 * u, gy = g * A(f)
    return [
      // Le double filet de l'enseigne, un losange au milieu de chaque côté court.
      cadre("d_cadre1", 0.05 * u, y0, y1, { bordure: "primaire", epaisseur: 0.005 * u }),
      cadre("d_cadre2", 0.05 * u + g, y0 + gy, y1 - gy, { bordure: "primaire", epaisseur: 0.0015 * u }),
      D({ id: "d_cache_h", genre: "pastille", x: 0.5 - 0.04 * u, y: y0 - 0.004, w: 0.08 * u, h: gy + 0.008, fond: "fond" }),
      D({ id: "d_cache_b", genre: "pastille", x: 0.5 - 0.04 * u, y: y1 - gy - 0.004, w: 0.08 * u, h: gy + 0.008, fond: "fond" }),
      losange("d_los_h", f, 0.5, y0 + gy / 2, 0.022 * u, "primaire"),
      losange("d_los_b", f, 0.5, y1 - gy / 2, 0.022 * u, "primaire"),
    ]
  },
}

// ── 36. Moka ─────────────────────────────────────────────────────────────────
const moka: Theme = {
  id: "moka", nom: "Moka", ambiance: "Chaleureux",
  description: "Le comptoir d'un coffee shop : lait d'avoine, expresso, les ronds laissés par les tasses.",
  pourQui: "Coffee shops, torréfacteurs, brunchs, cantines de quartier",
  palette: { fond: "#EFE4D2", surface: "#E0CFB5", texte: "#2E1E14", primaire: "#7A4426", accent: "#9C4420", discret: "#6B5648" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.022, "accent", { majuscules: true, espacement: 0.12 }),
    hero: ST("titre", 0.076, "texte", { interligne: 1.08 }),
    titre: ST("titre", 0.04, "texte"),
    cle: ST("accent", 0.032, "primaire", { majuscules: true }),
    sous: ST("corps", 0.036, "accent", { poids: 600 }),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("accent", 0.021, "discret"),
    signature: ST("accent", 0.024, "primaire", { majuscules: true, espacement: 0.1 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "empile", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  ecran: "surface",
  marge: { x: 0.11, y: 0.045 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f)
    const anneau = (id: string, cx: number, cy: number, r: number, o: number): Element => rond(id, f, X(f, cx), cy, r * u, { bordure: "primaire", epaisseur: 0.007 * u, opacite: o })
    return [
      // Les ronds de tasse : deux qui se chevauchent en haut à droite, un en bas, à moitié hors de la feuille.
      anneau("d_rond1", 0.93, y0 + 0.04, 0.15, 0.2),
      anneau("d_rond2", 0.76, y0 + 0.015, 0.1, 0.14),
      anneau("d_rond3", 0.9, y1 - 0.01, 0.12, 0.16),
      rond("d_grain1", f, c.zone.x + 0.012 * u, y0 + 0.012 * u * A(f) + 0.004, 0.012 * u, { fond: "accent" }),
    ]
  },
}

// ── 37. Guinguette ───────────────────────────────────────────────────────────
const guinguette: Theme = {
  id: "guinguette", nom: "Guinguette", ambiance: "Festif",
  description: "Les lampions d'un soir d'été : bleu nuit, ampoules ambrées, un titre qui danse.",
  pourQui: "Guinguettes, terrasses, bals, fêtes de village, soirées d'été",
  palette: { fond: "#14213D", surface: "#1F2F52", texte: "#FFF6E0", primaire: "#FFB703", accent: "#FF9E6D", discret: "#B8C0D6" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("accent", 0.052, "primaire"),
    hero: ST("titre", 0.104, "texte", { accentue: { police: "dmserif-i", ligne: "derniere" } }),
    titre: ST("titre", 0.054, "texte"),
    cle: ST("corps", 0.036, "primaire", { poids: 600 }),
    sous: ST("accent", 0.05, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("titre", 0.036, "primaire"),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "primaire" },
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: f => (enStory(f) ? { x: 0.12, y: 0.03 } : { x: 0.12, y: 0.1 }), decorEcran: true,
  reserve: f => ({ haut: enStory(f) ? 0.05 : 0.02 }), reserveEnStory: true,
  decor: (f, c) => {
    // Le fil et ses ampoules : sept, d'un bord à l'autre, chacune dans son halo.
    const u = U(f), n = Math.round(7 / u), pas = 1 / n, r = 0.021 * u
    const yF = enStory(f) ? c.haut + 0.006 : 0.032
    const roles = ["primaire", "accent", "texte"] as const
    const els: Element[] = [D({ id: "d_fil", genre: "trait", x: 0, y: yF, w: 1, h: 0.0022, fond: "discret" })]
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * pas, cy = yF + (0.006 * u + r) * A(f) + (i % 2) * 0.006
      els.push(
        rond(`d_halo${i}`, f, cx, cy, r * 2.1, { fond: roles[i % 3], opacite: 0.13 }),
        rond(`d_ampoule${i}`, f, cx, cy, r, { fond: roles[i % 3] }),
      )
    }
    return els
  },
}

// ── 38. Zellige ──────────────────────────────────────────────────────────────
const zellige: Theme = {
  id: "zellige", nom: "Zellige", ambiance: "Élégant",
  description: "Une frise d'étoiles à huit branches : sable, bleu profond, terre cuite, des capitales fines.",
  pourQui: "Tables orientales, libanaises et marocaines, salons de thé, traiteurs",
  palette: { fond: "#F6EFE2", surface: "#E8DCC6", texte: "#1F2A44", primaire: "#1D5C8A", accent: "#A04A24", discret: "#5F6577" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.022, "accent", { majuscules: true, espacement: 0.22, poids: 600 }),
    hero: ST("titre", 0.112, "primaire", { majuscules: true, espacement: 0.03, interligne: 1.04 }),
    titre: ST("titre", 0.058, "texte", { majuscules: true, espacement: 0.03 }),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.052, "accent"),
    texte: ST("corps", 0.032, "texte"),
    discret: ST("corps", 0.026, "discret"),
    signature: ST("corps", 0.024, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "haut",
  picto: { couleur: "accent" },
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: f => (enStory(f) ? { x: 0.12, y: 0.03 } : { x: 0.12, y: 0.1 }), decorEcran: true,
  decor: (f, c) => {
    // La frise : neuf étoiles (un carré, le même sur la pointe), entre deux filets, en haut et en bas.
    const n = Math.round(9 / U(f)), pas = 1 / n, cote = pas * 0.44, h = pas * 0.78 * A(f)
    const yH = enStory(f) ? Math.max(0, c.haut - h - 0.006) : 0.012
    const yB = enStory(f) ? Math.min(1 - h, c.bas + 0.006) : 0.988 - h
    const frise = (p: string, y: number): Element[] => {
      const els: Element[] = [
        D({ id: `d_${p}f1`, genre: "trait", x: 0, y, w: 1, h: 0.0022, fond: "primaire" }),
        D({ id: `d_${p}f2`, genre: "trait", x: 0, y: y + h, w: 1, h: 0.0022, fond: "primaire" }),
      ]
      for (let i = 0; i < n; i++) {
        const cx = (i + 0.5) * pas, role = i % 2 ? "accent" : "primaire"
        els.push(
          D({ id: `d_${p}a${i}`, genre: "pastille", x: cx - cote / 2, y: y + h / 2 - (cote / 2) * A(f), w: cote, h: cote * A(f), fond: role }),
          losange(`d_${p}b${i}`, f, cx, y + h / 2, cote, role),
        )
      }
      return els
    }
    return [...frise("h", yH), ...frise("b", yB)]
  },
}

export const THEMES_DU_MONDE: readonly Theme[] = [trattoria, zen, pub, moka, guinguette, zellige]
