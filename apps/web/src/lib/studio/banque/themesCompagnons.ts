// themesCompagnons.ts — la collection « Compagnons » : huit styles pour ceux qui vivent des animaux (v792).
//
// Le toilettage, l'éducation canine, la pension, le maréchal-ferrant, les oiseaux, le bar à chats, les nouveaux animaux
// de compagnie, l'animalerie ; le vétérinaire garde Patte. Mêmes règles que themes.ts : contrastes vérifiés par le banc,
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

// ── 297. Peigne ──────────────────────────────────────────────────────────────
// Le toilettage : un vert menthe, le peigne à dents et les ciseaux ouverts au pied, des bulles de bain en tête.
const peigne: Theme = {
  id: "peigne", nom: "Peigne", ambiance: "Minimal",
  description: "Le salon de toilettage : un vert menthe, un peigne à sept dents au pied, une paire de ciseaux ouverts aux anneaux roses posée devant, trois bulles de bain en tête.",
  pourQui: "Toiletteurs canins et félins, salons de toilettage, toilettage à domicile, bains et tontes",
  palette: { fond: "#ECF6F2", surface: "#FFFFFF", texte: "#14261F", primaire: "#1F6B57", accent: "#B23A6B", discret: "#4A5D56" },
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
    // Le peigne : le dos, quatorze dents.
    const w = 0.2 * u, x = xD - w, y = y1 - 0.12 * a
    els.push(D({ id: "d_dos_peigne", genre: "pastille", x, y, w, h: 0.022 * a, fond: "primaire", rayon: 0.006 * u }))
    for (let k = 0; k < 7; k++) els.push(D({ id: `d_dent${k}`, genre: "pastille", x: x + 0.008 * u + k * (w - 0.026 * u) / 6, y: y + 0.02 * a, w: 0.01 * u, h: 0.045 * a, fond: "primaire", rayon: 0.003 * u }))
    // Les ciseaux ouverts : deux lames croisées, deux anneaux.
    const cx = xD - 0.3 * u, cy = y1 - 0.06 * a
    els.push(
      D({ id: "d_lame0", genre: "pastille", x: cx - 0.003 * u, y: cy - 0.13 * a, w: 0.008 * u, h: 0.13 * a, fond: "discret", rayon: 0.004 * u, rotation: 14 }),
      D({ id: "d_lame1", genre: "pastille", x: cx - 0.003 * u, y: cy - 0.13 * a, w: 0.008 * u, h: 0.13 * a, fond: "discret", rayon: 0.004 * u, rotation: -14 }),
      rond("d_anneau0", f, cx - 0.022 * u, cy + 0.02 * a, 0.016 * u, { bordure: "accent", epaisseur: 0.005 * u }),
      rond("d_anneau1", f, cx + 0.022 * u, cy + 0.02 * a, 0.016 * u, { bordure: "accent", epaisseur: 0.005 * u }),
      rond("d_vis", f, cx + 0.001 * u, cy - 0.005 * a, 0.004 * u, { fond: "texte" }),
    )
    // En tête, trois bulles de bain (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (const [k, [dx, dy, r]] of ([[0.08, 0.05, 0.014], [0.105, 0.025, 0.009], [0.12, 0.05, 0.006]] as const).entries())
        els.push(rond(`d_bulle${k}`, f, X(f, dx), y0 + dy * a, r * u, { bordure: "primaire", epaisseur: 0.003 * u }))
    }
    return els
  },
}

