// themesRoutes.ts — la collection « Routes et façades » : huit styles pour les métiers de la route et du second œuvre (v808).
//
// Le poseur de pare-brise, le loueur de camping-cars, le loueur de remorques, la station-service, le façadier,
// le plaquiste, le graveur de tampons, le sellier. Mêmes règles que themes.ts : contrastes vérifiés par le banc,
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

const LARGES = { titre: "archivo", corps: "dmsans", accent: "cormorant-i" } as const
const NOIRES = { titre: "anton", corps: "dmsans", accent: "cormorant-i" } as const
const FINES = { titre: "dmserif", corps: "dmsans", accent: "cormorant-i" } as const

// ── 361. Pare-brise ──────────────────────────────────────────────────────────
// Le poseur de pare-brise : un bleu glacier, un pare-brise vu de face au pied avec son impact et ses essuie-glaces, une ventouse en tête.
const parebrise: Theme = {
  id: "parebrise", nom: "Pare-brise", ambiance: "Minimal",
  description: "Le poseur de pare-brise : un bleu glacier, un pare-brise vu de face au pied dans son joint noir, un reflet en biais, un petit impact étoilé et deux essuie-glaces au repos, une ventouse de pose en tête.",
  pourQui: "Poseurs de pare-brise, réparation d'impacts, vitrage automobile, centres de remplacement de vitres",
  palette: { fond: "#E9F1F6", surface: "#FFFFFF", texte: "#0F1E2A", primaire: "#1C5476", accent: "#A63A24", discret: "#475866" },
  polices: LARGES,
  textes: textesDe("primaire", 0.1, 0.06, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.28 * u, py = y1 - 0.13 * a
    // Le joint, la vitre, le reflet, l'impact, les essuie-glaces.
    els.push(
      D({ id: "d_joint", genre: "pastille", x: px, y: py, w: 0.28 * u, h: 0.12 * a, fond: "texte", rayon: 0.03 * u }),
      D({ id: "d_vitre", genre: "pastille", x: px + 0.008 * u, y: py + 0.008 * a, w: 0.264 * u, h: 0.104 * a, fond: "surface", rayon: 0.026 * u }),
      D({ id: "d_reflet0", genre: "pastille", x: px + 0.05 * u, y: py + 0.05 * a, w: 0.09 * u, h: 0.01 * a, fond: "primaire", opacite: 0.18, rotation: -30 }),
      D({ id: "d_reflet1", genre: "pastille", x: px + 0.07 * u, y: py + 0.06 * a, w: 0.06 * u, h: 0.006 * a, fond: "primaire", opacite: 0.18, rotation: -30 }),
      rond("d_impact", f, px + 0.2 * u, py + 0.04 * a, 0.006 * u, { fond: "accent" }),
      D({ id: "d_eclat0", genre: "trait", x: px + 0.19 * u, y: py + 0.04 * a, w: 0.02 * u, h: 0.002 * a, fond: "accent", rotation: 30 }),
      D({ id: "d_eclat1", genre: "trait", x: px + 0.19 * u, y: py + 0.04 * a, w: 0.02 * u, h: 0.002 * a, fond: "accent", rotation: -40 }),
      D({ id: "d_essuie0", genre: "pastille", x: px + 0.04 * u, y: py + 0.098 * a, w: 0.09 * u, h: 0.005 * a, fond: "discret", rotation: -6 }),
      D({ id: "d_essuie1", genre: "pastille", x: px + 0.15 * u, y: py + 0.098 * a, w: 0.09 * u, h: 0.005 * a, fond: "discret", rotation: -6 }),
    )
    // En tête, une ventouse (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.03 * a
      els.push(
        D({ id: "d_poignee_tete", genre: "pastille", x: kx, y: ky, w: 0.06 * u, h: 0.012 * a, fond: "primaire", rayon: 0.006 * u }),
        rond("d_ventouse0_tete", f, kx + 0.008 * u, ky + 0.022 * a, 0.012 * u, { fond: "discret" }),
        rond("d_ventouse1_tete", f, kx + 0.052 * u, ky + 0.022 * a, 0.012 * u, { fond: "discret" }),
      )
    }
    return els
  },
}

