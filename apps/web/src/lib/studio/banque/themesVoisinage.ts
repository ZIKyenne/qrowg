// themesVoisinage.ts — la collection « Voisinage » : huit styles pour les services et les loisirs de proximité (v806).
//
// Le kiosque à journaux, le professeur de piano, le cours de chant, la garde d'enfants, l'aide à domicile, le
// paintball, la chèvrerie, le dépôt-vente. Mêmes règles que themes.ts : contrastes vérifiés par le banc,
// décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni
// cosinus. Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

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

const FINES = { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" } as const
const FORTES = { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" } as const
const RONDES = { titre: "unbounded", corps: "dmsans", accent: "cormorant-i" } as const

// ── 353. Kiosque ─────────────────────────────────────────────────────────────
// Le kiosque à journaux : un papier journal, une pile de quotidiens pliés au pied, un présentoir de magazines, une manchette en tête.
const kiosque: Theme = {
  id: "kiosque", nom: "Kiosque", ambiance: "Rétro",
  description: "Le kiosque à journaux : un gris papier journal, une pile de quotidiens pliés au pied, leurs colonnes de texte en traits, un présentoir à trois magazines colorés à côté, une manchette rouge en tête.",
  pourQui: "Kiosques et marchands de journaux, maisons de la presse, relais presse, points de vente de magazines",
  palette: { fond: "#F0EEE8", surface: "#FFFFFF", texte: "#1A1916", primaire: "#A32A22", accent: "#24506E", discret: "#56534C" },
  polices: FORTES,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La pile de journaux : trois épaisseurs, la une du dessus et ses colonnes.
    const px = xD - 0.16 * u
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_journal${k}`, genre: "pastille", x: px + k * 0.004 * u, y: y1 - 0.02 * a - k * 0.02 * a, w: 0.16 * u, h: 0.018 * a, fond: k % 2 ? "surface" : "discret", opacite: k % 2 ? 1 : 0.55 }))
    const uy = y1 - 0.15 * a
    els.push(
      D({ id: "d_une", genre: "pastille", x: px + 0.01 * u, y: uy, w: 0.14 * u, h: 0.09 * a, fond: "surface" }),
      D({ id: "d_titre_une", genre: "pastille", x: px + 0.02 * u, y: uy + 0.01 * a, w: 0.12 * u, h: 0.014 * a, fond: "texte" }),
    )
    for (let k = 0; k < 3; k++) for (let l = 0; l < 3; l++) {
      els.push(D({ id: `d_colonne${k}_${l}`, genre: "trait", x: px + 0.02 * u + k * 0.042 * u, y: uy + 0.038 * a + l * 0.014 * a, w: 0.034 * u, h: 0.003 * a, fond: "discret", opacite: 0.7 }))
    }
    // Le présentoir à magazines : le cadre, trois couvertures décalées.
    const mx = xD - 0.29 * u
    els.push(D({ id: "d_presentoir", genre: "pastille", x: mx, y: y1 - 0.012 * a, w: 0.1 * u, h: 0.012 * a, fond: "discret", rayon: 0.004 * u }))
    for (const [k, coul] of (["accent", "primaire", "discret"] as const).entries()) {
      els.push(D({ id: `d_magazine${k}`, genre: "pastille", x: mx + 0.006 * u + k * 0.03 * u, y: y1 - 0.1 * a + k * 0.008 * a, w: 0.03 * u, h: 0.088 * a - k * 0.008 * a, fond: coul, rayon: 0.002 * u }))
    }
    // En tête, une manchette (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_manchette_tete", genre: "pastille", x: kx, y: ky, w: 0.07 * u, h: 0.016 * a, fond: "primaire" }),
        D({ id: "d_ligne_tete", genre: "trait", x: kx, y: ky + 0.026 * a, w: 0.07 * u, h: 0.003 * a, fond: "texte" }),
      )
    }
    return els
  },
}

// ── 354. Piano ───────────────────────────────────────────────────────────────
// Le professeur de piano : un crème, un clavier noir et blanc au pied, un métronome à côté, une double croche en tête.
const piano: Theme = {
  id: "piano", nom: "Piano", ambiance: "Élégant",
  description: "Le professeur de piano : un crème doux, un clavier de deux octaves au pied, touches blanches et noires bien séparées, un métronome à balancier à côté, une double croche en tête.",
  pourQui: "Professeurs de piano, cours de piano à domicile, accordeurs, magasins de pianos",
  palette: { fond: "#F8F3E8", surface: "#FFFFFF", texte: "#1D1812", primaire: "#5A2E1E", accent: "#2E5A4A", discret: "#5A5244" },
  polices: FINES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le clavier : le cadre, dix touches blanches, sept noires (les groupes de deux et de trois).
    const kx = xD - 0.22 * u, ky = y1 - 0.08 * a, tw = 0.022 * u
    els.push(D({ id: "d_cadre_clavier", genre: "pastille", x: kx - 0.006 * u, y: ky - 0.014 * a, w: 10 * tw + 0.012 * u, h: 0.094 * a, fond: "texte", rayon: 0.004 * u }))
    for (let k = 0; k < 10; k++) els.push(D({ id: `d_blanche${k}`, genre: "pastille", x: kx + k * tw + 0.001 * u, y: ky, w: tw - 0.002 * u, h: 0.078 * a, fond: "surface", rayon: 0.002 * u }))
    for (const k of [0, 1, 3, 4, 5, 7, 8]) els.push(D({ id: `d_noire${k}`, genre: "pastille", x: kx + (k + 1) * tw - 0.006 * u, y: ky, w: 0.012 * u, h: 0.046 * a, fond: "texte", rayon: 0.002 * u }))
    // Le métronome : le corps en trapèze (une pastille), la tige, le poids.
    const mx = xD - 0.29 * u
    els.push(
      D({ id: "d_metronome", genre: "pastille", x: mx, y: y1 - 0.12 * a, w: 0.05 * u, h: 0.12 * a, fond: "primaire", rayon: 0.008 * u }),
      D({ id: "d_cadran_metronome", genre: "pastille", x: mx + 0.008 * u, y: y1 - 0.11 * a, w: 0.034 * u, h: 0.08 * a, fond: "surface", opacite: 0.9, rayon: 0.004 * u }),
      D({ id: "d_balancier", genre: "pastille", x: mx + 0.023 * u, y: y1 - 0.105 * a, w: 0.004 * u, h: 0.075 * a, fond: "texte", rotation: 14 }),
      D({ id: "d_poids", genre: "pastille", x: mx + 0.024 * u, y: y1 - 0.09 * a, w: 0.012 * u, h: 0.01 * a, fond: "accent", rayon: 0.002 * u, rotation: 14 }),
    )
    // En tête, une double croche (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, nx = X(f, 0.09), ny = y0 + 0.06 * a
      els.push(
        rond("d_tete_note0", f, nx, ny, 0.01 * u, { fond: "primaire" }),
        rond("d_tete_note1", f, nx + 0.03 * u, ny - 0.006 * a, 0.01 * u, { fond: "primaire" }),
        D({ id: "d_hampe0", genre: "pastille", x: nx + 0.007 * u, y: ny - 0.05 * a, w: 0.004 * u, h: 0.05 * a, fond: "primaire" }),
        D({ id: "d_hampe1", genre: "pastille", x: nx + 0.037 * u, y: ny - 0.056 * a, w: 0.004 * u, h: 0.05 * a, fond: "primaire" }),
        D({ id: "d_barre_note", genre: "pastille", x: nx + 0.007 * u, y: ny - 0.056 * a, w: 0.034 * u, h: 0.008 * a, fond: "primaire", rotation: -10 }),
      )
    }
    return els
  },
}

// ── 355. Micro ───────────────────────────────────────────────────────────────
// Le cours de chant : un bordeaux profond, un micro de scène sur son pied au pied, un projecteur rond, des ondes en tête.
const micro: Theme = {
  id: "micro", nom: "Micro", ambiance: "Festif",
  description: "Le cours de chant : un bordeaux profond, un micro de scène à grille ronde dressé sur son pied au pied, un halo de projecteur derrière, trois ondes dorées en tête.",
  pourQui: "Cours de chant, coachs vocaux, studios d'enregistrement, ateliers de technique vocale",
  palette: { fond: "#2A1016", surface: "#3A1A21", texte: "#F8ECEC", primaire: "#EDBE6A", accent: "#F0A9B4", discret: "#CDB4B8" },
  polices: FORTES,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const mx = X(f, 0.96) - 0.12 * u
    // Le halo, le pied (embase, tige), la pince, le micro et sa grille.
    els.push(
      rond("d_halo", f, mx, y1 - 0.18 * a, 0.09 * u, { fond: "surface", opacite: 0.9 }),
      D({ id: "d_embase", genre: "pastille", x: mx - 0.05 * u, y: y1 - 0.012 * a, w: 0.1 * u, h: 0.012 * a, fond: "discret", rayon: 0.006 * u }),
      D({ id: "d_tige_pied", genre: "pastille", x: mx - 0.003 * u, y: y1 - 0.15 * a, w: 0.006 * u, h: 0.14 * a, fond: "discret" }),
      D({ id: "d_pince", genre: "pastille", x: mx - 0.01 * u, y: y1 - 0.16 * a, w: 0.02 * u, h: 0.016 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_corps_micro", genre: "pastille", x: mx - 0.011 * u, y: y1 - 0.22 * a, w: 0.022 * u, h: 0.07 * a, fond: "texte", rayon: 0.01 * u }),
      rond("d_grille", f, mx, y1 - 0.23 * a, 0.02 * u, { fond: "primaire" }),
      D({ id: "d_maille0", genre: "trait", x: mx - 0.016 * u, y: y1 - 0.233 * a, w: 0.032 * u, h: 0.002 * a, fond: "fond", opacite: 0.5 }),
      D({ id: "d_maille1", genre: "trait", x: mx - 0.014 * u, y: y1 - 0.222 * a, w: 0.028 * u, h: 0.002 * a, fond: "fond", opacite: 0.5 }),
    )
    // En tête, trois ondes en barres (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      for (const [k, h] of [0.016, 0.034, 0.05, 0.034, 0.016].entries()) {
        els.push(D({ id: `d_onde${k}_tete`, genre: "pastille", x: kx + k * 0.014 * u, y: ky - (h * a) / 2, w: 0.008 * u, h: h * a, fond: "primaire", rayon: 0.004 * u }))
      }
    }
    return els
  },
}

// ── 356. Doudou ──────────────────────────────────────────────────────────────
// La garde d'enfants : un bleu layette, un ourson en peluche assis au pied, des cubes, un mobile d'étoiles en tête.
const doudou: Theme = {
  id: "doudou", nom: "Doudou", ambiance: "Chaleureux",
  description: "La garde d'enfants : un bleu layette, un ourson en peluche assis au pied avec ses oreilles rondes et son nœud, une petite pile de cubes à côté, un mobile de trois étoiles en tête.",
  pourQui: "Garde d'enfants à domicile, assistantes maternelles, nounous, micro-crèches, baby-sitting",
  palette: { fond: "#EDF3FA", surface: "#FFFFFF", texte: "#15202E", primaire: "#2F5D8E", accent: "#9A4A2A", discret: "#4C5A6A" },
  polices: RONDES,
  textes: textesDe("accent", 0.09, 0.056, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const ox = X(f, 0.96) - 0.09 * u
    // L'ourson : le corps, le ventre, les pattes, la tête, les oreilles, le museau, le nœud.
    els.push(
      rond("d_oreille0", f, ox - 0.035 * u, y1 - 0.2 * a, 0.016 * u, { fond: "accent" }),
      rond("d_oreille1", f, ox + 0.035 * u, y1 - 0.2 * a, 0.016 * u, { fond: "accent" }),
      rond("d_corps_ours", f, ox, y1 - 0.065 * a, 0.055 * u, { fond: "accent" }),
      rond("d_ventre", f, ox, y1 - 0.058 * a, 0.032 * u, { fond: "surface", opacite: 0.55 }),
      rond("d_patte0", f, ox - 0.045 * u, y1 - 0.016 * a, 0.018 * u, { fond: "accent" }),
      rond("d_patte1", f, ox + 0.045 * u, y1 - 0.016 * a, 0.018 * u, { fond: "accent" }),
      rond("d_tete_ours", f, ox, y1 - 0.165 * a, 0.042 * u, { fond: "accent" }),
      rond("d_museau", f, ox, y1 - 0.152 * a, 0.016 * u, { fond: "surface", opacite: 0.7 }),
      rond("d_truffe", f, ox, y1 - 0.158 * a, 0.005 * u, { fond: "texte" }),
      rond("d_oeil0", f, ox - 0.015 * u, y1 - 0.178 * a, 0.004 * u, { fond: "texte" }),
      rond("d_oeil1", f, ox + 0.015 * u, y1 - 0.178 * a, 0.004 * u, { fond: "texte" }),
      losange("d_noeud0", f, ox - 0.014 * u, y1 - 0.118 * a, 0.018 * u, "primaire"),
      losange("d_noeud1", f, ox + 0.014 * u, y1 - 0.118 * a, 0.018 * u, "primaire"),
    )
    // Trois cubes empilés à gauche.
    const cx = X(f, 0.96) - 0.27 * u
    for (const [k, [dx, dy, coul]] of ([[0, 0, "primaire"], [0.044, 0, "discret"], [0.022, 0.042, "primaire"]] as const).entries()) {
      els.push(D({ id: `d_cube${k}`, genre: "pastille", x: cx + dx * u, y: y1 - 0.04 * a - dy * a, w: 0.04 * u, h: 0.04 * a, fond: coul, opacite: coul === "discret" ? 0.7 : 1, rayon: 0.005 * u }))
    }
    // En tête, un mobile de trois étoiles (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      els.push(D({ id: "d_barre_mobile_tete", genre: "trait", x: kx, y: ky, w: 0.07 * u, h: 0.003 * a, fond: "discret" }))
      for (let k = 0; k < 3; k++) {
        const sx = kx + 0.008 * u + k * 0.027 * u, l = (0.016 + (k % 2) * 0.012) * a
        els.push(
          D({ id: `d_fil_mobile${k}_tete`, genre: "pastille", x: sx - 0.001 * u, y: ky, w: 0.002 * u, h: l, fond: "discret" }),
          losange(`d_etoile${k}_tete`, f, sx, ky + l + 0.006 * a, 0.012 * u, k === 1 ? "accent" : "primaire"),
        )
      }
    }
    return els
  },
}

// ── 357. Pantoufle ───────────────────────────────────────────────────────────
// L'aide à domicile : un lilas doux, une paire de pantoufles au pied, une tasse fumante à côté, un cœur en tête.
const pantoufle: Theme = {
  id: "pantoufle", nom: "Pantoufle", ambiance: "Chaleureux",
  description: "L'aide à domicile : un lilas doux, une paire de pantoufles moelleuses au pied, leurs pompons ronds, une tasse fumante sur sa soucoupe à côté, un petit cœur en tête.",
  pourQui: "Aide à domicile, auxiliaires de vie, services aux seniors, portage de repas, accompagnement à domicile",
  palette: { fond: "#F4F0F8", surface: "#FFFFFF", texte: "#211A2B", primaire: "#5E3E8A", accent: "#A2384E", discret: "#565068" },
  polices: FINES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux pantoufles : la semelle, le dessus bombé, le pompon.
    for (const [k, dx] of [0.2, 0.1].entries()) {
      const px = xD - dx * u, py = y1 - 0.034 * a - k * 0.012 * a
      els.push(
        D({ id: `d_semelle${k}`, genre: "pastille", x: px, y: py + 0.024 * a, w: 0.1 * u, h: 0.012 * a, fond: "discret", rayon: 0.006 * u }),
        D({ id: `d_dessus${k}`, genre: "pastille", x: px + 0.004 * u, y: py, w: 0.06 * u, h: 0.03 * a, fond: "primaire", rayon: 0.015 * u }),
        D({ id: `d_talon${k}`, genre: "pastille", x: px + 0.06 * u, y: py + 0.014 * a, w: 0.036 * u, h: 0.014 * a, fond: "primaire", opacite: 0.6, rayon: 0.006 * u }),
        rond(`d_pompon${k}`, f, px + 0.03 * u, py - 0.004 * a, 0.011 * u, { fond: "accent" }),
      )
    }
    // La tasse, en haut du pied : la soucoupe, la tasse, l'anse, trois fumerolles.
    const tx = xD - 0.31 * u, ty = y1 - 0.06 * a
    els.push(
      D({ id: "d_soucoupe", genre: "pastille", x: tx - 0.01 * u, y: ty + 0.046 * a, w: 0.07 * u, h: 0.01 * a, fond: "discret", rayon: 0.005 * u }),
      D({ id: "d_tasse", genre: "pastille", x: tx, y: ty, w: 0.048 * u, h: 0.048 * a, fond: "surface", rayon: 0.012 * u }),
      D({ id: "d_bande_tasse", genre: "pastille", x: tx, y: ty + 0.012 * a, w: 0.048 * u, h: 0.008 * a, fond: "accent" }),
      rond("d_anse", f, tx + 0.052 * u, ty + 0.022 * a, 0.01 * u, { bordure: "surface", epaisseur: 0.004 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_fumee${k}`, genre: "pastille", x: tx + 0.01 * u + k * 0.013 * u, y: ty - 0.04 * a + (k % 2) * 0.008 * a, w: 0.004 * u, h: 0.03 * a, fond: "discret", opacite: 0.45, rayon: 0.002 * u }))
    // En tête, un cœur (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        rond("d_lobe0_tete", f, kx - 0.009 * u, ky, 0.012 * u, { fond: "accent" }),
        rond("d_lobe1_tete", f, kx + 0.009 * u, ky, 0.012 * u, { fond: "accent" }),
        losange("d_pointe_coeur_tete", f, kx, ky + 0.009 * a, 0.024 * u, "accent"),
      )
    }
    return els
  },
}

