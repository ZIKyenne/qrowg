// themesDepannage.ts — la collection « Dépannage » : huit styles pour les réparateurs du quotidien (v802).
//
// Le réparateur de téléphones, le dépanneur informatique, la boutique d'encre, l'antenniste, la retoucherie
// express, le coutelier affûteur, l'éclairagiste, le robinetier. Mêmes règles que themes.ts : contrastes vérifiés
// par le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ;
// aucun sinus ni cosinus. Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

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

const POLICES = { titre: "archivo", corps: "dmsans", accent: "cormorant-i" } as const
const POLICES_FINES = { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" } as const

// ── 337. Coque ───────────────────────────────────────────────────────────────
// Le réparateur de téléphones : un gris menthe, un téléphone à l'écran fêlé au pied, un tournevis de précision à côté.
const coque: Theme = {
  id: "coque", nom: "Coque", ambiance: "Minimal",
  description: "Le réparateur de téléphones : un gris menthe clair, un smartphone debout au pied, son écran fêlé en étoile et sa caméra ronde, un tournevis de précision couché à côté, un petit téléphone en tête.",
  pourQui: "Réparateurs de smartphones, changements d'écran et de batterie, boutiques de téléphonie, accessoires mobiles",
  palette: { fond: "#EDF3F1", surface: "#FFFFFF", texte: "#14231F", primaire: "#1F5A6E", accent: "#8A3B2A", discret: "#4D5C58" },
  polices: POLICES,
  textes: textesDe("accent", 0.1, 0.06, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le téléphone : la coque, l'écran, la caméra, la fêlure en trois traits.
    const tx = xD - 0.09 * u, ty = y1 - 0.2 * a
    els.push(
      D({ id: "d_coque", genre: "pastille", x: tx, y: ty, w: 0.09 * u, h: 0.18 * a, fond: "primaire", rayon: 0.014 * u }),
      D({ id: "d_ecran", genre: "pastille", x: tx + 0.008 * u, y: ty + 0.016 * a, w: 0.074 * u, h: 0.148 * a, fond: "surface", rayon: 0.006 * u }),
      rond("d_camera", f, tx + 0.045 * u, ty + 0.008 * a, 0.003 * u, { fond: "surface" }),
      D({ id: "d_felure0", genre: "trait", x: tx + 0.03 * u, y: ty + 0.07 * a, w: 0.04 * u, h: 0.0025 * a, fond: "accent", rotation: 35 }),
      D({ id: "d_felure1", genre: "trait", x: tx + 0.024 * u, y: ty + 0.08 * a, w: 0.036 * u, h: 0.0025 * a, fond: "accent", rotation: -30 }),
      D({ id: "d_felure2", genre: "trait", x: tx + 0.036 * u, y: ty + 0.06 * a, w: 0.026 * u, h: 0.0025 * a, fond: "accent", rotation: 80 }),
    )
    // Le tournevis couché : le manche strié, la tige, la pointe.
    const vx = xD - 0.27 * u, vy = y1 - 0.03 * a
    els.push(
      D({ id: "d_manche_tournevis", genre: "pastille", x: vx, y: vy, w: 0.07 * u, h: 0.022 * a, fond: "accent", rayon: 0.008 * u }),
      D({ id: "d_strie0", genre: "trait", x: vx + 0.02 * u, y: vy + 0.01 * a, w: 0.03 * u, h: 0.002 * a, fond: "surface", opacite: 0.7 }),
      D({ id: "d_tige_tournevis", genre: "pastille", x: vx + 0.07 * u, y: vy + 0.008 * a, w: 0.08 * u, h: 0.006 * a, fond: "discret", rayon: 0.002 * u }),
    )
    // En tête, un petit téléphone (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      els.push(
        D({ id: "d_tel_tete", genre: "pastille", x: kx, y: ky, w: 0.024 * u, h: 0.044 * a, fond: "primaire", rayon: 0.005 * u }),
        D({ id: "d_tel_ecran", genre: "pastille", x: kx + 0.004 * u, y: ky + 0.006 * a, w: 0.016 * u, h: 0.03 * a, fond: "fond", rayon: 0.002 * u }),
      )
    }
    return els
  },
}

