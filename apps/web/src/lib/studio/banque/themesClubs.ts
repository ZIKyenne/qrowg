// themesClubs.ts — la collection « Clubs » : huit styles pour les clubs et écoles de sport (v790).
//
// La danse classique, le tir à l'arc, le basket, le rugby, le ski, la plongée, la course à pied, le volley. Mêmes
// règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement, dans les bords, les
// coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus. Titres en Cormorant (v762). Formes pleines en
// ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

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

// ── 289. Chausson ────────────────────────────────────────────────────────────
// L'école de danse : un rose poudré, la barre sur ses deux pieds au pied, une paire de pointes et leurs rubans, un nœud en tête.
const chausson: Theme = {
  id: "chausson", nom: "Chausson", ambiance: "Élégant",
  description: "L'école de danse classique : un rose poudré, la barre d'exercice sur ses deux pieds au pied, une paire de pointes satinées et leurs rubans croisés posée dessous, un nœud en tête.",
  pourQui: "Écoles de danse, cours de ballet, danse classique et contemporaine, barre au sol, galas de fin d'année",
  palette: { fond: "#F7ECEE", surface: "#FFFFFF", texte: "#2A1A1F", primaire: "#8E3B5A", accent: "#3D4F7A", discret: "#5E4A52" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), w = 0.26 * u, x = xD - w
    // La barre : deux pieds et la barre ronde.
    els.push(
      D({ id: "d_pied_barre0", genre: "pastille", x: x + 0.02 * u, y: y1 - 0.14 * a, w: 0.008 * u, h: 0.14 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_pied_barre1", genre: "pastille", x: xD - 0.028 * u, y: y1 - 0.14 * a, w: 0.008 * u, h: 0.14 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_barre", genre: "pastille", x, y: y1 - 0.145 * a, w, h: 0.012 * a, fond: "primaire", rayon: 0.006 * u }),
    )
    // Les deux pointes, debout côte à côte sous la barre : le chausson, sa boîte, les rubans croisés.
    for (const [k, dx] of [0.1, 0.15].entries()) {
      const px = x + dx * u, py = y1 - 0.09 * a
      els.push(
        D({ id: `d_pointe${k}`, genre: "pastille", x: px, y: py, w: 0.024 * u, h: 0.09 * a, fond: "primaire", opacite: 0.55, rayon: 0.012 * u }),
        D({ id: `d_ruban${k}_0`, genre: "trait", x: px + 0.0105 * u, y: py + 0.005 * a, w: 0.003 * u, h: 0.05 * a, fond: "primaire", rotation: 28 }),
        D({ id: `d_ruban${k}_1`, genre: "trait", x: px + 0.0105 * u, y: py + 0.005 * a, w: 0.003 * u, h: 0.05 * a, fond: "primaire", rotation: -28 }),
        D({ id: `d_boite${k}`, genre: "pastille", x: px + 0.005 * u, y: y1 - 0.012 * a, w: 0.014 * u, h: 0.012 * a, fond: "primaire", rayon: 0.004 * u }),
      )
    }
    // En tête, un nœud de ruban : deux boucles et le centre (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.035 * a
      els.push(
        losange("d_boucle0", f, kx - 0.016 * u, ky, 0.022 * u, "primaire"),
        losange("d_boucle1", f, kx + 0.016 * u, ky, 0.022 * u, "primaire"),
        rond("d_noeud", f, kx, ky, 0.007 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 290. Cible ───────────────────────────────────────────────────────────────
// Le tir à l'arc : un vert de pas de tir, la cible à anneaux au pied et sa flèche plantée, trois flèches en tête.
const cible: Theme = {
  id: "cible", nom: "Cible", ambiance: "Minimal",
  description: "Le club de tir à l'arc : un vert de pas de tir, la cible au pied avec ses cinq anneaux et son cœur rouge, une flèche plantée en plein centre avec son empennage, trois flèches en tête.",
  pourQui: "Clubs de tir à l'arc, compagnies d'archers, tir sportif, sarbacane, initiations en plein air",
  palette: { fond: "#EFF3E6", surface: "#FFFFFF", texte: "#1C2416", primaire: "#2F6B2A", accent: "#B5321F", discret: "#4D5946" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La cible sur son chevalet : cinq anneaux alternés, le cœur rouge.
    const R = 0.075 * u, cx = X(f, 0.96) - R - 0.01 * u, cy = y1 - R * A(f) - 0.01 * a
    els.push(
      D({ id: "d_chevalet0", genre: "trait", x: cx - R * 0.6, y: cy, w: 0.004 * u, h: y1 - cy, fond: "discret", rotation: 12 }),
      D({ id: "d_chevalet1", genre: "trait", x: cx + R * 0.6, y: cy, w: 0.004 * u, h: y1 - cy, fond: "discret", rotation: -12 }),
    )
    const anneaux = ["surface", "texte", "primaire", "surface", "accent"] as const
    anneaux.forEach((coul, k) => els.push(rond(`d_anneau${k}`, f, cx, cy, R * (1 - k * 0.19), { fond: coul, ...(k === 0 ? { bordure: "discret", epaisseur: 0.002 * u } : {}) })))
    // La flèche plantée : le fût en biais depuis la gauche, l'empennage.
    const lg = 0.12 * u
    els.push(
      D({ id: "d_fut", genre: "trait", x: cx - lg, y: cy - 0.002 * a, w: lg, h: 0.004 * a, fond: "texte", rotation: 18 }),
      losange("d_plume0", f, cx - lg * 0.97, cy - 0.032 * a, 0.014 * u, "accent"),
      losange("d_plume1", f, cx - lg * 0.88, cy - 0.028 * a, 0.014 * u, "accent"),
    )
    // En tête, trois flèches debout (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) {
        const kx = X(f, 0.07) + k * 0.018 * u
        els.push(
          D({ id: `d_fleche${k}`, genre: "trait", x: kx, y: y0 + 0.02 * a, w: 0.003 * u, h: 0.05 * a, fond: "texte" }),
          losange(`d_pointe${k}`, f, kx + 0.0015 * u, y0 + 0.018 * a, 0.01 * u, "texte"),
          losange(`d_empennage${k}`, f, kx + 0.0015 * u, y0 + 0.066 * a, 0.01 * u, k === 1 ? "accent" : "primaire"),
        )
      }
    }
    return els
  },
}

// ── 291. Arceau ──────────────────────────────────────────────────────────────
// Le basket : un bleu de salle le soir, le panneau, le cercle orange et son filet au pied, le ballon dessous, un ballon en tête.
const arceau: Theme = {
  id: "arceau", nom: "Arceau", ambiance: "Brut",
  description: "Le club de basket : un bleu de salle le soir, le panneau au pied avec son carré de visée, le cercle orange et son filet tressé, le ballon et ses coutures posé dessous, un petit ballon en tête.",
  pourQui: "Clubs de basket, basket 3x3, playgrounds, écoles de basket, tournois de quartier",
  palette: { fond: "#151A2E", surface: "#1F2640", texte: "#F2F4FA", primaire: "#F08A3C", accent: "#8FC7F2", discret: "#BEC5D8" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), w = 0.16 * u, x = xD - w, y = y1 - 0.22 * a
    // Le panneau, son carré, le cercle, le filet.
    els.push(
      D({ id: "d_panneau", genre: "cadre", x, y, w, h: 0.1 * a, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.004 * u }),
      D({ id: "d_carre", genre: "cadre", x: x + w * 0.32, y: y + 0.04 * a, w: w * 0.36, h: 0.045 * a, bordure: "discret", epaisseur: 0.003 * u }),
      D({ id: "d_cercle", genre: "pastille", x: x + w * 0.22, y: y + 0.085 * a, w: w * 0.56, h: 0.01 * a, fond: "primaire", rayon: 0.005 * u }),
    )
    for (let k = 0; k < 4; k++) {
      const fx = x + w * (0.26 + k * 0.15)
      els.push(D({ id: `d_maille${k}`, genre: "trait", x: fx, y: y + 0.095 * a, w: 0.002 * u, h: 0.055 * a, fond: "discret", rotation: k % 2 ? -12 : 12 }))
    }
    els.push(D({ id: "d_bas_filet", genre: "trait", x: x + w * 0.32, y: y + 0.148 * a, w: w * 0.36, h: 0.002 * a, fond: "discret" }))
    // Le ballon, posé à gauche du pied.
    const R = 0.035 * u, bx = x - 0.02 * u, by = y1 - R * A(f)
    els.push(
      rond("d_ballon", f, bx, by, R, { fond: "primaire" }),
      D({ id: "d_couture_h", genre: "trait", x: bx - R, y: by - 0.0015 * a, w: 2 * R, h: 0.003 * a, fond: "fond" }),
      D({ id: "d_couture_v", genre: "trait", x: bx - 0.0015 * u, y: by - R * A(f), w: 0.003 * u, h: 2 * R * A(f), fond: "fond" }),
    )
    // En tête, un petit ballon et sa couture (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        rond("d_ballon_tete", f, kx, ky, 0.02 * u, { fond: "primaire" }),
        D({ id: "d_couture_tete", genre: "trait", x: kx - 0.02 * u, y: ky - 0.001 * a, w: 0.04 * u, h: 0.002 * a, fond: "fond" }),
      )
    }
    return els
  },
}

