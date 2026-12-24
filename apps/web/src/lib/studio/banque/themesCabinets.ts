// themesCabinets.ts — la collection « Cabinets » : huit styles pour les soins spécialisés (v788).
//
// L'ophtalmologie et l'orthoptie, la radiologie, l'orthodontie, l'acupuncture, la chiropraxie, la pédiatrie, la
// psychomotricité et l'ergothérapie, le transport sanitaire. Mêmes règles que themes.ts : contrastes vérifiés par le
// banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun
// sinus ni cosinus. Aucune croix rouge sur fond blanc : l'emblème est protégé, le transport sanitaire porte un damier.
// Titres en Cormorant (v762). Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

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

// ── 281. Optotype ────────────────────────────────────────────────────────────
// L'ophtalmologie : un bleu clinique, le tableau de lecture et ses lignes qui rapetissent au pied, un cache-œil, une lentille en tête.
const optotype: Theme = {
  id: "optotype", nom: "Optotype", ambiance: "Minimal",
  description: "Le cabinet d'ophtalmologie : un bleu clinique, le tableau de lecture au pied avec ses six lignes de signes qui rapetissent, le cache-œil à manche posé devant, une lentille en tête.",
  pourQui: "Ophtalmologistes, orthoptistes, centres de la vision, examens de la vue, basse vision",
  palette: { fond: "#EAF1F6", surface: "#FFFFFF", texte: "#10202E", primaire: "#1F5F8B", accent: "#B03A2E", discret: "#4A5866" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le tableau : le panneau blanc, six lignes de signes de plus en plus petits.
    const w = 0.16 * u, h = 0.22 * a, x = X(f, 0.96) - w, y = y1 - h
    els.push(D({ id: "d_tableau", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.004 * u }))
    const lignes = [[1, 0.04], [2, 0.03], [3, 0.022], [4, 0.017], [5, 0.013], [6, 0.01]] as const
    let yL = y + 0.014 * a
    lignes.forEach(([n, s], k) => {
      const cote = s * u, total = n * cote + (n - 1) * cote * 0.5
      for (let j = 0; j < n; j++) els.push(D({ id: `d_signe${k}_${j}`, genre: "pastille", x: x + (w - total) / 2 + j * cote * 1.5, y: yL, w: cote, h: cote * A(f) * 0.9, fond: k === 5 ? "accent" : "texte", rayon: 0.001 * u }))
      yL += s * a + 0.01 * a
    })
    // Le cache-œil devant le tableau, à gauche : la palette ronde et le manche.
    const cx = x - 0.05 * u
    els.push(
      D({ id: "d_manche_cache", genre: "pastille", x: cx - 0.005 * u, y: y1 - 0.08 * a, w: 0.01 * u, h: 0.08 * a, fond: "discret", rayon: 0.004 * u }),
      rond("d_cache", f, cx, y1 - 0.1 * a, 0.026 * u, { fond: "primaire" }),
    )
    // En tête, une lentille : l'anneau et son reflet (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.085), ky = y0 + 0.04 * a
      els.push(
        rond("d_lentille", f, kx, ky, 0.02 * u, { bordure: "primaire", epaisseur: 0.004 * u }),
        D({ id: "d_reflet", genre: "pastille", x: kx - 0.01 * u, y: ky - 0.01 * a, w: 0.008 * u, h: 0.004 * a, fond: "primaire", rayon: 0.002 * u, rotation: -30 }),
      )
    }
    return els
  },
}