// ── 338. Clavier ─────────────────────────────────────────────────────────────
// Le dépanneur informatique : un gris bleuté, un ordinateur portable ouvert au pied, ses touches en rangées, une souris à côté.
const clavier: Theme = {
  id: "clavier", nom: "Clavier", ambiance: "Minimal",
  description: "Le dépanneur informatique : un gris bleuté, un ordinateur portable ouvert au pied, son écran bleu nuit à la barre de progression orange, ses touches en deux rangées, une souris à fil à côté, une souris en tête.",
  pourQui: "Dépannage informatique à domicile, réparation d'ordinateurs, maintenance de PC portables, assistance aux particuliers",
  palette: { fond: "#ECEFF5", surface: "#FFFFFF", texte: "#151B2B", primaire: "#24386E", accent: "#9A4A12", discret: "#4F5568" },
  polices: POLICES,
  textes: textesDe("accent", 0.1, 0.06, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le portable : l'écran, sa barre de progression, le socle et ses touches.
    const lx = xD - 0.2 * u, ly = y1 - 0.16 * a
    els.push(
      D({ id: "d_ecran_portable", genre: "pastille", x: lx + 0.02 * u, y: ly, w: 0.16 * u, h: 0.1 * a, fond: "primaire", rayon: 0.006 * u }),
      D({ id: "d_barre_vide", genre: "pastille", x: lx + 0.05 * u, y: ly + 0.05 * a, w: 0.1 * u, h: 0.008 * a, fond: "surface", opacite: 0.35, rayon: 0.004 * u }),
      D({ id: "d_barre_pleine", genre: "pastille", x: lx + 0.05 * u, y: ly + 0.05 * a, w: 0.064 * u, h: 0.008 * a, fond: "accent", rayon: 0.004 * u }),
      D({ id: "d_socle", genre: "pastille", x: lx, y: ly + 0.1 * a, w: 0.2 * u, h: 0.05 * a, fond: "discret", rayon: 0.006 * u }),
    )
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) {
      els.push(D({ id: `d_touche${r}_${k}`, genre: "pastille", x: lx + 0.022 * u + k * 0.027 * u, y: ly + 0.108 * a + r * 0.018 * a, w: 0.018 * u, h: 0.012 * a, fond: "surface", opacite: 0.85, rayon: 0.002 * u }))
    }
    // La souris à côté, son fil.
    const sx = xD - 0.27 * u
    els.push(
      D({ id: "d_souris", genre: "pastille", x: sx, y: y1 - 0.06 * a, w: 0.034 * u, h: 0.05 * a, fond: "primaire", rayon: 0.017 * u }),
      D({ id: "d_molette", genre: "pastille", x: sx + 0.015 * u, y: y1 - 0.052 * a, w: 0.004 * u, h: 0.012 * a, fond: "surface", rayon: 0.002 * u }),
      D({ id: "d_fil_souris", genre: "trait", x: sx + 0.017 * u, y: y1 - 0.075 * a, w: 0.03 * u, h: 0.002 * a, fond: "discret", rotation: -60 }),
    )
    // En tête, une souris (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      els.push(
        D({ id: "d_souris_tete", genre: "pastille", x: kx, y: ky, w: 0.024 * u, h: 0.036 * a, fond: "primaire", rayon: 0.012 * u }),
        D({ id: "d_molette_tete", genre: "pastille", x: kx + 0.01 * u, y: ky + 0.006 * a, w: 0.004 * u, h: 0.01 * a, fond: "fond", rayon: 0.002 * u }),
      )
    }
    return els
  },
}

