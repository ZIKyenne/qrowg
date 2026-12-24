// themesEnRoute.ts — la collection « En route » : huit styles pour ceux qui font bouger et voyager (v776).
//
// L'auberge de jeunesse, les sorties en mer, la location de voitures, les trottinettes électriques, le point relais,
// le flocage de maillots, la borne de recharge, le parking. Mêmes règles que themes.ts : contrastes vérifiés par le
// banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun
// sinus ni cosinus. Titres en Cormorant (v762). Formes pleines en ronds et pastilles : l'écran en deux efface du
// panneau de gauche un dessin que le titre chevauche (v771). Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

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

// ── 233. Couchette ───────────────────────────────────────────────────────────
// L'auberge de jeunesse : un pêche vif, des lits superposés et leur échelle au pied, une clé à étiquette en tête.
const couchette: Theme = {
  id: "couchette", nom: "Couchette", ambiance: "Festif",
  description: "L'auberge de jeunesse : un pêche vif, des lits superposés avec leurs couvertures et leur échelle au pied, une clé de chambre à étiquette en tête.",
  pourQui: "Auberges de jeunesse, hostels, dortoirs, refuges, colonies et séjours de groupe",
  palette: { fond: "#FFE8DC", surface: "#FFFFFF", texte: "#2A1A12", primaire: "#B23A1E", accent: "#1F5E7A", discret: "#5C463A" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les montants, les deux couchages (matelas, couverture, oreiller), l'échelle à gauche.
    const w = 0.22 * u, x = X(f, 0.96) - w, hT = 0.26 * a, e = 0.008 * u
    els.push(
      D({ id: "d_montant0", genre: "trait", x, y: y1 - hT, w: e, h: hT, fond: "discret" }),
      D({ id: "d_montant1", genre: "trait", x: x + w - e, y: y1 - hT, w: e, h: hT, fond: "discret" }),
    )
    for (const [k, yL] of [y1 - 0.04 * a, y1 - 0.17 * a].entries()) {
      els.push(
        D({ id: `d_matelas${k}`, genre: "pastille", x: x + e, y: yL - 0.03 * a, w: w - 2 * e, h: 0.03 * a, fond: "surface" }),
        D({ id: `d_couverture${k}`, genre: "pastille", x: x + w * 0.3, y: yL - 0.034 * a, w: w * 0.66, h: 0.022 * a, fond: k ? "accent" : "primaire", rayon: 0.006 * u }),
        D({ id: `d_oreiller${k}`, genre: "pastille", x: x + e + 0.008 * u, y: yL - 0.042 * a, w: w * 0.18, h: 0.018 * a, fond: "surface", rayon: 0.008 * u }),
        D({ id: `d_sommier${k}`, genre: "pastille", x, y: yL, w, h: 0.012 * a, fond: "discret" }),
      )
    }
    const xe = x - 0.05 * u
    els.push(
      D({ id: "d_echelle0", genre: "trait", x: xe, y: y1 - 0.18 * a, w: 0.004 * u, h: 0.18 * a, fond: "discret" }),
      D({ id: "d_echelle1", genre: "trait", x: xe + 0.03 * u, y: y1 - 0.18 * a, w: 0.004 * u, h: 0.18 * a, fond: "discret" }),
    )
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_barreau${k}`, genre: "trait", x: xe, y: y1 - (0.03 + k * 0.045) * a, w: 0.034 * u, h: 0.004 * a, fond: "discret" }))
    // En tête, une clé de chambre et son étiquette (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        rond("d_anneau_cle", f, kx, ky, 0.012 * u, { bordure: "accent", epaisseur: 0.004 * u }),
        D({ id: "d_tige_cle", genre: "pastille", x: kx + 0.012 * u, y: ky - 0.003 * a, w: 0.04 * u, h: 0.006 * a, fond: "accent" }),
        D({ id: "d_tag", genre: "pastille", x: kx - 0.008 * u, y: ky + 0.016 * a, w: 0.03 * u, h: 0.02 * a, fond: "primaire", rayon: 0.004 * u, rotation: -12 }),
      )
    }
    return els
  },
}

// ── 234. Bouée ───────────────────────────────────────────────────────────────
// Les sorties en mer : un bleu d'écume, une bouée rouge et blanche cordée au pied, les vagues, des fanions en tête.
const bouee: Theme = {
  id: "bouee", nom: "Bouée", ambiance: "Festif",
  description: "Les sorties en mer : un bleu d'écume clair, une bouée de sauvetage rouge à bandes blanches cordée au pied, les vagues dessous, trois fanions en tête.",
  pourQui: "Sorties en mer, croisières côtières, location de bateaux, bateaux-écoles et permis bateau, ports de plaisance",
  palette: { fond: "#DCEAF3", surface: "#FFFFFF", texte: "#0E2236", primaire: "#0D4F7A", accent: "#C8331F", discret: "#3F5263" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La bouée : l'anneau rouge, quatre bandes blanches aux points cardinaux, le trou, la corde autour.
    const R = 0.1 * u, cx = X(f, 0.96) - R - 0.01 * u, cy = y1 - R * A(f) - 0.02 * a, r = R * 0.55, b = R * 0.32
    els.push(
      rond("d_corde", f, cx, cy, R * 1.06, { bordure: "discret", epaisseur: 0.003 * u }),
      rond("d_bouee", f, cx, cy, R, { fond: "accent" }),
      D({ id: "d_bande_n", genre: "pastille", x: cx - b / 2, y: cy - R * A(f), w: b, h: (R - r) * A(f), fond: "surface" }),
      D({ id: "d_bande_s", genre: "pastille", x: cx - b / 2, y: cy + r * A(f), w: b, h: (R - r) * A(f), fond: "surface" }),
      D({ id: "d_bande_o", genre: "pastille", x: cx - R, y: cy - (b / 2) * A(f), w: R - r, h: b * A(f), fond: "surface" }),
      D({ id: "d_bande_e", genre: "pastille", x: cx + r, y: cy - (b / 2) * A(f), w: R - r, h: b * A(f), fond: "surface" }),
      rond("d_trou", f, cx, cy, r, { fond: "fond" }),
      rond("d_contour", f, cx, cy, R, { bordure: "accent", epaisseur: 0.003 * u }),
    )
    // Les vagues, au pied à gauche de la bouée.
    for (let k = 0; k < 2; k++) els.push(dessin(`d_vague${k}`, f, X(f, 0.68 - k * 0.02), y1 - (0.02 + k * 0.035) * a, 0.14 * u, "vague:3", "primaire"))
    // En tête, trois fanions de signalisation (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      els.push(D({ id: "d_drisse", genre: "trait", x: X(f, 0.07), y: y0 + 0.02 * a, w: 0.12 * u, h: 0.003 * a, fond: "discret" }))
      for (let k = 0; k < 3; k++) els.push(losange(`d_fanion${k}`, f, X(f, 0.09 + k * 0.04), y0 + 0.032 * a, 0.024 * u, k === 1 ? "primaire" : "accent"))
    }
    return els
  },
}

// ── 235. Volant ──────────────────────────────────────────────────────────────
// La location de voitures : un gris asphalte, un volant à trois branches au pied, la ligne de route, une clé en tête.
const volant: Theme = {
  id: "volant", nom: "Volant", ambiance: "Brut",
  description: "La location de voitures : un gris asphalte, un grand volant à trois branches au pied, les pointillés jaunes de la route dessous, une clé de voiture en tête.",
  pourQui: "Location de voitures et d'utilitaires, chauffeurs privés, transport de personnes, navettes aéroport",
  palette: { fond: "#1B1D21", surface: "#2A2D33", texte: "#F2F2EE", primaire: "#F5C242", accent: "#7FC8E8", discret: "#C2C5CC" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La route : des tirets jaunes au ras du bas.
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_tiret${k}`, genre: "pastille", x: X(f, 0.98) - (k + 1) * 0.08 * u, y: y1 - 0.008 * a, w: 0.05 * u, h: 0.008 * a, fond: "primaire" }))
    // Le volant : la jante épaisse, deux branches horizontales, une branche vers le bas, le moyeu.
    const R = 0.1 * u, cx = X(f, 0.96) - R - 0.02 * u, cy = y1 - R * A(f) - 0.04 * a, e = 0.018 * u
    els.push(
      D({ id: "d_branche_h", genre: "pastille", x: cx - R, y: cy - (e / 2) * A(f), w: 2 * R, h: e * A(f), fond: "discret" }),
      D({ id: "d_branche_b", genre: "pastille", x: cx - e / 2, y: cy, w: e, h: R * A(f), fond: "discret" }),
      rond("d_jante", f, cx, cy, R, { bordure: "discret", epaisseur: e }),
      rond("d_moyeu", f, cx, cy, R * 0.3, { fond: "surface", bordure: "discret", epaisseur: 0.004 * u }),
      rond("d_logo", f, cx, cy, R * 0.1, { fond: "primaire" }),
    )
    // En tête, une clé de voiture : la télécommande et sa lame (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(
        D({ id: "d_telecommande", genre: "pastille", x: kx, y: y0 + 0.02 * a, w: 0.03 * u, h: 0.045 * a, fond: "surface", rayon: 0.01 * u }),
        rond("d_bouton", f, kx + 0.015 * u, y0 + 0.035 * a, 0.006 * u, { fond: "accent" }),
        D({ id: "d_lame", genre: "pastille", x: kx + 0.03 * u, y: y0 + 0.036 * a, w: 0.045 * u, h: 0.008 * a, fond: "discret" }),
      )
    }
    return els
  },
}