// ── 292. Ovale ───────────────────────────────────────────────────────────────
// Le rugby : un crème de tribune, les poteaux en H au pied, le ballon ovale en biais devant, un écusson en tête.
const ovale: Theme = {
  id: "ovale", nom: "Ovale", ambiance: "Rétro",
  description: "Le club de rugby : un crème de vieille tribune, les poteaux en H au pied avec leur barre transversale, le ballon ovale bordeaux en biais devant avec ses coutures, un écusson à bande verte en tête.",
  pourQui: "Clubs de rugby, écoles de rugby, rugby à XIII et à toucher, troisièmes mi-temps, tournois de jeunes",
  palette: { fond: "#F1EDE3", surface: "#FFFFFF", texte: "#22180F", primaire: "#7A1F2B", accent: "#2B5E3A", discret: "#554B3F" },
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
    // Les poteaux : deux montants, la transversale, le sol.
    els.push(
      D({ id: "d_montant0", genre: "pastille", x: xD - 0.15 * u, y: y1 - 0.24 * a, w: 0.008 * u, h: 0.24 * a, fond: "discret" }),
      D({ id: "d_montant1", genre: "pastille", x: xD - 0.04 * u, y: y1 - 0.24 * a, w: 0.008 * u, h: 0.24 * a, fond: "discret" }),
      D({ id: "d_transversale", genre: "pastille", x: xD - 0.15 * u, y: y1 - 0.13 * a, w: 0.118 * u, h: 0.007 * a, fond: "discret" }),
      D({ id: "d_pelouse", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.008 * a, w: 0.3 * u, h: 0.008 * a, fond: "accent", rayon: 0.004 * u }),
    )
    // Le ballon ovale en biais, devant à gauche, et ses lacets.
    const bx = xD - 0.25 * u, by = y1 - 0.06 * a
    els.push(D({ id: "d_ovale", genre: "pastille", x: bx, y: by, w: 0.1 * u, h: 0.05 * a, fond: "primaire", rayon: 0.05 * u, rotation: -28 }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_lacet${k}`, genre: "trait", x: bx + 0.038 * u + k * 0.009 * u, y: by + 0.016 * a - k * 0.005 * a, w: 0.002 * u, h: 0.014 * a, fond: "surface", rotation: -28 }))
    // En tête, un écusson : le cadre arrondi, la bande verte en biais (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(
        D({ id: "d_ecusson", genre: "cadre", x: kx, y: y0 + 0.015 * a, w: 0.04 * u, h: 0.05 * a, fond: "surface", bordure: "primaire", epaisseur: 0.003 * u, rayon: 0.008 * u }),
        D({ id: "d_bande_ecusson", genre: "pastille", x: kx + 0.004 * u, y: y0 + 0.036 * a, w: 0.032 * u, h: 0.008 * a, fond: "accent" }),
      )
    }
    return els
  },
}

// ── 293. Piste ───────────────────────────────────────────────────────────────
// Le ski : un blanc glacier, deux skis croisés et leurs bâtons au pied, les sommets derrière, des flocons en tête.
const piste: Theme = {
  id: "piste", nom: "Piste", ambiance: "Minimal",
  description: "L'école de ski : un blanc glacier, trois sommets enneigés au pied, deux skis rouges croisés et leurs bâtons plantés devant, une ligne de flocons en tête.",
  pourQui: "Écoles de ski, moniteurs, location de skis, stations de montagne, clubs des sports d'hiver",
  palette: { fond: "#EDF3F8", surface: "#FFFFFF", texte: "#0E1A2C", primaire: "#1B3F73", accent: "#B8312A", discret: "#485569" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Les sommets : trois losanges bleus, leurs calottes blanches, le pied caché par la neige.
    for (const [k, [dx, s]] of ([[0.22, 0.1], [0.14, 0.15], [0.07, 0.09]] as const).entries()) {
      const mx = xD - dx * u, my = y1 - 0.11 * a
      els.push(
        losange(`d_sommet${k}`, f, mx, my, s * u, "primaire"),
        losange(`d_neige${k}`, f, mx, my - s * a * 0.45, s * u * 0.36, "surface"),
      )
    }
    els.push(D({ id: "d_neige_sol", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.11 * a, w: 0.3 * u, h: 0.11 * a, fond: "surface", rayon: 0.01 * u }), D({ id: "d_ligne_neige", genre: "trait", x: xD - 0.3 * u, y: y1 - 0.11 * a, w: 0.3 * u, h: 0.003 * a, fond: "discret", opacite: 0.5 }))
    // Les skis croisés et les bâtons, devant.
    const cx = xD - 0.035 * u
    els.push(
      D({ id: "d_ski0", genre: "pastille", x: cx - 0.008 * u, y: y1 - 0.2 * a, w: 0.016 * u, h: 0.2 * a, fond: "accent", rayon: 0.008 * u, rotation: 16 }),
      D({ id: "d_ski1", genre: "pastille", x: cx - 0.008 * u, y: y1 - 0.2 * a, w: 0.016 * u, h: 0.2 * a, fond: "accent", rayon: 0.008 * u, rotation: -16 }),
      D({ id: "d_baton0", genre: "trait", x: cx - 0.03 * u, y: y1 - 0.17 * a, w: 0.003 * u, h: 0.17 * a, fond: "texte", rotation: 6 }),
      D({ id: "d_baton1", genre: "trait", x: cx + 0.025 * u, y: y1 - 0.17 * a, w: 0.003 * u, h: 0.17 * a, fond: "texte", rotation: -6 }),
    )
    // En tête, des flocons : un rond et deux petits losanges (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) {
        const kx = X(f, 0.07) + k * 0.03 * u, ky = y0 + (0.03 + (k % 2) * 0.02) * a
        els.push(losange(`d_flocon${k}`, f, kx, ky, 0.016 * u, "primaire"), rond(`d_coeur_flocon${k}`, f, kx, ky, 0.003 * u, { fond: "surface" }))
      }
    }
    return els
  },
}

// ── 294. Palmes ──────────────────────────────────────────────────────────────
// La plongée : un bleu des profondeurs, la bouteille, le masque, une palme et les bulles qui montent, un hippocampe de bulles en tête.
const palmes: Theme = {
  id: "palmes", nom: "Palmes", ambiance: "Minimal",
  description: "Le club de plongée : un bleu des profondeurs, la bouteille et son détendeur au pied, le masque orange posé devant, une palme en biais, une colonne de bulles qui monte vers le texte, trois bulles en tête.",
  pourQui: "Clubs de plongée, baptêmes de plongée, apnée, randonnée palmée, centres de plongée du littoral",
  palette: { fond: "#0A2530", surface: "#123545", texte: "#E8F7FA", primaire: "#5FD3E0", accent: "#F59A4A", discret: "#A9C7CF" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La bouteille debout, son col, le détendeur.
    const bx = xD - 0.05 * u
    els.push(
      D({ id: "d_bouteille", genre: "pastille", x: bx, y: y1 - 0.18 * a, w: 0.05 * u, h: 0.18 * a, fond: "discret", rayon: 0.02 * u }),
      D({ id: "d_col", genre: "pastille", x: bx + 0.017 * u, y: y1 - 0.2 * a, w: 0.016 * u, h: 0.024 * a, fond: "texte", rayon: 0.003 * u }),
      rond("d_detendeur", f, bx + 0.025 * u, y1 - 0.205 * a, 0.01 * u, { fond: "accent" }),
      D({ id: "d_bande_bouteille", genre: "pastille", x: bx, y: y1 - 0.12 * a, w: 0.05 * u, h: 0.012 * a, fond: "accent" }),
    )
    // Le masque : la sangle, deux verres.
    const mx = xD - 0.17 * u, my = y1 - 0.035 * a
    els.push(
      D({ id: "d_sangle", genre: "pastille", x: mx - 0.06 * u, y: my - 0.005 * a, w: 0.12 * u, h: 0.01 * a, fond: "accent", rayon: 0.005 * u }),
      D({ id: "d_verre0", genre: "cadre", x: mx - 0.042 * u, y: my - 0.022 * a, w: 0.04 * u, h: 0.044 * a, fond: "surface", bordure: "accent", epaisseur: 0.005 * u, rayon: 0.012 * u }),
      D({ id: "d_verre1", genre: "cadre", x: mx + 0.002 * u, y: my - 0.022 * a, w: 0.04 * u, h: 0.044 * a, fond: "surface", bordure: "accent", epaisseur: 0.005 * u, rayon: 0.012 * u }),
    )
    // La palme, en biais derrière le masque.
    els.push(D({ id: "d_palme", genre: "pastille", x: xD - 0.27 * u, y: y1 - 0.1 * a, w: 0.05 * u, h: 0.11 * a, fond: "primaire", opacite: 0.75, rayon: 0.016 * u, rotation: -22 }))
    // La colonne de bulles, au-dessus de la bouteille.
    for (const [k, [dx, dy, r]] of ([[0.02, 0.23, 0.008], [0.035, 0.255, 0.005], [0.015, 0.28, 0.01]] as const).entries())
      els.push(rond(`d_bulle${k}`, f, bx + dx * u, y1 - dy * a, r * u, { bordure: "primaire", epaisseur: 0.002 * u }))
    // En tête, trois bulles (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (const [k, [dx, dy, r]] of ([[0.08, 0.05, 0.012], [0.1, 0.025, 0.007], [0.115, 0.045, 0.005]] as const).entries())
        els.push(rond(`d_bulle_tete${k}`, f, X(f, dx), y0 + dy * a, r * u, { bordure: "primaire", epaisseur: 0.003 * u }))
    }
    return els
  },
}

// ── 295. Dossard ─────────────────────────────────────────────────────────────
// La course à pied : un blanc de ligne d'arrivée, le dossard épinglé au pied, la bande à damier, un chronomètre en tête.
const dossard: Theme = {
  id: "dossard", nom: "Dossard", ambiance: "Brut",
  description: "Le club de course à pied : un blanc de ligne d'arrivée, le dossard au pied avec ses quatre épingles et ses gros chiffres en barres, la bande d'arrivée à damier dessous, un chronomètre en tête.",
  pourQui: "Clubs d'athlétisme, running, trail, courses solidaires, marathons et semi-marathons de ville",
  palette: { fond: "#F3F5EA", surface: "#FFFFFF", texte: "#1A1F12", primaire: "#3C5A14", accent: "#B0410E", discret: "#4F5643" },
  polices: POLICES,
  textes: textesDe("accent", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La bande d'arrivée à damier : deux rangées de cases alternées.
    const nb = 12, s = 0.3 * u / nb
    for (let k = 0; k < nb * 2; k++) {
      const col = k % nb, ligne = Math.floor(k / nb)
      if ((col + ligne) % 2 === 0) els.push(D({ id: `d_case${k}`, genre: "pastille", x: xD - 0.3 * u + col * s, y: y1 - (2 - ligne) * s * A(f), w: s, h: s * A(f), fond: "texte" }))
    }
    // Le dossard : la feuille, le bandeau de couleur, trois chiffres en barres, les quatre épingles.
    const w = 0.17 * u, h = 0.13 * a, x = xD - w - 0.04 * u, y = y1 - 2 * s * A(f) - h - 0.015 * a
    els.push(
      D({ id: "d_feuille", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.004 * u, rotation: -4 }),
      D({ id: "d_bandeau_dossard", genre: "pastille", x, y, w, h: 0.022 * a, fond: "accent", rotation: -4 }),
    )
    for (let k = 0; k < 3; k++) {
      const cx = x + w * (0.2 + k * 0.22)
      els.push(D({ id: `d_chiffre${k}`, genre: "pastille", x: cx, y: y + 0.04 * a, w: 0.03 * u, h: 0.07 * a, fond: "primaire", rayon: 0.004 * u, rotation: -4 }))
      els.push(D({ id: `d_creux${k}`, genre: "pastille", x: cx + 0.01 * u, y: y + 0.052 * a, w: 0.01 * u, h: k === 1 ? 0.046 * a : 0.02 * a, fond: "surface", rotation: -4 }))
    }
    for (const [k, [px, py]] of ([[0.05, 0.12], [0.95, 0.09], [0.05, 0.93], [0.95, 0.9]] as const).entries())
      els.push(rond(`d_epingle${k}`, f, x + w * px, y + h * py, 0.0045 * u, { fond: "discret" }))
    // En tête, un chronomètre : le cadran, son bouton, l'aiguille (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        D({ id: "d_bouton_chrono", genre: "pastille", x: kx - 0.005 * u, y: ky - 0.038 * a, w: 0.01 * u, h: 0.01 * a, fond: "accent", rayon: 0.002 * u }),
        rond("d_chrono", f, kx, ky, 0.024 * u, { fond: "surface", bordure: "texte", epaisseur: 0.004 * u }),
        D({ id: "d_aiguille_chrono", genre: "trait", x: kx - 0.001 * u, y: ky - 0.016 * a, w: 0.003 * u, h: 0.016 * a, fond: "accent", rotation: 40 }),
      )
    }
    return els
  },
}

// ── 296. Filet ───────────────────────────────────────────────────────────────
// Le volley : un sable chaud, le filet tendu entre ses poteaux au pied, le ballon à trois bandes au-dessus, un soleil en tête.
const filet: Theme = {
  id: "filet", nom: "Filet", ambiance: "Chaleureux",
  description: "Le club de volley : un sable chaud, le filet à mailles tendu entre ses deux poteaux au pied avec sa bande blanche, le ballon à trois bandes qui passe au-dessus, un soleil en tête.",
  pourQui: "Clubs de volley-ball, beach-volley, badminton de plage, tournois d'été, terrains de sable",
  palette: { fond: "#F7EEDC", surface: "#FFFFFF", texte: "#2A2112", primaire: "#1E5C86", accent: "#A34416", discret: "#5A4E3A" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), w = 0.28 * u, x = xD - w, yH = y1 - 0.16 * a, hF = 0.07 * a
    // Les poteaux, la bande blanche, les mailles.
    els.push(
      D({ id: "d_poteau0", genre: "pastille", x, y: yH - 0.01 * a, w: 0.008 * u, h: y1 - yH + 0.01 * a, fond: "discret" }),
      D({ id: "d_poteau1", genre: "pastille", x: xD - 0.008 * u, y: yH - 0.01 * a, w: 0.008 * u, h: y1 - yH + 0.01 * a, fond: "discret" }),
      D({ id: "d_bande_filet", genre: "cadre", x: x + 0.008 * u, y: yH, w: w - 0.016 * u, h: 0.012 * a, fond: "surface", bordure: "discret", epaisseur: 0.002 * u }),
    )
    for (let k = 0; k < 9; k++) els.push(D({ id: `d_maille_v${k}`, genre: "trait", x: x + 0.008 * u + (k + 1) * (w - 0.016 * u) / 10, y: yH + 0.012 * a, w: 0.002 * u, h: hF, fond: "discret", opacite: 0.7 }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_maille_h${k}`, genre: "trait", x: x + 0.008 * u, y: yH + 0.012 * a + (k + 1) * hF / 3, w: w - 0.016 * u, h: 0.002 * a, fond: "discret", opacite: 0.7 }))
    // Le sable, au pied des poteaux.
    els.push(D({ id: "d_sable", genre: "pastille", x: x - 0.03 * u, y: y1 - 0.01 * a, w: w + 0.03 * u, h: 0.01 * a, fond: "accent", opacite: 0.45, rayon: 0.005 * u }))
    // Le ballon au-dessus du filet : le rond bleu, trois bandes claires.
    const R = 0.03 * u, bx = x + w * 0.4, by = yH - 0.06 * a
    els.push(rond("d_ballon_volley", f, bx, by, R, { fond: "primaire" }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_bande_ballon${k}`, genre: "pastille", x: bx - R, y: by - 0.012 * a + k * 0.01 * a, w: 2 * R, h: 0.003 * a, fond: "surface", rotation: -20 + k * 20 }))
    // En tête, un soleil : le rond et quatre rayons en losange (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(rond("d_soleil", f, kx, ky, 0.016 * u, { fond: "accent" }))
      for (const [k, [dx, dy]] of ([[-0.03, 0], [0.03, 0], [0, -0.03], [0, 0.03]] as const).entries())
        els.push(losange(`d_rayon${k}`, f, kx + dx * u, ky + dy * a, 0.008 * u, "accent"))
    }
    return els
  },
}

export const THEMES_CLUBS: readonly Theme[] = [chausson, cible, arceau, ovale, piste, palmes, dossard, filet]
