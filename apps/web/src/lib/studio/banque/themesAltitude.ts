// themesAltitude.ts — la collection « Altitude » : huit styles pour la montagne, ses lacs et ses métiers (v826).
//
// Les téléphériques, les refuges, l'alpinisme, la transhumance, les thermes, les bûcherons, les bases de loisirs,
// les belvédères. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement,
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


// Un sommet : deux pentes à 45° qui se rejoignent en (px, py), de demi-largeur w (en largeur) et de même hauteur.
// w*u en largeur et w*a en hauteur ont la même longueur en pixels : la pente reste à 45° dans tous les formats.
const sommet = (id: string, px: number, py: number, w: number, ep: number, fond: Element["fond"], u: number, a: number, o: Partial<Element> = {}): Element[] => [
  trait(`${id}_g`, px - (w * u) / 2, py + (w * a) / 2, w * 1.414 * a, ep, 45, fond, o),
  trait(`${id}_d`, px + (w * u) / 2, py + (w * a) / 2, w * 1.414 * a, ep, -45, fond, o),
]

// ── 433. Téléphérique ────────────────────────────────────────────────────────
// Les remontées mécaniques : un blanc de glacier, le pylône et ses câbles au pied, une cabine rouge suspendue, des sapins, une cabine en tête.
const telepherique: Theme = {
  id: "telepherique", nom: "Téléphérique", ambiance: "Festif",
  description: "Les remontées mécaniques : un blanc de glacier, un pylône au pied avec sa traverse, deux câbles tendus, une cabine rouge suspendue à ses bras avec ses vitres, une rangée de sapins en contrebas, une petite cabine en tête.",
  pourQui: "Téléphériques, funiculaires, remontées mécaniques, télécabines de montagne",
  palette: { fond: "#E8EEF4", surface: "#FFFFFF", texte: "#10202E", primaire: "#B0261E", accent: "#1E4A6E", discret: "#44525E" },
  polices: LARGES,
  textes: textesDe("accent", 0.11, 0.066),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), x0 = xD - 0.3 * u, cy = y1 - 0.22 * a
    // Le pylône et sa traverse, à droite.
    els.push(
      D({ id: "d_pylone", genre: "pastille", x: xD - 0.03 * u, y: cy - 0.01 * a, w: 0.012 * u, h: 0.23 * a, fond: "discret" }),
      D({ id: "d_traverse", genre: "pastille", x: xD - 0.05 * u, y: cy - 0.012 * a, w: 0.05 * u, h: 0.01 * a, fond: "discret" }),
    )
    // Les deux câbles.
    els.push(
      D({ id: "d_cable0", genre: "pastille", x: x0, y: cy - 0.008 * a, w: 0.28 * u, h: 0.003 * a, fond: "texte", opacite: 0.7 }),
      D({ id: "d_cable1", genre: "pastille", x: x0, y: cy + 0.004 * a, w: 0.28 * u, h: 0.003 * a, fond: "texte", opacite: 0.7 }),
    )
    // La cabine : le chariot, la suspente, la caisse, ses vitres.
    const kx = xD - 0.17 * u
    els.push(
      D({ id: "d_chariot", genre: "pastille", x: kx - 0.016 * u, y: cy - 0.01 * a, w: 0.032 * u, h: 0.012 * a, fond: "texte", rayon: 0.004 * u }),
      D({ id: "d_suspente", genre: "pastille", x: kx - 0.003 * u, y: cy, w: 0.006 * u, h: 0.03 * a, fond: "texte" }),
      D({ id: "d_cabine", genre: "pastille", x: kx - 0.04 * u, y: cy + 0.03 * a, w: 0.08 * u, h: 0.065 * a, fond: "primaire", rayon: 0.012 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_vitre${k}`, genre: "pastille", x: kx - 0.032 * u + k * 0.023 * u, y: cy + 0.04 * a, w: 0.018 * u, h: 0.022 * a, fond: "surface", rayon: 0.003 * u }))
    // Les sapins en contrebas : deux étages de feuillage sur un tronc.
    for (const [k, [dx, s]] of ([[0.04, 1], [0.1, 1.3], [0.16, 0.9], [0.24, 1.15], [0.29, 0.8]] as const).entries()) {
      const sx = xD - dx * u
      els.push(
        D({ id: `d_tronc${k}`, genre: "pastille", x: sx - 0.003 * u, y: y1 - 0.02 * a, w: 0.006 * u, h: 0.02 * a, fond: "discret" }),
        losange(`d_sapin${k}a`, f, sx, y1 - 0.035 * s * a, 0.032 * s * u, "accent"),
        losange(`d_sapin${k}b`, f, sx, y1 - 0.058 * s * a, 0.022 * s * u, "accent"),
      )
    }
    // En tête, une petite cabine (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.025 * a
      els.push(
        D({ id: "d_cable_tete", genre: "pastille", x: tx - 0.03 * u, y: ty, w: 0.06 * u, h: 0.003 * a, fond: "texte" }),
        D({ id: "d_suspente_tete", genre: "pastille", x: tx - 0.002 * u, y: ty, w: 0.004 * u, h: 0.014 * a, fond: "texte" }),
        D({ id: "d_cabine_tete", genre: "pastille", x: tx - 0.018 * u, y: ty + 0.014 * a, w: 0.036 * u, h: 0.03 * a, fond: "primaire", rayon: 0.006 * u }),
      )
    }
    return els
  },
}

// ── 434. Refuge ──────────────────────────────────────────────────────────────
// Le refuge de montagne : un lin chaud, une cabane de pierre et de bois au pied, son toit pentu et sa cheminée qui fume, le poteau indicateur, un toit en tête.
const refuge: Theme = {
  id: "refuge", nom: "Refuge", ambiance: "Chaleureux",
  description: "Le refuge de montagne : un lin chaud, une cabane au pied avec son toit pentu, sa porte et sa fenêtre éclairée, la cheminée qui fume, un poteau indicateur et ses deux flèches, des pierres sur le sentier, un toit en tête.",
  pourQui: "Refuges de montagne, refuges gardés, gîtes d'étape, cabanes d'altitude",
  palette: { fond: "#EDE5D6", surface: "#FFFBF2", texte: "#20180E", primaire: "#5A3A1E", accent: "#2E5A3A", discret: "#57493A" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), hx = xD - 0.11 * u
    // La fumée, puis la cheminée.
    for (const [k, [dx, dy, r]] of ([[0.04, 0.2, 0.01], [0.05, 0.225, 0.014], [0.035, 0.255, 0.017]] as const).entries()) {
      els.push(rond(`d_fumee${k}`, f, hx + dx * u, y1 - dy * a, r * u, { fond: "discret", opacite: 0.3 }))
    }
    els.push(D({ id: "d_cheminee", genre: "pastille", x: hx + 0.032 * u, y: y1 - 0.19 * a, w: 0.018 * u, h: 0.05 * a, fond: "discret" }))
    // Les murs, le toit à deux pentes, la porte, la fenêtre éclairée.
    els.push(
      D({ id: "d_murs", genre: "pastille", x: hx - 0.07 * u, y: y1 - 0.1 * a, w: 0.14 * u, h: 0.1 * a, fond: "primaire" }),
      ...sommet("d_toit", hx, y1 - 0.18 * a, 0.085, 0.016 * u, "texte", u, a),
      D({ id: "d_porte", genre: "pastille", x: hx - 0.015 * u, y: y1 - 0.06 * a, w: 0.03 * u, h: 0.06 * a, fond: "texte", rayon: 0.004 * u }),
      D({ id: "d_fenetre", genre: "pastille", x: hx + 0.03 * u, y: y1 - 0.08 * a, w: 0.026 * u, h: 0.024 * a, fond: "surface" }),
    )
    // Le poteau indicateur et ses flèches, à gauche.
    const px = xD - 0.27 * u
    els.push(
      D({ id: "d_poteau", genre: "pastille", x: px - 0.004 * u, y: y1 - 0.13 * a, w: 0.008 * u, h: 0.13 * a, fond: "primaire" }),
      D({ id: "d_fleche0", genre: "pastille", x: px, y: y1 - 0.12 * a, w: 0.055 * u, h: 0.018 * a, fond: "accent" }),
      losange("d_pointe0", f, px + 0.055 * u, y1 - 0.111 * a, 0.018 * u, "accent"),
      D({ id: "d_fleche1", genre: "pastille", x: px - 0.05 * u, y: y1 - 0.09 * a, w: 0.05 * u, h: 0.018 * a, fond: "accent", opacite: 0.75 }),
      losange("d_pointe1", f, px - 0.05 * u, y1 - 0.081 * a, 0.018 * u, "accent"),
    )
    // Les pierres du sentier.
    for (const [k, [dx, r]] of ([[0.19, 0.008], [0.215, 0.006], [0.235, 0.007]] as const).entries()) els.push(rond(`d_pierre${k}`, f, xD - dx * u, y1 - 0.008 * a, r * u, { fond: "discret", opacite: 0.6 }))
    // En tête, un toit (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.02 * a
      els.push(...sommet("d_toit_tete", tx, ty, 0.026, 0.006 * u, "primaire", u, a))
      els.push(D({ id: "d_maison_tete", genre: "pastille", x: tx - 0.016 * u, y: ty + 0.02 * a, w: 0.032 * u, h: 0.022 * a, fond: "primaire" }))
    }
    return els
  },
}

// ── 435. Piolet ──────────────────────────────────────────────────────────────
// L'alpinisme : un gris de glace, un sommet enneigé au pied et son drapeau, un piolet planté, une corde lovée orange, un piolet en tête.
const piolet: Theme = {
  id: "piolet", nom: "Piolet", ambiance: "Brut",
  description: "L'alpinisme : un gris de glace, la ligne d'un sommet au pied avec sa calotte de neige et son petit drapeau orange, un piolet planté dans la pente, une corde d'escalade lovée en anneaux, un piolet en tête.",
  pourQui: "Guides de haute montagne, compagnies des guides, alpinisme, cascades de glace",
  palette: { fond: "#DFE6EB", surface: "#FFFFFF", texte: "#0E1820", primaire: "#2A3A4A", accent: "#9A380E", discret: "#45525C" },
  polices: NOIRES,
  textes: textesDe("accent", 0.12, 0.07),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), sx = xD - 0.14 * u, sy = y1 - 0.15 * a
    // Le sommet : deux pentes, la calotte de neige, le drapeau.
    els.push(
      ...sommet("d_pente", sx, sy, 0.14, 0.012 * u, "primaire", u, a),
      ...sommet("d_neige", sx, sy, 0.04, 0.02 * u, "surface", u, a),
      D({ id: "d_hampe", genre: "pastille", x: sx - 0.002 * u, y: sy - 0.05 * a, w: 0.004 * u, h: 0.05 * a, fond: "texte" }),
      D({ id: "d_drapeau", genre: "pastille", x: sx + 0.002 * u, y: sy - 0.05 * a, w: 0.03 * u, h: 0.016 * a, fond: "accent" }),
    )
    // Le piolet planté : le manche penché, la tête, le pic.
    const px = xD - 0.055 * u, py = y1 - 0.07 * a
    els.push(
      trait("d_manche", px, py, 0.12 * a, 0.008 * u, 15, "texte", { rayon: 0.004 * u }),
      trait("d_tete_piolet", px + 0.015 * u, py - 0.056 * a, 0.05 * a, 0.01 * u, 105, "texte", { rayon: 0.003 * u }),
      losange("d_pic", f, px - 0.008 * u, py - 0.062 * a, 0.014 * u, "texte"),
    )
    // La corde lovée, à gauche.
    const cx = xD - 0.27 * u
    for (const [k, r] of ([0.034, 0.026, 0.018] as const).entries()) els.push(rond(`d_anneau${k}`, f, cx, y1 - 0.04 * a, r * u, { bordure: "accent", epaisseur: 0.005 * u }))
    els.push(trait("d_brin", cx + 0.04 * u, y1 - 0.02 * a, 0.04 * a, 0.005 * u, -50, "accent"))
    // En tête, un piolet (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.04 * a
      els.push(
        trait("d_piolet_tete", tx, ty, 0.05 * a, 0.005 * u, 15, "primaire", { rayon: 0.0025 * u }),
        trait("d_tete_piolet_tete", tx + 0.007 * u, ty - 0.023 * a, 0.024 * a, 0.006 * u, 105, "accent", { rayon: 0.002 * u }),
      )
    }
    return els
  },
}

// ── 436. Sonnaille ───────────────────────────────────────────────────────────
// La transhumance : un vert d'estive pâle, une grosse sonnaille de laiton au pied sur son collier rouge, trois moutons, des fleurs des prés, une cloche en tête.
const sonnaille: Theme = {
  id: "sonnaille", nom: "Sonnaille", ambiance: "Chaleureux",
  description: "La transhumance : un vert d'estive pâle, une grosse sonnaille de laiton au pied pendue à son collier de cuir rouge, son battant, trois moutons laineux qui montent vers l'estive, quelques fleurs des prés, une petite cloche en tête.",
  pourQui: "Fêtes de la transhumance, bergeries, estives, pastoralisme, élevages ovins",
  palette: { fond: "#EEF2E2", surface: "#FFFFFF", texte: "#18200E", primaire: "#6A5016", accent: "#8A2A1E", discret: "#4C5640" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.08 * u, by = y1 - 0.2 * a
    // Le collier, la boucle, la sonnaille, sa lèvre, son battant.
    els.push(
      D({ id: "d_collier", genre: "pastille", x: bx - 0.06 * u, y: by - 0.012 * a, w: 0.12 * u, h: 0.016 * a, fond: "accent", rayon: 0.008 * u }),
      D({ id: "d_boucle", genre: "cadre", x: bx - 0.012 * u, y: by - 0.016 * a, w: 0.024 * u, h: 0.024 * a, bordure: "primaire", epaisseur: 0.004 * u }),
      D({ id: "d_sonnaille", genre: "pastille", x: bx - 0.035 * u, y: by + 0.008 * a, w: 0.07 * u, h: 0.1 * a, fond: "primaire", rayon: 0.022 * u }),
      D({ id: "d_levre", genre: "pastille", x: bx - 0.042 * u, y: by + 0.096 * a, w: 0.084 * u, h: 0.014 * a, fond: "primaire", rayon: 0.007 * u }),
      rond("d_battant", f, bx, by + 0.12 * a, 0.01 * u, { fond: "texte" }),
    )
    // Trois moutons : la laine en trois boules, la tête, les pattes.
    for (const [k, [dx, s]] of ([[0.19, 1.5], [0.25, 1.25], [0.3, 1.05]] as const).entries()) {
      const mx = xD - dx * u, my = y1 - 0.04 * s * a
      els.push(
        D({ id: `d_patte${k}a`, genre: "pastille", x: mx - 0.014 * s * u, y: my, w: 0.005 * s * u, h: 0.026 * s * a, fond: "discret" }),
        D({ id: `d_patte${k}b`, genre: "pastille", x: mx + 0.01 * s * u, y: my, w: 0.005 * s * u, h: 0.026 * s * a, fond: "discret" }),
        rond(`d_laine${k}a`, f, mx - 0.012 * s * u, my - 0.004 * s * a, 0.017 * s * u, { fond: "surface", bordure: "discret", epaisseur: 0.002 * u }),
        rond(`d_laine${k}b`, f, mx + 0.01 * s * u, my - 0.004 * s * a, 0.017 * s * u, { fond: "surface", bordure: "discret", epaisseur: 0.002 * u }),
        rond(`d_laine${k}c`, f, mx, my - 0.016 * s * a, 0.017 * s * u, { fond: "surface", bordure: "discret", epaisseur: 0.002 * u }),
        rond(`d_tete${k}`, f, mx - 0.03 * s * u, my - 0.012 * s * a, 0.009 * s * u, { fond: "texte" }),
      )
    }
    // Des fleurs des prés.
    for (const [k, [dx, dy]] of ([[0.14, 0.01], [0.16, 0.03], [0.12, 0.025]] as const).entries()) els.push(rond(`d_fleur${k}`, f, xD - dx * u, y1 - dy * a, 0.005 * u, { fond: "accent", opacite: 0.75 }))
    // En tête, une petite cloche (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.025 * a
      els.push(
        D({ id: "d_collier_tete", genre: "pastille", x: tx - 0.022 * u, y: ty - 0.006 * a, w: 0.044 * u, h: 0.008 * a, fond: "accent", rayon: 0.004 * u }),
        D({ id: "d_cloche_tete", genre: "pastille", x: tx - 0.014 * u, y: ty, w: 0.028 * u, h: 0.036 * a, fond: "primaire", rayon: 0.01 * u }),
      )
    }
    return els
  },
}

// ── 437. Thermes ─────────────────────────────────────────────────────────────
// La station thermale : un vert d'eau minérale, une colonnade au pied et son fronton, le bassin et sa vapeur, une goutte en tête.
const thermes: Theme = {
  id: "thermes", nom: "Thermes", ambiance: "Élégant",
  description: "La station thermale : un vert d'eau minérale, une colonnade au pied avec ses quatre colonnes, leur fronton et leur socle, un bassin d'eau chaude devant d'où monte la vapeur en volutes, une goutte d'eau en tête.",
  pourQui: "Stations thermales, thermes, cures thermales, établissements thermaux",
  palette: { fond: "#E4F0EF", surface: "#FFFFFF", texte: "#0C2024", primaire: "#1A585E", accent: "#82561C", discret: "#3E5458" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.17 * u, base = y1 - 0.05 * a
    // Le fronton, l'entablement, les colonnes et le socle.
    els.push(
      ...sommet("d_fronton", cx + 0.08 * u, base - 0.205 * a, 0.08, 0.01 * u, "primaire", u, a),
      D({ id: "d_entablement", genre: "pastille", x: cx, y: base - 0.125 * a, w: 0.16 * u, h: 0.016 * a, fond: "primaire" }),
      D({ id: "d_socle", genre: "pastille", x: cx - 0.006 * u, y: base, w: 0.172 * u, h: 0.012 * a, fond: "primaire" }),
    )
    for (let k = 0; k < 4; k++) {
      const kx = cx + 0.012 * u + k * 0.042 * u
      els.push(
        D({ id: `d_colonne${k}`, genre: "pastille", x: kx, y: base - 0.11 * a, w: 0.018 * u, h: 0.11 * a, fond: "surface" }),
        D({ id: `d_chapiteau${k}`, genre: "pastille", x: kx - 0.004 * u, y: base - 0.112 * a, w: 0.026 * u, h: 0.008 * a, fond: "accent" }),
      )
    }
    // Le bassin et sa vapeur.
    els.push(D({ id: "d_bassin", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.03 * a, w: 0.3 * u, h: 0.03 * a, fond: "primaire", opacite: 0.35, rayon: 0.015 * u }))
    for (const [k, [dx, dy, r]] of ([[0.27, 0.06, 0.012], [0.25, 0.085, 0.009], [0.28, 0.105, 0.007]] as const).entries()) {
      els.push(rond(`d_vapeur${k}`, f, xD - dx * u, y1 - dy * a, r * u, { bordure: "discret", epaisseur: 0.003 * u, opacite: 0.7 }))
    }
    // En tête, une goutte (absente avec une photo) : la pointe et le rond.
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.04 * a
      els.push(
        losange("d_pointe_tete", f, tx, ty - 0.01 * a, 0.02 * u, "primaire"),
        rond("d_goutte_tete", f, tx, ty, 0.014 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 438. Bûcheron ────────────────────────────────────────────────────────────
// Le bûcheron : un vert de forêt profonde, une pile de bûches au pied et leurs cernes, la hache plantée dans la souche, des sapins, un sapin en tête.
const bucheron: Theme = {
  id: "bucheron", nom: "Bûcheron", ambiance: "Brut",
  description: "Le bûcheron : un vert de forêt profonde, une pile de bûches au pied dont on voit les cernes, une souche où est plantée la hache, deux grands sapins derrière, un petit sapin en tête.",
  pourQui: "Bûcherons, élagueurs, abattage d'arbres, bois de chauffage, travaux forestiers",
  palette: { fond: "#18221A", surface: "#232E24", texte: "#EEF0E6", primaire: "#D8A45C", accent: "#9CC48A", discret: "#B2BAA8" },
  polices: NOIRES,
  textes: textesDe("primaire", 0.12, 0.07),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Deux grands sapins derrière.
    for (const [k, [dx, s]] of ([[0.05, 1.3], [0.3, 1]] as const).entries()) {
      const sx = xD - dx * u
      for (let j = 0; j < 3; j++) els.push(losange(`d_sapin${k}${j}`, f, sx, y1 - (0.06 + j * 0.045) * s * a, (0.07 - j * 0.017) * s * u, "accent"))
      els.push(D({ id: `d_fut${k}`, genre: "pastille", x: sx - 0.004 * u, y: y1 - 0.04 * a, w: 0.008 * u, h: 0.04 * a, fond: "discret" }))
    }
    // La pile de bûches : trois en bas, deux au-dessus, une en haut.
    const px = xD - 0.2 * u
    for (const [k, [dx, dy]] of ([[0, 0], [0.04, 0], [0.08, 0], [0.02, 1], [0.06, 1], [0.04, 2]] as const).entries()) {
      const bx = px + dx * u, by = y1 - (0.02 + dy * 0.036) * a
      els.push(
        rond(`d_buche${k}`, f, bx, by, 0.019 * u, { fond: "primaire" }),
        rond(`d_cerne${k}`, f, bx, by, 0.009 * u, { bordure: "fond", epaisseur: 0.003 * u }),
      )
    }
    // La souche et la hache plantée.
    const sx = xD - 0.13 * u
    els.push(
      D({ id: "d_souche", genre: "pastille", x: sx - 0.025 * u, y: y1 - 0.04 * a, w: 0.05 * u, h: 0.04 * a, fond: "primaire", opacite: 0.8, rayon: 0.005 * u }),
      trait("d_manche", sx + 0.012 * u, y1 - 0.08 * a, 0.08 * a, 0.007 * u, 25, "discret", { rayon: 0.0035 * u }),
      D({ id: "d_lame", genre: "pastille", x: sx - 0.012 * u, y: y1 - 0.052 * a, w: 0.026 * u, h: 0.016 * a, fond: "surface", rotation: 25 }),
    )
    // En tête, un petit sapin (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.04 * a
      els.push(
        losange("d_sapin_tete", f, tx, ty, 0.03 * u, "accent"),
        losange("d_cime_tete", f, tx, ty - 0.018 * a, 0.02 * u, "accent"),
      )
    }
    return els
  },
}

// ── 439. Pédalo ──────────────────────────────────────────────────────────────
// La base de loisirs : une crème d'été, un lac en bandes au pied, un pédalo et son auvent rayé, des roseaux, une bouée, une bouée en tête.
const pedalo: Theme = {
  id: "pedalo", nom: "Pédalo", ambiance: "Festif",
  description: "La base de loisirs : une crème d'été, l'eau d'un lac en bandes bleues au pied, un pédalo qui flotte avec sa roue à aubes et son auvent rayé sur deux montants, des roseaux sur la rive, une bouée rouge, une petite bouée en tête.",
  pourQui: "Bases de loisirs, plans d'eau, locations de pédalos et de barques, lacs de baignade",
  palette: { fond: "#FFF3DC", surface: "#FFFFFF", texte: "#1C1408", primaire: "#0E5A7A", accent: "#AE3E28", discret: "#5A4C36" },
  polices: LARGES,
  textes: textesDe("accent", 0.11, 0.066),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), x0 = xD - 0.3 * u
    // L'eau en trois bandes.
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_eau${k}`, genre: "pastille", x: x0 + k * 0.02 * u, y: y1 - (0.016 + k * 0.016) * a, w: (0.3 - k * 0.04) * u, h: 0.01 * a, fond: "primaire", opacite: 0.45 - k * 0.1, rayon: 0.005 * u }))
    // Le pédalo : la coque, les sièges, la roue, l'auvent et ses montants.
    const px = xD - 0.14 * u, py = y1 - 0.055 * a
    els.push(
      D({ id: "d_montant0", genre: "pastille", x: px - 0.05 * u, y: py - 0.08 * a, w: 0.005 * u, h: 0.08 * a, fond: "texte" }),
      D({ id: "d_montant1", genre: "pastille", x: px + 0.045 * u, y: py - 0.08 * a, w: 0.005 * u, h: 0.08 * a, fond: "texte" }),
      D({ id: "d_auvent", genre: "pastille", x: px - 0.06 * u, y: py - 0.095 * a, w: 0.12 * u, h: 0.02 * a, fond: "accent", rayon: 0.006 * u }),
      D({ id: "d_siege", genre: "pastille", x: px - 0.035 * u, y: py - 0.035 * a, w: 0.03 * u, h: 0.035 * a, fond: "surface", rayon: 0.005 * u }),
      D({ id: "d_coque", genre: "pastille", x: px - 0.07 * u, y: py, w: 0.14 * u, h: 0.03 * a, fond: "primaire", rayon: 0.015 * u }),
      rond("d_roue", f, px + 0.03 * u, py - 0.005 * a, 0.02 * u, { bordure: "surface", epaisseur: 0.005 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_raie${k}`, genre: "pastille", x: px - 0.045 * u + k * 0.035 * u, y: py - 0.095 * a, w: 0.014 * u, h: 0.02 * a, fond: "surface" }))
    // Les roseaux de la rive, à gauche, et la bouée.
    for (const [k, [dx, h, r]] of ([[0.29, 0.09, -8], [0.275, 0.11, 4], [0.26, 0.08, 12]] as const).entries()) {
      els.push(trait(`d_roseau${k}`, xD - dx * u, y1 - h / 2 * a, h * a, 0.005 * u, r, "discret"))
    }
    els.push(rond("d_bouee", f, xD - 0.035 * u, y1 - 0.03 * a, 0.017 * u, { bordure: "accent", epaisseur: 0.008 * u }))
    // En tête, une petite bouée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.04 * a
      els.push(rond("d_bouee_tete", f, tx, ty, 0.017 * u, { bordure: "accent", epaisseur: 0.008 * u }))
    }
    return els
  },
}

// ── 440. Belvédère ───────────────────────────────────────────────────────────
// Le point de vue : un lilas de crépuscule, trois sommets au pied, le soleil qui se couche derrière, la longue-vue à pièces sur son pied, un sommet en tête.
const belvedere: Theme = {
  id: "belvedere", nom: "Belvédère", ambiance: "Élégant",
  description: "Le point de vue : un lilas de crépuscule, la ligne de trois sommets au pied, le soleil cuivré qui se couche derrière le plus haut, une longue-vue à pièces sur son pied, tournée vers le panorama, un sommet en tête.",
  pourQui: "Belvédères, points de vue, tables d'orientation, panoramas de montagne",
  palette: { fond: "#EFE9F2", surface: "#FFFFFF", texte: "#1C1424", primaire: "#4A2E6A", accent: "#84461A", discret: "#54485E" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le soleil, derrière le plus haut sommet.
    els.push(rond("d_soleil", f, xD - 0.17 * u, y1 - 0.15 * a, 0.035 * u, { fond: "accent", opacite: 0.55 }))
    // Trois sommets.
    for (const [k, [dx, w]] of ([[0.24, 0.07], [0.16, 0.12], [0.06, 0.08]] as const).entries()) {
      els.push(...sommet(`d_sommet${k}`, xD - dx * u, y1 - w * a, w, 0.009 * u, "primaire", u, a, { opacite: k === 1 ? 1 : 0.7 }))
    }
    // La longue-vue sur son pied, devant à droite.
    const lx = xD - 0.04 * u
    els.push(
      D({ id: "d_pied_vue", genre: "pastille", x: lx - 0.004 * u, y: y1 - 0.08 * a, w: 0.008 * u, h: 0.08 * a, fond: "texte" }),
      D({ id: "d_socle_vue", genre: "pastille", x: lx - 0.02 * u, y: y1 - 0.01 * a, w: 0.04 * u, h: 0.01 * a, fond: "texte" }),
      trait("d_vue", lx - 0.01 * u, y1 - 0.095 * a, 0.05 * a, 0.022 * u, -70, "discret", { rayon: 0.008 * u }),
    )
    // En tête, un sommet (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, tx = X(f, 0.09), ty = y0 + 0.02 * a
      els.push(...sommet("d_sommet_tete", tx, ty, 0.028, 0.006 * u, "primaire", u, a))
    }
    return els
  },
}

export const THEMES_ALTITUDE: readonly Theme[] = [telepherique, refuge, piolet, sonnaille, thermes, bucheron, pedalo, belvedere]