// ── 358. Éclaboussure ────────────────────────────────────────────────────────
// Le paintball : un vert treillis sombre, des taches de peinture vives au pied, des billes, un masque en tête.
const eclaboussure: Theme = {
  id: "eclaboussure", nom: "Éclaboussure", ambiance: "Brut",
  description: "Le terrain de paintball : un vert treillis sombre, trois éclaboussures de peinture orange, rose et bleue au pied avec leurs gouttes projetées, une rangée de billes, un masque de protection en tête.",
  pourQui: "Terrains de paintball, airsoft, laser game en extérieur, enterrements de vie de garçon et de jeune fille",
  palette: { fond: "#1B2318", surface: "#273222", texte: "#F0F3EA", primaire: "#F2A03C", accent: "#F28DB8", discret: "#B9C4B0" },
  polices: RONDES,
  textes: textesDe("primaire", 0.09, 0.056, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Trois taches : un disque central, quatre lobes, deux gouttes projetées.
    const taches = [[0.07, 0.07, 0.034, "primaire"], [0.19, 0.04, 0.024, "accent"], [0.13, 0.15, 0.02, "discret"]] as const
    taches.forEach(([dx, dy, r, coul], k) => {
      const cx = xD - dx * u, cy = y1 - dy * a
      els.push(rond(`d_tache${k}`, f, cx, cy, r * u, { fond: coul }))
      for (const [l, [ox, oy]] of ([[1, 0], [-1, 0.3], [0.3, -1], [-0.4, 1]] as const).entries()) {
        els.push(rond(`d_lobe${k}_${l}`, f, cx + ox * r * 0.9 * u, cy + oy * r * 0.9 * a, r * 0.45 * u, { fond: coul }))
      }
      els.push(rond(`d_projection${k}`, f, cx - r * 1.9 * u, cy - r * 1.2 * a, r * 0.22 * u, { fond: coul }))
    })
    // Une rangée de billes au pied, à gauche.
    for (let k = 0; k < 4; k++) els.push(rond(`d_bille${k}`, f, xD - 0.3 * u + k * 0.022 * u, y1 - 0.01 * a, 0.008 * u, { fond: k % 2 ? "accent" : "primaire" }))
    // En tête, un masque (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.025 * a
      els.push(
        D({ id: "d_masque_tete", genre: "pastille", x: kx, y: ky, w: 0.06 * u, h: 0.034 * a, fond: "discret", rayon: 0.012 * u }),
        D({ id: "d_visiere_tete", genre: "pastille", x: kx + 0.006 * u, y: ky + 0.006 * a, w: 0.048 * u, h: 0.014 * a, fond: "fond", rayon: 0.006 * u }),
        D({ id: "d_sangle_tete", genre: "trait", x: kx - 0.012 * u, y: ky + 0.012 * a, w: 0.084 * u, h: 0.003 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 359. Chèvre ──────────────────────────────────────────────────────────────
// La chèvrerie : un vert prairie pâle, une chèvre de profil au pied dans l'herbe, une barrière de bois, une marguerite en tête.
const chevre: Theme = {
  id: "chevre", nom: "Chèvre", ambiance: "Chaleureux",
  description: "La chèvrerie : un vert prairie pâle, une chèvre blanche de profil au pied avec ses cornes, sa barbiche et ses quatre pattes, une barrière de bois à deux lisses derrière, des touffes d'herbe, une marguerite en tête.",
  pourQui: "Chèvreries, fromages de chèvre fermiers, visites à la ferme pour enfants, anniversaires à la ferme",
  palette: { fond: "#EFF4E4", surface: "#FFFFFF", texte: "#1B2414", primaire: "#4A6A26", accent: "#8E4A1E", discret: "#535C48" },
  polices: RONDES,
  textes: textesDe("accent", 0.09, 0.056, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La barrière : deux poteaux, deux lisses.
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_poteau${k}`, genre: "pastille", x: xD - 0.3 * u + k * 0.27 * u, y: y1 - 0.1 * a, w: 0.012 * u, h: 0.1 * a, fond: "accent", opacite: 0.7 }))
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_lisse${k}`, genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.085 * a + k * 0.04 * a, w: 0.28 * u, h: 0.01 * a, fond: "accent", opacite: 0.7 }))
    // La chèvre : le corps, quatre pattes, le cou, la tête, l'oreille, les cornes, la barbiche, la queue.
    const gx = xD - 0.2 * u, gy = y1 - 0.09 * a
    els.push(
      D({ id: "d_corps_chevre", genre: "pastille", x: gx, y: gy, w: 0.11 * u, h: 0.05 * a, fond: "surface", rayon: 0.025 * u }),
    )
    for (const [k, dx] of [0.012, 0.03, 0.074, 0.092].entries()) els.push(D({ id: `d_patte${k}`, genre: "pastille", x: gx + dx * u, y: gy + 0.04 * a, w: 0.008 * u, h: 0.05 * a, fond: "surface" }))
    els.push(
      D({ id: "d_cou", genre: "pastille", x: gx + 0.088 * u, y: gy - 0.03 * a, w: 0.02 * u, h: 0.045 * a, fond: "surface", rotation: 20 }),
      D({ id: "d_tete_chevre", genre: "pastille", x: gx + 0.094 * u, y: gy - 0.05 * a, w: 0.04 * u, h: 0.024 * a, fond: "surface", rayon: 0.012 * u, rotation: 15 }),
      D({ id: "d_corne0", genre: "pastille", x: gx + 0.098 * u, y: gy - 0.07 * a, w: 0.005 * u, h: 0.022 * a, fond: "discret", rayon: 0.002 * u, rotation: -25 }),
      D({ id: "d_oreille_chevre", genre: "pastille", x: gx + 0.088 * u, y: gy - 0.046 * a, w: 0.016 * u, h: 0.007 * a, fond: "discret", opacite: 0.6, rayon: 0.003 * u, rotation: 20 }),
      D({ id: "d_barbiche", genre: "pastille", x: gx + 0.124 * u, y: gy - 0.03 * a, w: 0.005 * u, h: 0.014 * a, fond: "discret" }),
      rond("d_oeil_chevre", f, gx + 0.112 * u, gy - 0.042 * a, 0.0025 * u, { fond: "texte" }),
      D({ id: "d_queue", genre: "pastille", x: gx - 0.008 * u, y: gy - 0.004 * a, w: 0.012 * u, h: 0.006 * a, fond: "surface", rayon: 0.003 * u, rotation: -30 }),
    )
    // Des touffes d'herbe au pied.
    for (let k = 0; k < 5; k++) els.push(D({ id: `d_herbe${k}`, genre: "pastille", x: xD - 0.29 * u + k * 0.065 * u, y: y1 - 0.018 * a, w: 0.006 * u, h: 0.018 * a, fond: "primaire", rotation: k % 2 ? 12 : -12 }))
    // En tête, une marguerite (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      for (const [k, [dx, dy]] of ([[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const).entries()) {
        els.push(rond(`d_petale${k}_tete`, f, kx + dx * 0.014 * u, ky + dy * 0.014 * a, 0.007 * u, { fond: "primaire", opacite: 0.75 }))
      }
      els.push(rond("d_coeur_fleur_tete", f, kx, ky, 0.008 * u, { fond: "accent" }))
    }
    return els
  },
}

