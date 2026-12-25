// themesPatrimoine.ts — la collection « Patrimoine » : huit styles pour les lieux et les métiers du patrimoine (v822).
//
// Le château fort, le phare, l'orgue, le carillon, le jardin à la française, la visite guidée, la porcelaine peinte,
// l'enluminure. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement,
// dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus : les angles sont des
// constantes écrites. Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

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
const SERIFS = { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" } as const
const LARGES = { titre: "archivo", corps: "dmsans", accent: "cormorant-i" } as const
const NOIRES = { titre: "anton", corps: "dmsans", accent: "cormorant-i" } as const

// Un trait droit : une pastille fine centrée sur son milieu, tournée d'un angle écrit à la main.
const trait = (id: string, mx: number, my: number, longueur: number, epaisseur: number, rotation: number, fond: Element["fond"], o: Partial<Element> = {}): Element =>
  D({ id, genre: "pastille", x: mx - epaisseur / 2, y: my - longueur / 2, w: epaisseur, h: longueur, fond, rotation, ...o })

// ── 417. Donjon ──────────────────────────────────────────────────────────────
// Le château fort : un grès clair, deux tours crénelées au pied et leur courtine, la porte en ogive, une bannière rouge, un fanion en tête.
const donjon: Theme = {
  id: "donjon", nom: "Donjon", ambiance: "Rétro",
  description: "Le château fort : un grès clair, deux tours crénelées au pied reliées par leur courtine, une porte en arc au milieu, des meurtrières, une bannière rouge au sommet de la grande tour, un fanion en tête.",
  pourQui: "Châteaux forts, forteresses, donjons, citadelles, fêtes médiévales",
  palette: { fond: "#E9E3D8", surface: "#FFFFFF", texte: "#1C1A16", primaire: "#3C4858", accent: "#8A2E22", discret: "#54504A" },
  polices: NOIRES,
  textes: textesDe("accent", 0.12, 0.07),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.28 * u
    // La courtine, puis les deux tours et leurs créneaux.
    els.push(D({ id: "d_courtine", genre: "pastille", x: cx + 0.04 * u, y: y1 - 0.09 * a, w: 0.18 * u, h: 0.09 * a, fond: "primaire", opacite: 0.75 }))
    for (let k = 0; k < 5; k++) els.push(D({ id: `d_creneau_mur${k}`, genre: "pastille", x: cx + 0.05 * u + k * 0.036 * u, y: y1 - 0.104 * a, w: 0.018 * u, h: 0.014 * a, fond: "primaire", opacite: 0.75 }))
    for (const [k, [dx, w, h]] of ([[0, 0.06, 0.16], [0.21, 0.07, 0.2]] as const).entries()) {
      const tx = cx + dx * u
      els.push(D({ id: `d_tour${k}`, genre: "pastille", x: tx, y: y1 - h * a, w: w * u, h: h * a, fond: "primaire" }))
      for (let j = 0; j < 3; j++) els.push(D({ id: `d_creneau${k}${j}`, genre: "pastille", x: tx + j * (w / 2.5) * u, y: y1 - (h + 0.016) * a, w: (w / 4) * u, h: 0.016 * a, fond: "primaire" }))
      els.push(D({ id: `d_meurtriere${k}`, genre: "pastille", x: tx + (w / 2 - 0.004) * u, y: y1 - (h - 0.04) * a, w: 0.008 * u, h: 0.03 * a, fond: "fond" }))
    }
    // La porte en arc.
    els.push(D({ id: "d_porte", genre: "pastille", x: cx + 0.11 * u, y: y1 - 0.055 * a, w: 0.04 * u, h: 0.055 * a, fond: "texte", rayon: 0.02 * u }))
    // La bannière au sommet de la grande tour.
    const mx = cx + 0.245 * u
    els.push(
      D({ id: "d_mat", genre: "pastille", x: mx - 0.002 * u, y: y1 - 0.26 * a, w: 0.004 * u, h: 0.045 * a, fond: "texte" }),
      D({ id: "d_banniere", genre: "pastille", x: mx + 0.002 * u, y: y1 - 0.26 * a, w: 0.04 * u, h: 0.02 * a, fond: "accent" }),
    )
    // En tête, un fanion (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      els.push(
        D({ id: "d_hampe_tete", genre: "pastille", x: kx, y: ky, w: 0.004 * u, h: 0.055 * a, fond: "texte" }),
        D({ id: "d_fanion_tete", genre: "pastille", x: kx + 0.004 * u, y: ky, w: 0.034 * u, h: 0.018 * a, fond: "accent" }),
        losange("d_queue_fanion_tete", f, kx + 0.038 * u, ky + 0.009 * a, 0.018 * u, "fond"),
      )
    }
    return els
  },
}