// ── 298. Sifflet ─────────────────────────────────────────────────────────────
// L'éducation canine : un beige de terrain, la laisse enroulée, le sifflet et la balle au pied, un os en tête.
const sifflet: Theme = {
  id: "sifflet", nom: "Sifflet", ambiance: "Chaleureux",
  description: "L'éducateur canin : un beige de terrain d'entraînement, la laisse olive en boucle au pied avec son mousqueton, le sifflet sur son cordon, une balle de jeu orange, un os en tête.",
  pourQui: "Éducateurs canins, clubs canins, comportementalistes, cours de chiots, agility",
  palette: { fond: "#F5F1E6", surface: "#FFFFFF", texte: "#201A10", primaire: "#3E5A1E", accent: "#A23E15", discret: "#5A513F" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La laisse en boucle : un anneau large, la poignée, le mousqueton.
    const lx = xD - 0.07 * u, ly = y1 - 0.09 * a
    els.push(
      rond("d_boucle_laisse", f, lx, ly, 0.06 * u, { bordure: "primaire", epaisseur: 0.008 * u }),
      D({ id: "d_poignee", genre: "pastille", x: lx - 0.02 * u, y: ly - 0.06 * a - 0.012 * a, w: 0.04 * u, h: 0.018 * a, fond: "primaire", rayon: 0.008 * u }),
      D({ id: "d_mousqueton", genre: "pastille", x: lx + 0.05 * u, y: ly + 0.03 * a, w: 0.012 * u, h: 0.03 * a, fond: "discret", rayon: 0.006 * u, rotation: -30 }),
    )
    // Le sifflet : le corps, la bouche, l'anneau, le cordon.
    const sx = xD - 0.24 * u, sy = y1 - 0.04 * a
    els.push(
      D({ id: "d_cordon", genre: "trait", x: sx + 0.02 * u, y: sy - 0.08 * a, w: 0.002 * u, h: 0.08 * a, fond: "discret", rotation: 20 }),
      D({ id: "d_bec", genre: "pastille", x: sx - 0.02 * u, y: sy - 0.01 * a, w: 0.04 * u, h: 0.016 * a, fond: "texte", rayon: 0.003 * u }),
      rond("d_sifflet", f, sx + 0.025 * u, sy, 0.02 * u, { fond: "texte" }),
      rond("d_trou", f, sx + 0.025 * u, sy, 0.006 * u, { fond: "fond" }),
    )
    // La balle, devant la laisse.
    const bx = xD - 0.16 * u
    els.push(
      rond("d_balle", f, bx, y1 - 0.022 * a, 0.022 * u, { fond: "accent" }),
      D({ id: "d_couture_balle", genre: "pastille", x: bx - 0.022 * u, y: y1 - 0.025 * a, w: 0.044 * u, h: 0.005 * a, fond: "surface", opacite: 0.8 }),
    )
    // En tête, un os : la tige et ses quatre têtes (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.04 * a, l = 0.06 * u
      els.push(D({ id: "d_os", genre: "pastille", x: kx, y: ky - 0.006 * a, w: l, h: 0.012 * a, fond: "primaire", rayon: 0.004 * u }))
      for (const [k, [dx, dy]] of ([[0, -1], [0, 1], [1, -1], [1, 1]] as const).entries())
        els.push(rond(`d_tete_os${k}`, f, kx + dx * l, ky + dy * 0.008 * a, 0.009 * u, { fond: "primaire" }))
    }
    return els
  },
}