// ── 339. Cartouche ───────────────────────────────────────────────────────────
// La boutique d'encre : un papier blanc cassé, trois gouttes cyan, magenta et noire au pied, une cartouche à étiquette à côté.
const cartouche: Theme = {
  id: "cartouche", nom: "Cartouche", ambiance: "Rétro",
  description: "La boutique d'encre : un papier blanc cassé, trois grosses gouttes d'encre au pied, bleu pétrole, framboise et noire, une cartouche d'imprimante à étiquette rayée à côté, une goutte en tête.",
  pourQui: "Boutiques d'encre et de toner, recharges de cartouches, fournitures de bureau, papeteries de quartier",
  palette: { fond: "#F5F2EA", surface: "#FFFFFF", texte: "#1C1A17", primaire: "#14637A", accent: "#A3285E", discret: "#57524A" },
  polices: POLICES,
  textes: textesDe("accent", 0.1, 0.06, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Trois gouttes : un disque et sa pointe en losange.
    for (const [k, [dx, r, coul]] of ([[0.04, 0.024, "texte"], [0.1, 0.02, "accent"], [0.155, 0.017, "primaire"]] as const).entries()) {
      const cx = xD - dx * u, cy = y1 - r * a - 0.01 * a
      els.push(losange(`d_pointe${k}`, f, cx, cy - r * 0.9 * a, r * 1.4 * u, coul), rond(`d_goutte${k}`, f, cx, cy, r * u, { fond: coul }))
    }
    // La cartouche : le boîtier, l'étiquette rayée, la buse.
    const cx = xD - 0.27 * u, cy = y1 - 0.11 * a
    els.push(
      D({ id: "d_boitier", genre: "pastille", x: cx, y: cy, w: 0.07 * u, h: 0.1 * a, fond: "discret", rayon: 0.006 * u }),
      D({ id: "d_etiquette", genre: "pastille", x: cx + 0.008 * u, y: cy + 0.02 * a, w: 0.054 * u, h: 0.04 * a, fond: "surface", rayon: 0.003 * u }),
      D({ id: "d_raie0", genre: "pastille", x: cx + 0.014 * u, y: cy + 0.028 * a, w: 0.042 * u, h: 0.006 * a, fond: "primaire" }),
      D({ id: "d_raie1", genre: "pastille", x: cx + 0.014 * u, y: cy + 0.046 * a, w: 0.03 * u, h: 0.006 * a, fond: "accent" }),
      D({ id: "d_buse", genre: "pastille", x: cx + 0.025 * u, y: cy + 0.1 * a, w: 0.02 * u, h: 0.008 * a, fond: "texte", rayon: 0.002 * u }),
    )
    // En tête, une goutte (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(losange("d_pointe_tete", f, kx, ky - 0.012 * a, 0.018 * u, "primaire"), rond("d_goutte_tete", f, kx, ky, 0.013 * u, { fond: "primaire" }))
    }
    return els
  },
}

