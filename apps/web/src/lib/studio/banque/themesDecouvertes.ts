// themesDecouvertes.ts — la collection « Découvertes » : huit styles pour les lieux de science et de curiosité (v824).
//
// Les fossiles, l'astronomie, l'archéologie, les ateliers scientifiques, les trains à vapeur, les papillons, la mine,
// le modélisme. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur seulement,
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

// ── 425. Fossile ─────────────────────────────────────────────────────────────
// Le muséum : une pierre calcaire, une grande ammonite au pied et ses spires, des vertèbres alignées, un os, le pinceau du fouilleur, un os en tête.
const fossile: Theme = {
  id: "fossile", nom: "Fossile", ambiance: "Rétro",
  description: "Le muséum : une pierre calcaire, une grande ammonite au pied avec ses spires qui s'enroulent, une rangée de vertèbres, un os long posé devant, le pinceau du paléontologue, un petit os en tête.",
  pourQui: "Muséums d'histoire naturelle, paléontologues, parcs à dinosaures, musées de fossiles",
  palette: { fond: "#ECE6DA", surface: "#FFFCF5", texte: "#1E1912", primaire: "#6A4A26", accent: "#2F5A50", discret: "#554B3E" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), ax = xD - 0.09 * u, ay = y1 - 0.09 * a
    // L'ammonite : des spires de plus en plus petites, décalées vers le centre.
    for (const [k, [r, dx]] of ([[0.075, 0], [0.056, -0.012], [0.038, -0.02], [0.021, -0.025]] as const).entries()) {
      els.push(rond(`d_spire${k}`, f, ax + dx * u, ay, r * u, { ...(k === 0 ? { fond: "surface" as const } : {}), bordure: "primaire", epaisseur: 0.006 * u }))
    }
    // Les vertèbres, alignées, et l'os long devant.
    const vx = xD - 0.3 * u
    for (let k = 0; k < 5; k++) els.push(D({ id: `d_vertebre${k}`, genre: "pastille", x: vx + k * 0.024 * u, y: y1 - 0.08 * a, w: 0.017 * u, h: 0.024 * a, fond: "primaire", opacite: 0.6, rayon: 0.005 * u }))
    const by = y1 - 0.025 * a
    els.push(D({ id: "d_os", genre: "pastille", x: vx, y: by - 0.006 * a, w: 0.1 * u, h: 0.012 * a, fond: "discret" }))
    for (const [k, [dx, dy]] of ([[0, -0.007], [0, 0.007], [0.1, -0.007], [0.1, 0.007]] as const).entries()) {
      els.push(rond(`d_noeud${k}`, f, vx + dx * u, by + dy * a, 0.009 * u, { fond: "discret" }))
    }
    // Le pinceau du fouilleur, penché au-dessus.
    els.push(
      trait("d_manche", xD - 0.2 * u, y1 - 0.15 * a, 0.07 * a, 0.007 * u, 35, "accent", { rayon: 0.0035 * u }),
      rond("d_poils", f, xD - 0.214 * u, y1 - 0.122 * a, 0.008 * u, { fond: "accent" }),
    )
    // En tête, un petit os (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(D({ id: "d_os_tete", genre: "pastille", x: kx - 0.02 * u, y: ky - 0.004 * a, w: 0.04 * u, h: 0.008 * a, fond: "primaire" }))
      for (const [k, [dx, dy]] of ([[-0.02, -0.005], [-0.02, 0.005], [0.02, -0.005], [0.02, 0.005]] as const).entries()) {
        els.push(rond(`d_noeud${k}_tete`, f, kx + dx * u, ky + dy * a, 0.006 * u, { fond: "primaire" }))
      }
    }
    return els
  },
}