// ── 282. Radio ───────────────────────────────────────────────────────────────
// La radiologie : un bleu nuit de négatoscope, une cage thoracique lumineuse sur l'écran au pied, un cliché en tête.
const radio: Theme = {
  id: "radio", nom: "Radio", ambiance: "Brut",
  description: "Le cabinet de radiologie : un bleu nuit, le négatoscope au pied avec une colonne et six paires de côtes bleu glacier, son bandeau ambré, un petit cliché en tête.",
  pourQui: "Radiologues, centres d'imagerie médicale, échographie, IRM et scanner, mammographie",
  palette: { fond: "#0D1B24", surface: "#15293A", texte: "#EAF6FB", primaire: "#7FD6F2", accent: "#F2B65A", discret: "#B8CCD8" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'écran, le bandeau ambré en haut.
    const w = 0.2 * u, h = 0.22 * a, x = X(f, 0.96) - w, y = y1 - h, cx = x + w / 2
    els.push(
      D({ id: "d_ecran", genre: "cadre", x, y, w, h, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.004 * u }),
      D({ id: "d_bandeau", genre: "pastille", x, y, w, h: 0.012 * a, fond: "accent", opacite: 0.85 }),
    )
    // La colonne : sept vertèbres ; puis six paires de côtes qui s'écartent en descendant.
    for (let k = 0; k < 7; k++) els.push(D({ id: `d_vertebre${k}`, genre: "pastille", x: cx - 0.008 * u, y: y + 0.03 * a + k * 0.024 * a, w: 0.016 * u, h: 0.018 * a, fond: "primaire", rayon: 0.003 * u }))
    for (let k = 0; k < 6; k++) {
      const l = (0.045 + k * 0.006) * u, yc = y + 0.04 * a + k * 0.026 * a
      for (const [j, sens] of [-1, 1].entries())
        els.push(D({ id: `d_cote${k}_${j}`, genre: "pastille", x: sens < 0 ? cx - 0.012 * u - l : cx + 0.012 * u, y: yc, w: l, h: 0.007 * a, fond: "primaire", opacite: 0.85, rayon: 0.0035 * u, rotation: sens * 14 }))
    }
    // En tête, un cliché : la plaque et son coin replié (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(
        D({ id: "d_cliche", genre: "pastille", x: kx, y: y0 + 0.015 * a, w: 0.04 * u, h: 0.05 * a, fond: "primaire", opacite: 0.75, rayon: 0.003 * u }),
        D({ id: "d_os", genre: "pastille", x: kx + 0.017 * u, y: y0 + 0.022 * a, w: 0.006 * u, h: 0.036 * a, fond: "fond", rayon: 0.003 * u }),
      )
    }
    return els
  },
}

// ── 283. Sourire ─────────────────────────────────────────────────────────────
// L'orthodontie : un vert d'eau, une rangée de dents baguées et leur fil au pied, une brosse à dents en tête.
const sourire: Theme = {
  id: "sourire", nom: "Sourire", ambiance: "Minimal",
  description: "Le cabinet d'orthodontie : un vert d'eau, une rangée de six dents blanches au pied avec leurs bagues et le fil qui les relie, la gencive rose dessus, une brosse à dents en tête.",
  pourQui: "Orthodontistes, aligneurs transparents, appareils dentaires, blanchiment, centres dentaires",
  palette: { fond: "#E8F6F4", surface: "#FFFFFF", texte: "#0F2A28", primaire: "#137067", accent: "#B33B5B", discret: "#44605C" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La gencive, puis six dents, chacune avec sa bague ; le fil par-dessus.
    const n = 6, wD = 0.038 * u, hD = 0.07 * a, w = n * wD + (n - 1) * 0.004 * u, x = X(f, 0.96) - w, y = y1 - hD - 0.01 * a
    els.push(D({ id: "d_gencive", genre: "pastille", x: x - 0.01 * u, y: y - 0.02 * a, w: w + 0.02 * u, h: 0.035 * a, fond: "accent", opacite: 0.75, rayon: 0.017 * u }))
    for (let k = 0; k < n; k++) {
      const dx = x + k * (wD + 0.004 * u), h = k === 0 || k === n - 1 ? hD * 0.85 : hD
      els.push(
        D({ id: `d_dent${k}`, genre: "cadre", x: dx, y, w: wD, h, fond: "surface", bordure: "discret", epaisseur: 0.002 * u, rayon: 0.012 * u }),
        D({ id: `d_bague${k}`, genre: "pastille", x: dx + wD * 0.3, y: y + h * 0.45, w: wD * 0.4, h: 0.014 * a, fond: "discret", rayon: 0.002 * u }),
      )
    }
    els.push(D({ id: "d_fil", genre: "trait", x, y: y + hD * 0.45 + 0.006 * a, w, h: 0.003 * a, fond: "primaire" }))
    // En tête, une brosse à dents : le manche, la tête, les poils (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), ky = y0 + 0.035 * a
      els.push(D({ id: "d_brosse", genre: "pastille", x: kx, y: ky, w: 0.08 * u, h: 0.01 * a, fond: "primaire", rayon: 0.005 * u }))
      for (let k = 0; k < 4; k++) els.push(D({ id: `d_poil${k}`, genre: "trait", x: kx + 0.058 * u + k * 0.005 * u, y: ky - 0.014 * a, w: 0.003 * u, h: 0.014 * a, fond: "accent" }))
    }
    return els
  },
}