// ── 340. Antenne ─────────────────────────────────────────────────────────────
// L'antenniste : un bleu de nuit, une parabole et une antenne râteau sur leur mât au pied, des barres de signal en tête.
const antenne: Theme = {
  id: "antenne", nom: "Antenne", ambiance: "Brut",
  description: "L'antenniste : un bleu de nuit, une antenne râteau à quatre brins sur son mât au pied, une parabole claire à côté avec son bras et sa tête, quatre barres de signal dorées en tête.",
  pourQui: "Antennistes, installateurs de paraboles et de satellites, réception TV, alarmes et interphones",
  palette: { fond: "#121D2B", surface: "#1C2A3C", texte: "#EEF2F7", primaire: "#F0B84E", accent: "#9FD0E8", discret: "#B3BFCE" },
  polices: POLICES,
  textes: textesDe("primaire", 0.1, 0.06, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // L'antenne râteau : le mât, la flèche, quatre brins qui raccourcissent.
    const mx = xD - 0.05 * u
    els.push(
      D({ id: "d_mat", genre: "pastille", x: mx, y: y1 - 0.24 * a, w: 0.006 * u, h: 0.24 * a, fond: "discret" }),
      D({ id: "d_fleche", genre: "pastille", x: mx - 0.06 * u, y: y1 - 0.2 * a, w: 0.09 * u, h: 0.005 * a, fond: "discret" }),
    )
    for (let k = 0; k < 4; k++) {
      const h = (0.08 - k * 0.014) * a
      els.push(D({ id: `d_brin${k}`, genre: "pastille", x: mx - 0.056 * u + k * 0.024 * u, y: y1 - 0.2 * a - h / 2, w: 0.004 * u, h, fond: "primaire" }))
    }
    // La parabole : l'assiette, son creux, le bras, la tête.
    const px = xD - 0.2 * u, py = y1 - 0.07 * a
    els.push(
      rond("d_parabole", f, px, py, 0.055 * u, { fond: "accent", opacite: 0.85 }),
      rond("d_creux", f, px + 0.008 * u, py - 0.006 * a, 0.04 * u, { fond: "surface", opacite: 0.5 }),
      D({ id: "d_bras", genre: "trait", x: px, y: py, w: 0.07 * u, h: 0.004 * a, fond: "discret", rotation: -35 }),
      rond("d_tete_lnb", f, px + 0.058 * u, py - 0.04 * a, 0.008 * u, { fond: "primaire" }),
      D({ id: "d_pied_parabole", genre: "pastille", x: px - 0.004 * u, y: py + 0.04 * a, w: 0.008 * u, h: 0.03 * a, fond: "discret" }),
    )
    // En tête, quatre barres de signal (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.06 * a
      for (let k = 0; k < 4; k++) {
        const h = (0.012 + k * 0.01) * a
        els.push(D({ id: `d_signal${k}`, genre: "pastille", x: kx + k * 0.016 * u, y: ky - h, w: 0.01 * u, h, fond: "primaire", rayon: 0.002 * u }))
      }
    }
    return els
  },
}