// ── 426. Lunette ─────────────────────────────────────────────────────────────
// L'astronomie : un bleu de nuit profonde, une lunette sur son trépied au pied, pointée vers le ciel, un croissant de lune, des étoiles, une étoile en tête.
const lunette: Theme = {
  id: "lunette", nom: "Lunette", ambiance: "Élégant",
  description: "L'astronomie : un bleu de nuit profonde, une lunette astronomique au pied, montée sur son trépied et pointée vers le ciel, un croissant de lune doré, quelques étoiles éparses, une étoile en tête.",
  pourQui: "Clubs d'astronomie, astronomes amateurs, soirées d'observation, sorties télescope",
  palette: { fond: "#101628", surface: "#1A2138", texte: "#EEF0F6", primaire: "#E8C35A", accent: "#8FB4E8", discret: "#AEB4C6" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), tx = xD - 0.1 * u, ty = y1 - 0.11 * a
    // Le trépied : trois pieds qui partent de la monture.
    els.push(
      trait("d_pied0", tx - 0.02 * u, y1 - 0.055 * a, 0.11 * a, 0.006 * u, 18, "texte", { opacite: 0.7 }),
      trait("d_pied1", tx + 0.02 * u, y1 - 0.055 * a, 0.11 * a, 0.006 * u, -18, "texte", { opacite: 0.7 }),
      trait("d_pied2", tx, y1 - 0.055 * a, 0.11 * a, 0.006 * u, 0, "texte", { opacite: 0.7 }),
    )
    // Le tube, penché vers le ciel, son pare-buée et la monture.
    els.push(
      trait("d_tube", tx - 0.035 * u, ty - 0.045 * a, 0.14 * a, 0.026 * u, -50, "discret", { rayon: 0.006 * u }),
      trait("d_parebuee", tx - 0.082 * u, ty - 0.088 * a, 0.03 * a, 0.032 * u, -50, "primaire", { rayon: 0.004 * u }),
      rond("d_monture", f, tx, ty, 0.012 * u, { fond: "primaire" }),
    )
    // Le croissant de lune et les étoiles, à gauche.
    const lx = xD - 0.27 * u, ly = y1 - 0.17 * a
    els.push(
      rond("d_lune", f, lx, ly, 0.03 * u, { fond: "primaire" }),
      rond("d_ombre_lune", f, lx + 0.013 * u, ly - 0.006 * a, 0.027 * u, { fond: "fond" }),
    )
    for (const [k, [dx, dy, s]] of ([[0.2, 0.06, 0.014], [0.25, 0.2, 0.01], [0.3, 0.1, 0.012], [0.16, 0.22, 0.008]] as const).entries()) {
      els.push(losange(`d_etoile${k}`, f, xD - dx * u, y1 - dy * a, s * u, "accent"))
    }
    // En tête, une étoile (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        losange("d_etoile_tete", f, kx, ky, 0.024 * u, "primaire"),
        rond("d_eclat_tete", f, kx + 0.03 * u, ky - 0.015 * a, 0.004 * u, { fond: "accent" }),
        rond("d_eclat_b_tete", f, kx + 0.022 * u, ky + 0.02 * a, 0.003 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 427. Amphore ─────────────────────────────────────────────────────────────
// L'archéologie : un sable de fouille, les couches du terrain au pied, une amphore à moitié dégagée, ses anses, la truelle, une petite amphore en tête.
const amphore: Theme = {
  id: "amphore", nom: "Amphore", ambiance: "Rétro",
  description: "L'archéologie : un sable de fouille, les couches du terrain empilées au pied, une amphore de terre cuite à moitié dégagée avec son col et ses deux anses, la truelle plantée à côté, une petite amphore en tête.",
  pourQui: "Sites archéologiques, archéologues, chantiers de fouilles, musées d'archéologie",
  palette: { fond: "#F0E4CF", surface: "#FFFBF3", texte: "#221A10", primaire: "#8C3A1C", accent: "#2C4E5E", discret: "#584A38" },
  polices: NOIRES,
  textes: textesDe("accent", 0.12, 0.07),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), x0 = xD - 0.3 * u
    // Les couches du terrain.
    for (const [k, [fond, o]] of ([["discret", 0.28], ["primaire", 0.22], ["accent", 0.16]] as const).entries()) {
      els.push(D({ id: `d_couche${k}`, genre: "pastille", x: x0, y: y1 - (0.03 + k * 0.03) * a, w: 0.3 * u, h: 0.03 * a, fond, opacite: o }))
    }
    // L'amphore : la panse, le col, la lèvre, les anses, le pied.
    const ax = xD - 0.18 * u
    els.push(
      rond("d_anse0", f, ax - 0.028 * u, y1 - 0.17 * a, 0.013 * u, { bordure: "primaire", epaisseur: 0.005 * u }),
      rond("d_anse1", f, ax + 0.028 * u, y1 - 0.17 * a, 0.013 * u, { bordure: "primaire", epaisseur: 0.005 * u }),
      losange("d_pied_amphore", f, ax, y1 - 0.065 * a, 0.03 * u, "primaire"),
      D({ id: "d_panse", genre: "pastille", x: ax - 0.032 * u, y: y1 - 0.165 * a, w: 0.064 * u, h: 0.1 * a, fond: "primaire", rayon: 0.032 * u }),
      D({ id: "d_col", genre: "pastille", x: ax - 0.012 * u, y: y1 - 0.195 * a, w: 0.024 * u, h: 0.04 * a, fond: "primaire" }),
      D({ id: "d_levre", genre: "pastille", x: ax - 0.02 * u, y: y1 - 0.2 * a, w: 0.04 * u, h: 0.01 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_frise", genre: "pastille", x: ax - 0.032 * u, y: y1 - 0.125 * a, w: 0.064 * u, h: 0.006 * a, fond: "surface", opacite: 0.8 }),
    )
    // La truelle plantée, à droite.
    const tx = xD - 0.06 * u
    els.push(
      losange("d_truelle", f, tx, y1 - 0.11 * a, 0.04 * u, "discret"),
      D({ id: "d_manche_truelle", genre: "pastille", x: tx - 0.004 * u, y: y1 - 0.2 * a, w: 0.008 * u, h: 0.07 * a, fond: "texte", rayon: 0.004 * u }),
    )
    // En tête, une petite amphore (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_col_tete", genre: "pastille", x: kx - 0.006 * u, y: ky, w: 0.012 * u, h: 0.02 * a, fond: "primaire" }),
        D({ id: "d_amphore_tete", genre: "pastille", x: kx - 0.016 * u, y: ky + 0.015 * a, w: 0.032 * u, h: 0.045 * a, fond: "primaire", rayon: 0.016 * u }),
      )
    }
    return els
  },
}