// ── 284. Méridien ────────────────────────────────────────────────────────────
// L'acupuncture : un papier de riz, trois aiguilles debout dans leur plateau, un méridien en pointillé, un cercle en tête.
const meridien: Theme = {
  id: "meridien", nom: "Méridien", ambiance: "Élégant",
  description: "Le cabinet d'acupuncture : un papier de riz, trois fines aiguilles à manche rouge debout dans leur plateau au pied, un méridien qui monte en pointillé vert, un cercle tracé en tête.",
  pourQui: "Acupuncteurs, médecine traditionnelle chinoise, auriculothérapie, moxibustion, énergétique",
  palette: { fond: "#F3EEE3", surface: "#FFFFFF", texte: "#2A2118", primaire: "#9E2B25", accent: "#2D5E4E", discret: "#5B4C3E" },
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
    // Le plateau, puis trois aiguilles : la tige fine, le manche rouge, l'anneau.
    els.push(D({ id: "d_plateau", genre: "pastille", x: xD - 0.14 * u, y: y1 - 0.014 * a, w: 0.14 * u, h: 0.014 * a, fond: "discret", rayon: 0.007 * u }))
    for (const [k, [dx, h]] of ([[0.03, 0.18], [0.07, 0.22], [0.11, 0.16]] as const).entries()) {
      const x = xD - dx * u, yH = y1 - 0.014 * a - h * a
      els.push(
        D({ id: `d_aiguille${k}`, genre: "trait", x: x - 0.001 * u, y: yH + 0.05 * a, w: 0.002 * u, h: h * a - 0.05 * a, fond: "texte" }),
        D({ id: `d_manche${k}`, genre: "pastille", x: x - 0.004 * u, y: yH + 0.008 * a, w: 0.008 * u, h: 0.042 * a, fond: "primaire", rayon: 0.003 * u }),
        rond(`d_anneau${k}`, f, x, yH + 0.004 * a, 0.005 * u, { bordure: "primaire", epaisseur: 0.002 * u }),
      )
    }
    // Le méridien : une ligne de points qui monte en courbe à gauche des aiguilles.
    for (const [k, [dx, dy]] of ([[0.18, 0.02], [0.19, 0.05], [0.205, 0.08], [0.215, 0.11], [0.22, 0.14], [0.215, 0.17], [0.2, 0.2]] as const).entries())
      els.push(rond(`d_point${k}`, f, xD - dx * u, y1 - dy * a, (k % 3 === 0 ? 0.006 : 0.0035) * u, { fond: "accent" }))
    // En tête, un cercle tracé au pinceau, ouvert (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        rond("d_enso", f, kx, ky, 0.024 * u, { bordure: "primaire", epaisseur: 0.005 * u }),
        D({ id: "d_ouverture", genre: "pastille", x: kx + 0.012 * u, y: ky - 0.03 * a, w: 0.014 * u, h: 0.016 * a, fond: "fond" }),
      )
    }
    return els
  },
}