// ── 341. Aiguille ────────────────────────────────────────────────────────────
// La retoucherie express : un rose poudre, une bobine de fil et une aiguille enfilée au pied, des ciseaux à côté, un bouton en tête.
const aiguille: Theme = {
  id: "aiguille", nom: "Aiguille", ambiance: "Élégant",
  description: "La retoucherie express : un rose poudre, une bobine de fil framboise au pied et une aiguille enfilée plantée à côté, des ciseaux ouverts aux anneaux ronds, un bouton à quatre trous en tête.",
  pourQui: "Retoucheries express, ourlets et ajustements, couturières de quartier, réparation de vêtements",
  palette: { fond: "#FBF1EE", surface: "#FFFFFF", texte: "#2A1719", primaire: "#9C2F48", accent: "#2E5D6A", discret: "#5E474A" },
  polices: POLICES_FINES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La bobine : deux joues, le fil enroulé et ses tours.
    const bx = xD - 0.1 * u, by = y1 - 0.13 * a
    els.push(
      D({ id: "d_joue_haut", genre: "pastille", x: bx, y: by, w: 0.08 * u, h: 0.014 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_fil_bobine", genre: "pastille", x: bx + 0.008 * u, y: by + 0.014 * a, w: 0.064 * u, h: 0.09 * a, fond: "primaire" }),
      D({ id: "d_joue_bas", genre: "pastille", x: bx, y: by + 0.104 * a, w: 0.08 * u, h: 0.014 * a, fond: "discret", rayon: 0.004 * u }),
    )
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_tour${k}`, genre: "trait", x: bx + 0.008 * u, y: by + 0.03 * a + k * 0.02 * a, w: 0.064 * u, h: 0.002 * a, fond: "surface", opacite: 0.45 }))
    // L'aiguille enfilée, plantée en biais devant la bobine, son fil qui retombe.
    els.push(
      D({ id: "d_aiguille", genre: "pastille", x: xD - 0.03 * u, y: y1 - 0.15 * a, w: 0.004 * u, h: 0.12 * a, fond: "texte", rayon: 0.002 * u, rotation: 18 }),
      D({ id: "d_fil_libre", genre: "trait", x: xD - 0.06 * u, y: y1 - 0.12 * a, w: 0.05 * u, h: 0.002 * a, fond: "primaire", rotation: -50 }),
    )
    // Les ciseaux ouverts : deux anneaux, deux lames croisées.
    const cx = xD - 0.25 * u, cy = y1 - 0.03 * a
    els.push(
      D({ id: "d_lame0", genre: "pastille", x: cx, y: cy - 0.05 * a, w: 0.08 * u, h: 0.007 * a, fond: "discret", rayon: 0.003 * u, rotation: -14 }),
      D({ id: "d_lame1", genre: "pastille", x: cx, y: cy - 0.05 * a, w: 0.08 * u, h: 0.007 * a, fond: "discret", rayon: 0.003 * u, rotation: 14 }),
      rond("d_anneau0", f, cx - 0.004 * u, cy - 0.07 * a, 0.013 * u, { fond: "accent" }),
      rond("d_anneau1", f, cx - 0.004 * u, cy - 0.03 * a, 0.013 * u, { fond: "accent" }),
      rond("d_trou_anneau0", f, cx - 0.004 * u, cy - 0.07 * a, 0.006 * u, { fond: "fond" }),
      rond("d_trou_anneau1", f, cx - 0.004 * u, cy - 0.03 * a, 0.006 * u, { fond: "fond" }),
    )
    // En tête, un bouton à quatre trous (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(rond("d_bouton_tete", f, kx, ky, 0.02 * u, { fond: "primaire" }))
      for (const [k, [dx, dy]] of ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).entries()) {
        els.push(rond(`d_trou_bouton${k}`, f, kx + dx * 0.006 * u, ky + dy * 0.006 * a, 0.0028 * u, { fond: "fond" }))
      }
    }
    return els
  },
}

// ── 342. Lame ────────────────────────────────────────────────────────────────
// Le coutelier affûteur : un gris acier, un couteau de chef couché au pied sur sa pierre à aiguiser, des étincelles, un petit couteau en tête.
const lame: Theme = {
  id: "lame", nom: "Lame", ambiance: "Brut",
  description: "Le coutelier affûteur : un gris acier sombre, un couteau de chef couché au pied, sa lame claire et son manche bois à trois rivets, posé sur une pierre à aiguiser cuivrée, trois étincelles dorées, un petit couteau en tête.",
  pourQui: "Couteliers, affûteurs et aiguiseurs, rémouleurs ambulants, coutellerie et arts de la table",
  palette: { fond: "#1C2125", surface: "#2A2E32", texte: "#F1F1EE", primaire: "#E2A65A", accent: "#C9D3DA", discret: "#B4B8BB" },
  polices: POLICES,
  textes: textesDe("primaire", 0.1, 0.06, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La pierre à aiguiser, au pied.
    els.push(D({ id: "d_pierre", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.03 * a, w: 0.3 * u, h: 0.03 * a, fond: "primaire", opacite: 0.75, rayon: 0.004 * u }))
    // Le couteau : la lame (pastille arrondie côté pointe), le dos, le manche et ses rivets.
    const kx = xD - 0.29 * u, ky = y1 - 0.075 * a
    els.push(
      D({ id: "d_lame", genre: "pastille", x: kx, y: ky, w: 0.19 * u, h: 0.04 * a, fond: "accent", rayon: 0.02 * u }),
      D({ id: "d_dos_lame", genre: "pastille", x: kx + 0.02 * u, y: ky, w: 0.17 * u, h: 0.01 * a, fond: "accent" }),
      D({ id: "d_fil_lame", genre: "trait", x: kx + 0.03 * u, y: ky + 0.032 * a, w: 0.15 * u, h: 0.002 * a, fond: "surface", opacite: 0.6 }),
      D({ id: "d_mitre", genre: "pastille", x: kx + 0.19 * u, y: ky - 0.002 * a, w: 0.01 * u, h: 0.034 * a, fond: "discret" }),
      D({ id: "d_manche_couteau", genre: "pastille", x: kx + 0.2 * u, y: ky + 0.002 * a, w: 0.085 * u, h: 0.028 * a, fond: "primaire", rayon: 0.008 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(rond(`d_rivet${k}`, f, kx + 0.218 * u + k * 0.025 * u, ky + 0.016 * a, 0.0035 * u, { fond: "fond" }))
    // Trois étincelles au-dessus de la pointe.
    for (const [k, [dx, dy, s]] of ([[0.02, 0.09, 0.012], [0.05, 0.12, 0.009], [0.0, 0.13, 0.007]] as const).entries()) {
      els.push(losange(`d_etincelle${k}`, f, kx + dx * u, y1 - dy * a, s * u, "primaire"))
    }
    // En tête, un petit couteau (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.08), ty = y0 + 0.04 * a
      els.push(
        D({ id: "d_lame_tete", genre: "pastille", x: tx, y: ty, w: 0.04 * u, h: 0.012 * a, fond: "accent", rayon: 0.006 * u }),
        D({ id: "d_manche_tete", genre: "pastille", x: tx + 0.04 * u, y: ty + 0.001 * a, w: 0.022 * u, h: 0.01 * a, fond: "primaire", rayon: 0.003 * u }),
      )
    }
    return els
  },
}

// ── 343. Ampoule ─────────────────────────────────────────────────────────────
// L'éclairagiste : un jaune paille, une ampoule allumée au pied avec son culot vissé, un interrupteur à côté, une petite ampoule en tête.
const ampoule: Theme = {
  id: "ampoule", nom: "Ampoule", ambiance: "Rétro",
  description: "L'éclairagiste : un jaune paille, une grosse ampoule suspendue au pied dans son halo, son filament et son culot vissé à trois bagues, un interrupteur à bascule à côté sur sa plaque, une petite ampoule en tête.",
  pourQui: "Éclairagistes, domotique et maison connectée, éclairage LED, magasins d'ampoules",
  palette: { fond: "#FBF4DF", surface: "#FFFFFF", texte: "#231D0C", primaire: "#2C4A6E", accent: "#8E5A0A", discret: "#5A5340" },
  polices: POLICES,
  textes: textesDe("accent", 0.1, 0.06, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // L'ampoule : le halo, le globe, le filament, le culot et ses bagues.
    const gx = xD - 0.07 * u, gy = y1 - 0.13 * a
    els.push(
      rond("d_halo", f, gx, gy, 0.065 * u, { fond: "surface", opacite: 0.8 }),
      rond("d_globe", f, gx, gy, 0.045 * u, { fond: "accent", opacite: 0.35 }),
      D({ id: "d_filament", genre: "pastille", x: gx - 0.014 * u, y: gy - 0.004 * a, w: 0.028 * u, h: 0.008 * a, fond: "accent", rayon: 0.004 * u }),
      D({ id: "d_col", genre: "pastille", x: gx - 0.022 * u, y: gy + 0.04 * a, w: 0.044 * u, h: 0.02 * a, fond: "accent", opacite: 0.35 }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_bague${k}`, genre: "pastille", x: gx - 0.02 * u, y: gy + 0.062 * a + k * 0.014 * a, w: 0.04 * u, h: 0.01 * a, fond: "discret", rayon: 0.003 * u }))
    els.push(D({ id: "d_plot", genre: "pastille", x: gx - 0.008 * u, y: gy + 0.104 * a, w: 0.016 * u, h: 0.008 * a, fond: "texte", rayon: 0.004 * u }))
    // L'interrupteur : la plaque, la bascule.
    const ix = xD - 0.25 * u, iy = y1 - 0.09 * a
    els.push(
      D({ id: "d_plaque", genre: "pastille", x: ix, y: iy, w: 0.07 * u, h: 0.09 * a, fond: "surface", rayon: 0.01 * u }),
      D({ id: "d_bascule", genre: "pastille", x: ix + 0.022 * u, y: iy + 0.02 * a, w: 0.026 * u, h: 0.05 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_repere", genre: "pastille", x: ix + 0.031 * u, y: iy + 0.028 * a, w: 0.008 * u, h: 0.006 * a, fond: "surface", rayon: 0.002 * u }),
    )
    // En tête, une petite ampoule (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        rond("d_globe_tete", f, kx, ky, 0.016 * u, { fond: "accent" }),
        D({ id: "d_culot_tete", genre: "pastille", x: kx - 0.008 * u, y: ky + 0.014 * a, w: 0.016 * u, h: 0.014 * a, fond: "primaire", rayon: 0.003 * u }),
      )
    }
    return els
  },
}