// ── 428. Éprouvette ──────────────────────────────────────────────────────────
// Les ateliers scientifiques : un vert d'eau, un portoir d'éprouvettes colorées au pied, un ballon qui fait des bulles, un atome en tête.
const eprouvette: Theme = {
  id: "eprouvette", nom: "Éprouvette", ambiance: "Festif",
  description: "Les ateliers scientifiques : un vert d'eau, un portoir au pied où tiennent quatre éprouvettes remplies de couleurs vives, un ballon de verre arrondi qui fait monter ses bulles, un atome et ses orbites en tête.",
  pourQui: "Ateliers scientifiques, fêtes de la science, centres de culture scientifique, expériences pour enfants",
  palette: { fond: "#E6F2EC", surface: "#FFFFFF", texte: "#0C2018", primaire: "#15604A", accent: "#76308A", discret: "#3E5048" },
  polices: LARGES,
  textes: textesDe("primaire", 0.11, 0.066),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), rx = xD - 0.19 * u
    // Les éprouvettes : le verre, puis le liquide dans le bas.
    for (let k = 0; k < 4; k++) {
      const ex = rx + 0.012 * u + k * 0.045 * u
      els.push(
        D({ id: `d_verre${k}`, genre: "pastille", x: ex, y: y1 - 0.15 * a, w: 0.024 * u, h: 0.13 * a, fond: "surface", rayon: 0.012 * u }),
        D({ id: `d_liquide${k}`, genre: "pastille", x: ex, y: y1 - (0.07 + (k % 2) * 0.02) * a, w: 0.024 * u, h: (0.05 + (k % 2) * 0.02) * a, fond: k % 2 ? "accent" : "primaire", rayon: 0.012 * u }),
      )
    }
    // Le portoir, devant, et ses deux montants.
    els.push(
      D({ id: "d_portoir", genre: "pastille", x: rx, y: y1 - 0.1 * a, w: 0.19 * u, h: 0.014 * a, fond: "discret" }),
      D({ id: "d_socle", genre: "pastille", x: rx, y: y1 - 0.014 * a, w: 0.19 * u, h: 0.014 * a, fond: "discret" }),
      D({ id: "d_montant0", genre: "pastille", x: rx, y: y1 - 0.1 * a, w: 0.01 * u, h: 0.1 * a, fond: "discret" }),
      D({ id: "d_montant1", genre: "pastille", x: rx + 0.18 * u, y: y1 - 0.1 * a, w: 0.01 * u, h: 0.1 * a, fond: "discret" }),
    )
    // Le ballon et ses bulles, à gauche.
    const bx = xD - 0.27 * u
    els.push(
      D({ id: "d_col_ballon", genre: "pastille", x: bx - 0.009 * u, y: y1 - 0.11 * a, w: 0.018 * u, h: 0.05 * a, fond: "surface" }),
      rond("d_ballon", f, bx, y1 - 0.04 * a, 0.035 * u, { fond: "accent", opacite: 0.85 }),
    )
    for (const [k, [dx, dy, r]] of ([[0, 0.13, 0.008], [0.01, 0.16, 0.006], [-0.006, 0.185, 0.005]] as const).entries()) {
      els.push(rond(`d_bulle${k}`, f, bx + dx * u, y1 - dy * a, r * u, { bordure: "accent", epaisseur: 0.003 * u }))
    }
    // En tête, un atome (absent avec une photo) : deux orbites croisées et le noyau.
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      for (const [k, r] of ([30, -30] as const).entries()) {
        els.push(D({ id: `d_orbite${k}_tete`, genre: "cadre", x: kx - 0.026 * u, y: ky - 0.009 * a, w: 0.052 * u, h: 0.018 * a, rayon: 0.009 * u, bordure: "primaire", epaisseur: 0.003 * u, rotation: r }))
      }
      els.push(rond("d_atome_tete", f, kx, ky, 0.006 * u, { fond: "accent" }))
    }
    return els
  },
}