// ── 299. Niche ───────────────────────────────────────────────────────────────
// La pension : un crème de bois, la niche au toit rouge, sa porte et son nom au pied, la gamelle à côté, une lune en tête.
const niche: Theme = {
  id: "niche", nom: "Niche", ambiance: "Chaleureux",
  description: "La pension pour chiens et chats : un crème de bois clair, la niche au pied avec son toit rouge en pente, sa porte en arche et sa plaque de nom, une gamelle bleue à côté, une lune de nuit tranquille en tête.",
  pourQui: "Pensions canines et félines, garde d'animaux, pet-sitters, promeneurs de chiens, chatteries",
  palette: { fond: "#FBF0E4", surface: "#FFFFFF", texte: "#2B1A10", primaire: "#9A3B1E", accent: "#2F5E7A", discret: "#5E4A3A" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La niche : le corps, la porte en arche, la plaque, le toit en deux pans.
    const w = 0.15 * u, h = 0.1 * a, x = xD - w - 0.01 * u, y = y1 - h
    els.push(
      D({ id: "d_corps_niche", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.003 * u }),
      D({ id: "d_porte", genre: "pastille", x: x + w * 0.3, y: y + h * 0.3, w: w * 0.4, h: h * 0.7, fond: "texte", rayon: w * 0.2 }),
      D({ id: "d_plaque", genre: "pastille", x: x + w * 0.35, y: y + h * 0.1, w: w * 0.3, h: h * 0.13, fond: "accent", rayon: 0.003 * u }),
      D({ id: "d_pan0", genre: "pastille", x: x - 0.012 * u, y: y - 0.045 * a, w: w * 0.62, h: 0.018 * a, fond: "primaire", rayon: 0.004 * u, rotation: -24 }),
      D({ id: "d_pan1", genre: "pastille", x: x + w * 0.46, y: y - 0.045 * a, w: w * 0.62, h: 0.018 * a, fond: "primaire", rayon: 0.004 * u, rotation: 24 }),
    )
    // La gamelle, à gauche.
    els.push(
      D({ id: "d_gamelle", genre: "pastille", x: x - 0.1 * u, y: y1 - 0.025 * a, w: 0.07 * u, h: 0.025 * a, fond: "accent", rayon: 0.01 * u }),
      D({ id: "d_bord_gamelle", genre: "pastille", x: x - 0.104 * u, y: y1 - 0.03 * a, w: 0.078 * u, h: 0.008 * a, fond: "accent", rayon: 0.004 * u }),
    )
    // En tête, une lune : le disque et son ombre (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(rond("d_lune", f, kx, ky, 0.022 * u, { fond: "accent" }), rond("d_ombre_lune", f, kx + 0.012 * u, ky - 0.006 * a, 0.019 * u, { fond: "fond" }))
    }
    return els
  },
}

// ── 300. Fer ─────────────────────────────────────────────────────────────────
// Le maréchal-ferrant : un brun de forge, le fer à cheval cuivré et ses clous au pied, le marteau couché, des étincelles en tête.
const fer: Theme = {
  id: "fer", nom: "Fer à cheval", ambiance: "Brut",
  description: "Le maréchal-ferrant : un brun de forge, un grand fer à cheval cuivré au pied avec ses six trous de clous, le marteau couché devant, trois étincelles en tête.",
  pourQui: "Maréchaux-ferrants, selleries, centres équestres, pareurs, soins aux chevaux",
  palette: { fond: "#1E1813", surface: "#2A221D", texte: "#F3EDE6", primaire: "#E0A458", accent: "#C9D2DA", discret: "#CBBFB2" },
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
    // Le fer : un anneau épais ouvert vers le bas, deux talons, six trous.
    const R = 0.065 * u, cx = xD - R - 0.01 * u, cy = y1 - R * A(f) - 0.01 * a
    els.push(
      rond("d_fer", f, cx, cy, R, { bordure: "primaire", epaisseur: 0.022 * u }),
      D({ id: "d_ouverture", genre: "pastille", x: cx - R * 0.45, y: cy + R * A(f) * 0.45, w: R * 0.9, h: R * A(f) * 0.6, fond: "fond" }),
    )
    for (const [k, [dx, dy]] of ([[-0.78, -0.2], [-0.6, -0.62], [-0.2, -0.82], [0.2, -0.82], [0.6, -0.62], [0.78, -0.2]] as const).entries())
      els.push(rond(`d_clou${k}`, f, cx + dx * R, cy + dy * R * A(f), 0.004 * u, { fond: "fond" }))
    // Le marteau, couché à gauche : le manche et la tête.
    const mx = cx - R - 0.2 * u
    els.push(
      D({ id: "d_manche", genre: "pastille", x: mx, y: y1 - 0.02 * a, w: 0.14 * u, h: 0.012 * a, fond: "discret", rayon: 0.005 * u }),
      D({ id: "d_tete_marteau", genre: "pastille", x: mx + 0.12 * u, y: y1 - 0.045 * a, w: 0.03 * u, h: 0.045 * a, fond: "accent", rayon: 0.003 * u }),
    )
    // En tête, trois étincelles (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (const [k, [dx, dy, s]] of ([[0.07, 0.04, 0.018], [0.095, 0.02, 0.011], [0.105, 0.055, 0.008]] as const).entries())
        els.push(losange(`d_etincelle${k}`, f, X(f, dx), y0 + dy * a, s * u, "primaire"))
    }
    return els
  },
}

