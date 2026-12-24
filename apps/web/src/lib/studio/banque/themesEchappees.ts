// themesEchappees.ts — la collection « Échappées » : huit styles pour les loisirs qui sortent de l'ordinaire (v782).
//
// Le sauna et le hammam, la montgolfière et les baptêmes de l'air, l'escrime, le club d'échecs, le magicien, le parc
// animalier, les grottes et la spéléologie, la beauté du regard. Mêmes règles que themes.ts : contrastes vérifiés par
// le banc, décors en rôles de couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun
// sinus ni cosinus. Titres en Cormorant (v762). Formes pleines en ronds et pastilles, posées bas et dans le cadre :
// l'écran en deux efface du panneau de gauche ce qui en sort (v771). Module PUR.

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

// ── 257. Sauna ───────────────────────────────────────────────────────────────
// Le sauna : un cèdre sombre, le seau et sa louche, les pierres chaudes et la vapeur au pied, un thermomètre en tête.
const sauna: Theme = {
  id: "sauna", nom: "Sauna", ambiance: "Chaleureux",
  description: "Le sauna : un cèdre sombre, les lames de bois au mur, le seau et sa louche au pied, un tas de pierres chaudes d'où montent trois volutes de vapeur, un thermomètre en tête.",
  pourQui: "Saunas, hammams, bains nordiques, spas privatifs, bains à remous et jacuzzis",
  palette: { fond: "#33221A", surface: "#43302A", texte: "#FBEFE6", primaire: "#F0A868", accent: "#A9D3E0", discret: "#DCC3B2" },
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
    // Les lames de bois derrière, en bas à droite.
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_lame${k}`, genre: "pastille", x: xD - 0.28 * u, y: y1 - (0.05 + k * 0.035) * a, w: 0.28 * u, h: 0.026 * a, fond: "surface", rayon: 0.003 * u }))
    // Les pierres en tas, puis la vapeur qui monte.
    const px = xD - 0.07 * u
    for (const [k, [dx, dy, r]] of ([[-0.03, 0.018, 0.022], [0.012, 0.016, 0.024], [0.045, 0.02, 0.018], [-0.008, 0.045, 0.02], [0.03, 0.046, 0.016]] as const).entries())
      els.push(rond(`d_pierre${k}`, f, px + dx * u, y1 - dy * a, r * u, { fond: k % 2 ? "discret" : "texte", bordure: "fond", epaisseur: 0.002 * u }))
    for (let k = 0; k < 3; k++) els.push(rond(`d_vapeur${k}`, f, px + (k - 1) * 0.02 * u, y1 - (0.09 + k * 0.028) * a, (0.012 + k * 0.003) * u, { bordure: "accent", epaisseur: 0.003 * u }))
    // Le seau à gauche : l'anse, le seau, les cerclages, la louche qui en sort.
    const sx = xD - 0.25 * u, sw = 0.06 * u, sh = 0.06 * a
    els.push(
      rond("d_anse", f, sx + sw / 2, y1 - sh, 0.026 * u, { bordure: "discret", epaisseur: 0.004 * u }),
      D({ id: "d_manche_louche", genre: "pastille", x: sx + sw * 0.6, y: y1 - sh - 0.05 * a, w: 0.006 * u, h: 0.07 * a, fond: "discret", rotation: 20 }),
      D({ id: "d_seau", genre: "pastille", x: sx, y: y1 - sh, w: sw, h: sh, fond: "primaire", rayon: 0.006 * u }),
      D({ id: "d_cerclage0", genre: "trait", x: sx, y: y1 - sh * 0.75, w: sw, h: 0.004 * a, fond: "fond" }),
      D({ id: "d_cerclage1", genre: "trait", x: sx, y: y1 - sh * 0.25, w: sw, h: 0.004 * a, fond: "fond" }),
    )
    // En tête, un thermomètre : le tube et le bulbe (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08)
      els.push(
        D({ id: "d_thermometre", genre: "pastille", x: kx - 0.006 * u, y: y0 + 0.012 * a, w: 0.012 * u, h: 0.05 * a, fond: "texte", rayon: 0.006 * u }),
        D({ id: "d_mercure", genre: "pastille", x: kx - 0.003 * u, y: y0 + 0.03 * a, w: 0.006 * u, h: 0.035 * a, fond: "primaire", rayon: 0.003 * u }),
        rond("d_bulbe", f, kx, y0 + 0.066 * a, 0.012 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 258. Montgolfière ────────────────────────────────────────────────────────
// Le baptême de l'air : un ciel clair, une montgolfière à fuseaux et sa nacelle au pied, deux nuages en tête.
const montgolfiere: Theme = {
  id: "montgolfiere", nom: "Montgolfière", ambiance: "Festif",
  description: "Le baptême de l'air : un ciel clair, une montgolfière rouge à fuseaux bleus et blancs, ses suspentes et sa nacelle d'osier au pied, deux nuages en tête.",
  pourQui: "Vols en montgolfière, baptêmes de l'air, ULM, parapente, aéroclubs et vols en planeur",
  palette: { fond: "#E3EEFA", surface: "#FFFFFF", texte: "#142338", primaire: "#B8331C", accent: "#1E5E8E", discret: "#4A5A70" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La nacelle au pied, les suspentes, puis l'enveloppe : la pointe, le globe, deux fuseaux emboîtés.
    const R = 0.085 * u, cx = X(f, 0.96) - R - 0.01 * u, hN = 0.035 * a, cy = y1 - hN - 0.07 * a - R * A(f), wN = 0.05 * u
    els.push(
      D({ id: "d_nacelle", genre: "pastille", x: cx - wN / 2, y: y1 - hN, w: wN, h: hN, fond: "discret", rayon: 0.004 * u }),
      D({ id: "d_tressage", genre: "trait", x: cx - wN / 2, y: y1 - hN * 0.5, w: wN, h: 0.003 * a, fond: "fond", opacite: 0.6 }),
      D({ id: "d_suspente0", genre: "trait", x: cx - wN / 2 + 0.002 * u, y: cy + R * 0.7 * A(f), w: 0.002 * u, h: y1 - hN - cy - R * 0.7 * A(f), fond: "discret", rotation: 8 }),
      D({ id: "d_suspente1", genre: "trait", x: cx + wN / 2 - 0.004 * u, y: cy + R * 0.7 * A(f), w: 0.002 * u, h: y1 - hN - cy - R * 0.7 * A(f), fond: "discret", rotation: -8 }),
      losange("d_pointe", f, cx, cy + R * 0.72 * A(f), R * 1.05, "primaire"),
      rond("d_globe", f, cx, cy, R, { fond: "primaire" }),
      D({ id: "d_fuseau_bleu", genre: "pastille", x: cx - R * 0.55, y: cy - R * A(f), w: R * 1.1, h: 2 * R * A(f), fond: "accent", rayon: R * 0.55 }),
      D({ id: "d_fuseau_blanc", genre: "pastille", x: cx - R * 0.2, y: cy - R * A(f), w: R * 0.4, h: 2 * R * A(f), fond: "surface", rayon: R * 0.2 }),
      D({ id: "d_jupe", genre: "pastille", x: cx - R * 0.35, y: cy + R * 0.95 * A(f), w: R * 0.7, h: 0.012 * a, fond: "texte", rayon: 0.004 * u }),
    )
    // En tête, deux nuages de trois boules (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (const [n, [nx, ny, s]] of ([[0.09, 0.04, 1], [0.17, 0.025, 0.7]] as const).entries())
        for (const [k, [dx, r]] of ([[-0.02, 0.012], [0, 0.017], [0.02, 0.012]] as const).entries())
          els.push(rond(`d_nuage${n}_${k}`, f, X(f, nx) + dx * s * u, y0 + ny * a + (k === 1 ? -0.004 : 0) * a, r * s * u, { fond: "surface" }))
    }
    return els
  },
}

// ── 259. Fleuret ─────────────────────────────────────────────────────────────
// L'escrime : un blanc de piste, deux fleurets croisés au pied au-dessus de la piste marquée, un masque en tête.
const fleuret: Theme = {
  id: "fleuret", nom: "Fleuret", ambiance: "Minimal",
  description: "La salle d'armes : un blanc de piste, deux fleurets croisés au pied avec leurs coquilles et leurs poignées rouge et bleue, la piste et ses marques dessous, un masque en tête.",
  pourQui: "Clubs et salles d'escrime, maîtres d'armes, escrime artistique et sportive, sabre laser",
  palette: { fond: "#F2F2F0", surface: "#FFFFFF", texte: "#15181C", primaire: "#B0122A", accent: "#1B4F8A", discret: "#50555C" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "texte", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // La piste et ses trois marques.
    const xD = X(f, 0.96), wP = 0.3 * u
    els.push(D({ id: "d_piste", genre: "pastille", x: xD - wP, y: y1 - 0.01 * a, w: wP, h: 0.01 * a, fond: "discret" }))
    for (const [k, p] of [0.1, 0.5, 0.9].entries()) els.push(D({ id: `d_marque${k}`, genre: "trait", x: xD - wP + wP * p, y: y1 - 0.022 * a, w: 0.003 * u, h: 0.022 * a, fond: "texte" }))
    // Deux fleurets croisés : la lame, la coquille, la poignée.
    const cx = xD - 0.13 * u, cy = y1 - 0.12 * a, L = 0.24 * u
    for (const [k, [rot, coul, sens]] of ([[-32, "primaire", -1], [32, "accent", 1]] as const).entries()) {
      const gx = cx + sens * 0.085 * u, gy = cy + 0.06 * a
      els.push(
        D({ id: `d_lame${k}`, genre: "pastille", x: cx - L / 2, y: cy - 0.002 * a, w: L, h: 0.004 * a, fond: "texte", rotation: rot }),
        D({ id: `d_poignee${k}`, genre: "pastille", x: gx - 0.018 * u, y: gy - 0.005 * a, w: 0.036 * u, h: 0.011 * a, fond: coul, rayon: 0.004 * u, rotation: rot }),
        rond(`d_coquille${k}`, f, gx - sens * 0.02 * u, gy - 0.012 * a, 0.015 * u, { fond: "discret" }),
      )
    }
    // En tête, un masque d'escrime : la grille et la bavette (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.085), ky = y0 + 0.042 * a, r = 0.022 * u
      els.push(
        D({ id: "d_bavette", genre: "pastille", x: kx - r * 0.8, y: ky + r * 0.6 * A(f), w: r * 1.6, h: 0.014 * a, fond: "surface", bordure: "discret", epaisseur: 0.002 * u, rayon: 0.004 * u }),
        rond("d_masque", f, kx, ky, r, { fond: "texte" }),
      )
      for (let k = 0; k < 3; k++) els.push(D({ id: `d_grille${k}`, genre: "trait", x: kx - r * 0.6, y: ky + (k - 1) * r * 0.45 * A(f), w: r * 1.2, h: 0.002 * a, fond: "surface", opacite: 0.7 }))
    }
    return els
  },
}

// ── 260. Échiquier ───────────────────────────────────────────────────────────
// Le club d'échecs : un vert de feutre, le coin d'un échiquier au pied et trois pièces dorées, une pendule en tête.
const echiquier: Theme = {
  id: "echiquier", nom: "Échiquier", ambiance: "Élégant",
  description: "Le club d'échecs : un vert de feutre, le coin d'un échiquier en damier au pied, un roi, une tour et un pion dorés posés dessus, une pendule d'échecs en tête.",
  pourQui: "Clubs d'échecs, tournois, cours d'échecs pour enfants et adultes, cafés-jeux et ludothèques",
  palette: { fond: "#1E2A24", surface: "#2A3830", texte: "#F4F1E8", primaire: "#E8C77A", accent: "#9CC7E0", discret: "#CFD8D0" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Le damier : cinq colonnes, deux rangs.
    const s = 0.05 * u, xD = X(f, 0.96), hC = s * A(f)
    for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++)
      els.push(D({ id: `d_case${r}_${k}`, genre: "pastille", x: xD - (k + 1) * s, y: y1 - (r + 1) * hC, w: s, h: hC, fond: (r + k) % 2 ? "surface" : "discret", opacite: (r + k) % 2 ? 1 : 0.85 }))
    // Les pièces sur le rang du fond : la tour, le roi, le pion.
    const yP = y1 - 2 * hC
    const piece = (id: string, cx: number, h: number) => [
      D({ id: `${id}_socle`, genre: "pastille", x: cx - 0.018 * u, y: yP - 0.012 * a, w: 0.036 * u, h: 0.012 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: `${id}_fut`, genre: "pastille", x: cx - 0.01 * u, y: yP - h, w: 0.02 * u, h: h - 0.01 * a, fond: "primaire", rayon: 0.004 * u }),
    ]
    const xT = xD - 4.5 * s, xR = xD - 2.5 * s, xPn = xD - 0.5 * s
    els.push(
      ...piece("d_tour", xT, 0.07 * a),
      D({ id: "d_creneaux", genre: "pastille", x: xT - 0.015 * u, y: yP - 0.085 * a, w: 0.03 * u, h: 0.018 * a, fond: "primaire", rayon: 0.002 * u }),
      ...piece("d_roi", xR, 0.1 * a),
      rond("d_tete_roi", f, xR, yP - 0.105 * a, 0.014 * u, { fond: "primaire" }),
      D({ id: "d_croix_v", genre: "pastille", x: xR - 0.003 * u, y: yP - 0.14 * a, w: 0.006 * u, h: 0.026 * a, fond: "primaire" }),
      D({ id: "d_croix_h", genre: "pastille", x: xR - 0.01 * u, y: yP - 0.132 * a, w: 0.02 * u, h: 0.006 * a, fond: "primaire" }),
      ...piece("d_pion", xPn, 0.04 * a),
      rond("d_tete_pion", f, xPn, yP - 0.05 * a, 0.013 * u, { fond: "primaire" }),
    )
    // En tête, une pendule d'échecs : le boîtier et ses deux cadrans (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(
        D({ id: "d_pendule", genre: "pastille", x: kx, y: y0 + 0.02 * a, w: 0.07 * u, h: 0.035 * a, fond: "surface", bordure: "discret", epaisseur: 0.002 * u, rayon: 0.006 * u }),
        rond("d_cadran0", f, kx + 0.018 * u, y0 + 0.0375 * a, 0.011 * u, { fond: "texte" }),
        rond("d_cadran1", f, kx + 0.052 * u, y0 + 0.0375 * a, 0.011 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 261. Haut-de-forme ───────────────────────────────────────────────────────
// Le magicien : un violet de nuit, un haut-de-forme d'où pointent des oreilles de lapin, la baguette, des étoiles.
const magie: Theme = {
  id: "magie", nom: "Haut-de-forme", ambiance: "Festif",
  description: "Le magicien : un violet de nuit, un haut-de-forme au pied avec son ruban rose, deux oreilles de lapin qui en sortent, la baguette posée en travers et des étoiles dorées, une carte en tête.",
  pourQui: "Magiciens, illusionnistes, mentalistes, spectacles de magie pour enfants, close-up en soirée",
  palette: { fond: "#1C1033", surface: "#2A1C47", texte: "#F7F2FF", primaire: "#F2C94C", accent: "#F58FB0", discret: "#CFC4E6" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les oreilles d'abord (le chapeau les cache en bas), puis le chapeau, le ruban, le bord, la baguette.
    const w = 0.12 * u, h = 0.11 * a, x = X(f, 0.96) - w - 0.03 * u, y = y1 - h - 0.012 * a
    els.push(
      D({ id: "d_oreille0", genre: "pastille", x: x + w * 0.3, y: y - 0.06 * a, w: 0.018 * u, h: 0.08 * a, fond: "texte", rayon: 0.009 * u, rotation: -10 }),
      D({ id: "d_oreille1", genre: "pastille", x: x + w * 0.52, y: y - 0.065 * a, w: 0.018 * u, h: 0.085 * a, fond: "texte", rayon: 0.009 * u, rotation: 8 }),
      D({ id: "d_creux0", genre: "pastille", x: x + w * 0.3 + 0.005 * u, y: y - 0.05 * a, w: 0.008 * u, h: 0.05 * a, fond: "accent", rayon: 0.004 * u, rotation: -10 }),
      D({ id: "d_creux1", genre: "pastille", x: x + w * 0.52 + 0.005 * u, y: y - 0.055 * a, w: 0.008 * u, h: 0.05 * a, fond: "accent", rayon: 0.004 * u, rotation: 8 }),
      D({ id: "d_chapeau", genre: "pastille", x, y, w, h, fond: "discret", rayon: 0.006 * u }),
      D({ id: "d_ruban", genre: "pastille", x, y: y + h * 0.62, w, h: h * 0.18, fond: "accent" }),
      D({ id: "d_bord", genre: "pastille", x: x - 0.03 * u, y: y1 - 0.016 * a, w: w + 0.06 * u, h: 0.016 * a, fond: "discret", rayon: 0.008 * u }),
      D({ id: "d_baguette", genre: "pastille", x: x - 0.09 * u, y: y1 - 0.06 * a, w: 0.11 * u, h: 0.009 * a, fond: "texte", rotation: -20 }),
      D({ id: "d_embout", genre: "pastille", x: x - 0.093 * u, y: y1 - 0.042 * a, w: 0.022 * u, h: 0.009 * a, fond: "surface", bordure: "texte", epaisseur: 0.002 * u, rotation: -20 }),
    )
    // Les étoiles qui s'échappent.
    for (const [k, [dx, dy, s]] of ([[-0.06, 0.12, 0.016], [-0.02, 0.17, 0.011], [0.14, 0.15, 0.013], [-0.09, 0.09, 0.009]] as const).entries())
      els.push(losange(`d_etoile${k}`, f, x + dx * u, y1 - dy * a, s * u, "primaire"))
    // En tête, une carte à jouer et son carreau (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.07)
      els.push(
        D({ id: "d_carte", genre: "pastille", x: kx, y: y0 + 0.015 * a, w: 0.035 * u, h: 0.05 * a, fond: "texte", rayon: 0.004 * u, rotation: -10 }),
        losange("d_carreau", f, kx + 0.0175 * u, y0 + 0.04 * a, 0.014 * u, "accent"),
      )
    }
    return els
  },
}

// ── 262. Girafe ──────────────────────────────────────────────────────────────
// Le parc animalier : un sable doré, une girafe tachetée sous un acacia au pied, des traces de pas en tête.
const girafe: Theme = {
  id: "girafe", nom: "Girafe", ambiance: "Festif",
  description: "Le parc animalier : un sable doré, une girafe au long cou tachetée au pied, ses cornes et ses quatre pattes, un acacia à côté, une file de traces de pas en tête.",
  pourQui: "Zoos, parcs animaliers et zoologiques, safaris, réserves et refuges ouverts au public",
  palette: { fond: "#FFF0CF", surface: "#FFFFFF", texte: "#2B200E", primaire: "#9A4C0C", accent: "#2F6B3C", discret: "#5E4A2C" },
  polices: POLICES,
  textes: textesDe("accent", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "accent", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // L'acacia à gauche : le tronc et la ramure plate.
    const xD = X(f, 0.96), xA = xD - 0.26 * u
    els.push(
      D({ id: "d_tronc", genre: "pastille", x: xA - 0.005 * u, y: y1 - 0.14 * a, w: 0.01 * u, h: 0.14 * a, fond: "discret" }),
      D({ id: "d_ramure", genre: "pastille", x: xA - 0.06 * u, y: y1 - 0.165 * a, w: 0.12 * u, h: 0.035 * a, fond: "accent", rayon: 0.017 * u }),
    )
    // La girafe : les pattes, le corps, le cou, la tête, les cornes, puis les taches.
    const xC = xD - 0.15 * u, yC = y1 - 0.12 * a, wC = 0.13 * u, hC = 0.05 * a
    for (const [k, p] of [0.1, 0.26, 0.72, 0.88].entries()) els.push(D({ id: `d_patte${k}`, genre: "pastille", x: xC + wC * p - 0.005 * u, y: yC + hC * 0.6, w: 0.01 * u, h: y1 - yC - hC * 0.6, fond: "primaire", rayon: 0.003 * u }))
    els.push(
      D({ id: "d_cou", genre: "pastille", x: xC + wC * 0.8, y: yC - 0.14 * a, w: 0.02 * u, h: 0.16 * a, fond: "primaire", rayon: 0.009 * u, rotation: 12 }),
      D({ id: "d_corps", genre: "pastille", x: xC, y: yC, w: wC, h: hC, fond: "primaire", rayon: 0.02 * u }),
      D({ id: "d_tete", genre: "pastille", x: xC + wC * 0.9, y: yC - 0.15 * a, w: 0.045 * u, h: 0.022 * a, fond: "primaire", rayon: 0.01 * u, rotation: 18 }),
      D({ id: "d_corne0", genre: "trait", x: xC + wC * 0.93, y: yC - 0.175 * a, w: 0.004 * u, h: 0.022 * a, fond: "discret" }),
      D({ id: "d_corne1", genre: "trait", x: xC + wC * 0.99, y: yC - 0.175 * a, w: 0.004 * u, h: 0.022 * a, fond: "discret" }),
    )
    for (const [k, [dx, dy, r]] of ([[0.2, 0.3, 0.009], [0.42, 0.6, 0.01], [0.62, 0.28, 0.008], [0.86, -0.7, 0.005], [0.9, -1.6, 0.005]] as const).entries())
      els.push(rond(`d_tache${k}`, f, xC + wC * dx, yC + hC * dy, r * u, { fond: "fond", opacite: 0.75 }))
    // En tête, une file de traces de pas (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) {
        const tx = X(f, 0.07) + k * 0.035 * u, ty = y0 + (0.04 - (k % 2) * 0.014) * a
        els.push(rond(`d_trace${k}`, f, tx, ty, 0.009 * u, { fond: "discret" }))
        for (const [j, dx] of [-0.008, 0, 0.008].entries()) els.push(rond(`d_doigt${k}_${j}`, f, tx + dx * u, ty - 0.013 * a, 0.003 * u, { fond: "discret" }))
      }
    }
    return els
  },
}

// ── 263. Grotte ──────────────────────────────────────────────────────────────
// Les grottes : une roche sombre, des stalagmites et une vasque d'eau au pied, un casque à lampe, des stalactites en tête.
const grotte: Theme = {
  id: "grotte", nom: "Grotte", ambiance: "Brut",
  description: "Les grottes : une roche sombre, trois stalagmites effilées et une vasque d'eau turquoise au pied, un casque de spéléologue dont la lampe éclaire, des stalactites en tête.",
  pourQui: "Grottes et gouffres à visiter, spéléologie, canyoning, via ferrata, guides de pleine nature",
  palette: { fond: "#20262B", surface: "#2C343A", texte: "#EEF2F4", primaire: "#F2B84B", accent: "#8FD0C8", discret: "#B9C2C8" },
  polices: POLICES,
  textes: textesDe("primaire", 0.104, 0.062, 600),
  etiquette: { forme: "contour", trait: "accent" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96)
    // La vasque d'eau et son reflet.
    els.push(
      D({ id: "d_vasque", genre: "pastille", x: xD - 0.3 * u, y: y1 - 0.016 * a, w: 0.14 * u, h: 0.016 * a, fond: "accent", opacite: 0.8, rayon: 0.008 * u }),
      D({ id: "d_reflet", genre: "trait", x: xD - 0.27 * u, y: y1 - 0.01 * a, w: 0.05 * u, h: 0.002 * a, fond: "texte", opacite: 0.6 }),
    )
    // Trois stalagmites : quatre étages qui s'affinent jusqu'à la pointe.
    for (const [k, [dx, hS, wS]] of ([[0.04, 0.16, 0.05], [0.1, 0.1, 0.038], [0.15, 0.065, 0.03]] as const).entries()) {
      const cx = xD - dx * u, w = wS * u, h = hS * a
      for (const [e, l] of [1, 0.7, 0.45, 0.22].entries())
        els.push(D({ id: `d_stalagmite${k}_${e}`, genre: "pastille", x: cx - w * l / 2, y: y1 - (e + 1) * h / 4, w: w * l, h: h / 4 + 0.002 * a, fond: "discret", opacite: 1 - e * 0.08, rayon: e === 3 ? w * l / 2 : 0.002 * u }))
    }
    // Le casque à lampe, posé au pied de la vasque, et son faisceau.
    const hx = xD - 0.21 * u, hy = y1 - 0.024 * a
    els.push(
      D({ id: "d_faisceau", genre: "pastille", x: hx - 0.11 * u, y: hy - 0.03 * a, w: 0.09 * u, h: 0.02 * a, fond: "primaire", opacite: 0.35, rayon: 0.01 * u, rotation: 10 }),
      D({ id: "d_casque", genre: "pastille", x: hx - 0.03 * u, y: hy - 0.034 * a, w: 0.06 * u, h: 0.04 * a, fond: "primaire", rayon: 0.024 * u }),
      D({ id: "d_visiere", genre: "pastille", x: hx - 0.036 * u, y: hy, w: 0.072 * u, h: 0.007 * a, fond: "primaire", rayon: 0.003 * u }),
      rond("d_lampe", f, hx - 0.024 * u, hy - 0.02 * a, 0.008 * u, { fond: "texte" }),
    )
    // En tête, quatre stalactites qui pendent du bord (absentes avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (const [k, [dx, l]] of ([[0.07, 0.06], [0.1, 0.035], [0.13, 0.05], [0.16, 0.025]] as const).entries())
        els.push(D({ id: `d_stalactite${k}`, genre: "pastille", x: X(f, dx) - 0.006 * u, y: y0, w: 0.012 * u, h: l * a, fond: "discret", rayon: 0.006 * u }))
    }
    return els
  },
}

// ── 264. Regard ──────────────────────────────────────────────────────────────
// La beauté du regard : un rose poudré, un grand œil aux cils recourbés et sa brosse de mascara, des éclats en tête.
const regard: Theme = {
  id: "regard", nom: "Regard", ambiance: "Élégant",
  description: "La beauté du regard : un rose poudré, un grand œil en amande au pied avec son iris bleu, sa pupille et son éclat, cinq cils recourbés, une brosse de mascara à côté, des éclats en tête.",
  pourQui: "Extensions et rehaussements de cils, bars à sourcils, maquilleuses, microblading, ateliers d'auto-maquillage",
  palette: { fond: "#FBEAF0", surface: "#FFFFFF", texte: "#2A1420", primaire: "#9C2556", accent: "#3E4F8C", discret: "#5E4553" },
  polices: POLICES,
  textes: textesDe("primaire", 0.108, 0.064, 600),
  etiquette: { forme: "pastille" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    // Les cils au-dessus de la paupière, puis l'œil : le blanc cerné, l'iris, la pupille, l'éclat.
    const w = 0.18 * u, h = 0.07 * a, x = X(f, 0.96) - w, y = y1 - h - 0.01 * a, cx = x + w / 2, cy = y + h / 2
    for (const [k, [dx, rot, l]] of ([[0.18, -40, 0.03], [0.33, -20, 0.036], [0.5, 0, 0.04], [0.67, 20, 0.036], [0.82, 40, 0.03]] as const).entries())
      els.push(D({ id: `d_cil${k}`, genre: "pastille", x: x + w * dx - 0.003 * u, y: y - l * a + (k === 0 || k === 4 ? 0.014 : k === 2 ? -0.002 : 0.004) * a, w: 0.006 * u, h: l * a, fond: "texte", rayon: 0.003 * u, rotation: rot }))
    els.push(
      D({ id: "d_oeil", genre: "cadre", x, y, w, h, fond: "surface", bordure: "texte", epaisseur: 0.004 * u, rayon: h / 2 / A(f) }),
      rond("d_iris", f, cx, cy, 0.03 * u, { fond: "accent" }),
      rond("d_pupille", f, cx, cy, 0.013 * u, { fond: "texte" }),
      rond("d_eclat", f, cx + 0.01 * u, cy - 0.01 * a, 0.005 * u, { fond: "surface" }),
    )
    // La brosse de mascara à gauche : le manche, la tige, la brosse et ses poils.
    const bx = x - 0.07 * u
    els.push(
      D({ id: "d_manche_mascara", genre: "pastille", x: bx, y: y1 - 0.12 * a, w: 0.016 * u, h: 0.07 * a, fond: "primaire", rayon: 0.004 * u }),
      D({ id: "d_tige", genre: "trait", x: bx + 0.007 * u, y: y1 - 0.05 * a, w: 0.002 * u, h: 0.02 * a, fond: "discret" }),
      D({ id: "d_brosse", genre: "pastille", x: bx + 0.002 * u, y: y1 - 0.032 * a, w: 0.012 * u, h: 0.03 * a, fond: "texte", rayon: 0.006 * u }),
    )
    // En tête, trois éclats (absents avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0
      for (let k = 0; k < 3; k++) els.push(losange(`d_eclat${k}`, f, X(f, 0.075 + k * 0.03), y0 + (0.04 - (k % 2) * 0.014) * a, (0.018 - (k % 2) * 0.006) * u, k === 1 ? "accent" : "primaire"))
    }
    return els
  },
}

export const THEMES_ECHAPPEES: readonly Theme[] = [sauna, montgolfiere, fleuret, echiquier, magie, girafe, grotte, regard]