// ── 429. Locomotive ──────────────────────────────────────────────────────────
// Le train à vapeur : un gris de quai, une locomotive noire au pied sur ses rails, sa cheminée, ses roues, son panache de fumée, une bouffée en tête.
const locomotive: Theme = {
  id: "locomotive", nom: "Locomotive", ambiance: "Rétro",
  description: "Le train à vapeur : un gris de quai, une locomotive noire au pied posée sur ses rails et ses traverses, la chaudière, la cabine et sa fenêtre, la cheminée qui lâche son panache, trois roues, un tampon rouge, une bouffée en tête.",
  pourQui: "Trains touristiques, chemins de fer à vapeur, musées du rail, vélorails",
  palette: { fond: "#E4E6E0", surface: "#FFFFFF", texte: "#15171A", primaire: "#2A2E36", accent: "#A3281F", discret: "#4C5048" },
  polices: NOIRES,
  textes: textesDe("accent", 0.12, 0.07),
  etiquette: { forme: "pastille", fond: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), lx = xD - 0.23 * u, ry = y1 - 0.012 * a
    // Les rails et leurs traverses.
    for (let k = 0; k < 7; k++) els.push(D({ id: `d_traverse${k}`, genre: "pastille", x: xD - 0.3 * u + k * 0.045 * u, y: ry, w: 0.02 * u, h: 0.012 * a, fond: "discret", opacite: 0.6 }))
    els.push(D({ id: "d_rail", genre: "pastille", x: xD - 0.3 * u, y: ry - 0.004 * a, w: 0.3 * u, h: 0.006 * a, fond: "discret" }))
    // La fumée, derrière la cheminée.
    for (const [k, [dx, dy, r]] of ([[0.01, 0.17, 0.02], [-0.025, 0.2, 0.026], [-0.06, 0.215, 0.022]] as const).entries()) {
      els.push(rond(`d_fumee${k}`, f, lx + dx * u, y1 - dy * a, r * u, { fond: "discret", opacite: 0.3 }))
    }
    // La chaudière, la cabine, sa fenêtre et son toit, la cheminée, le tampon.
    els.push(
      D({ id: "d_chaudiere", genre: "pastille", x: lx, y: y1 - 0.095 * a, w: 0.14 * u, h: 0.05 * a, fond: "primaire", rayon: 0.02 * u }),
      D({ id: "d_cabine", genre: "pastille", x: lx + 0.13 * u, y: y1 - 0.135 * a, w: 0.06 * u, h: 0.09 * a, fond: "primaire" }),
      D({ id: "d_fenetre", genre: "pastille", x: lx + 0.145 * u, y: y1 - 0.12 * a, w: 0.03 * u, h: 0.026 * a, fond: "fond" }),
      D({ id: "d_toit", genre: "pastille", x: lx + 0.125 * u, y: y1 - 0.145 * a, w: 0.07 * u, h: 0.012 * a, fond: "accent" }),
      D({ id: "d_cheminee", genre: "pastille", x: lx + 0.015 * u, y: y1 - 0.13 * a, w: 0.022 * u, h: 0.04 * a, fond: "primaire" }),
      D({ id: "d_tampon", genre: "pastille", x: lx - 0.012 * u, y: y1 - 0.06 * a, w: 0.014 * u, h: 0.014 * a, fond: "accent" }),
    )
    // Les roues, sur le rail, et leurs moyeux.
    for (const [k, [dx, r]] of ([[0.03, 0.02], [0.08, 0.02], [0.155, 0.028]] as const).entries()) {
      const cy = ry - 0.004 * a - r * a
      els.push(
        rond(`d_roue${k}`, f, lx + dx * u, cy, r * u, { fond: "texte" }),
        rond(`d_moyeu${k}`, f, lx + dx * u, cy, 0.006 * u, { fond: "surface" }),
      )
    }
    // En tête, une bouffée de fumée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        rond("d_fumee_tete", f, kx, ky, 0.016 * u, { fond: "discret", opacite: 0.45 }),
        rond("d_fumee_b_tete", f, kx + 0.022 * u, ky - 0.01 * a, 0.012 * u, { fond: "discret", opacite: 0.35 }),
      )
    }
    return els
  },
}