// ── 301. Nichoir ─────────────────────────────────────────────────────────────
// Les oiseaux : un vert lichen, le nichoir sur son poteau et l'oiseau posé à côté au pied, deux oiseaux en vol en tête.
const nichoir: Theme = {
  id: "nichoir", nom: "Nichoir", ambiance: "Chaleureux",
  description: "Les amis des oiseaux : un vert lichen, le nichoir de bois au pied sur son poteau avec son trou rond et son perchoir, un petit oiseau rouille posé à côté, deux oiseaux en vol en tête.",
  pourQui: "Ornithologie, refuges et centres de soins de la faune, oiselleries, ligues de protection, graineteries",
  palette: { fond: "#F2F1E4", surface: "#FFFFFF", texte: "#1F2114", primaire: "#4E6420", accent: "#A5481B", discret: "#55573F" },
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
    // Le poteau, la boîte, le toit, le trou, le perchoir.
    const w = 0.08 * u, h = 0.09 * a, x = xD - w - 0.04 * u, y = y1 - 0.24 * a
    els.push(
      D({ id: "d_poteau", genre: "pastille", x: x + w / 2 - 0.006 * u, y: y + h, w: 0.012 * u, h: y1 - y - h, fond: "discret" }),
      D({ id: "d_boite", genre: "cadre", x, y, w, h, fond: "surface", bordure: "primaire", epaisseur: 0.004 * u }),
      D({ id: "d_toit0", genre: "pastille", x: x - 0.012 * u, y: y - 0.022 * a, w: w * 0.66, h: 0.014 * a, fond: "primaire", rayon: 0.003 * u, rotation: -26 }),
      D({ id: "d_toit1", genre: "pastille", x: x + w * 0.5, y: y - 0.022 * a, w: w * 0.66, h: 0.014 * a, fond: "primaire", rayon: 0.003 * u, rotation: 26 }),
      rond("d_trou", f, x + w / 2, y + h * 0.4, 0.013 * u, { fond: "texte" }),
      D({ id: "d_perchoir", genre: "pastille", x: x + w / 2 - 0.003 * u, y: y + h * 0.72, w: 0.022 * u, h: 0.006 * a, fond: "discret", rayon: 0.003 * u }),
    )
    // L'oiseau posé au sol, à gauche : le corps, la tête, le bec, la queue.
    const ox = x - 0.08 * u, oy = y1 - 0.03 * a
    els.push(
      D({ id: "d_queue", genre: "pastille", x: ox - 0.04 * u, y: oy - 0.012 * a, w: 0.03 * u, h: 0.01 * a, fond: "accent", rayon: 0.004 * u, rotation: -20 }),
      rond("d_corps_oiseau", f, ox, oy, 0.025 * u, { fond: "accent" }),
      rond("d_tete_oiseau", f, ox + 0.025 * u, oy - 0.03 * a, 0.014 * u, { fond: "accent" }),
      losange("d_bec", f, ox + 0.04 * u, oy - 0.03 * a, 0.008 * u, "texte"),
      rond("d_oeil", f, ox + 0.028 * u, oy - 0.033 * a, 0.0025 * u, { fond: "surface" }),
    )
    // En tête, deux oiseaux en vol : chacun deux ailes en V (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (const [k, [dx, dy, s]] of ([[0.07, 0.04, 1], [0.12, 0.02, 0.7]] as const).entries()) {
        const kx = X(f, dx), ky = y0 + dy * a
        els.push(
          D({ id: `d_aile_g${k}`, genre: "pastille", x: kx - 0.022 * u * s, y: ky, w: 0.024 * u * s, h: 0.005 * a, fond: "primaire", rayon: 0.002 * u, rotation: 24 }),
          D({ id: `d_aile_d${k}`, genre: "pastille", x: kx, y: ky, w: 0.024 * u * s, h: 0.005 * a, fond: "primaire", rayon: 0.002 * u, rotation: -24 }),
        )
      }
    }
    return els
  },
}