// ── 236. Trottinette ─────────────────────────────────────────────────────────
// Les trottinettes électriques : un lilas clair, une trottinette au pied, des éclairs de recharge en tête.
const trottinette: Theme = {
  id: "trottinette", nom: "Trottinette", ambiance: "Minimal",
  description: "La mobilité électrique : un lilas clair, une trottinette élancée au pied avec son plateau, sa colonne et ses deux roues, trois éclairs en tête.",
  pourQui: "Location et vente de trottinettes et de scooters électriques, gyropodes, ateliers de réparation de mobilité douce",
  palette: { fond: "#F3EEFB", surface: "#FFFFFF", texte: "#1E1830", primaire: "#5B3FB0", accent: "#0F7A5A", discret: "#4D4760" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les roues, le plateau entre elles, la colonne penchée vers l'avant (à gauche), le guidon.
    const r = 0.03 * u, xA = X(f, 0.66), xR = X(f, 0.93), yR = y1 - r * A(f)
    els.push(
      D({ id: "d_plateau", genre: "pastille", x: xA, y: yR - 0.022 * a, w: xR - xA, h: 0.016 * a, fond: "primaire", rayon: 0.006 * u }),
      D({ id: "d_colonne", genre: "pastille", x: xA - 0.004 * u, y: y1 - 0.26 * a, w: 0.009 * u, h: 0.24 * a, fond: "discret", rotation: -8 }),
      D({ id: "d_guidon", genre: "pastille", x: xA - 0.05 * u, y: y1 - 0.265 * a, w: 0.07 * u, h: 0.01 * a, fond: "texte", rayon: 0.005 * u }),
    )
    for (const [k, x] of [xA, xR].entries()) els.push(
      rond(`d_roue${k}`, f, x, yR, r, { fond: "texte" }),
      rond(`d_jante${k}`, f, x, yR, r * 0.4, { fond: "surface" }),
    )
    // En tête, trois éclairs (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(dessin(`d_eclair${k}`, f, X(f, 0.075 + k * 0.035), y0 + (0.04 - (k % 2) * 0.014) * a, (0.032 - (k % 2) * 0.01) * u, "forme:etincelle", k === 1 ? "accent" : "primaire"))
    }
    return els
  },
}

