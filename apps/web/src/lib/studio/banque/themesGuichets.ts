// themesGuichets.ts — la collection « Guichets » : huit styles pour les services de la rue commerçante (v794).
//
// L'agence immobilière, les clés minute, la cordonnerie, la banque, le lavage auto, l'intérim, la formation
// professionnelle, la généalogie et l'enquête privée. Mêmes règles que themes.ts : contrastes vérifiés par le banc,
// décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni
// cosinus. Titres en Cormorant (v762). Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). PUR.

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

const POLICES = { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" } as const

/** Une clé : l'anneau, la tige, deux dents ; (x, y) = centre de l'anneau, tige vers la droite, longueur l. */
const cle = (id: string, f: Parameters<typeof A>[0], x: number, y: number, l: number, coul: "primaire" | "accent" | "texte", rotation = 0): Element[] => {
  const u = U(f), a = u * A(f)
  return [
    rond(`${id}_anneau`, f, x, y, 0.012 * u, { bordure: coul, epaisseur: 0.004 * u }),
    D({ id: `${id}_tige`, genre: "pastille", x: x + 0.01 * u, y: y - 0.0025 * a, w: l, h: 0.005 * a, fond: coul, rayon: 0.002 * u, rotation }),
    D({ id: `${id}_dent0`, genre: "pastille", x: x + 0.01 * u + l * 0.7, y: y, w: 0.005 * u, h: 0.01 * a, fond: coul, rotation }),
    D({ id: `${id}_dent1`, genre: "pastille", x: x + 0.01 * u + l * 0.86, y: y, w: 0.005 * u, h: 0.014 * a, fond: coul, rotation }),
  ]
}

// ── 305. Pancarte ────────────────────────────────────────────────────────────
// L'agence immobilière : un bleu ardoise clair, la pancarte suspendue à sa potence au pied, sa maison et son bandeau vendu, une clé en tête.
const pancarte: Theme = {
  id: "pancarte", nom: "Pancarte", ambiance: "Minimal",
  description: "L'agence immobilière : un bleu ardoise clair, la pancarte blanche suspendue à sa potence au pied avec sa petite maison et ses deux lignes, le bandeau orange en travers, une clé en tête.",
  pourQui: "Agences immobilières, mandataires, gestion locative, syndics de copropriété, chasseurs d'appartements",
  palette: { fond: "#F1F4F8", surface: "#FFFFFF", texte: "#121C2B", primaire: "#24508F", accent: "#B5401C", discret: "#4B5668" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.012 * u
    // La potence : le poteau, le bras, deux chaînettes.
    els.push(
      D({ id: "d_poteau", genre: "pastille", x: px, y: y1 - 0.24 * a, w: 0.012 * u, h: 0.24 * a, fond: "discret" }),
      D({ id: "d_bras", genre: "pastille", x: px - 0.2 * u, y: y1 - 0.24 * a, w: 0.2 * u, h: 0.01 * a, fond: "discret" }),
    )
    const w = 0.16 * u, h = 0.11 * a, x = px - 0.18 * u, y = y1 - 0.2 * a
    for (const [k, dx] of [0.15, 0.85].entries()) els.push(D({ id: `d_chainette${k}`, genre: "trait", x: x + w * dx, y: y1 - 0.23 * a, w: 0.002 * u, h: 0.03 * a, fond: "discret" }))
    // La pancarte, la maison, deux lignes, le bandeau en travers.
    els.push(
      D({ id: "d_pancarte", genre: "cadre", x, y, w, h, fond: "surface", bordure: "primaire", epaisseur: 0.004 * u, rayon: 0.004 * u }),
      losange("d_toit", f, x + w * 0.2, y + h * 0.42, 0.04 * u, "primaire"),
      D({ id: "d_maison", genre: "pastille", x: x + w * 0.2 - 0.02 * u, y: y + h * 0.45, w: 0.04 * u, h: h * 0.35, fond: "primaire" }),
      D({ id: "d_ligne0", genre: "pastille", x: x + w * 0.42, y: y + h * 0.35, w: w * 0.46, h: 0.012 * a, fond: "texte", rayon: 0.003 * u }),
      D({ id: "d_ligne1", genre: "pastille", x: x + w * 0.42, y: y + h * 0.6, w: w * 0.32, h: 0.01 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_vendu", genre: "pastille", x: x + w * 0.45, y: y + h * 0.04, w: w * 0.6, h: 0.018 * a, fond: "accent", rotation: 18 }),
    )
    // En tête, une clé couchée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(...cle("d_cle", f, X(f, 0.08), y0 + 0.04 * a, 0.05 * u, "primaire"))
    }
    return els
  },
}

// ── 306. Trousseau ───────────────────────────────────────────────────────────
// Les clés minute : un crème laiton, l'anneau et ses trois clés qui pendent au pied, un cadenas en tête.
const trousseau: Theme = {
  id: "trousseau", nom: "Trousseau", ambiance: "Rétro",
  description: "Le comptoir des clés minute : un crème laiton, un grand anneau au pied et ses trois clés qui pendent en éventail, une dorée, une bleue, une sombre, un cadenas fermé en tête.",
  pourQui: "Clés minute, reproduction de clés et de badges, serrurerie de comptoir, gravure, piles de montres",
  palette: { fond: "#FFF2E1", surface: "#FFFFFF", texte: "#2A1D10", primaire: "#8A5A12", accent: "#2C5F7C", discret: "#5D4C38" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // L'anneau, puis trois clés debout qui en pendent en éventail.
    const rx = xD - 0.12 * u, ry = y1 - 0.2 * a
    els.push(rond("d_anneau", f, rx, ry, 0.03 * u, { bordure: "discret", epaisseur: 0.005 * u }))
    for (const [k, [dx, rot, coul]] of ([[-0.06, 14, "primaire"], [0, 0, "accent"], [0.06, -14, "texte"]] as const).entries()) {
      const kx = rx + dx * u, ky = ry + 0.05 * a
      els.push(
        rond(`d_tete${k}`, f, kx, ky, 0.02 * u, { fond: coul }),
        rond(`d_trou${k}`, f, kx, ky - 0.004 * a, 0.006 * u, { fond: "fond" }),
        D({ id: `d_tige${k}`, genre: "pastille", x: kx - 0.004 * u, y: ky + 0.012 * a, w: 0.008 * u, h: 0.11 * a, fond: coul, rayon: 0.002 * u, rotation: rot }),
        D({ id: `d_dent${k}`, genre: "pastille", x: kx + 0.002 * u, y: ky + 0.09 * a, w: 0.012 * u, h: 0.008 * a, fond: coul, rotation: rot }),
      )
    }
    // En tête, un cadenas : l'anse, le corps, le trou de serrure (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.03 * a
      els.push(
        rond("d_anse", f, kx, ky, 0.014 * u, { bordure: "discret", epaisseur: 0.004 * u }),
        D({ id: "d_corps_cadenas", genre: "pastille", x: kx - 0.02 * u, y: ky + 0.004 * a, w: 0.04 * u, h: 0.035 * a, fond: "primaire", rayon: 0.005 * u }),
        rond("d_serrure", f, kx, ky + 0.02 * a, 0.004 * u, { fond: "fond" }),
      )
    }
    return els
  },
}

// ── 307. Talon ───────────────────────────────────────────────────────────────
// La cordonnerie : un cuir clair, la chaussure de ville posée de profil au pied, son talon neuf et le marteau, trois clous en tête.
const talon: Theme = {
  id: "talon", nom: "Talon", ambiance: "Chaleureux",
  description: "La cordonnerie : un cuir clair, une chaussure de ville marron posée de profil au pied avec sa semelle, son talon neuf et ses lacets, le marteau de cordonnier couché devant, trois clous en tête.",
  pourQui: "Cordonniers, talons minute, réparation de chaussures et de maroquinerie, cirage, ressemelage",
  palette: { fond: "#F6EFE7", surface: "#FFFFFF", texte: "#24170F", primaire: "#6E3B1F", accent: "#2F5E52", discret: "#5B4A3D" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La chaussure : la semelle, le corps arrondi, la tige, le talon, trois lacets.
    const w = 0.22 * u, x = xD - w, ys = y1 - 0.014 * a
    els.push(
      D({ id: "d_semelle", genre: "pastille", x, y: ys, w, h: 0.014 * a, fond: "texte", rayon: 0.007 * u }),
      D({ id: "d_empeigne", genre: "pastille", x: x + 0.01 * u, y: ys - 0.05 * a, w: w * 0.85, h: 0.055 * a, fond: "primaire", rayon: 0.025 * u }),
      D({ id: "d_tige_chaussure", genre: "pastille", x: x + w * 0.5, y: ys - 0.085 * a, w: w * 0.42, h: 0.06 * a, fond: "primaire", rayon: 0.008 * u }),
      D({ id: "d_talon", genre: "pastille", x: xD - 0.045 * u, y: ys - 0.004 * a, w: 0.04 * u, h: 0.016 * a, fond: "accent", rayon: 0.002 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_lacet${k}`, genre: "trait", x: x + w * (0.42 + k * 0.05), y: ys - 0.07 * a + k * 0.01 * a, w: 0.03 * u, h: 0.003 * a, fond: "surface", rotation: -20 }))
    // Le marteau, couché devant à gauche.
    const mx = x - 0.12 * u
    els.push(
      D({ id: "d_manche", genre: "pastille", x: mx, y: y1 - 0.016 * a, w: 0.1 * u, h: 0.01 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_tete_marteau", genre: "pastille", x: mx + 0.085 * u, y: y1 - 0.04 * a, w: 0.022 * u, h: 0.036 * a, fond: "texte", rayon: 0.004 * u }),
    )
    // En tête, trois clous debout (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) {
        const kx = X(f, 0.07) + k * 0.032 * u
        els.push(
          D({ id: `d_clou${k}`, genre: "pastille", x: kx - 0.002 * u, y: y0 + 0.022 * a, w: 0.004 * u, h: 0.04 * a, fond: "discret" }),
          D({ id: `d_tete_clou${k}`, genre: "pastille", x: kx - 0.008 * u, y: y0 + 0.018 * a, w: 0.016 * u, h: 0.006 * a, fond: "primaire", rayon: 0.002 * u }),
        )
      }
    }
    return els
  },
}

// ── 308. Coffre ──────────────────────────────────────────────────────────────
// La banque : un bleu nuit de salle des coffres, le coffre-fort et son cadran doré au pied, deux piles de pièces, une pièce en tête.
const coffre: Theme = {
  id: "coffre", nom: "Coffre", ambiance: "Élégant",
  description: "L'agence bancaire : un bleu nuit de salle des coffres, le coffre-fort au pied avec ses gonds, sa poignée et son cadran doré gradué, deux piles de pièces à côté, une pièce en tête.",
  pourQui: "Agences bancaires, conseillers financiers, gestion de patrimoine, courtiers en crédit, bureaux de change",
  palette: { fond: "#102233", surface: "#18304A", texte: "#EEF3F8", primaire: "#D9B26A", accent: "#9CC9E8", discret: "#B9C6D3" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le coffre : la caisse, la porte, deux gonds, le cadran et ses quatre repères, la poignée.
    const w = 0.15 * u, h = 0.15 * a, x = xD - w, y = y1 - h
    els.push(
      D({ id: "d_caisse", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.004 * u, rayon: 0.006 * u }),
      D({ id: "d_porte", genre: "cadre", x: x + w * 0.1, y: y + h * 0.1, w: w * 0.8, h: h * 0.8, bordure: "discret", epaisseur: 0.002 * u, rayon: 0.004 * u }),
      D({ id: "d_gond0", genre: "pastille", x: x - 0.004 * u, y: y + h * 0.2, w: 0.008 * u, h: h * 0.14, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_gond1", genre: "pastille", x: x - 0.004 * u, y: y + h * 0.66, w: 0.008 * u, h: h * 0.14, fond: "discret", rayon: 0.003 * u }),
    )
    const cx = x + w * 0.45, cy = y + h * 0.5
    els.push(rond("d_cadran", f, cx, cy, 0.03 * u, { fond: "primaire" }), rond("d_centre_cadran", f, cx, cy, 0.01 * u, { fond: "surface" }))
    for (const [k, [dx, dy]] of ([[0, -1], [1, 0], [0, 1], [-1, 0]] as const).entries()) els.push(rond(`d_repere${k}`, f, cx + dx * 0.022 * u, cy + dy * 0.022 * a, 0.0028 * u, { fond: "surface" }))
    els.push(D({ id: "d_poignee", genre: "pastille", x: x + w * 0.76, y: y + h * 0.35, w: 0.008 * u, h: h * 0.3, fond: "primaire", rayon: 0.004 * u }))
    // Deux piles de pièces, à gauche.
    for (const [p, [dx, n]] of ([[0.06, 5], [0.11, 3]] as const).entries())
      for (let k = 0; k < n; k++) els.push(D({ id: `d_piece${p}_${k}`, genre: "pastille", x: x - dx * u - 0.022 * u, y: y1 - (k + 1) * 0.011 * a, w: 0.044 * u, h: 0.01 * a, fond: k % 2 ? "accent" : "primaire", rayon: 0.005 * u }))
    // En tête, une pièce et son liseré (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(rond("d_piece_tete", f, kx, ky, 0.022 * u, { fond: "primaire" }), rond("d_lisere", f, kx, ky, 0.015 * u, { bordure: "fond", epaisseur: 0.002 * u }))
    }
    return els
  },
}

// ── 309. Mousse ──────────────────────────────────────────────────────────────
// Le lavage auto : un bleu d'eau claire, la voiture sous la mousse au pied, le jet qui l'arrose, une goutte en tête.
const mousse: Theme = {
  id: "mousse", nom: "Mousse", ambiance: "Festif",
  description: "La station de lavage : un bleu d'eau claire, une petite voiture bleue au pied couverte de bulles de mousse, le jet framboise qui l'arrose en éventail depuis la gauche, une goutte en tête.",
  pourQui: "Stations de lavage, car wash, nettoyage auto à domicile, detailing, lustrage et rénovation de carrosserie",
  palette: { fond: "#E9F4FA", surface: "#FFFFFF", texte: "#0F2233", primaire: "#1C5F96", accent: "#A82268", discret: "#47596B" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La voiture : la caisse, l'habitacle, deux vitres, deux roues.
    const w = 0.2 * u, x = xD - w, y = y1 - 0.075 * a
    els.push(
      D({ id: "d_habitacle", genre: "pastille", x: x + w * 0.22, y: y - 0.04 * a, w: w * 0.52, h: 0.06 * a, fond: "primaire", rayon: 0.02 * u }),
      D({ id: "d_vitre0", genre: "pastille", x: x + w * 0.28, y: y - 0.03 * a, w: w * 0.18, h: 0.025 * a, fond: "surface", rayon: 0.006 * u }),
      D({ id: "d_vitre1", genre: "pastille", x: x + w * 0.5, y: y - 0.03 * a, w: w * 0.18, h: 0.025 * a, fond: "surface", rayon: 0.006 * u }),
      D({ id: "d_carrosserie", genre: "pastille", x, y, w, h: 0.05 * a, fond: "primaire", rayon: 0.014 * u }),
    )
    for (const [k, p] of [0.22, 0.78].entries()) els.push(rond(`d_roue${k}`, f, x + w * p, y1 - 0.02 * a, 0.018 * u, { fond: "texte" }), rond(`d_jante${k}`, f, x + w * p, y1 - 0.02 * a, 0.007 * u, { fond: "surface" }))
    // La mousse : des bulles sur le toit et le capot.
    for (const [k, [dx, dy, r]] of ([[0.3, 0.12, 0.014], [0.42, 0.13, 0.018], [0.56, 0.125, 0.012], [0.68, 0.12, 0.016], [0.86, 0.08, 0.012], [0.1, 0.085, 0.01]] as const).entries())
      els.push(rond(`d_bulle${k}`, f, x + w * dx, y1 - dy * a, r * u, { fond: "surface", bordure: "primaire", epaisseur: 0.002 * u }))
    // Le jet : la lance et trois filets d'eau en éventail.
    const lx = x - 0.08 * u, ly = y1 - 0.11 * a
    els.push(D({ id: "d_lance", genre: "pastille", x: lx - 0.04 * u, y: ly, w: 0.05 * u, h: 0.01 * a, fond: "accent", rayon: 0.004 * u, rotation: 15 }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_filet${k}`, genre: "trait", x: lx + 0.012 * u, y: ly + 0.01 * a + k * 0.012 * a, w: 0.06 * u, h: 0.003 * a, fond: "accent", opacite: 0.8, rotation: 8 + k * 8 }))
    // En tête, une goutte : le rond et sa pointe (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(losange("d_pointe_goutte", f, kx, ky - 0.012 * a, 0.022 * u, "primaire"), rond("d_goutte", f, kx, ky, 0.016 * u, { fond: "primaire" }))
    }
    return els
  },
}