// ── 302. Pelote ──────────────────────────────────────────────────────────────
// Le bar à chats : un lilas, le chat assis de dos avec sa queue, la pelote et son fil au pied, une tasse en tête.
const pelote: Theme = {
  id: "pelote", nom: "Pelote", ambiance: "Festif",
  description: "Le bar à chats : un lilas doux, un chat assis de dos au pied avec ses oreilles pointues et sa queue en virgule, une pelote de laine brique et son fil qui file vers la gauche, une tasse fumante en tête.",
  pourQui: "Bars à chats, cafés félins, chatteries, associations de protection féline, refuges",
  palette: { fond: "#F4EEF8", surface: "#FFFFFF", texte: "#221A2B", primaire: "#6A3D8F", accent: "#A33D28", discret: "#574C63" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le chat assis : la queue, le corps, la tête, les deux oreilles.
    const cx = xD - 0.07 * u
    els.push(
      D({ id: "d_queue_chat", genre: "pastille", x: cx + 0.02 * u, y: y1 - 0.02 * a, w: 0.07 * u, h: 0.016 * a, fond: "primaire", rayon: 0.008 * u, rotation: -18 }),
      D({ id: "d_corps_chat", genre: "pastille", x: cx - 0.05 * u, y: y1 - 0.12 * a, w: 0.1 * u, h: 0.12 * a, fond: "primaire", rayon: 0.045 * u }),
      rond("d_tete_chat", f, cx, y1 - 0.14 * a, 0.035 * u, { fond: "primaire" }),
      losange("d_oreille0", f, cx - 0.024 * u, y1 - 0.168 * a, 0.024 * u, "primaire"),
      losange("d_oreille1", f, cx + 0.024 * u, y1 - 0.168 * a, 0.024 * u, "primaire"),
    )
    // La pelote et son fil.
    const px = xD - 0.22 * u, R = 0.03 * u
    els.push(rond("d_pelote", f, px, y1 - R * A(f), R, { fond: "accent" }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_brin${k}`, genre: "trait", x: px - R * 0.8, y: y1 - R * A(f) - 0.012 * a + k * 0.012 * a, w: R * 1.6, h: 0.0025 * a, fond: "surface", opacite: 0.7, rotation: -30 + k * 25 }))
    els.push(D({ id: "d_fil_pelote", genre: "trait", x: px - 0.12 * u, y: y1 - 0.003 * a, w: 0.1 * u, h: 0.003 * a, fond: "accent" }))
    // En tête, une tasse : le corps, l'anse, deux volutes (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.03 * a
      els.push(
        rond("d_anse", f, kx + 0.04 * u, ky + 0.02 * a, 0.01 * u, { bordure: "primaire", epaisseur: 0.003 * u }),
        D({ id: "d_tasse", genre: "pastille", x: kx, y: ky, w: 0.042 * u, h: 0.04 * a, fond: "primaire", rayon: 0.008 * u }),
        D({ id: "d_volute0", genre: "trait", x: kx + 0.012 * u, y: ky - 0.022 * a, w: 0.002 * u, h: 0.016 * a, fond: "discret", rotation: 12 }),
        D({ id: "d_volute1", genre: "trait", x: kx + 0.026 * u, y: ky - 0.022 * a, w: 0.002 * u, h: 0.016 * a, fond: "discret", rotation: -12 }),
      )
    }
    return els
  },
}

// ── 303. Terrarium ───────────────────────────────────────────────────────────
// Les nouveaux animaux de compagnie : un vert jungle, le terrarium vitré, sa rampe chauffante, sa plante et son lézard au pied, une feuille en tête.
const terrarium: Theme = {
  id: "terrarium", nom: "Terrarium", ambiance: "Brut",
  description: "Les nouveaux animaux de compagnie : un vert jungle de nuit, le terrarium vitré au pied avec sa rampe chauffante dorée, une plante à trois feuilles, une pierre et un petit lézard vert d'eau qui s'y chauffe, deux feuilles en tête.",
  pourQui: "Animaleries NAC, terrariophilie, reptiles et amphibiens, éleveurs, bourses aux reptiles",
  palette: { fond: "#10241B", surface: "#183327", texte: "#EAF5EE", primaire: "#8FD9A8", accent: "#F2C14E", discret: "#B7CFC0" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La caisse vitrée, la rampe, le sol.
    const w = 0.24 * u, h = 0.17 * a, x = X(f, 0.96) - w, y = y1 - h
    els.push(
      D({ id: "d_vitre", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.004 * u }),
      D({ id: "d_rampe", genre: "pastille", x: x + w * 0.1, y: y + 0.008 * a, w: w * 0.8, h: 0.01 * a, fond: "accent", rayon: 0.004 * u }),
      D({ id: "d_substrat", genre: "pastille", x: x + 0.003 * u, y: y1 - 0.025 * a, w: w - 0.006 * u, h: 0.022 * a, fond: "discret", opacite: 0.35 }),
    )
    // La plante : la tige et trois feuilles.
    const tx = x + w * 0.2
    els.push(D({ id: "d_tige", genre: "trait", x: tx, y: y1 - 0.12 * a, w: 0.003 * u, h: 0.1 * a, fond: "primaire" }))
    for (const [k, [dy, sens]] of ([[0.11, -1], [0.085, 1], [0.06, -1]] as const).entries())
      els.push(D({ id: `d_feuille${k}`, genre: "pastille", x: sens < 0 ? tx - 0.035 * u : tx, y: y1 - dy * a, w: 0.035 * u, h: 0.014 * a, fond: "primaire", rayon: 0.007 * u, rotation: sens * -25 }))
    // La pierre et le lézard dessus : le corps, la tête, la queue, quatre pattes.
    const px = x + w * 0.62, py = y1 - 0.035 * a
    els.push(D({ id: "d_pierre", genre: "pastille", x: px - 0.05 * u, y: py - 0.01 * a, w: 0.1 * u, h: 0.03 * a, fond: "discret", opacite: 0.7, rayon: 0.014 * u }))
    const ly = py - 0.022 * a
    for (const [k, [dx, sens]] of ([[-0.018, -1], [0.012, -1], [-0.018, 1], [0.012, 1]] as const).entries())
      els.push(D({ id: `d_patte${k}`, genre: "trait", x: px + dx * u, y: ly + (sens < 0 ? -0.008 : 0.004) * a, w: 0.002 * u, h: 0.01 * a, fond: "primaire", rotation: sens * 30 }))
    els.push(
      D({ id: "d_queue_lezard", genre: "pastille", x: px - 0.07 * u, y: ly - 0.002 * a, w: 0.045 * u, h: 0.005 * a, fond: "primaire", rayon: 0.0025 * u, rotation: 8 }),
      D({ id: "d_corps_lezard", genre: "pastille", x: px - 0.03 * u, y: ly - 0.004 * a, w: 0.055 * u, h: 0.01 * a, fond: "primaire", rayon: 0.005 * u }),
      rond("d_tete_lezard", f, px + 0.03 * u, ly + 0.001 * a, 0.008 * u, { fond: "primaire" }),
    )
    // En tête, deux feuilles croisées (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_feuille_tete0", genre: "pastille", x: kx - 0.03 * u, y: ky, w: 0.04 * u, h: 0.016 * a, fond: "primaire", rayon: 0.008 * u, rotation: -30 }),
        D({ id: "d_feuille_tete1", genre: "pastille", x: kx, y: ky, w: 0.04 * u, h: 0.016 * a, fond: "accent", rayon: 0.008 * u, rotation: 30 }),
      )
    }
    return els
  },
}

// ── 304. Gamelle ─────────────────────────────────────────────────────────────
// L'animalerie : un jaune de croquette, le sac de croquettes et la gamelle pleine au pied, une médaille en tête.
const gamelle: Theme = {
  id: "gamelle", nom: "Gamelle", ambiance: "Festif",
  description: "L'animalerie du quartier : un jaune paille, le sac de croquettes debout au pied avec son étiquette et sa patte, la gamelle turquoise pleine de croquettes devant, une médaille de collier en tête.",
  pourQui: "Animaleries, jardineries animalières, épiceries pour animaux, croquettes au détail, accessoires",
  palette: { fond: "#FDF3D8", surface: "#FFFFFF", texte: "#2B2110", primaire: "#1F6E6A", accent: "#B23B1E", discret: "#5C4A2C" },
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
    // Le sac : le corps, le haut replié, l'étiquette, une empreinte.
    const w = 0.1 * u, h = 0.17 * a, x = xD - w, y = y1 - h
    els.push(
      D({ id: "d_sac", genre: "pastille", x, y, w, h, fond: "accent", rayon: 0.008 * u }),
      D({ id: "d_pli", genre: "pastille", x: x - 0.004 * u, y: y - 0.006 * a, w: w + 0.008 * u, h: 0.02 * a, fond: "texte", rayon: 0.003 * u }),
      D({ id: "d_etiquette_sac", genre: "pastille", x: x + w * 0.15, y: y + h * 0.3, w: w * 0.7, h: h * 0.4, fond: "surface", rayon: 0.004 * u }),
    )
    const ex = x + w / 2, ey = y + h * 0.52
    els.push(rond("d_coussinet", f, ex, ey, 0.012 * u, { fond: "accent" }))
    for (const [k, dx] of [-0.016, -0.005, 0.006, 0.017].entries()) els.push(rond(`d_doigt${k}`, f, ex + dx * u, ey - 0.02 * a - (k === 1 || k === 2 ? 0.004 * a : 0), 0.005 * u, { fond: "accent" }))
    // La gamelle pleine : le monticule de croquettes, la gamelle.
    const gx = x - 0.15 * u
    for (let k = 0; k < 6; k++) els.push(rond(`d_croquette${k}`, f, gx + 0.02 * u + k * 0.012 * u, y1 - 0.04 * a - (k % 2) * 0.006 * a, 0.007 * u, { fond: "discret" }))
    els.push(D({ id: "d_bol", genre: "pastille", x: gx, y: y1 - 0.035 * a, w: 0.1 * u, h: 0.035 * a, fond: "primaire", rayon: 0.014 * u }))
    // En tête, une médaille : l'anneau, la médaille ronde, son creux (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09)
      els.push(
        rond("d_anneau_medaille", f, kx, y0 + 0.018 * a, 0.007 * u, { bordure: "discret", epaisseur: 0.002 * u }),
        rond("d_medaille", f, kx, y0 + 0.048 * a, 0.02 * u, { fond: "primaire" }),
        rond("d_coeur_medaille", f, kx, y0 + 0.048 * a, 0.008 * u, { fond: "fond" }),
      )
    }
    return els
  },
}

export const THEMES_COMPAGNONS: readonly Theme[] = [peigne, sifflet, niche, fer, nichoir, pelote, terrarium, gamelle]