// ── 430. Papillon ────────────────────────────────────────────────────────────
// La serre aux papillons : un rose poudré, des fleurs sur leurs tiges au pied, deux papillons qui butinent, un petit papillon en tête.
const papillon: Theme = {
  id: "papillon", nom: "Papillon", ambiance: "Élégant",
  description: "La serre aux papillons : un rose poudré, trois fleurs sur leurs tiges au pied avec leurs feuilles, deux papillons prune aux ailes ouvertes, l'un posé, l'autre qui s'envole, un petit papillon en tête.",
  pourQui: "Serres aux papillons, jardins aux papillons, insectariums, fermes aux papillons",
  palette: { fond: "#F6EEF2", surface: "#FFFFFF", texte: "#24121C", primaire: "#86285A", accent: "#2A5A3A", discret: "#5A4652" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Un papillon : deux grandes ailes, deux petites, le corps, les antennes.
    const papillonEn = (n: string, cx: number, cy: number, s: number) => {
      els.push(
        rond(`d_aile_h0${n}`, f, cx - 0.024 * s * u, cy - 0.012 * s * a, 0.02 * s * u, { fond: "primaire" }),
        rond(`d_aile_h1${n}`, f, cx + 0.024 * s * u, cy - 0.012 * s * a, 0.02 * s * u, { fond: "primaire" }),
        rond(`d_aile_b0${n}`, f, cx - 0.017 * s * u, cy + 0.017 * s * a, 0.013 * s * u, { fond: "primaire", opacite: 0.5 }),
        rond(`d_aile_b1${n}`, f, cx + 0.017 * s * u, cy + 0.017 * s * a, 0.013 * s * u, { fond: "primaire", opacite: 0.5 }),
        D({ id: `d_corps${n}`, genre: "pastille", x: cx - 0.003 * s * u, y: cy - 0.025 * s * a, w: 0.005 * s * u, h: 0.05 * s * a, fond: "texte", rayon: 0.0025 * s * u }),
        trait(`d_antenne0${n}`, cx - 0.006 * s * u, cy - 0.034 * s * a, 0.02 * s * a, 0.003 * s * u, -25, "texte"),
        trait(`d_antenne1${n}`, cx + 0.006 * s * u, cy - 0.034 * s * a, 0.02 * s * a, 0.003 * s * u, 25, "texte"),
      )
    }
    // Les fleurs : la tige, la feuille, la corolle et son cœur.
    for (const [k, [dx, h]] of ([[0.05, 0.1], [0.13, 0.14], [0.22, 0.08]] as const).entries()) {
      const fx = xD - dx * u
      els.push(
        D({ id: `d_tige${k}`, genre: "pastille", x: fx - 0.0025 * u, y: y1 - h * a, w: 0.005 * u, h: h * a, fond: "accent" }),
        losange(`d_feuille${k}`, f, fx + 0.012 * u, y1 - h * 0.45 * a, 0.018 * u, "accent"),
        rond(`d_corolle${k}`, f, fx, y1 - h * a, 0.024 * u, { fond: "primaire", opacite: 0.4 }),
        rond(`d_coeur${k}`, f, fx, y1 - h * a, 0.009 * u, { fond: "surface" }),
      )
    }
    papillonEn("", xD - 0.12 * u, y1 - 0.21 * a, 1.6)
    papillonEn("_vol", xD - 0.27 * u, y1 - 0.14 * a, 1.15)
    // En tête, un petit papillon (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      papillonEn("_tete", X(f, 0.09), y0 + 0.045 * a, 0.85)
    }
    return els
  },
}