// ── 362. Camping-car ─────────────────────────────────────────────────────────
// Le loueur de camping-cars : un sable clair, un van aménagé de profil au pied avec sa capucine et ses roues, un soleil en tête.
const campingcar: Theme = {
  id: "campingcar", nom: "Camping-car", ambiance: "Rétro",
  description: "Le loueur de camping-cars : un sable clair, un van aménagé de profil au pied, carrosserie bicolore turquoise et blanche, ses fenêtres, sa capucine et deux roues, une échelle à l'arrière, un soleil en tête.",
  pourQui: "Location de camping-cars et de vans aménagés, aires de camping-cars, aménageurs de fourgons",
  palette: { fond: "#F7F1E4", surface: "#FFFFFF", texte: "#1F1A10", primaire: "#1E6466", accent: "#A84A1C", discret: "#5A5242" },
  polices: NOIRES,
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), vx = xD - 0.272 * u, vy = y1 - 0.15 * a
    // La carrosserie : le bas turquoise, le haut blanc, la capucine, le capot.
    els.push(
      D({ id: "d_capucine", genre: "pastille", x: vx + 0.16 * u, y: vy - 0.03 * a, w: 0.12 * u, h: 0.04 * a, fond: "surface", rayon: 0.012 * u }),
      D({ id: "d_haut_van", genre: "pastille", x: vx, y: vy, w: 0.24 * u, h: 0.07 * a, fond: "surface", rayon: 0.014 * u }),
      D({ id: "d_bas_van", genre: "pastille", x: vx, y: vy + 0.06 * a, w: 0.28 * u, h: 0.06 * a, fond: "primaire", rayon: 0.014 * u }),
      D({ id: "d_cabine", genre: "pastille", x: vx + 0.22 * u, y: vy + 0.02 * a, w: 0.05 * u, h: 0.05 * a, fond: "surface", rayon: 0.012 * u }),
      D({ id: "d_pare_brise", genre: "pastille", x: vx + 0.236 * u, y: vy + 0.028 * a, w: 0.028 * u, h: 0.03 * a, fond: "discret", opacite: 0.6, rayon: 0.006 * u }),
    )
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_fenetre${k}`, genre: "pastille", x: vx + 0.03 * u + k * 0.08 * u, y: vy + 0.016 * a, w: 0.056 * u, h: 0.032 * a, fond: "discret", opacite: 0.6, rayon: 0.006 * u }))
    els.push(D({ id: "d_porte", genre: "pastille", x: vx + 0.17 * u, y: vy + 0.016 * a, w: 0.03 * u, h: 0.09 * a, fond: "surface", bordure: "discret", epaisseur: 0.0015 * u, rayon: 0.004 * u }))
    // L'échelle à l'arrière.
    els.push(D({ id: "d_montant_echelle", genre: "pastille", x: vx - 0.012 * u, y: vy - 0.01 * a, w: 0.004 * u, h: 0.1 * a, fond: "discret" }))
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_barreau${k}`, genre: "pastille", x: vx - 0.012 * u, y: vy + k * 0.024 * a, w: 0.012 * u, h: 0.004 * a, fond: "discret" }))
    // Deux roues et leurs jantes.
    for (const [k, dx] of [0.06, 0.22].entries()) {
      els.push(rond(`d_roue${k}`, f, vx + dx * u, y1 - 0.025 * a, 0.024 * u, { fond: "texte" }), rond(`d_jante${k}`, f, vx + dx * u, y1 - 0.025 * a, 0.01 * u, { fond: "surface" }))
    }
    // En tête, un soleil (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(rond("d_soleil_tete", f, kx, ky, 0.016 * u, { fond: "accent" }))
      for (const [k, [dx, dy]] of ([[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const).entries()) {
        els.push(rond(`d_rayon${k}_tete`, f, kx + dx * 0.028 * u, ky + dy * 0.028 * a, 0.004 * u, { fond: "accent" }))
      }
    }
    return els
  },
}