// ── 285. Vertèbre ────────────────────────────────────────────────────────────
// La chiropraxie : un vert tilleul, une colonne vertébrale en légère courbe au pied, ses disques, deux points en tête.
const vertebre: Theme = {
  id: "vertebre", nom: "Vertèbre", ambiance: "Minimal",
  description: "Le cabinet de chiropraxie : un vert tilleul pâle, une colonne vertébrale de huit vertèbres en légère courbe au pied, ses disques ocre entre elles, deux points de pression en tête.",
  pourQui: "Chiropracteurs, étiopathes, posturologues, ostéopathes du sport, cabinets de thérapie manuelle",
  palette: { fond: "#EEF2EA", surface: "#FFFFFF", texte: "#1B2419", primaire: "#3B6B33", accent: "#9C4A2B", discret: "#4F5A4B" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Huit vertèbres de plus en plus larges vers le bas, décalées en courbe douce ; un disque entre chacune.
    const decalages = [0.012, 0.018, 0.02, 0.016, 0.008, 0, -0.004, -0.002]
    const cx0 = X(f, 0.96) - 0.07 * u, hV = 0.024 * a
    decalages.forEach((d, k) => {
      const w = (0.05 + k * 0.004) * u, yV = y1 - 0.01 * a - (8 - k) * (hV + 0.006 * a), cx = cx0 + d * u
      els.push(
        D({ id: `d_apophyse${k}`, genre: "pastille", x: cx - w * 0.75, y: yV + hV * 0.3, w: w * 1.5, h: hV * 0.4, fond: "discret", opacite: 0.5, rayon: 0.004 * u }),
        D({ id: `d_vertebre${k}`, genre: "cadre", x: cx - w / 2, y: yV, w, h: hV, fond: "surface", bordure: "primaire", epaisseur: 0.003 * u, rayon: 0.006 * u }),
      )
      if (k < 7) els.push(D({ id: `d_disque${k}`, genre: "pastille", x: cx - w * 0.35, y: yV + hV + 0.001 * a, w: w * 0.7, h: 0.005 * a, fond: "accent", rayon: 0.002 * u }))
    })
    els.push(D({ id: "d_sacrum", genre: "pastille", x: cx0 - 0.03 * u, y: y1 - 0.016 * a, w: 0.06 * u, h: 0.016 * a, fond: "primaire", rayon: 0.008 * u }))
    // En tête, deux points de pression (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 2; k++) {
        const kx = X(f, 0.08 + k * 0.04), ky = y0 + 0.04 * a
        els.push(rond(`d_point_pression${k}`, f, kx, ky, 0.008 * u, { fond: "accent" }), rond(`d_onde${k}`, f, kx, ky, 0.016 * u, { bordure: "accent", epaisseur: 0.002 * u }))
      }
    }
    return els
  },
}

// ── 286. Hochet ──────────────────────────────────────────────────────────────
// La pédiatrie : un rose layette, un hochet et deux cubes d'éveil au pied, un mobile d'étoiles en tête.
const hochet: Theme = {
  id: "hochet", nom: "Hochet", ambiance: "Festif",
  description: "Le cabinet de pédiatrie : un rose layette, un hochet à boule rayée et anneau au pied, deux cubes d'éveil empilés à côté, un petit mobile d'étoiles en tête.",
  pourQui: "Pédiatres, puéricultrices, consultations des tout-petits, ateliers de portage, boutiques de puériculture",
  palette: { fond: "#FFF1F4", surface: "#FFFFFF", texte: "#2C1A20", primaire: "#A3345A", accent: "#2C6D8E", discret: "#5E4650" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Le hochet couché : l'anneau, le manche, la boule et ses bandes.
    const R = 0.04 * u, bx = xD - R - 0.01 * u, by = y1 - R * A(f)
    els.push(
      rond("d_anneau", f, bx - 0.12 * u, y1 - 0.02 * a, 0.018 * u, { bordure: "primaire", epaisseur: 0.006 * u }),
      D({ id: "d_manche", genre: "pastille", x: bx - 0.105 * u, y: y1 - 0.026 * a, w: 0.08 * u, h: 0.012 * a, fond: "primaire", rayon: 0.006 * u }),
      rond("d_boule", f, bx, by, R, { fond: "accent" }),
      D({ id: "d_bande_boule0", genre: "pastille", x: bx - R * 0.4, y: by - R * A(f) + 0.004 * a, w: R * 0.25, h: 2 * R * A(f) - 0.008 * a, fond: "surface", opacite: 0.75, rayon: R * 0.12 }),
      D({ id: "d_bande_boule1", genre: "pastille", x: bx + R * 0.15, y: by - R * A(f) + 0.004 * a, w: R * 0.25, h: 2 * R * A(f) - 0.008 * a, fond: "surface", opacite: 0.75, rayon: R * 0.12 }),
    )
    // Deux cubes d'éveil empilés, à gauche ; chacun avec un carré clair au centre.
    for (const [k, [dx, dy, coul]] of ([[0.28, 0, "primaire"], [0.27, 1, "accent"]] as const).entries()) {
      const s = 0.05 * u, x = xD - dx * u, y = y1 - (dy + 1) * s * A(f)
      els.push(
        D({ id: `d_cube${k}`, genre: "pastille", x, y, w: s, h: s * A(f), fond: coul, rayon: 0.004 * u, rotation: k ? 6 : 0 }),
        D({ id: `d_face${k}`, genre: "pastille", x: x + s * 0.3, y: y + s * 0.3 * A(f), w: s * 0.4, h: s * 0.4 * A(f), fond: "surface", rayon: 0.002 * u, rotation: k ? 6 : 0 }),
      )
    }
    // En tête, un mobile : la tringle et trois étoiles suspendues (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(D({ id: "d_tringle", genre: "trait", x: kx, y: y0 + 0.012 * a, w: 0.1 * u, h: 0.003 * a, fond: "discret" }))
      for (const [k, [dx, l]] of ([[0.015, 0.025], [0.05, 0.04], [0.085, 0.02]] as const).entries())
        els.push(
          D({ id: `d_fil_mobile${k}`, genre: "trait", x: kx + dx * u, y: y0 + 0.012 * a, w: 0.002 * u, h: l * a, fond: "discret" }),
          losange(`d_mobile${k}`, f, kx + dx * u + 0.001 * u, y0 + (0.012 + l + 0.006) * a, 0.014 * u, k === 1 ? "accent" : "primaire"),
        )
    }
    return els
  },
}