// ── 237. Colis ───────────────────────────────────────────────────────────────
// Le point relais : un jaune abricot, un colis scotché et son étiquette à code-barres au pied, un repère en tête.
const colis: Theme = {
  id: "colis", nom: "Colis", ambiance: "Brut",
  description: "Le point relais : un jaune abricot, un colis scotché en croix avec son étiquette et son code-barres au pied, un repère de carte en tête.",
  pourQui: "Points relais, envois de colis, consignes, boutiques de proximité qui retirent et expédient, coursiers",
  palette: { fond: "#FFEFD2", surface: "#FFFFFF", texte: "#2B1F10", primaire: "#A3480E", accent: "#1F4F99", discret: "#5A4630" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le colis : la boîte, deux bandes d'adhésif en croix, l'étiquette blanche et son code-barres.
    const w = 0.2 * u, h = 0.16 * a, x = X(f, 0.96) - w, y = y1 - h
    els.push(
      D({ id: "d_boite", genre: "pastille", x, y, w, h, fond: "primaire", opacite: 0.85, rayon: 0.004 * u }),
      D({ id: "d_adhesif_v", genre: "pastille", x: x + w * 0.46, y, w: w * 0.08, h, fond: "fond", opacite: 0.6 }),
      D({ id: "d_adhesif_h", genre: "pastille", x, y: y + h * 0.42, w, h: h * 0.12, fond: "fond", opacite: 0.6 }),
      D({ id: "d_etiquette_colis", genre: "pastille", x: x + w * 0.08, y: y + h * 0.62, w: w * 0.36, h: h * 0.3, fond: "surface", rayon: 0.003 * u }),
    )
    const largeurs = [2, 1, 3, 1, 2, 1, 1, 3, 2]
    let bx = x + w * 0.11
    largeurs.forEach((l, k) => { els.push(D({ id: `d_barre${k}`, genre: "trait", x: bx, y: y + h * 0.68, w: l * 0.0018 * u, h: h * 0.18, fond: "texte" })); bx += (l + 1.6) * 0.0018 * u })
    // En tête, un repère de carte (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, px = X(f, 0.09), py = y0 + 0.035 * a, r = 0.018 * u
      els.push(
        losange("d_pointe_repere", f, px, py + r * 0.9 * A(f), r * 1.4, "accent"),
        rond("d_repere", f, px, py, r, { fond: "accent" }),
        rond("d_repere_creux", f, px, py, r * 0.4, { fond: "fond" }),
      )
    }
    return els
  },
}