// ── 363. Remorque ────────────────────────────────────────────────────────────
// Le loueur de remorques : un gris béton chaud, une remorque bâchée au pied avec son timon et sa roue, des sangles, un crochet en tête.
const remorque: Theme = {
  id: "remorque", nom: "Remorque", ambiance: "Brut",
  description: "Le loueur de remorques et d'utilitaires : un gris béton chaud, une remorque bâchée au pied, sa bâche orange tendue de sangles, sa roue, son timon et sa boule d'attelage, des plots de chantier à côté, un crochet en tête.",
  pourQui: "Location de remorques et d'utilitaires, attelages, location de camions de déménagement",
  palette: { fond: "#EFECE6", surface: "#FFFFFF", texte: "#1A1814", primaire: "#2A3A4E", accent: "#A84418", discret: "#57534A" },
  polices: NOIRES,
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), rx = xD - 0.2 * u, ry = y1 - 0.14 * a
    // La bâche, la caisse, les sangles, le timon, la boule, la roue.
    els.push(
      D({ id: "d_bache", genre: "pastille", x: rx, y: ry, w: 0.2 * u, h: 0.07 * a, fond: "accent", rayon: 0.016 * u }),
      D({ id: "d_caisse", genre: "pastille", x: rx, y: ry + 0.066 * a, w: 0.2 * u, h: 0.03 * a, fond: "primaire", rayon: 0.003 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_sangle${k}`, genre: "pastille", x: rx + 0.035 * u + k * 0.06 * u, y: ry, w: 0.006 * u, h: 0.096 * a, fond: "texte", opacite: 0.75 }))
    els.push(
      D({ id: "d_timon", genre: "pastille", x: rx - 0.07 * u, y: ry + 0.082 * a, w: 0.07 * u, h: 0.008 * a, fond: "primaire" }),
      rond("d_boule", f, rx - 0.074 * u, ry + 0.086 * a, 0.007 * u, { fond: "discret" }),
      D({ id: "d_bequille", genre: "pastille", x: rx - 0.05 * u, y: ry + 0.09 * a, w: 0.005 * u, h: 0.05 * a, fond: "discret" }),
      rond("d_roue_remorque", f, rx + 0.1 * u, y1 - 0.024 * a, 0.024 * u, { fond: "texte" }),
      rond("d_jante_remorque", f, rx + 0.1 * u, y1 - 0.024 * a, 0.01 * u, { fond: "surface" }),
      D({ id: "d_garde_boue", genre: "pastille", x: rx + 0.07 * u, y: ry + 0.094 * a, w: 0.06 * u, h: 0.008 * a, fond: "discret", rayon: 0.004 * u }),
    )
    // Deux plots à gauche, rayés.
    for (let k = 0; k < 2; k++) {
      const px = xD - 0.31 * u + k * 0.04 * u
      els.push(
        D({ id: `d_plot${k}`, genre: "pastille", x: px, y: y1 - 0.05 * a, w: 0.024 * u, h: 0.05 * a, fond: "accent", rayon: 0.005 * u }),
        D({ id: `d_bande_plot${k}`, genre: "pastille", x: px, y: y1 - 0.034 * a, w: 0.024 * u, h: 0.01 * a, fond: "surface" }),
      )
    }
    // En tête, un crochet d'attelage (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_barre_attelage_tete", genre: "pastille", x: kx, y: ky, w: 0.05 * u, h: 0.01 * a, fond: "primaire" }),
        D({ id: "d_col_attelage_tete", genre: "pastille", x: kx + 0.044 * u, y: ky - 0.016 * a, w: 0.008 * u, h: 0.02 * a, fond: "primaire" }),
        rond("d_boule_tete", f, kx + 0.048 * u, ky - 0.022 * a, 0.009 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 364. Pompe ───────────────────────────────────────────────────────────────
// La station-service : un vert pétrole sombre, une pompe à carburant rétro au pied avec son pistolet et son tuyau, une goutte en tête.
const pompe: Theme = {
  id: "pompe", nom: "Pompe", ambiance: "Rétro",
  description: "La station-service de village : un vert pétrole sombre, une pompe rétro au pied, corps rouge brique, cadran rond et compteur, son pistolet accroché et son tuyau en boucle, une bande de piste blanche, une goutte en tête.",
  pourQui: "Stations-services indépendantes, lavage auto, gonflage et entretien, bornes de recharge de village",
  palette: { fond: "#13231F", surface: "#1D302B", texte: "#F1EFE6", primaire: "#F0B04A", accent: "#E8907A", discret: "#B8C2B8" },
  polices: NOIRES,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), px = xD - 0.15 * u, top = y1 - 0.24 * a
    // La piste, le socle, le corps, le chapeau, le cadran, le compteur.
    els.push(
      D({ id: "d_piste", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.008 * a, w: 0.3 * u, h: 0.008 * a, fond: "discret", opacite: 0.6 }),
      D({ id: "d_socle_pompe", genre: "pastille", x: px - 0.01 * u, y: y1 - 0.024 * a, w: 0.11 * u, h: 0.016 * a, fond: "discret", rayon: 0.003 * u }),
      D({ id: "d_corps_pompe", genre: "pastille", x: px, y: top + 0.04 * a, w: 0.09 * u, h: 0.176 * a, fond: "accent", rayon: 0.01 * u }),
      D({ id: "d_chapeau", genre: "pastille", x: px - 0.006 * u, y: top + 0.02 * a, w: 0.102 * u, h: 0.03 * a, fond: "primaire", rayon: 0.012 * u }),
      rond("d_cadran", f, px + 0.045 * u, top + 0.085 * a, 0.024 * u, { fond: "texte" }),
      D({ id: "d_aiguille", genre: "trait", x: px + 0.045 * u, y: top + 0.085 * a, w: 0.018 * u, h: 0.003 * a, fond: "fond", rotation: -40 }),
      D({ id: "d_compteur", genre: "pastille", x: px + 0.015 * u, y: top + 0.125 * a, w: 0.06 * u, h: 0.022 * a, fond: "fond", rayon: 0.003 * u }),
    )
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_chiffre${k}`, genre: "pastille", x: px + 0.021 * u + k * 0.017 * u, y: top + 0.13 * a, w: 0.011 * u, h: 0.012 * a, fond: "primaire", opacite: 0.85 }))
    // Le pistolet accroché sur le flanc, le tuyau qui retombe.
    els.push(
      D({ id: "d_tuyau", genre: "pastille", x: px - 0.03 * u, y: top + 0.1 * a, w: 0.006 * u, h: 0.11 * a, fond: "texte", rayon: 0.003 * u }),
      D({ id: "d_tuyau_bas", genre: "pastille", x: px - 0.03 * u, y: top + 0.204 * a, w: 0.034 * u, h: 0.006 * a, fond: "texte", rayon: 0.003 * u }),
      D({ id: "d_pistolet", genre: "pastille", x: px - 0.04 * u, y: top + 0.08 * a, w: 0.03 * u, h: 0.024 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_bec_pistolet", genre: "pastille", x: px - 0.054 * u, y: top + 0.084 * a, w: 0.018 * u, h: 0.006 * a, fond: "primaire", rotation: 20 }),
    )
    // En tête, une goutte (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.05 * a
      els.push(losange("d_pointe_tete", f, kx, ky - 0.012 * a, 0.018 * u, "primaire"), rond("d_goutte_tete", f, kx, ky, 0.013 * u, { fond: "primaire" }))
    }
    return els
  },
}