// ── 287. Cubes ───────────────────────────────────────────────────────────────
// La psychomotricité : un bleu d'éveil, une tour de cubes, une balle et une pyramide d'anneaux au pied, une pièce de puzzle en tête.
const cubes: Theme = {
  id: "cubes", nom: "Cubes", ambiance: "Festif",
  description: "Le cabinet de psychomotricité : un bleu d'éveil, une tour de trois cubes décalés au pied, une balle, une pyramide d'anneaux sur son axe, une pièce de puzzle en tête.",
  pourQui: "Psychomotriciens, ergothérapeutes, neuropsychologues, centres d'éveil et de rééducation",
  palette: { fond: "#F2F6FF", surface: "#FFFFFF", texte: "#141B33", primaire: "#3046A8", accent: "#A8400F", discret: "#4A5270" },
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
    // La pyramide d'anneaux : l'axe, cinq anneaux de plus en plus étroits, la boule au sommet.
    const px = xD - 0.04 * u
    els.push(D({ id: "d_axe", genre: "pastille", x: px - 0.004 * u, y: y1 - 0.15 * a, w: 0.008 * u, h: 0.15 * a, fond: "discret" }))
    for (let k = 0; k < 5; k++) els.push(D({ id: `d_anneau${k}`, genre: "pastille", x: px - (0.04 - k * 0.006) * u, y: y1 - (k + 1) * 0.024 * a, w: (0.08 - k * 0.012) * u, h: 0.022 * a, fond: k % 2 ? "accent" : "primaire", rayon: 0.011 * u }))
    els.push(rond("d_sommet", f, px, y1 - 0.135 * a, 0.012 * u, { fond: "accent" }))
    // La tour de cubes, à gauche, décalés.
    for (const [k, [dx, coul]] of ([[0.17, "primaire"], [0.16, "accent"], [0.175, "discret"]] as const).entries()) {
      const s = 0.045 * u
      els.push(D({ id: `d_cube${k}`, genre: "pastille", x: xD - dx * u, y: y1 - (k + 1) * s * A(f), w: s, h: s * A(f), fond: coul, rayon: 0.004 * u }))
    }
    // La balle, devant.
    const bx = xD - 0.24 * u
    els.push(
      rond("d_balle", f, bx, y1 - 0.026 * a, 0.026 * u, { fond: "accent" }),
      D({ id: "d_couture", genre: "pastille", x: bx - 0.026 * u, y: y1 - 0.029 * a, w: 0.052 * u, h: 0.006 * a, fond: "surface", opacite: 0.8 }),
    )
    // En tête, une pièce de puzzle : le carré et ses deux tenons (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07), s = 0.032 * u
      els.push(
        D({ id: "d_piece", genre: "pastille", x: kx, y: y0 + 0.02 * a, w: s, h: s * A(f), fond: "primaire", rayon: 0.003 * u }),
        rond("d_tenon0", f, kx + s, y0 + 0.02 * a + s * A(f) / 2, 0.008 * u, { fond: "primaire" }),
        rond("d_tenon1", f, kx + s / 2, y0 + 0.02 * a, 0.008 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 288. Gyrophare ───────────────────────────────────────────────────────────
// Le transport sanitaire : un blanc froid, un véhicule à damier bleu et son gyrophare au pied, un gyrophare en tête.
const gyrophare: Theme = {
  id: "gyrophare", nom: "Gyrophare", ambiance: "Brut",
  description: "Le transport sanitaire : un blanc froid, un véhicule blanc au pied avec sa cabine, sa bande à damier bleu, ses roues et son gyrophare allumé sur le toit, un gyrophare en tête.",
  pourQui: "Ambulances, véhicules sanitaires légers, taxis conventionnés, transport médical assis",
  palette: { fond: "#F4F7FA", surface: "#FFFFFF", texte: "#0F1B2B", primaire: "#1D4FA0", accent: "#C0262F", discret: "#4A5568" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La caisse, la cabine à gauche, la vitre ; la bande à damier ; les roues ; le gyrophare et ses éclats.
    const w = 0.26 * u, h = 0.1 * a, x = X(f, 0.96) - w, y = y1 - h - 0.024 * a
    els.push(
      D({ id: "d_caisse", genre: "cadre", x: x + w * 0.25, y, w: w * 0.75, h, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.006 * u }),
      D({ id: "d_cabine", genre: "cadre", x, y: y + h * 0.3, w: w * 0.27, h: h * 0.7, fond: "surface", bordure: "discret", epaisseur: 0.003 * u, rayon: 0.012 * u }),
      D({ id: "d_vitre", genre: "pastille", x: x + w * 0.04, y: y + h * 0.38, w: w * 0.14, h: h * 0.22, fond: "discret", opacite: 0.6, rayon: 0.004 * u }),
    )
    for (let k = 0; k < 10; k++) els.push(D({ id: `d_damier${k}`, genre: "pastille", x: x + w * 0.27 + k * w * 0.07, y: y + h * (k % 2 ? 0.55 : 0.68), w: w * 0.07, h: h * 0.13, fond: "primaire" }))
    for (const [k, p] of [0.15, 0.78].entries()) els.push(rond(`d_roue${k}`, f, x + w * p, y1 - 0.024 * a, 0.022 * u, { fond: "texte" }), rond(`d_moyeu${k}`, f, x + w * p, y1 - 0.024 * a, 0.008 * u, { fond: "surface" }))
    const gx = x + w * 0.6
    els.push(
      D({ id: "d_gyro", genre: "pastille", x: gx - 0.012 * u, y: y - 0.018 * a, w: 0.024 * u, h: 0.018 * a, fond: "primaire", rayon: 0.008 * u }),
      losange("d_eclat0", f, gx - 0.03 * u, y - 0.024 * a, 0.01 * u, "primaire"),
      losange("d_eclat1", f, gx + 0.03 * u, y - 0.024 * a, 0.01 * u, "primaire"),
    )
    // En tête, un gyrophare seul et ses deux éclats (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09)
      els.push(
        D({ id: "d_gyro_tete", genre: "pastille", x: kx - 0.014 * u, y: y0 + 0.025 * a, w: 0.028 * u, h: 0.024 * a, fond: "primaire", rayon: 0.01 * u }),
        D({ id: "d_socle_gyro", genre: "pastille", x: kx - 0.02 * u, y: y0 + 0.049 * a, w: 0.04 * u, h: 0.008 * a, fond: "discret", rayon: 0.003 * u }),
        losange("d_eclat_tete0", f, kx - 0.03 * u, y0 + 0.03 * a, 0.01 * u, "accent"),
        losange("d_eclat_tete1", f, kx + 0.03 * u, y0 + 0.03 * a, 0.01 * u, "accent"),
      )
    }
    return els
  },
}

export const THEMES_CABINETS: readonly Theme[] = [optotype, radio, sourire, meridien, vertebre, hochet, cubes, gyrophare]