// ── 238. Maillot ─────────────────────────────────────────────────────────────
// Le flocage : un rouge de club, un maillot floqué d'une étoile au pied, trois étoiles de champion en tête.
const maillot: Theme = {
  id: "maillot", nom: "Maillot", ambiance: "Festif",
  description: "Le flocage : un rouge de club profond, un maillot crème floqué d'une étoile dorée au pied, trois étoiles de champion en tête.",
  pourQui: "Flocage et marquage textile, t-shirts personnalisés, équipements de clubs, broderie à la demande",
  palette: { fond: "#7A1E2B", surface: "#8E2635", texte: "#FFF5EE", primaire: "#FFD166", accent: "#9FD8F5", discret: "#F1C9C9" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le maillot : deux manches penchées, le corps, l'encolure (un rond du fond), l'étoile floquée.
    const w = 0.16 * u, h = 0.2 * a, cx = X(f, 0.84), y = y1 - h
    els.push(
      D({ id: "d_manche_g", genre: "pastille", x: cx - w / 2 - 0.045 * u, y: y + 0.005 * a, w: 0.07 * u, h: 0.07 * a, fond: "texte", rayon: 0.008 * u, rotation: 28 }),
      D({ id: "d_manche_d", genre: "pastille", x: cx + w / 2 - 0.025 * u, y: y + 0.005 * a, w: 0.07 * u, h: 0.07 * a, fond: "texte", rayon: 0.008 * u, rotation: -28 }),
      D({ id: "d_corps_maillot", genre: "pastille", x: cx - w / 2, y, w, h, fond: "texte", rayon: 0.01 * u }),
      rond("d_encolure", f, cx, y, 0.03 * u, { fond: "fond" }),
      dessin("d_flocage", f, cx, y + h * 0.5, 0.07 * u, "forme:etincelle", "accent"),
      D({ id: "d_lisere", genre: "pastille", x: cx - w / 2, y: y1 - 0.014 * a, w, h: 0.014 * a, fond: "primaire" }),
    )
    // En tête, trois étoiles de champion (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(dessin(`d_champion${k}`, f, X(f, 0.075 + k * 0.035), y0 + 0.035 * a, 0.026 * u, "picto:etoile", "primaire"))
    }
    return els
  },
}