// ── 365. Échafaudage ─────────────────────────────────────────────────────────
// Le façadier : un ocre pâle, un échafaudage à deux étages au pied devant une façade, un seau et un rouleau, une truelle en tête.
const echafaudage: Theme = {
  id: "echafaudage", nom: "Échafaudage", ambiance: "Brut",
  description: "Le façadier : un ocre pâle, un échafaudage à deux étages au pied, ses montants, ses planchers et ses croisillons, devant un pan de façade fraîchement enduit, un seau et une perche à rouleau, une truelle en tête.",
  pourQui: "Ravalement de façade, façadiers et enduits, nettoyage de façades, location d'échafaudages",
  palette: { fond: "#F6EFDF", surface: "#FFFFFF", texte: "#221B0E", primaire: "#2C4C64", accent: "#A04A14", discret: "#5C5340" },
  polices: LARGES,
  textes: textesDe("accent", 0.1, 0.06, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), ex = xD - 0.22 * u, top = y1 - 0.24 * a
    // Le pan de façade derrière, enduit en deux tons.
    els.push(
      D({ id: "d_facade", genre: "pastille", x: ex + 0.02 * u, y: top + 0.01 * a, w: 0.2 * u, h: 0.23 * a, fond: "surface" }),
      D({ id: "d_enduit", genre: "pastille", x: ex + 0.02 * u, y: top + 0.01 * a, w: 0.2 * u, h: 0.09 * a, fond: "accent", opacite: 0.22 }),
    )
    // L'échafaudage : trois montants, deux planchers, deux croisillons.
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_montant${k}`, genre: "pastille", x: ex + k * 0.1 * u, y: top, w: 0.006 * u, h: 0.24 * a, fond: "primaire" }))
    for (let k = 0; k < 2; k++) els.push(D({ id: `d_plancher${k}`, genre: "pastille", x: ex - 0.004 * u, y: top + 0.08 * a + k * 0.09 * a, w: 0.214 * u, h: 0.012 * a, fond: "accent" }))
    els.push(
      D({ id: "d_croisillon0", genre: "trait", x: ex + 0.003 * u, y: top + 0.13 * a, w: 0.12 * u, h: 0.003 * a, fond: "primaire", opacite: 0.75, rotation: -38 }),
      D({ id: "d_croisillon1", genre: "trait", x: ex + 0.103 * u, y: top + 0.13 * a, w: 0.12 * u, h: 0.003 * a, fond: "primaire", opacite: 0.75, rotation: 38 }),
    )
    // Le seau sur le premier plancher, la perche à rouleau à gauche.
    els.push(
      D({ id: "d_seau", genre: "pastille", x: ex + 0.13 * u, y: top + 0.05 * a, w: 0.03 * u, h: 0.03 * a, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_anse_seau", genre: "trait", x: ex + 0.132 * u, y: top + 0.044 * a, w: 0.026 * u, h: 0.003 * a, fond: "discret" }),
      D({ id: "d_perche", genre: "pastille", x: ex - 0.06 * u, y: y1 - 0.16 * a, w: 0.005 * u, h: 0.16 * a, fond: "discret", rotation: 8 }),
      D({ id: "d_rouleau", genre: "pastille", x: ex - 0.08 * u, y: y1 - 0.17 * a, w: 0.04 * u, h: 0.016 * a, fond: "accent", rayon: 0.006 * u, rotation: 8 }),
    )
    // En tête, une truelle (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        losange("d_lame_truelle_tete", f, kx, ky, 0.03 * u, "primaire"),
        D({ id: "d_manche_truelle_tete", genre: "pastille", x: kx + 0.016 * u, y: ky - 0.03 * a, w: 0.008 * u, h: 0.024 * a, fond: "accent", rayon: 0.003 * u, rotation: 45 }),
      )
    }
    return els
  },
}

// ── 366. Niveau ──────────────────────────────────────────────────────────────
// Le plaquiste : un gris plâtre, des plaques adossées au pied, un niveau à bulle posé dessus, un cutter, un fil à plomb en tête.
const niveau: Theme = {
  id: "niveau", nom: "Niveau", ambiance: "Minimal",
  description: "Le plaquiste : un gris plâtre, trois plaques de plâtre adossées au pied, leurs vis en rangées, un niveau à bulle jaune posé à plat avec sa fiole verte, un couteau à enduire, un fil à plomb en tête.",
  pourQui: "Plaquistes et plâtriers, isolation intérieure, cloisons et faux plafonds, aménagement de combles",
  palette: { fond: "#EFEFEC", surface: "#FFFFFF", texte: "#16181A", primaire: "#2E4A6A", accent: "#8A5A08", discret: "#4E5256" },
  polices: LARGES,
  textes: textesDe("primaire", 0.1, 0.06, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // Trois plaques adossées, légèrement inclinées, leurs vis.
    for (let k = 0; k < 3; k++) {
      const px = xD - 0.12 * u + k * 0.03 * u
      els.push(D({ id: `d_plaque${k}`, genre: "pastille", x: px, y: y1 - 0.22 * a, w: 0.07 * u, h: 0.22 * a, fond: k === 2 ? "surface" : "discret", opacite: k === 2 ? 1 : 0.35, rotation: -4 }))
    }
    for (let k = 0; k < 4; k++) els.push(rond(`d_vis${k}`, f, xD - 0.025 * u, y1 - 0.19 * a + k * 0.05 * a, 0.003 * u, { fond: "discret" }))
    // Le niveau à bulle, à plat devant, sa fiole et sa bulle.
    const nx = xD - 0.3 * u
    els.push(
      D({ id: "d_niveau", genre: "pastille", x: nx, y: y1 - 0.026 * a, w: 0.2 * u, h: 0.026 * a, fond: "accent", rayon: 0.003 * u }),
      D({ id: "d_fiole", genre: "pastille", x: nx + 0.08 * u, y: y1 - 0.021 * a, w: 0.04 * u, h: 0.016 * a, fond: "surface", rayon: 0.008 * u }),
      rond("d_bulle", f, nx + 0.1 * u, y1 - 0.013 * a, 0.005 * u, { fond: "primaire" }),
      D({ id: "d_repere0", genre: "pastille", x: nx + 0.091 * u, y: y1 - 0.021 * a, w: 0.002 * u, h: 0.016 * a, fond: "texte" }),
      D({ id: "d_repere1", genre: "pastille", x: nx + 0.107 * u, y: y1 - 0.021 * a, w: 0.002 * u, h: 0.016 * a, fond: "texte" }),
    )
    // Le couteau à enduire au-dessus.
    els.push(
      D({ id: "d_lame_couteau", genre: "pastille", x: nx + 0.03 * u, y: y1 - 0.08 * a, w: 0.06 * u, h: 0.03 * a, fond: "discret", opacite: 0.75, rayon: 0.003 * u }),
      D({ id: "d_manche_couteau", genre: "pastille", x: nx + 0.09 * u, y: y1 - 0.072 * a, w: 0.05 * u, h: 0.014 * a, fond: "primaire", rayon: 0.006 * u }),
    )
    // En tête, un fil à plomb (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.015 * a
      els.push(
        D({ id: "d_fil_plomb_tete", genre: "pastille", x: kx - 0.001 * u, y: ky, w: 0.002 * u, h: 0.04 * a, fond: "texte" }),
        losange("d_plomb_tete", f, kx, ky + 0.05 * a, 0.018 * u, "primaire"),
      )
    }
    return els
  },
}

// ── 367. Tampon ──────────────────────────────────────────────────────────────
// Le graveur de tampons : un papier kraft clair, un tampon encreur au pied et son empreinte ronde, une plaque gravée, un tampon en tête.
const tampon: Theme = {
  id: "tampon", nom: "Tampon", ambiance: "Rétro",
  description: "Le graveur : un papier kraft clair, un tampon à manche de bois au pied à côté de son encreur, une empreinte ronde à double cercle bleu marine, une plaque de porte gravée vissée en quatre points, un petit tampon en tête.",
  pourQui: "Graveurs, tampons encreurs et plaques gravées, gravure laser, boîtes aux lettres et plaques professionnelles",
  palette: { fond: "#F5ECD9", surface: "#FFFFFF", texte: "#22190C", primaire: "#24406E", accent: "#9E2E2A", discret: "#5A4E3C" },
  polices: FINES,
  textes: textesDe("accent", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // L'empreinte : deux cercles, une barre centrale.
    const ex = xD - 0.06 * u, ey = y1 - 0.06 * a
    els.push(
      rond("d_empreinte", f, ex, ey, 0.05 * u, { bordure: "primaire", epaisseur: 0.004 * u, opacite: 0.85 }),
      rond("d_empreinte_int", f, ex, ey, 0.036 * u, { bordure: "primaire", epaisseur: 0.002 * u, opacite: 0.85 }),
      D({ id: "d_barre_empreinte", genre: "pastille", x: ex - 0.03 * u, y: ey - 0.006 * a, w: 0.06 * u, h: 0.012 * a, fond: "primaire", opacite: 0.85 }),
    )
    // Le tampon : la semelle, le corps, le manche, la boule.
    const tx = xD - 0.18 * u
    els.push(
      D({ id: "d_semelle_tampon", genre: "pastille", x: tx - 0.03 * u, y: y1 - 0.016 * a, w: 0.06 * u, h: 0.016 * a, fond: "texte", rayon: 0.002 * u }),
      D({ id: "d_corps_tampon", genre: "pastille", x: tx - 0.026 * u, y: y1 - 0.04 * a, w: 0.052 * u, h: 0.026 * a, fond: "accent", rayon: 0.004 * u }),
      D({ id: "d_manche_tampon", genre: "pastille", x: tx - 0.008 * u, y: y1 - 0.09 * a, w: 0.016 * u, h: 0.052 * a, fond: "discret", rayon: 0.006 * u }),
      rond("d_boule_tampon", f, tx, y1 - 0.096 * a, 0.014 * u, { fond: "discret" }),
    )
    // L'encreur et la plaque gravée.
    els.push(
      D({ id: "d_encreur", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.02 * a, w: 0.07 * u, h: 0.02 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_plaque_gravee", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.12 * a, w: 0.08 * u, h: 0.05 * a, fond: "surface", bordure: "discret", epaisseur: 0.002 * u, rayon: 0.004 * u }),
      D({ id: "d_gravure0", genre: "trait", x: xD - 0.288 * u, y: y1 - 0.102 * a, w: 0.056 * u, h: 0.004 * a, fond: "texte" }),
      D({ id: "d_gravure1", genre: "trait", x: xD - 0.282 * u, y: y1 - 0.088 * a, w: 0.044 * u, h: 0.003 * a, fond: "discret" }),
    )
    for (const [k, [dx, dy]] of ([[0.006, 0.006], [0.074, 0.006], [0.006, 0.044], [0.074, 0.044]] as const).entries()) {
      els.push(rond(`d_vis_plaque${k}`, f, xD - 0.3 * u + dx * u, y1 - 0.12 * a + dy * a, 0.0025 * u, { fond: "discret" }))
    }
    // En tête, un petit tampon (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.02 * a
      els.push(
        rond("d_boule_tete", f, kx, ky, 0.008 * u, { fond: "discret" }),
        D({ id: "d_manche_tete", genre: "pastille", x: kx - 0.004 * u, y: ky + 0.006 * a, w: 0.008 * u, h: 0.02 * a, fond: "discret" }),
        D({ id: "d_pied_tete", genre: "pastille", x: kx - 0.016 * u, y: ky + 0.026 * a, w: 0.032 * u, h: 0.012 * a, fond: "accent", rayon: 0.002 * u }),
      )
    }
    return els
  },
}

// ── 368. Selle ───────────────────────────────────────────────────────────────
// Le sellier : un cuir fauve sombre, une selle de cheval sur son chevalet au pied avec son étrier, des points de couture, une alène en tête.
const selle: Theme = {
  id: "selle", nom: "Selle", ambiance: "Élégant",
  description: "Le sellier : un brun cuir sombre, une selle de cheval posée sur son chevalet au pied, son pommeau et son troussequin, un étrier pendu à sa sangle, une ligne de points sellier, une alène en tête.",
  pourQui: "Selliers et selliers-garnisseurs, sellerie auto et nautique, maroquinerie équestre, réfection de sièges",
  palette: { fond: "#26170F", surface: "#352218", texte: "#F6EDE2", primaire: "#E0A868", accent: "#B9D0C4", discret: "#CDB9A6" },
  polices: FINES,
  textes: textesDe("primaire", 0.1, 0.06),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), sx = xD - 0.25 * u, sy = y1 - 0.15 * a
    // Le chevalet : la poutre, deux pieds en V.
    els.push(
      D({ id: "d_poutre", genre: "pastille", x: sx, y: sy + 0.04 * a, w: 0.22 * u, h: 0.014 * a, fond: "discret", opacite: 0.6 }),
      D({ id: "d_pied0", genre: "pastille", x: sx + 0.02 * u, y: sy + 0.05 * a, w: 0.008 * u, h: 0.1 * a, fond: "discret", opacite: 0.6, rotation: 10 }),
      D({ id: "d_pied1", genre: "pastille", x: sx + 0.19 * u, y: sy + 0.05 * a, w: 0.008 * u, h: 0.1 * a, fond: "discret", opacite: 0.6, rotation: -10 }),
    )
    // La selle : le siège, le pommeau, le troussequin, le quartier.
    els.push(
      D({ id: "d_siege", genre: "pastille", x: sx + 0.03 * u, y: sy, w: 0.16 * u, h: 0.045 * a, fond: "primaire", rayon: 0.02 * u }),
      rond("d_pommeau", f, sx + 0.18 * u, sy - 0.004 * a, 0.016 * u, { fond: "primaire" }),
      D({ id: "d_troussequin", genre: "pastille", x: sx + 0.026 * u, y: sy - 0.02 * a, w: 0.03 * u, h: 0.03 * a, fond: "primaire", rayon: 0.012 * u }),
      D({ id: "d_quartier", genre: "pastille", x: sx + 0.07 * u, y: sy + 0.03 * a, w: 0.07 * u, h: 0.07 * a, fond: "primaire", opacite: 0.75, rayon: 0.014 * u }),
    )
    for (let k = 0; k < 6; k++) els.push(D({ id: `d_point${k}`, genre: "pastille", x: sx + 0.05 * u + k * 0.022 * u, y: sy + 0.008 * a, w: 0.01 * u, h: 0.003 * a, fond: "fond", opacite: 0.75 }))
    // L'étrier pendu à sa sangle.
    els.push(
      D({ id: "d_etriviere", genre: "pastille", x: sx + 0.104 * u, y: sy + 0.06 * a, w: 0.006 * u, h: 0.05 * a, fond: "discret" }),
      D({ id: "d_etrier", genre: "cadre", x: sx + 0.092 * u, y: sy + 0.108 * a, w: 0.03 * u, h: 0.03 * a, bordure: "accent", epaisseur: 0.004 * u, rayon: 0.01 * u }),
    )
    // En tête, une alène (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_manche_alene_tete", genre: "pastille", x: kx, y: ky, w: 0.03 * u, h: 0.016 * a, fond: "primaire", rayon: 0.008 * u }),
        D({ id: "d_pointe_alene_tete", genre: "pastille", x: kx + 0.03 * u, y: ky + 0.006 * a, w: 0.03 * u, h: 0.004 * a, fond: "accent", rayon: 0.002 * u }),
      )
    }
    return els
  },
}

export const THEMES_ROUTES: readonly Theme[] = [parebrise, campingcar, remorque, pompe, echafaudage, niveau, tampon, selle]