// ── 344. Robinet ─────────────────────────────────────────────────────────────
// Le robinetier : un bleu d'eau pâle, un robinet col de cygne au pied, trois gouttes qui tombent dans une vasque, une goutte en tête.
const robinet: Theme = {
  id: "robinet", nom: "Robinet", ambiance: "Minimal",
  description: "Le robinetier : un bleu d'eau pâle, un robinet chromé au pied sur son tuyau, sa poignée en croix et son bec, trois gouttes qui tombent dans une vasque blanche, une goutte en tête.",
  pourQui: "Robinetterie et sanitaires, chauffe-eau et ballons d'eau chaude, détartrage, salles d'eau",
  palette: { fond: "#EAF2F7", surface: "#FFFFFF", texte: "#10202B", primaire: "#1D5878", accent: "#A13D2C", discret: "#4A5A64" },
  polices: POLICES,
  textes: textesDe("primaire", 0.1, 0.06, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le tuyau au mur, le corps, la poignée en croix, le bec horizontal.
    const rx = xD - 0.05 * u, ry = y1 - 0.22 * a
    els.push(
      D({ id: "d_tuyau", genre: "pastille", x: rx, y: ry, w: 0.05 * u, h: 0.028 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_corps_robinet", genre: "pastille", x: rx - 0.05 * u, y: ry - 0.004 * a, w: 0.06 * u, h: 0.036 * a, fond: "discret", rayon: 0.01 * u }),
      D({ id: "d_tige_poignee", genre: "pastille", x: rx - 0.024 * u, y: ry - 0.03 * a, w: 0.008 * u, h: 0.026 * a, fond: "discret" }),
      D({ id: "d_poignee", genre: "pastille", x: rx - 0.045 * u, y: ry - 0.038 * a, w: 0.05 * u, h: 0.01 * a, fond: "accent", rayon: 0.005 * u }),
      D({ id: "d_bec", genre: "pastille", x: rx - 0.1 * u, y: ry + 0.006 * a, w: 0.055 * u, h: 0.016 * a, fond: "discret", rayon: 0.006 * u }),
      D({ id: "d_bout_bec", genre: "pastille", x: rx - 0.1 * u, y: ry + 0.006 * a, w: 0.016 * u, h: 0.03 * a, fond: "discret", rayon: 0.005 * u }),
    )
    // Trois gouttes qui tombent, de plus en plus grosses.
    for (let k = 0; k < 3; k++) {
      const r = (0.006 + k * 0.002) * u, gy = ry + 0.06 * a + k * 0.035 * a
      els.push(losange(`d_pointe${k}`, f, rx - 0.092 * u, gy - r * 1.0 * A(f), r * 1.3, "primaire"), rond(`d_goutte${k}`, f, rx - 0.092 * u, gy, r, { fond: "primaire" }))
    }
    // La vasque blanche, au pied.
    els.push(
      D({ id: "d_vasque", genre: "pastille", x: xD - 0.26 * u, y: y1 - 0.035 * a, w: 0.24 * u, h: 0.035 * a, fond: "surface", rayon: 0.014 * u }),
      D({ id: "d_bonde", genre: "pastille", x: rx - 0.104 * u, y: y1 - 0.03 * a, w: 0.024 * u, h: 0.006 * a, fond: "discret", rayon: 0.003 * u }),
    )
    // En tête, une goutte (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(losange("d_pointe_tete", f, kx, ky - 0.012 * a, 0.018 * u, "primaire"), rond("d_goutte_tete", f, kx, ky, 0.013 * u, { fond: "primaire" }))
    }
    return els
  },
}

export const THEMES_DEPANNAGE: readonly Theme[] = [coque, clavier, cartouche, antenne, aiguille, lame, ampoule, robinet]