// ── 239. Borne ───────────────────────────────────────────────────────────────
// La recharge électrique : un vert d'eau, une borne et son câble branché au pied, une prise en tête.
const borne: Theme = {
  id: "borne", nom: "Borne", ambiance: "Minimal",
  description: "La recharge électrique : un vert d'eau, une borne de recharge avec son écran et son éclair au pied, le câble qui serpente jusqu'à la prise, une fiche en tête.",
  pourQui: "Bornes de recharge, installateurs de recharge électrique, véhicules électriques, parkings équipés",
  palette: { fond: "#E6F4EC", surface: "#FFFFFF", texte: "#10291C", primaire: "#11734A", accent: "#B8461F", discret: "#42584B" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La borne : un pilier arrondi, son écran clair et son éclair, le socle.
    const w = 0.08 * u, h = 0.26 * a, x = X(f, 0.95) - w, y = y1 - h
    els.push(
      D({ id: "d_pilier", genre: "pastille", x, y, w, h, fond: "primaire", rayon: 0.012 * u }),
      D({ id: "d_ecran_borne", genre: "pastille", x: x + w * 0.18, y: y + h * 0.12, w: w * 0.64, h: h * 0.22, fond: "surface", rayon: 0.004 * u }),
      dessin("d_eclair_borne", f, x + w / 2, y + h * 0.23, w * 0.4, "forme:etincelle", "accent"),
      D({ id: "d_socle", genre: "pastille", x: x - 0.01 * u, y: y1 - 0.01 * a, w: w + 0.02 * u, h: 0.01 * a, fond: "discret" }),
    )
    // Le câble : il descend du flanc de la borne, file au sol vers la gauche, remonte jusqu'à la fiche.
    const xc = X(f, 0.64)
    els.push(
      D({ id: "d_cable_v", genre: "trait", x: x - 0.005 * u, y: y + h * 0.45, w: 0.005 * u, h: h * 0.5, fond: "texte" }),
      D({ id: "d_cable_h", genre: "trait", x: xc, y: y1 - 0.03 * a, w: x - xc, h: 0.005 * a, fond: "texte" }),
      D({ id: "d_cable_m", genre: "trait", x: xc, y: y1 - 0.08 * a, w: 0.005 * u, h: 0.055 * a, fond: "texte" }),
      D({ id: "d_fiche", genre: "pastille", x: xc - 0.012 * u, y: y1 - 0.11 * a, w: 0.03 * u, h: 0.035 * a, fond: "accent", rayon: 0.006 * u }),
    )
    // En tête, une fiche et ses deux broches (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, px = X(f, 0.075)
      els.push(
        D({ id: "d_broche0", genre: "trait", x: px + 0.008 * u, y: y0 + 0.012 * a, w: 0.004 * u, h: 0.018 * a, fond: "discret" }),
        D({ id: "d_broche1", genre: "trait", x: px + 0.022 * u, y: y0 + 0.012 * a, w: 0.004 * u, h: 0.018 * a, fond: "discret" }),
        D({ id: "d_prise", genre: "pastille", x: px, y: y0 + 0.028 * a, w: 0.034 * u, h: 0.03 * a, fond: "primaire", rayon: 0.008 * u }),
      )
    }
    return els
  },
}