// ── 431. Wagonnet ────────────────────────────────────────────────────────────
// La mine : un noir de charbon, le chevalement et sa molette au pied, un wagonnet chargé sur ses rails, la lampe du mineur, une lampe en tête.
const wagonnet: Theme = {
  id: "wagonnet", nom: "Wagonnet", ambiance: "Brut",
  description: "La mine : un noir de charbon, le chevalement au pied avec ses deux jambes, sa traverse et sa grande molette, un wagonnet chargé de charbon sur ses rails, la lampe ambrée du mineur qui éclaire, une lampe en tête.",
  pourQui: "Musées de la mine, anciennes mines, patrimoine minier, visites de mine",
  palette: { fond: "#1D1A17", surface: "#292622", texte: "#F0ECE4", primaire: "#E0A040", accent: "#B8C4CC", discret: "#B4ACA0" },
  polices: LARGES,
  textes: textesDe("primaire", 0.11, 0.066),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.07 * u
    // Le chevalement : deux jambes, la traverse, la molette.
    els.push(
      trait("d_jambe0", cx - 0.025 * u, y1 - 0.1 * a, 0.2 * a, 0.008 * u, 8, "accent"),
      trait("d_jambe1", cx + 0.025 * u, y1 - 0.1 * a, 0.2 * a, 0.008 * u, -8, "accent"),
      D({ id: "d_traverse", genre: "pastille", x: cx - 0.035 * u, y: y1 - 0.1 * a, w: 0.07 * u, h: 0.008 * a, fond: "accent" }),
      rond("d_molette", f, cx, y1 - 0.2 * a, 0.024 * u, { bordure: "accent", epaisseur: 0.006 * u }),
      rond("d_axe", f, cx, y1 - 0.2 * a, 0.005 * u, { fond: "accent" }),
    )
    // Les rails et le wagonnet chargé.
    const wx = xD - 0.25 * u
    els.push(D({ id: "d_rail", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.008 * a, w: 0.2 * u, h: 0.006 * a, fond: "discret" }))
    for (const [k, [dx, r]] of ([[-0.025, 0.012], [0, 0.016], [0.022, 0.011]] as const).entries()) {
      els.push(rond(`d_charbon${k}`, f, wx + 0.045 * u + dx * u, y1 - 0.07 * a, r * u, { fond: "discret", opacite: 0.55 }))
    }
    els.push(
      D({ id: "d_caisse", genre: "pastille", x: wx, y: y1 - 0.07 * a, w: 0.09 * u, h: 0.045 * a, fond: "accent", rayon: 0.004 * u }),
      D({ id: "d_rebord", genre: "pastille", x: wx - 0.006 * u, y: y1 - 0.074 * a, w: 0.102 * u, h: 0.008 * a, fond: "accent" }),
      rond("d_roue0", f, wx + 0.018 * u, y1 - 0.02 * a, 0.012 * u, { fond: "texte" }),
      rond("d_roue1", f, wx + 0.072 * u, y1 - 0.02 * a, 0.012 * u, { fond: "texte" }),
    )
    // La lampe du mineur, suspendue au-dessus, et sa lueur.
    const lx = xD - 0.16 * u, ly = y1 - 0.15 * a
    els.push(
      rond("d_lueur", f, lx, ly, 0.035 * u, { fond: "primaire", opacite: 0.18 }),
      D({ id: "d_anse_lampe", genre: "pastille", x: lx - 0.002 * u, y: ly - 0.04 * a, w: 0.004 * u, h: 0.025 * a, fond: "discret" }),
      D({ id: "d_lampe", genre: "pastille", x: lx - 0.012 * u, y: ly - 0.016 * a, w: 0.024 * u, h: 0.032 * a, fond: "primaire", rayon: 0.006 * u }),
    )
    // En tête, une lampe (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        rond("d_lueur_tete", f, kx, ky, 0.022 * u, { fond: "primaire", opacite: 0.2 }),
        D({ id: "d_lampe_tete", genre: "pastille", x: kx - 0.009 * u, y: ky - 0.012 * a, w: 0.018 * u, h: 0.024 * a, fond: "primaire", rayon: 0.005 * u }),
      )
    }
    return els
  },
}