// ── 310. Badge ───────────────────────────────────────────────────────────────
// L'intérim : un lilas de bureau, le badge et son cordon au pied, la mallette à côté, un CV en tête.
const badge: Theme = {
  id: "badge", nom: "Badge", ambiance: "Minimal",
  description: "L'agence d'intérim : un lilas de bureau, le badge au pied pendu à son cordon violet avec sa photo ronde et ses deux lignes, une mallette orange à côté, une feuille de CV en tête.",
  pourQui: "Agences d'intérim, cabinets de recrutement, job datings, missions locales, accompagnement à l'emploi",
  palette: { fond: "#F4F2FA", surface: "#FFFFFF", texte: "#1C1830", primaire: "#4A3AA8", accent: "#A8431C", discret: "#545069" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le badge : le cordon en V, la pince, la carte, la photo, deux lignes.
    const w = 0.09 * u, h = 0.12 * a, x = xD - w - 0.02 * u, y = y1 - h
    els.push(
      D({ id: "d_cordon0", genre: "trait", x: x + w * 0.5 - 0.03 * u, y: y - 0.1 * a, w: 0.004 * u, h: 0.1 * a, fond: "primaire", rotation: -16 }),
      D({ id: "d_cordon1", genre: "trait", x: x + w * 0.5 + 0.03 * u, y: y - 0.1 * a, w: 0.004 * u, h: 0.1 * a, fond: "primaire", rotation: 16 }),
      D({ id: "d_pince", genre: "pastille", x: x + w * 0.4, y: y - 0.012 * a, w: w * 0.2, h: 0.018 * a, fond: "discret", rayon: 0.002 * u }),
      D({ id: "d_carte", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.006 * u }),
      D({ id: "d_bande_badge", genre: "pastille", x, y, w, h: 0.018 * a, fond: "primaire" }),
      rond("d_photo", f, x + w / 2, y + h * 0.42, 0.018 * u, { fond: "primaire", opacite: 0.5 }),
      D({ id: "d_nom", genre: "pastille", x: x + w * 0.2, y: y + h * 0.68, w: w * 0.6, h: 0.009 * a, fond: "texte", rayon: 0.003 * u }),
      D({ id: "d_poste", genre: "pastille", x: x + w * 0.3, y: y + h * 0.8, w: w * 0.4, h: 0.007 * a, fond: "discret", rayon: 0.003 * u }),
    )
    // La mallette, à gauche : la poignée, le corps, le fermoir.
    const mx = x - 0.16 * u, my = y1 - 0.07 * a
    els.push(
      D({ id: "d_poignee", genre: "cadre", x: mx + 0.035 * u, y: my - 0.016 * a, w: 0.04 * u, h: 0.022 * a, bordure: "texte", epaisseur: 0.004 * u, rayon: 0.005 * u }),
      D({ id: "d_mallette", genre: "pastille", x: mx, y: my, w: 0.11 * u, h: 0.07 * a, fond: "accent", rayon: 0.008 * u }),
      D({ id: "d_fermoir", genre: "pastille", x: mx + 0.048 * u, y: my + 0.022 * a, w: 0.014 * u, h: 0.012 * a, fond: "surface", rayon: 0.002 * u }),
    )
    // En tête, une feuille de CV : la page, la photo, trois lignes (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.012 * a
      els.push(
        D({ id: "d_cv", genre: "cadre", x: kx, y: ky, w: 0.04 * u, h: 0.055 * a, fond: "surface", bordure: "primaire", epaisseur: 0.003 * u, rayon: 0.002 * u }),
        rond("d_photo_cv", f, kx + 0.012 * u, ky + 0.012 * a, 0.006 * u, { fond: "primaire" }),
      )
      for (let k = 0; k < 3; k++) els.push(D({ id: `d_ligne_cv${k}`, genre: "pastille", x: kx + 0.006 * u, y: ky + (0.026 + k * 0.009) * a, w: (k === 2 ? 0.016 : 0.028) * u, h: 0.004 * a, fond: "discret" }))
    }
    return els
  },
}