// ── 240. Barrière ────────────────────────────────────────────────────────────
// Le parking : un bleu de signalisation, la barrière levante rayée et le grand « P » au pied, un ticket en tête.
const barriere: Theme = {
  id: "barriere", nom: "Barrière", ambiance: "Brut",
  description: "Le parking : un bleu de signalisation franc, la barrière levante rayée rouge et blanc et le panneau « P » au pied, un ticket en tête.",
  pourQui: "Parkings et stationnements, garages souterrains, places à louer, gestionnaires de parcs de stationnement",
  palette: { fond: "#1F4E9C", surface: "#2A5DB0", texte: "#FFFFFF", primaire: "#FFD34D", accent: "#FFD0C9", discret: "#D6E0F2" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le panneau « P » : un carré blanc arrondi ; la haste du P et sa boucle (un anneau dont la plaque blanche cache la
    // moitié gauche), en bleu.
    const s = 0.1 * u, sx = X(f, 0.96) - s, sy = y1 - 0.22 * a, sh = s * A(f)
    const hx = sx + s * 0.3, r = s * 0.2, bx = hx + 0.012 * u, by = sy + sh * 0.2 + r * A(f)
    els.push(
      D({ id: "d_mat", genre: "trait", x: sx + s / 2 - 0.004 * u, y: sy + sh, w: 0.008 * u, h: y1 - sy - sh, fond: "discret" }),
      D({ id: "d_panneau", genre: "pastille", x: sx, y: sy, w: s, h: sh, fond: "texte", rayon: 0.012 * u }),
      rond("d_boucle", f, bx, by, r, { bordure: "fond", epaisseur: 0.014 * u }),
      D({ id: "d_boucle_cache", genre: "pastille", x: bx - r - 0.008 * u, y: by - r * A(f) - 0.004 * a, w: r + 0.008 * u, h: 2 * r * A(f) + 0.008 * a, fond: "texte" }),
      D({ id: "d_haste", genre: "pastille", x: hx, y: sy + sh * 0.2, w: 0.016 * u, h: sh * 0.6, fond: "fond" }),
      D({ id: "d_boucle_h", genre: "pastille", x: hx, y: sy + sh * 0.2, w: bx - hx, h: 0.014 * u * A(f), fond: "fond" }),
      D({ id: "d_boucle_b", genre: "pastille", x: hx, y: by + r * A(f) - 0.014 * u * A(f), w: bx - hx, h: 0.014 * u * A(f), fond: "fond" }),
    )
    // La barrière : le fût, le bras rayé, un peu levé.
    const fx = X(f, 0.7)
    els.push(D({ id: "d_fut", genre: "pastille", x: fx, y: y1 - 0.1 * a, w: 0.04 * u, h: 0.1 * a, fond: "discret", rayon: 0.004 * u }))
    const lb = 0.2 * u, yb = y1 - 0.09 * a
    els.push(D({ id: "d_bras", genre: "pastille", x: fx + 0.02 * u, y: yb, w: lb, h: 0.016 * a, fond: "texte", rotation: -8 }))
    // Chaque raie suit la pente du bras (tan 8° = 0,1405, écrite) autour de son milieu.
    const xm = fx + 0.02 * u + lb / 2
    for (let k = 0; k < 4; k++) {
      const xs = fx + 0.045 * u + k * 0.045 * u
      els.push(D({ id: `d_raie${k}`, genre: "pastille", x: xs, y: yb - (xs + 0.011 * u - xm) * 0.1405 * A(f), w: 0.022 * u, h: 0.016 * a, fond: "accent", rotation: -8 }))
    }
    // En tête, un ticket de parking à encoche (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.07)
      els.push(
        D({ id: "d_ticket", genre: "pastille", x: tx, y: y0 + 0.02 * a, w: 0.07 * u, h: 0.035 * a, fond: "primaire", rayon: 0.004 * u }),
        rond("d_encoche", f, tx + 0.07 * u, y0 + 0.0375 * a, 0.008 * u, { fond: "fond" }),
      )
    }
    return els
  },
}

export const THEMES_EN_ROUTE: readonly Theme[] = [couchette, bouee, volant, trottinette, colis, maillot, borne, barriere]