// ── 418. Phare ───────────────────────────────────────────────────────────────
// Le phare : un bleu d'embruns, un phare rayé rouge et blanc au pied, sa lanterne et ses faisceaux, les rochers et la vague, une mouette en tête.
const phare: Theme = {
  id: "phare", nom: "Phare", ambiance: "Festif",
  description: "Le phare : un bleu d'embruns, une tour rayée rouge et blanc au pied, sa galerie et sa lanterne d'où partent deux faisceaux, des rochers ronds à sa base, une vague qui vient s'y briser, une mouette en tête.",
  pourQui: "Visites de phares, sentiers du littoral, musées de la mer, gîtes de gardien de phare",
  palette: { fond: "#E3EDF1", surface: "#FFFFFF", texte: "#0E1E28", primaire: "#A8281E", accent: "#1A4A68", discret: "#3E5260" },
  polices: LARGES,
  textes: textesDe("accent", 0.11, 0.066),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.12 * u
    // Les faisceaux, derrière la tour.
    els.push(
      trait("d_faisceau0", px - 0.07 * u, y1 - 0.24 * a, 0.14 * a, 0.03 * u, -75, "primaire", { opacite: 0.18 }),
      trait("d_faisceau1", px + 0.07 * u, y1 - 0.24 * a, 0.14 * a, 0.03 * u, 75, "primaire", { opacite: 0.18 }),
    )
    // La tour rayée, la galerie, la lanterne et son toit.
    els.push(D({ id: "d_tour", genre: "pastille", x: px - 0.03 * u, y: y1 - 0.2 * a, w: 0.06 * u, h: 0.18 * a, fond: "surface", rayon: 0.004 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_bande${k}`, genre: "pastille", x: px - 0.03 * u, y: y1 - 0.18 * a + k * 0.055 * a, w: 0.06 * u, h: 0.025 * a, fond: "primaire" }))
    els.push(
      D({ id: "d_galerie", genre: "pastille", x: px - 0.04 * u, y: y1 - 0.21 * a, w: 0.08 * u, h: 0.01 * a, fond: "texte" }),
      D({ id: "d_lanterne", genre: "pastille", x: px - 0.02 * u, y: y1 - 0.24 * a, w: 0.04 * u, h: 0.03 * a, fond: "accent", opacite: 0.5 }),
      rond("d_feu", f, px, y1 - 0.225 * a, 0.008 * u, { fond: "primaire" }),
      D({ id: "d_toit_phare", genre: "pastille", x: px - 0.025 * u, y: y1 - 0.255 * a, w: 0.05 * u, h: 0.016 * a, fond: "texte", rayon: 0.008 * u }),
    )
    // Les rochers, la vague.
    for (const [k, [dx, r]] of ([[-0.05, 0.022], [0.045, 0.018], [-0.09, 0.014]] as const).entries()) els.push(rond(`d_rocher${k}`, f, px + dx * u, y1 - 0.01 * a, r * u, { fond: "discret" }))
    els.push(D({ id: "d_vague", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.02 * a, w: 0.14 * u, h: 0.02 * a, fond: "accent", opacite: 0.45, rayon: 0.01 * u }))
    for (let k = 0; k < 3; k++) els.push(rond(`d_ecume${k}`, f, xD - 0.29 * u + k * 0.05 * u, y1 - 0.024 * a, 0.01 * u, { fond: "surface" }))
    // En tête, une mouette (absente avec une photo) : deux ailes en V ouvert.
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        trait("d_mouette_tete", kx - 0.012 * u, ky, 0.03 * a, 0.005 * u, 65, "accent", { rayon: 0.0025 * u }),
        trait("d_mouette_b_tete", kx + 0.012 * u, ky, 0.03 * a, 0.005 * u, -65, "accent", { rayon: 0.0025 * u }),
      )
    }
    return els
  },
}

// ── 419. Orgue ───────────────────────────────────────────────────────────────
// L'orgue : un violet d'église, un buffet de tuyaux dorés au pied en tourelle, leurs bouches, la console et ses claviers, une note en tête.
const orgue: Theme = {
  id: "orgue", nom: "Orgue", ambiance: "Élégant",
  description: "L'orgue : un violet d'église très sombre, un buffet de tuyaux dorés au pied montés en tourelle, les plus grands au centre, chacun avec sa bouche, la console de bois et ses deux claviers devant, une note de musique en tête.",
  pourQui: "Concerts d'orgue, organistes, facteurs d'orgues, festivals de musique sacrée",
  palette: { fond: "#16141E", surface: "#221F2C", texte: "#F2EEE6", primaire: "#D9B46A", accent: "#9FB8E0", discret: "#B5AEBF" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), ox = xD - 0.27 * u, base = y1 - 0.06 * a
    // Les tuyaux, en tourelle, et leurs bouches.
    const H = [0.08, 0.1, 0.12, 0.15, 0.18, 0.15, 0.12, 0.1, 0.08]
    for (const [k, h] of H.entries()) {
      const tx = ox + k * 0.03 * u
      els.push(
        D({ id: `d_tuyau${k}`, genre: "pastille", x: tx, y: base - h * a, w: 0.022 * u, h: h * a, fond: "primaire", rayon: 0.004 * u }),
        D({ id: `d_bouche${k}`, genre: "pastille", x: tx + 0.006 * u, y: base - 0.035 * a, w: 0.01 * u, h: 0.008 * a, fond: "fond", rayon: 0.004 * u }),
      )
    }
    // La console et ses deux claviers.
    els.push(
      D({ id: "d_console", genre: "pastille", x: ox - 0.005 * u, y: base, w: 0.28 * u, h: 0.06 * a, fond: "surface", rayon: 0.006 * u }),
      D({ id: "d_clavier0", genre: "pastille", x: ox + 0.04 * u, y: base + 0.014 * a, w: 0.18 * u, h: 0.01 * a, fond: "texte" }),
      D({ id: "d_clavier1", genre: "pastille", x: ox + 0.05 * u, y: base + 0.032 * a, w: 0.16 * u, h: 0.01 * a, fond: "texte" }),
    )
    // En tête, une note (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.055 * a
      els.push(
        rond("d_note_tete", f, kx, ky, 0.01 * u, { fond: "primaire" }),
        D({ id: "d_hampe_note_tete", genre: "pastille", x: kx + 0.007 * u, y: ky - 0.045 * a, w: 0.004 * u, h: 0.045 * a, fond: "primaire" }),
        D({ id: "d_crochet_note_tete", genre: "pastille", x: kx + 0.007 * u, y: ky - 0.045 * a, w: 0.016 * u, h: 0.008 * a, fond: "primaire", rotation: 25 }),
      )
    }
    return els
  },
}

// ── 420. Carillon ────────────────────────────────────────────────────────────
// Le carillon : un sable de clocher, un beffroi de bois au pied, trois cloches de bronze, leurs battants et la corde, une cloche en tête.
const carillon: Theme = {
  id: "carillon", nom: "Carillon", ambiance: "Rétro",
  description: "Le carillon : un sable de clocher, la charpente d'un beffroi au pied avec ses deux montants et sa poutre, trois cloches de bronze de tailles différentes pendues dessous, leurs battants, une corde qui descend, une petite cloche en tête.",
  pourQui: "Carillons, carillonneurs, beffrois, fonderies de cloches, visites de clochers",
  palette: { fond: "#F0E9D9", surface: "#FFFCF5", texte: "#1E1A12", primaire: "#74500F", accent: "#24506A", discret: "#554C3E" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.27 * u, py = y1 - 0.2 * a
    // La charpente du beffroi.
    els.push(
      D({ id: "d_poutre", genre: "pastille", x: bx, y: py, w: 0.27 * u, h: 0.016 * a, fond: "discret" }),
      D({ id: "d_montant0", genre: "pastille", x: bx, y: py, w: 0.014 * u, h: 0.2 * a, fond: "discret" }),
      D({ id: "d_montant1", genre: "pastille", x: bx + 0.256 * u, y: py, w: 0.014 * u, h: 0.2 * a, fond: "discret" }),
    )
    // Trois cloches : la robe, la lèvre, le battant.
    for (const [k, [dx, s]] of ([[0.07, 1], [0.15, 1.3], [0.22, 0.8]] as const).entries()) {
      const cx = bx + dx * u, top = py + 0.016 * a
      els.push(
        D({ id: `d_attache${k}`, genre: "pastille", x: cx - 0.003 * u, y: top, w: 0.006 * u, h: 0.012 * a, fond: "texte" }),
        D({ id: `d_cloche${k}`, genre: "pastille", x: cx - 0.025 * s * u, y: top + 0.012 * a, w: 0.05 * s * u, h: 0.06 * s * a, fond: "primaire", rayon: 0.02 * s * u }),
        D({ id: `d_levre${k}`, genre: "pastille", x: cx - 0.032 * s * u, y: top + (0.012 + 0.05 * s) * a, w: 0.064 * s * u, h: 0.012 * s * a, fond: "primaire", rayon: 0.006 * u }),
        rond(`d_battant${k}`, f, cx, top + (0.012 + 0.068 * s) * a, 0.007 * s * u, { fond: "texte" }),
      )
    }
    // La corde qui descend de la grande cloche.
    els.push(D({ id: "d_corde", genre: "pastille", x: bx + 0.15 * u - 0.002 * u, y: py + 0.12 * a, w: 0.004 * u, h: 0.07 * a, fond: "accent" }))
    // En tête, une petite cloche (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_cloche_tete", genre: "pastille", x: kx - 0.016 * u, y: ky, w: 0.032 * u, h: 0.036 * a, fond: "primaire", rayon: 0.014 * u }),
        D({ id: "d_levre_tete", genre: "pastille", x: kx - 0.02 * u, y: ky + 0.03 * a, w: 0.04 * u, h: 0.008 * a, fond: "primaire", rayon: 0.004 * u }),
        rond("d_battant_tete", f, kx, ky + 0.043 * a, 0.005 * u, { fond: "texte" }),
      )
    }
    return els
  },
}

// ── 421. Buis ────────────────────────────────────────────────────────────────
// Le jardin à la française : un vert tilleul pâle, une allée de topiaires au pied, boules et cônes, la bordure de buis, un vase d'Anduze, une topiaire en tête.
const buis: Theme = {
  id: "buis", nom: "Buis", ambiance: "Élégant",
  description: "Le jardin à la française : un vert tilleul pâle, une allée de topiaires au pied, une boule et deux cônes taillés sur leurs troncs, la bordure de buis qui court devant, un grand vase de terre cuite à côté, une petite topiaire en tête.",
  pourQui: "Jardins remarquables, jardins à la française, parcs de château, roseraies, topiaires",
  palette: { fond: "#EBF0E2", surface: "#FFFFFF", texte: "#14200E", primaire: "#2C5024", accent: "#8A461A", discret: "#4C5A44" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Trois topiaires : un tronc et une boule ou un cône (deux losanges).
    for (const [k, [dx, forme]] of ([[0.05, "cone"], [0.12, "boule"], [0.19, "cone"]] as const).entries()) {
      const tx = xD - dx * u
      els.push(D({ id: `d_tronc${k}`, genre: "pastille", x: tx - 0.003 * u, y: y1 - 0.08 * a, w: 0.006 * u, h: 0.06 * a, fond: "discret" }))
      if (forme === "boule") els.push(rond(`d_boule${k}`, f, tx, y1 - 0.11 * a, 0.03 * u, { fond: "primaire" }))
      else els.push(losange(`d_cone${k}a`, f, tx, y1 - 0.11 * a, 0.05 * u, "primaire"), losange(`d_cone${k}b`, f, tx, y1 - 0.145 * a, 0.032 * u, "primaire"))
    }
    // La bordure de buis.
    els.push(D({ id: "d_bordure", genre: "pastille", x: xD - 0.24 * u, y: y1 - 0.024 * a, w: 0.24 * u, h: 0.024 * a, fond: "primaire", opacite: 0.75, rayon: 0.012 * u }))
    // Le vase de terre cuite, à gauche.
    const vx = xD - 0.28 * u
    els.push(
      D({ id: "d_vase", genre: "pastille", x: vx - 0.025 * u, y: y1 - 0.06 * a, w: 0.05 * u, h: 0.06 * a, fond: "accent", rayon: 0.02 * u }),
      D({ id: "d_col_vase", genre: "pastille", x: vx - 0.03 * u, y: y1 - 0.066 * a, w: 0.06 * u, h: 0.01 * a, fond: "accent", rayon: 0.004 * u }),
      rond("d_plante_vase", f, vx, y1 - 0.085 * a, 0.02 * u, { fond: "primaire", opacite: 0.8 }),
    )
    // En tête, une petite topiaire (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.035 * a
      els.push(
        rond("d_topiaire_tete", f, kx, ky, 0.016 * u, { fond: "primaire" }),
        D({ id: "d_tronc_tete", genre: "pastille", x: kx - 0.002 * u, y: ky + 0.014 * a, w: 0.004 * u, h: 0.02 * a, fond: "discret" }),
        D({ id: "d_pot_tete", genre: "pastille", x: kx - 0.01 * u, y: ky + 0.032 * a, w: 0.02 * u, h: 0.014 * a, fond: "accent", rayon: 0.003 * u }),
      )
    }
    return els
  },
}

// ── 422. Audioguide ──────────────────────────────────────────────────────────
// La visite guidée : un ivoire de vieille ville, la guide et son parapluie levé au pied, quatre visiteurs qui suivent, un plan déplié, un repère en tête.
const audioguide: Theme = {
  id: "audioguide", nom: "Audioguide", ambiance: "Festif",
  description: "La visite guidée : un ivoire de vieille ville, la guide au pied qui lève son parapluie rouge, quatre visiteurs qui la suivent en file, un plan de la ville déplié avec son itinéraire en pointillés, un repère de carte en tête.",
  pourQui: "Visites guidées, guides conférenciers, balades commentées, guides touristiques",
  palette: { fond: "#FAF0E2", surface: "#FFFFFF", texte: "#24180C", primaire: "#A0381A", accent: "#1F4C6A", discret: "#5A4A3A" },
  polices: LARGES,
  textes: textesDe("primaire", 0.11, 0.066),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), gx = xD - 0.05 * u
    // La guide : le corps, la tête, le bras levé et le parapluie.
    els.push(
      D({ id: "d_corps_guide", genre: "pastille", x: gx - 0.015 * u, y: y1 - 0.08 * a, w: 0.03 * u, h: 0.08 * a, fond: "accent", rayon: 0.01 * u }),
      rond("d_tete_guide", f, gx, y1 - 0.095 * a, 0.013 * u, { fond: "texte" }),
      D({ id: "d_bras_guide", genre: "pastille", x: gx + 0.01 * u, y: y1 - 0.14 * a, w: 0.005 * u, h: 0.07 * a, fond: "texte" }),
      D({ id: "d_parapluie", genre: "pastille", x: gx - 0.02 * u, y: y1 - 0.17 * a, w: 0.07 * u, h: 0.03 * a, fond: "primaire", rayon: 0.015 * u }),
    )
    // Quatre visiteurs en file, plus petits à mesure qu'ils s'éloignent.
    for (const [k, [dx, s]] of ([[0.1, 1], [0.14, 0.92], [0.18, 0.85], [0.215, 0.78]] as const).entries()) {
      const vx = xD - dx * u
      els.push(
        D({ id: `d_visiteur${k}`, genre: "pastille", x: vx - 0.012 * s * u, y: y1 - 0.06 * s * a, w: 0.024 * s * u, h: 0.06 * s * a, fond: "discret", opacite: 0.75, rayon: 0.008 * u }),
        rond(`d_tete_visiteur${k}`, f, vx, y1 - 0.072 * s * a, 0.01 * s * u, { fond: "discret" }),
      )
    }
    // Le plan déplié, à gauche, et son itinéraire.
    const px = xD - 0.3 * u
    els.push(D({ id: "d_plan", genre: "pastille", x: px, y: y1 - 0.05 * a, w: 0.07 * u, h: 0.05 * a, fond: "surface", rayon: 0.003 * u }))
    for (let k = 0; k < 4; k++) els.push(rond(`d_etape${k}`, f, px + 0.01 * u + k * 0.016 * u, y1 - (0.015 + (k % 2) * 0.018) * a, 0.003 * u, { fond: "primaire" }))
    // En tête, un repère de carte (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        losange("d_pointe_repere_tete", f, kx, ky + 0.012 * a, 0.024 * u, "primaire"),
        rond("d_repere_tete", f, kx, ky, 0.014 * u, { fond: "primaire" }),
        rond("d_oeil_repere_tete", f, kx, ky, 0.005 * u, { fond: "fond" }),
      )
    }
    return els
  },
}

// ── 423. Porcelaine ──────────────────────────────────────────────────────────
// La porcelaine peinte : un blanc bleuté, une théière ronde au pied et ses motifs bleus, une tasse sur sa soucoupe, un filet d'or, un pinceau en tête.
const porcelaine: Theme = {
  id: "porcelaine", nom: "Porcelaine", ambiance: "Élégant",
  description: "La porcelaine peinte : un blanc bleuté, une théière ronde au pied avec son bec, son anse et son couvercle, décorée de petites fleurs bleues, une tasse sur sa soucoupe à côté, un filet doré, un pinceau fin en tête.",
  pourQui: "Peintres sur porcelaine, porcelainiers, manufactures de porcelaine, ateliers de décor sur porcelaine",
  palette: { fond: "#EEF1F8", surface: "#FFFFFF", texte: "#101C30", primaire: "#1E3F8A", accent: "#765610", discret: "#4A5466" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), tx = xD - 0.1 * u, ty = y1 - 0.065 * a
    // La théière : le corps rond, le bec, l'anse, le couvercle, le filet d'or.
    els.push(
      trait("d_bec", tx - 0.075 * u, ty - 0.01 * a, 0.06 * a, 0.014 * u, 55, "surface", { rayon: 0.007 * u }),
      rond("d_anse", f, tx + 0.065 * u, ty, 0.022 * u, { bordure: "primaire", epaisseur: 0.006 * u }),
      rond("d_theiere", f, tx, ty, 0.06 * u, { fond: "surface" }),
      D({ id: "d_filet_or", genre: "pastille", x: tx - 0.06 * u, y: ty - 0.003 * a, w: 0.12 * u, h: 0.005 * a, fond: "accent" }),
      D({ id: "d_couvercle", genre: "pastille", x: tx - 0.025 * u, y: ty - 0.068 * a, w: 0.05 * u, h: 0.014 * a, fond: "surface", rayon: 0.007 * u }),
      rond("d_bouton", f, tx, ty - 0.074 * a, 0.007 * u, { fond: "accent" }),
    )
    // Les petites fleurs bleues sur la panse.
    for (const [k, [dx, dy]] of ([[-0.03, 0.025], [0.005, 0.03], [0.035, 0.02], [-0.015, -0.03], [0.025, -0.028]] as const).entries()) {
      els.push(rond(`d_fleur${k}`, f, tx + dx * u, ty + dy * a, 0.006 * u, { fond: "primaire" }))
    }
    // La tasse et sa soucoupe, à gauche.
    const cx = xD - 0.27 * u
    els.push(
      D({ id: "d_soucoupe", genre: "pastille", x: cx - 0.04 * u, y: y1 - 0.01 * a, w: 0.08 * u, h: 0.01 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_tasse", genre: "pastille", x: cx - 0.025 * u, y: y1 - 0.05 * a, w: 0.05 * u, h: 0.04 * a, fond: "surface", rayon: 0.012 * u }),
      D({ id: "d_filet_tasse", genre: "pastille", x: cx - 0.025 * u, y: y1 - 0.046 * a, w: 0.05 * u, h: 0.004 * a, fond: "accent" }),
    )
    // En tête, un pinceau fin (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        trait("d_pinceau_tete", kx, ky, 0.06 * a, 0.006 * u, 40, "discret", { rayon: 0.003 * u }),
        trait("d_pointe_pinceau_tete", kx - 0.022 * u, ky + 0.026 * a, 0.016 * a, 0.008 * u, 40, "primaire", { rayon: 0.004 * u }),
      )
    }
    return els
  },
}

// ── 424. Enluminure ──────────────────────────────────────────────────────────
// L'enluminure : un vélin, un manuscrit ouvert au pied, sa lettrine carmin cernée d'or, ses lignes, la plume et l'encrier, un fleuron en tête.
const enluminure: Theme = {
  id: "enluminure", nom: "Enluminure", ambiance: "Rétro",
  description: "L'enluminure : un vélin chaud, un manuscrit ouvert au pied avec sa grande lettrine carmin cernée de bleu lapis, ses lignes d'écriture et sa marge ornée, une plume d'oie et son encrier à côté, un fleuron en tête.",
  pourQui: "Enlumineurs, ateliers d'enluminure, manuscrits enluminés, scriptoriums et musées du livre",
  palette: { fond: "#F5EDD8", surface: "#FFFCF2", texte: "#22180C", primaire: "#7A1E2A", accent: "#1E4A7A", discret: "#5A4C36" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), mx = xD - 0.22 * u, my = y1 - 0.12 * a
    // Le manuscrit ouvert : deux pages et la reliure.
    els.push(
      D({ id: "d_page0", genre: "pastille", x: mx, y: my, w: 0.11 * u, h: 0.12 * a, fond: "surface", rayon: 0.004 * u }),
      D({ id: "d_page1", genre: "pastille", x: mx + 0.112 * u, y: my, w: 0.11 * u, h: 0.12 * a, fond: "surface", rayon: 0.004 * u }),
      D({ id: "d_reliure", genre: "pastille", x: mx + 0.108 * u, y: my - 0.004 * a, w: 0.008 * u, h: 0.128 * a, fond: "discret" }),
    )
    // La lettrine : un carré carmin cerné de lapis.
    els.push(
      D({ id: "d_lettrine_cadre", genre: "pastille", x: mx + 0.01 * u, y: my + 0.01 * a, w: 0.036 * u, h: 0.036 * a, fond: "accent" }),
      D({ id: "d_lettrine", genre: "pastille", x: mx + 0.014 * u, y: my + 0.014 * a, w: 0.028 * u, h: 0.028 * a, fond: "primaire" }),
    )
    // Les lignes d'écriture des deux pages.
    for (let k = 0; k < 7; k++) {
      const w0 = k < 3 ? 0.05 : 0.09
      els.push(D({ id: `d_ligne_g${k}`, genre: "pastille", x: mx + (k < 3 ? 0.052 : 0.01) * u, y: my + 0.014 * a + k * 0.014 * a, w: w0 * u, h: 0.004 * a, fond: "texte", opacite: 0.5 }))
      els.push(D({ id: `d_ligne_d${k}`, genre: "pastille", x: mx + 0.122 * u, y: my + 0.014 * a + k * 0.014 * a, w: 0.09 * u, h: 0.004 * a, fond: "texte", opacite: 0.5 }))
    }
    // La marge ornée de la page de droite.
    for (let k = 0; k < 3; k++) els.push(rond(`d_ornement${k}`, f, mx + 0.215 * u, my + 0.03 * a + k * 0.035 * a, 0.004 * u, { fond: "primaire" }))
    // L'encrier et la plume, à gauche.
    const ex = xD - 0.29 * u
    els.push(
      D({ id: "d_encrier", genre: "pastille", x: ex, y: y1 - 0.03 * a, w: 0.04 * u, h: 0.03 * a, fond: "texte", rayon: 0.008 * u }),
      trait("d_plume", ex + 0.03 * u, y1 - 0.075 * a, 0.08 * a, 0.012 * u, 25, "discret", { rayon: 0.006 * u, opacite: 0.8 }),
    )
    // En tête, un fleuron (absent avec une photo) : un losange carmin et ses quatre points de lapis.
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(losange("d_fleuron_tete", f, kx, ky, 0.026 * u, "primaire"))
      for (const [k, [dx, dy]] of ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).entries()) {
        els.push(rond(`d_point_fleuron${k}_tete`, f, kx + dx * 0.022 * u, ky + dy * 0.022 * a, 0.004 * u, { fond: "accent" }))
      }
    }
    return els
  },
}

export const THEMES_PATRIMOINE: readonly Theme[] = [donjon, phare, orgue, carillon, buis, audioguide, porcelaine, enluminure]