// ── 432. Maquette ────────────────────────────────────────────────────────────
// Le modélisme : un bleu de ciel pâle, un avion miniature sur son socle au pied, sa grappe de pièces à monter, deux pots de peinture, une hélice en tête.
const maquette: Theme = {
  id: "maquette", nom: "Maquette", ambiance: "Chaleureux",
  description: "Le modélisme : un bleu de ciel pâle, un petit avion à hélice posé sur son socle au pied, sa grappe de pièces encore à détacher à côté, deux pots de peinture, une hélice en tête.",
  pourQui: "Clubs de modélisme, maquettistes, boutiques de maquettes, trains miniatures",
  palette: { fond: "#E5ECF3", surface: "#FFFFFF", texte: "#121A24", primaire: "#284878", accent: "#9C3E1C", discret: "#4A5462" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.11 * u, py = y1 - 0.13 * a
    // Le socle et sa tige.
    els.push(
      D({ id: "d_socle", genre: "pastille", x: px - 0.04 * u, y: y1 - 0.016 * a, w: 0.08 * u, h: 0.016 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_tige", genre: "pastille", x: px - 0.003 * u, y: py, w: 0.006 * u, h: y1 - 0.016 * a - py, fond: "discret" }),
    )
    // L'avion de profil : le fuselage, l'aile, la dérive, le stabilisateur, la verrière, l'hélice.
    els.push(
      D({ id: "d_fuselage", genre: "pastille", x: px - 0.08 * u, y: py - 0.012 * a, w: 0.16 * u, h: 0.024 * a, fond: "primaire", rayon: 0.012 * u }),
      D({ id: "d_aile", genre: "pastille", x: px - 0.03 * u, y: py + 0.002 * a, w: 0.07 * u, h: 0.012 * a, fond: "primaire", opacite: 0.75, rayon: 0.004 * u }),
      trait("d_derive", px + 0.07 * u, py - 0.03 * a, 0.04 * a, 0.016 * u, 20, "primaire", { rayon: 0.004 * u }),
      D({ id: "d_stabilisateur", genre: "pastille", x: px + 0.055 * u, y: py - 0.004 * a, w: 0.035 * u, h: 0.008 * a, fond: "primaire", opacite: 0.75 }),
      D({ id: "d_verriere", genre: "pastille", x: px - 0.04 * u, y: py - 0.022 * a, w: 0.03 * u, h: 0.014 * a, fond: "surface", rayon: 0.007 * u }),
      D({ id: "d_helice", genre: "pastille", x: px - 0.088 * u, y: py - 0.03 * a, w: 0.006 * u, h: 0.06 * a, fond: "accent", rayon: 0.003 * u }),
    )
    // La grappe de pièces, à gauche : le cadre, la barre, les pièces.
    const gx = xD - 0.3 * u
    els.push(
      D({ id: "d_grappe", genre: "cadre", x: gx, y: y1 - 0.09 * a, w: 0.1 * u, h: 0.08 * a, bordure: "discret", epaisseur: 0.004 * u }),
      D({ id: "d_barre_grappe", genre: "pastille", x: gx + 0.048 * u, y: y1 - 0.09 * a, w: 0.004 * u, h: 0.08 * a, fond: "discret" }),
    )
    for (const [k, [dx, dy]] of ([[0.022, 0.07], [0.022, 0.04], [0.076, 0.07], [0.076, 0.04]] as const).entries()) {
      els.push(rond(`d_piece${k}`, f, gx + dx * u, y1 - dy * a, 0.01 * u, { fond: "primaire", opacite: 0.6 }))
    }
    // Deux pots de peinture et leurs couvercles.
    for (const [k, [dx, fond]] of ([[0.17, "accent"], [0.2, "primaire"]] as const).entries()) {
      const vx = xD - dx * u
      els.push(
        D({ id: `d_pot${k}`, genre: "pastille", x: vx - 0.012 * u, y: y1 - 0.03 * a, w: 0.024 * u, h: 0.03 * a, fond, rayon: 0.003 * u }),
        D({ id: `d_couvercle${k}`, genre: "pastille", x: vx - 0.014 * u, y: y1 - 0.036 * a, w: 0.028 * u, h: 0.007 * a, fond: "texte", rayon: 0.003 * u }),
      )
    }
    // En tête, une hélice (absente avec une photo) : deux pales croisées et le moyeu.
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        trait("d_helice_tete", kx, ky, 0.05 * a, 0.01 * u, 30, "primaire", { rayon: 0.005 * u }),
        trait("d_pale_tete", kx, ky, 0.05 * a, 0.01 * u, -60, "primaire", { rayon: 0.005 * u }),
        rond("d_moyeu_tete", f, kx, ky, 0.007 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

export const THEMES_DECOUVERTES: readonly Theme[] = [fossile, lunette, amphore, eprouvette, locomotive, papillon, wagonnet, maquette]