// ── 360. Portant ─────────────────────────────────────────────────────────────
// Le dépôt-vente : un terracotta pâle, un portant à vêtements au pied, ses cintres et ses étiquettes de prix, une étiquette en tête.
const portant: Theme = {
  id: "portant", nom: "Portant", ambiance: "Rétro",
  description: "Le dépôt-vente : un terracotta pâle, un portant chromé au pied avec quatre vêtements sur leurs cintres, une étiquette de prix pendue à chacun, une étiquette à ficelle en tête.",
  pourQui: "Dépôts-ventes, vêtements de seconde main, boutiques solidaires, trocs et vide-dressings",
  palette: { fond: "#FAEEE6", surface: "#FFFFFF", texte: "#2A1A12", primaire: "#9A4222", accent: "#2E5E5A", discret: "#5E4C42" },
  polices: FORTES,
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.28 * u, top = y1 - 0.24 * a
    // Le portant : deux montants, la barre, deux pieds.
    els.push(
      D({ id: "d_barre", genre: "pastille", x: px, y: top, w: 0.28 * u, h: 0.006 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_montant0", genre: "pastille", x: px, y: top, w: 0.006 * u, h: 0.24 * a, fond: "discret" }),
      D({ id: "d_montant1", genre: "pastille", x: px + 0.274 * u, y: top, w: 0.006 * u, h: 0.24 * a, fond: "discret" }),
      D({ id: "d_pied0", genre: "pastille", x: px - 0.02 * u, y: y1 - 0.008 * a, w: 0.046 * u, h: 0.008 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_pied1", genre: "pastille", x: px + 0.254 * u, y: y1 - 0.008 * a, w: 0.046 * u, h: 0.008 * a, fond: "discret", rayon: 0.004 * u }),
    )
    // Quatre vêtements sur leurs cintres, chacun avec son étiquette.
    for (const [k, coul] of (["primaire", "accent", "surface", "primaire"] as const).entries()) {
      const vx = px + 0.03 * u + k * 0.058 * u, long = k % 2 ? 0.15 : 0.12
      els.push(
        D({ id: `d_crochet${k}`, genre: "pastille", x: vx + 0.022 * u, y: top - 0.006 * a, w: 0.004 * u, h: 0.018 * a, fond: "discret" }),
        D({ id: `d_vetement${k}`, genre: "pastille", x: vx, y: top + 0.012 * a, w: 0.048 * u, h: long * a, fond: coul, opacite: coul === "primaire" && k === 3 ? 0.7 : 1, rayon: 0.008 * u }),
        D({ id: `d_etiquette${k}`, genre: "pastille", x: vx + 0.03 * u, y: top + 0.03 * a, w: 0.014 * u, h: 0.02 * a, fond: coul === "surface" ? "texte" : "surface", rayon: 0.002 * u }),
      )
    }
    // En tête, une étiquette à ficelle (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_etiquette_tete", genre: "pastille", x: kx, y: ky, w: 0.05 * u, h: 0.026 * a, fond: "primaire", rayon: 0.004 * u, rotation: -12 }),
        rond("d_oeillet_tete", f, kx + 0.008 * u, ky + 0.01 * a, 0.004 * u, { fond: "fond" }),
        D({ id: "d_ficelle_tete", genre: "trait", x: kx - 0.02 * u, y: ky + 0.004 * a, w: 0.03 * u, h: 0.002 * a, fond: "discret", rotation: 20 }),
      )
    }
    return els
  },
}

export const THEMES_VOISINAGE: readonly Theme[] = [kiosque, piano, micro, doudou, pantoufle, eclaboussure, chevre, portant]