// ── 311. Chevalet ────────────────────────────────────────────────────────────
// La formation : un gris papier, le tableau de conférence sur son trépied au pied avec sa courbe qui monte, le feutre, une ampoule en tête.
const chevalet: Theme = {
  id: "chevalet", nom: "Chevalet", ambiance: "Minimal",
  description: "Le centre de formation : un gris papier, le tableau de conférence au pied sur son trépied, trois barres vertes qui montent et une flèche rouge dessus, le feutre posé dans la rigole, une ampoule en tête.",
  pourQui: "Centres de formation, formations professionnelles, bilans de compétences, coachs en entreprise, séminaires",
  palette: { fond: "#F2EFE6", surface: "#FFFFFF", texte: "#1E1B14", primaire: "#2E5E3C", accent: "#B03A26", discret: "#57523F" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le trépied, puis le tableau, la rigole et son feutre.
    const w = 0.15 * u, h = 0.14 * a, x = xD - w - 0.02 * u, y = y1 - 0.24 * a, cx = x + w / 2
    els.push(
      D({ id: "d_pied0", genre: "trait", x: cx - 0.05 * u, y: y + h * 0.5, w: 0.004 * u, h: y1 - y - h * 0.5, fond: "discret", rotation: 10 }),
      D({ id: "d_pied1", genre: "trait", x: cx + 0.05 * u, y: y + h * 0.5, w: 0.004 * u, h: y1 - y - h * 0.5, fond: "discret", rotation: -10 }),
      D({ id: "d_pied2", genre: "trait", x: cx - 0.002 * u, y: y + h, w: 0.004 * u, h: y1 - y - h, fond: "discret" }),
      D({ id: "d_tableau", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.003 * u }),
      D({ id: "d_rigole", genre: "pastille", x: x - 0.006 * u, y: y + h, w: w + 0.012 * u, h: 0.008 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_feutre", genre: "pastille", x: x + w * 0.6, y: y + h - 0.006 * a, w: 0.035 * u, h: 0.006 * a, fond: "accent", rayon: 0.003 * u }),
    )
    // Trois barres qui montent, la flèche par-dessus.
    for (const [k, hb] of [0.035, 0.06, 0.09].entries()) els.push(D({ id: `d_barre${k}`, genre: "pastille", x: x + w * (0.18 + k * 0.24), y: y + h - 0.015 * a - hb * a, w: w * 0.16, h: hb * a, fond: "primaire" }))
    els.push(
      D({ id: "d_fleche", genre: "trait", x: x + w * 0.15, y: y + h * 0.42, w: w * 0.62, h: 0.004 * a, fond: "accent", rotation: -24 }),
      losange("d_pointe_fleche", f, x + w * 0.82, y + h * 0.22, 0.014 * u, "accent"),
    )
    // En tête, une ampoule : le globe, le culot, deux rayons (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.035 * a
      els.push(
        rond("d_globe", f, kx, ky, 0.017 * u, { fond: "accent" }),
        D({ id: "d_culot", genre: "pastille", x: kx - 0.008 * u, y: ky + 0.017 * a, w: 0.016 * u, h: 0.014 * a, fond: "discret", rayon: 0.002 * u }),
        D({ id: "d_rayon0", genre: "trait", x: kx - 0.034 * u, y: ky - 0.002 * a, w: 0.01 * u, h: 0.003 * a, fond: "accent" }),
        D({ id: "d_rayon1", genre: "trait", x: kx + 0.024 * u, y: ky - 0.002 * a, w: 0.01 * u, h: 0.003 * a, fond: "accent" }),
      )
    }
    return els
  },
}

// ── 312. Loupe ───────────────────────────────────────────────────────────────
// La généalogie : un vieux papier, l'arbre de famille à trois générations au pied, la loupe posée dessus, une empreinte en tête.
const loupe: Theme = {
  id: "loupe", nom: "Loupe", ambiance: "Rétro",
  description: "Le généalogiste : un vieux papier, un arbre de famille à trois générations au pied avec ses médaillons reliés, une grosse loupe à manche brun posée en biais dessus, une empreinte digitale en tête.",
  pourQui: "Généalogistes, détectives privés, enquêteurs, archives familiales, recherches d'héritiers",
  palette: { fond: "#F3EFE2", surface: "#FFFFFF", texte: "#22190D", primaire: "#6A4A1A", accent: "#24506E", discret: "#5A4E3A" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // L'arbre : un médaillon en haut, deux au milieu, quatre en bas ; des traits qui les relient.
    const cx = xD - 0.13 * u, r = 0.012 * u
    const etages = [[0], [-0.06, 0.06], [-0.09, -0.03, 0.03, 0.09]] as const
    etages.forEach((ligne, n) => {
      const ny = y1 - (0.2 - n * 0.08) * a
      if (n > 0) els.push(D({ id: `d_branche${n}`, genre: "trait", x: cx + ligne[0] * u, y: ny - 0.04 * a, w: (ligne[ligne.length - 1] - ligne[0]) * u, h: 0.002 * a, fond: "discret" }))
      ligne.forEach((dx, k) => {
        if (n > 0) els.push(D({ id: `d_lien${n}_${k}`, genre: "trait", x: cx + dx * u - 0.001 * u, y: ny - 0.04 * a, w: 0.002 * u, h: 0.04 * a, fond: "discret" }))
        els.push(rond(`d_medaillon${n}_${k}`, f, cx + dx * u, ny, r, { fond: n === 0 ? "accent" : "surface", bordure: "primaire", epaisseur: 0.003 * u }))
      })
      if (n < 2) els.push(D({ id: `d_tronc${n}`, genre: "trait", x: cx - 0.001 * u, y: ny, w: 0.002 * u, h: 0.04 * a, fond: "discret" }))
    })
    // La loupe, en biais sur le bas de l'arbre : la lentille, le manche.
    const lx = xD - 0.25 * u, ly = y1 - 0.06 * a
    els.push(
      D({ id: "d_manche_loupe", genre: "pastille", x: lx + 0.01 * u, y: ly + 0.02 * a, w: 0.07 * u, h: 0.012 * a, fond: "primaire", rayon: 0.006 * u, rotation: 35 }),
      rond("d_lentille", f, lx, ly, 0.035 * u, { fond: "surface", bordure: "texte", epaisseur: 0.006 * u, opacite: 0.9 }),
    )
    // En tête, une empreinte : trois arcs concentriques (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      for (let k = 0; k < 3; k++) els.push(rond(`d_empreinte${k}`, f, kx, ky, (0.008 + k * 0.007) * u, { bordure: "primaire", epaisseur: 0.0025 * u }))
    }
    return els
  },
}

export const THEMES_GUICHETS: readonly Theme[] = [pancarte, trousseau, talon, coffre, mousse, badge, chevalet, loupe]
