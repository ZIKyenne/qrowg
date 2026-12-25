// themesMains.ts — la collection « Mains d'or » : huit styles pour les métiers d'art (v818).
//
// Le tailleur de pierre, le souffleur de verre, la dentellière, le canneur-rempailleur, le sculpteur, le typographe,
// le gantier, le bottier. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de couleur
// seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus : les angles sont
// des constantes écrites. Formes pleines en ronds et pastilles, posées bas et dans le cadre (v771). Module PUR.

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

// ── 401. Maillet ─────────────────────────────────────────────────────────────
// Le tailleur de pierre : un calcaire clair, un bloc taillé au pied avec ses ciselures, le maillet et le ciseau, des éclats, une pierre en tête.
const maillet: Theme = {
  id: "maillet", nom: "Maillet", ambiance: "Brut",
  description: "Le tailleur de pierre : un calcaire clair, un bloc de pierre taillé au pied avec ses ciselures parallèles et son arête vive, un maillet de bois et un ciseau posés dessus, quelques éclats tombés au sol, une pierre taillée en tête.",
  pourQui: "Tailleurs de pierre, marbriers de bâtiment, restaurateurs de façades en pierre, graveurs sur pierre",
  palette: { fond: "#EEEAE1", surface: "#FFFFFF", texte: "#1E1C18", primaire: "#4A4236", accent: "#8E3A1A", discret: "#57524A" },
  polices: SERIFS,
  textes: textesDe("accent", 0.104, 0.064),
  etiquette: { forme: "filet", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.24 * u, by = y1 - 0.1 * a
    // Le bloc, sa face éclairée et ses ciselures.
    els.push(
      D({ id: "d_bloc", genre: "pastille", x: bx, y: by, w: 0.24 * u, h: 0.1 * a, fond: "discret", opacite: 0.55, rayon: 0.003 * u }),
      D({ id: "d_face", genre: "pastille", x: bx, y: by, w: 0.24 * u, h: 0.014 * a, fond: "surface", opacite: 0.8 }),
    )
    for (let k = 0; k < 6; k++) els.push(D({ id: `d_ciselure${k}`, genre: "pastille", x: bx + 0.02 * u + k * 0.036 * u, y: by + 0.026 * a, w: 0.003 * u, h: 0.06 * a, fond: "primaire", opacite: 0.4 }))
    // Le maillet couché sur le bloc : le manche et la tête.
    els.push(
      D({ id: "d_manche_maillet", genre: "pastille", x: bx + 0.05 * u, y: by - 0.014 * a, w: 0.1 * u, h: 0.01 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_tete_maillet", genre: "pastille", x: bx + 0.14 * u, y: by - 0.034 * a, w: 0.04 * u, h: 0.034 * a, fond: "accent", rayon: 0.006 * u }),
    )
    // Le ciseau, dressé contre le bloc, et ses éclats.
    els.push(
      trait("d_ciseau", bx - 0.02 * u, y1 - 0.07 * a, 0.12 * a, 0.007 * u, 12, "texte"),
      trait("d_tranchant", bx - 0.008 * u, y1 - 0.012 * a, 0.016 * a, 0.012 * u, 12, "discret"),
    )
    for (const [k, [dx, dy, t]] of ([[-0.05, 0.01, 0.012], [-0.07, 0.016, 0.009], [-0.035, 0.008, 0.008]] as const).entries()) {
      els.push(losange(`d_eclat${k}`, f, bx + dx * u, y1 - dy * a, t * u, "discret"))
    }
    // En tête, une pierre taillée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        losange("d_pierre_tete", f, kx, ky, 0.034 * u, "primaire"),
        losange("d_reflet_pierre_tete", f, kx, ky - 0.006 * a, 0.014 * u, "surface"),
      )
    }
    return els
  },
}

// ── 402. Verre soufflé ───────────────────────────────────────────────────────
// Le souffleur de verre : un violet de nuit, le four et sa gueule incandescente au pied, la canne et sa paraison orange, deux vases, une flamme en tête.
const verresouffle: Theme = {
  id: "verresouffle", nom: "Verre soufflé", ambiance: "Élégant",
  description: "Le souffleur de verre : un violet de nuit, le four de l'atelier au pied avec sa gueule incandescente, la longue canne tendue vers lui et sa paraison orange au bout, deux vases translucides déjà soufflés à côté, une petite flamme en tête.",
  pourQui: "Souffleurs de verre, verriers d'art, ateliers de verre filé, perliers au chalumeau",
  palette: { fond: "#1A1420", surface: "#261E2E", texte: "#F4EEF6", primaire: "#F2A65A", accent: "#7FD3C8", discret: "#B8ADBF" },
  polices: FINES,
  textes: textesDe("primaire", 0.11, 0.066, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), fx = xD - 0.1 * u
    // Le four : sa masse, sa voûte, la gueule incandescente et son halo.
    els.push(
      D({ id: "d_four", genre: "pastille", x: fx, y: y1 - 0.16 * a, w: 0.1 * u, h: 0.16 * a, fond: "surface", rayon: 0.03 * u }),
      rond("d_halo", f, fx + 0.05 * u, y1 - 0.08 * a, 0.032 * u, { fond: "primaire", opacite: 0.3 }),
      rond("d_gueule", f, fx + 0.05 * u, y1 - 0.08 * a, 0.02 * u, { fond: "primaire" }),
    )
    // La canne, légèrement montante vers le four, et sa paraison.
    els.push(
      D({ id: "d_canne", genre: "pastille", x: xD - 0.27 * u, y: y1 - 0.085 * a, w: 0.17 * u, h: 0.005 * a, fond: "discret", rotation: -4 }),
      rond("d_paraison", f, xD - 0.105 * u, y1 - 0.089 * a, 0.013 * u, { fond: "primaire" }),
    )
    // Deux vases déjà soufflés : la panse et le col.
    for (const [k, [dx, r]] of ([[0.27, 0.022], [0.21, 0.016]] as const).entries()) {
      const vx = xD - dx * u
      els.push(
        rond(`d_panse${k}`, f, vx, y1 - r * a, r * u, { fond: "accent", opacite: 0.75 }),
        D({ id: `d_col${k}`, genre: "pastille", x: vx - 0.006 * u, y: y1 - (2 * r + 0.03) * a, w: 0.012 * u, h: 0.034 * a, fond: "accent", opacite: 0.75, rayon: 0.004 * u }),
      )
    }
    // En tête, une petite flamme (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        losange("d_flamme_tete", f, kx, ky - 0.008 * a, 0.024 * u, "primaire"),
        rond("d_coeur_flamme_tete", f, kx, ky + 0.002 * a, 0.01 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 403. Dentelle ────────────────────────────────────────────────────────────
// La dentellière : un rose poudré, le carreau rond au pied, ses fuseaux alignés et leurs fils, les épingles, un bord festonné, une rosace en tête.
const dentelle: Theme = {
  id: "dentelle", nom: "Dentelle", ambiance: "Élégant",
  description: "La dentellière : un rose poudré, le carreau rond posé au pied, une rangée de fuseaux de bois qui pendent avec leurs fils, les épingles plantées en ligne, un bord de dentelle festonné en bas, une rosace ajourée en tête.",
  pourQui: "Dentellières, ateliers de dentelle aux fuseaux, brodeuses d'art, merceries de création",
  palette: { fond: "#F6EEF1", surface: "#FFFFFF", texte: "#241C22", primaire: "#6E2E4E", accent: "#2E5A5E", discret: "#5A4E56" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.13 * u
    // Le carreau : un coussin rond et sa bande de dentelle en cours.
    els.push(
      D({ id: "d_carreau", genre: "pastille", x: cx - 0.13 * u, y: y1 - 0.2 * a, w: 0.26 * u, h: 0.1 * a, fond: "surface", rayon: 0.05 * u }),
      D({ id: "d_ouvrage", genre: "pastille", x: cx - 0.08 * u, y: y1 - 0.18 * a, w: 0.16 * u, h: 0.03 * a, fond: "primaire", opacite: 0.18, rayon: 0.004 * u }),
    )
    // Les épingles plantées en ligne.
    for (let k = 0; k < 7; k++) els.push(rond(`d_epingle${k}`, f, cx - 0.072 * u + k * 0.024 * u, y1 - 0.15 * a, 0.004 * u, { fond: "accent" }))
    // Les fuseaux qui pendent : le fil, le corps de bois et la tête ronde.
    for (let k = 0; k < 6; k++) {
      const px = cx - 0.075 * u + k * 0.03 * u
      els.push(
        D({ id: `d_fil${k}`, genre: "pastille", x: px - 0.001 * u, y: y1 - 0.15 * a, w: 0.002 * u, h: 0.05 * a, fond: "discret" }),
        D({ id: `d_fuseau${k}`, genre: "pastille", x: px - 0.005 * u, y: y1 - 0.1 * a, w: 0.01 * u, h: 0.045 * a, fond: "primaire", rayon: 0.005 * u }),
        rond(`d_tete_fuseau${k}`, f, px, y1 - 0.05 * a, 0.006 * u, { fond: "primaire" }),
      )
    }
    // Le bord festonné, en bas.
    for (let k = 0; k < 8; k++) els.push(rond(`d_feston${k}`, f, xD - 0.29 * u + k * 0.04 * u, y1 - 0.016 * a, 0.016 * u, { bordure: "primaire", epaisseur: 0.003 * u }))
    // En tête, une rosace ajourée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(rond("d_rosace_tete", f, kx, ky, 0.008 * u, { bordure: "primaire", epaisseur: 0.003 * u }))
      for (const [k, [dx, dy]] of ([[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const).entries()) {
        els.push(rond(`d_petale${k}_tete`, f, kx + dx * 0.018 * u, ky + dy * 0.018 * a, 0.006 * u, { bordure: "primaire", epaisseur: 0.002 * u }))
      }
    }
    return els
  },
}

// ── 404. Cannage ─────────────────────────────────────────────────────────────
// Le canneur-rempailleur : un blond de paille, une chaise de bistrot au pied, son assise cannée en croisillons, le dossier courbé, une botte de rotin, une trame en tête.
const cannage: Theme = {
  id: "cannage", nom: "Cannage", ambiance: "Rétro",
  description: "Le canneur-rempailleur : un blond de paille, une chaise au pied avec son assise cannée en croisillons ajourés, son dossier cintré et ses pieds tournés, une botte de rotin liée à côté, une petite trame cannée en tête.",
  pourQui: "Canneurs, rempailleurs, restaurateurs de sièges, vanniers en rotin",
  palette: { fond: "#F4EAD4", surface: "#FFFDF6", texte: "#2A1C0C", primaire: "#76461A", accent: "#2D5A44", discret: "#5E4C36" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), sx = xD - 0.16 * u, sy = y1 - 0.1 * a
    // Le dossier cintré : deux montants et une traverse.
    els.push(
      D({ id: "d_montant0", genre: "pastille", x: sx, y: sy - 0.12 * a, w: 0.01 * u, h: 0.12 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_montant1", genre: "pastille", x: sx + 0.13 * u, y: sy - 0.12 * a, w: 0.01 * u, h: 0.12 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_traverse", genre: "pastille", x: sx, y: sy - 0.125 * a, w: 0.14 * u, h: 0.02 * a, fond: "primaire", rayon: 0.01 * u }),
    )
    // L'assise et son cannage en croisillons.
    els.push(D({ id: "d_assise", genre: "pastille", x: sx - 0.005 * u, y: sy - 0.03 * a, w: 0.15 * u, h: 0.04 * a, fond: "surface", rayon: 0.006 * u }))
    for (let k = 0; k < 6; k++) els.push(D({ id: `d_brin_v${k}`, genre: "pastille", x: sx + 0.01 * u + k * 0.024 * u, y: sy - 0.028 * a, w: 0.002 * u, h: 0.036 * a, fond: "primaire", opacite: 0.6 }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_brin_h${k}`, genre: "pastille", x: sx - 0.003 * u, y: sy - 0.022 * a + k * 0.012 * a, w: 0.146 * u, h: 0.002 * a, fond: "primaire", opacite: 0.6 }))
    els.push(D({ id: "d_ceinture", genre: "pastille", x: sx - 0.005 * u, y: sy + 0.008 * a, w: 0.15 * u, h: 0.01 * a, fond: "primaire", rayon: 0.003 * u }))
    // Les pieds tournés.
    for (const [k, dx] of [0.004, 0.13].entries()) els.push(D({ id: `d_pied${k}`, genre: "pastille", x: sx + dx * u, y: sy + 0.018 * a, w: 0.009 * u, h: 0.082 * a, fond: "primaire", rayon: 0.004 * u }))
    // La botte de rotin liée, à gauche.
    const rx = xD - 0.29 * u
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_rotin${k}`, genre: "pastille", x: rx + k * 0.008 * u, y: y1 - 0.13 * a, w: 0.005 * u, h: 0.13 * a, fond: "discret", opacite: 0.75 }))
    els.push(D({ id: "d_lien", genre: "pastille", x: rx - 0.004 * u, y: y1 - 0.07 * a, w: 0.04 * u, h: 0.008 * a, fond: "accent" }))
    // En tête, une petite trame cannée (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.025 * a
      els.push(D({ id: "d_trame_tete", genre: "pastille", x: kx, y: ky, w: 0.04 * u, h: 0.04 * a, fond: "surface", rayon: 0.003 * u }))
      for (let k = 0; k < 3; k++) {
        els.push(
          D({ id: `d_trame_v${k}_tete`, genre: "pastille", x: kx + 0.008 * u + k * 0.011 * u, y: ky, w: 0.003 * u, h: 0.04 * a, fond: "primaire" }),
          D({ id: `d_trame_h${k}_tete`, genre: "pastille", x: kx, y: ky + 0.008 * a + k * 0.011 * a, w: 0.04 * u, h: 0.003 * a, fond: "primaire" }),
        )
      }
    }
    return els
  },
}

// ── 405. Buste ───────────────────────────────────────────────────────────────
// Le sculpteur : un gris d'atelier, une sellette au pied et son buste de plâtre, la tête, le cou et les épaules, deux ébauchoirs, un ébauchoir en tête.
const buste: Theme = {
  id: "buste", nom: "Buste", ambiance: "Minimal",
  description: "Le sculpteur : un gris d'atelier, une sellette tournante au pied avec un buste de plâtre posé dessus, sa tête, son cou et ses épaules, une boule de terre en attente, deux ébauchoirs de bois à côté, un ébauchoir en tête.",
  pourQui: "Sculpteurs, ateliers de modelage, cours de sculpture, fondeurs d'art",
  palette: { fond: "#EBE9E5", surface: "#FFFFFF", texte: "#1C1C1E", primaire: "#3A3D48", accent: "#96462A", discret: "#55565C" },
  polices: LARGES,
  textes: textesDe("accent", 0.104, 0.064),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), cx = xD - 0.12 * u
    // La sellette : le pied, le plateau tournant.
    els.push(
      D({ id: "d_pied_sellette", genre: "pastille", x: cx - 0.008 * u, y: y1 - 0.09 * a, w: 0.016 * u, h: 0.09 * a, fond: "primaire" }),
      D({ id: "d_base_sellette", genre: "pastille", x: cx - 0.05 * u, y: y1 - 0.01 * a, w: 0.1 * u, h: 0.01 * a, fond: "primaire", rayon: 0.005 * u }),
      D({ id: "d_plateau", genre: "pastille", x: cx - 0.06 * u, y: y1 - 0.1 * a, w: 0.12 * u, h: 0.012 * a, fond: "texte", rayon: 0.004 * u }),
    )
    // Le buste de plâtre : les épaules, le cou, la tête et l'ombre de la joue.
    els.push(
      D({ id: "d_epaules", genre: "pastille", x: cx - 0.05 * u, y: y1 - 0.14 * a, w: 0.1 * u, h: 0.04 * a, fond: "surface", rayon: 0.02 * u }),
      D({ id: "d_cou", genre: "pastille", x: cx - 0.012 * u, y: y1 - 0.165 * a, w: 0.024 * u, h: 0.03 * a, fond: "surface" }),
      rond("d_tete_buste", f, cx, y1 - 0.19 * a, 0.03 * u, { fond: "surface" }),
      rond("d_ombre_joue", f, cx + 0.014 * u, y1 - 0.186 * a, 0.012 * u, { fond: "discret", opacite: 0.18 }),
    )
    // La boule de terre et les ébauchoirs, à gauche.
    els.push(rond("d_terre", f, xD - 0.25 * u, y1 - 0.022 * a, 0.022 * u, { fond: "accent" }))
    for (const [k, [dx, rot]] of ([[0.29, -20], [0.21, 15]] as const).entries()) {
      els.push(
        trait(`d_ebauchoir${k}`, xD - dx * u, y1 - 0.04 * a, 0.07 * a, 0.006 * u, rot, "discret", { rayon: 0.003 * u }),
      )
    }
    // En tête, un ébauchoir (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        trait("d_ebauchoir_tete", kx, ky, 0.06 * a, 0.006 * u, 35, "accent", { rayon: 0.003 * u }),
        rond("d_spatule_tete", f, kx + 0.017 * u, ky - 0.024 * a, 0.008 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 406. Casse ───────────────────────────────────────────────────────────────
// Le typographe : un papier vergé, une casse de bois au pied et ses cassetins, un composteur et ses lignes de plomb, un rouleau encré, une esperluette de plomb en tête.
const casse: Theme = {
  id: "casse", nom: "Casse", ambiance: "Rétro",
  description: "Le typographe : un papier vergé, une casse de bois au pied avec ses cassetins de toutes tailles, un composteur garni de lignes de plomb, un rouleau encreur rouge sur sa plaque, un bloc de plomb en tête.",
  pourQui: "Typographes, imprimeurs typographiques, ateliers de letterpress, papetiers d'art",
  palette: { fond: "#F2EDDF", surface: "#FFFDF8", texte: "#161412", primaire: "#A42A1E", accent: "#1E3A5E", discret: "#4E4A44" },
  polices: NOIRES,
  textes: textesDe("primaire", 0.12, 0.07),
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "texte", photo: "medaillon",
  cle: { forme: "plein", fond: "texte", texte: "fond" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.2 * u, by = y1 - 0.12 * a
    // La casse : le cadre de bois et ses cassetins de tailles inégales.
    els.push(D({ id: "d_casse", genre: "pastille", x: bx, y: by, w: 0.2 * u, h: 0.12 * a, fond: "discret", opacite: 0.85, rayon: 0.004 * u }))
    for (const [k, [dx, dy, w, h]] of ([[0.01, 0.01, 0.04, 0.03], [0.055, 0.01, 0.06, 0.03], [0.12, 0.01, 0.07, 0.03], [0.01, 0.045, 0.06, 0.03], [0.075, 0.045, 0.03, 0.03], [0.11, 0.045, 0.08, 0.03], [0.01, 0.08, 0.09, 0.03], [0.105, 0.08, 0.085, 0.03]] as const).entries()) {
      els.push(D({ id: `d_cassetin${k}`, genre: "pastille", x: bx + dx * u, y: by + dy * a, w: w * u, h: h * a, fond: "fond", opacite: 0.92 }))
    }
    // Des caractères de plomb dans deux cassetins.
    for (let k = 0; k < 4; k++) els.push(D({ id: `d_plomb${k}`, genre: "pastille", x: bx + 0.064 * u + k * 0.012 * u, y: by + 0.016 * a, w: 0.008 * u, h: 0.018 * a, fond: "texte", opacite: 0.7 }))
    // Le composteur et ses lignes, posé au bord de la casse.
    els.push(D({ id: "d_composteur", genre: "pastille", x: bx + 0.02 * u, y: by - 0.03 * a, w: 0.14 * u, h: 0.022 * a, fond: "texte", rayon: 0.003 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_ligne${k}`, genre: "pastille", x: bx + 0.03 * u, y: by - 0.026 * a + k * 0.005 * a, w: (0.09 - k * 0.02) * u, h: 0.003 * a, fond: "surface", opacite: 0.8 }))
    // Le rouleau encreur, à gauche, sur sa plaque.
    const rx = xD - 0.28 * u
    els.push(
      D({ id: "d_plaque", genre: "pastille", x: rx - 0.01 * u, y: y1 - 0.012 * a, w: 0.07 * u, h: 0.012 * a, fond: "discret" }),
      D({ id: "d_rouleau", genre: "pastille", x: rx, y: y1 - 0.04 * a, w: 0.05 * u, h: 0.026 * a, fond: "primaire", rayon: 0.013 * u }),
      D({ id: "d_poignee_rouleau", genre: "pastille", x: rx + 0.022 * u, y: y1 - 0.09 * a, w: 0.007 * u, h: 0.052 * a, fond: "texte", rayon: 0.003 * u }),
    )
    // En tête, un bloc de plomb et son œil (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.08), ky = y0 + 0.02 * a
      els.push(
        D({ id: "d_bloc_plomb_tete", genre: "pastille", x: kx, y: ky, w: 0.026 * u, h: 0.05 * a, fond: "discret", rayon: 0.002 * u }),
        D({ id: "d_cran_tete", genre: "pastille", x: kx, y: ky + 0.036 * a, w: 0.026 * u, h: 0.004 * a, fond: "fond" }),
        D({ id: "d_oeil_tete", genre: "pastille", x: kx + 0.006 * u, y: ky + 0.006 * a, w: 0.014 * u, h: 0.014 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 407. Gant ────────────────────────────────────────────────────────────────
// Le gantier : un nude rosé, un gant de cuir au pied, ses quatre doigts, son pouce et ses surpiqûres, un second gant couché, un bouton pression en tête.
const gant: Theme = {
  id: "gant", nom: "Gant", ambiance: "Élégant",
  description: "Le gantier : un nude rosé, un gant de cuir bordeaux dressé au pied avec ses quatre doigts, son pouce écarté, ses surpiqûres et son poignet bleu nuit, un second gant couché à côté, un bouton pression en tête.",
  pourQui: "Gantiers, ganteries, gants sur mesure, maroquiniers d'accessoires",
  palette: { fond: "#F4EAE5", surface: "#FFFFFF", texte: "#26180F", primaire: "#7A2A22", accent: "#1F4650", discret: "#5C4A40" },
  polices: FINES,
  textes: textesDe("primaire", 0.112, 0.068, 600),
  etiquette: { forme: "texte" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), gx = xD - 0.13 * u, py = y1 - 0.12 * a
    // Le gant dressé : la paume, quatre doigts, le pouce, le poignet.
    els.push(D({ id: "d_paume", genre: "pastille", x: gx - 0.045 * u, y: py, w: 0.09 * u, h: 0.08 * a, fond: "primaire", rayon: 0.02 * u }))
    for (const [k, [dx, h]] of ([[-0.042, 0.06], [-0.02, 0.075], [0.003, 0.078], [0.026, 0.066]] as const).entries()) {
      els.push(D({ id: `d_doigt${k}`, genre: "pastille", x: gx + dx * u, y: py - h * a + 0.02 * a, w: 0.019 * u, h: h * a, fond: "primaire", rayon: 0.0095 * u }))
    }
    els.push(
      trait("d_pouce", gx - 0.058 * u, py + 0.03 * a, 0.05 * a, 0.02 * u, -40, "primaire", { rayon: 0.01 * u }),
      D({ id: "d_poignet", genre: "pastille", x: gx - 0.045 * u, y: y1 - 0.045 * a, w: 0.09 * u, h: 0.045 * a, fond: "accent", rayon: 0.006 * u }),
    )
    // Les surpiqûres sur le dos de la main.
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_piqure${k}`, genre: "pastille", x: gx - 0.018 * u + k * 0.018 * u, y: py + 0.02 * a, w: 0.002 * u, h: 0.04 * a, fond: "surface", opacite: 0.7 }))
    // Le second gant couché, à gauche.
    const lx = xD - 0.29 * u
    els.push(D({ id: "d_gant_couche", genre: "pastille", x: lx, y: y1 - 0.03 * a, w: 0.1 * u, h: 0.03 * a, fond: "discret", opacite: 0.6, rayon: 0.015 * u }))
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_doigt_couche${k}`, genre: "pastille", x: lx + 0.08 * u, y: y1 - 0.03 * a + k * 0.01 * a, w: 0.04 * u, h: 0.008 * a, fond: "discret", opacite: 0.6, rayon: 0.004 * u }))
    // En tête, un bouton pression (absent avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.045 * a
      els.push(
        rond("d_bouton_tete", f, kx, ky, 0.016 * u, { bordure: "primaire", epaisseur: 0.004 * u }),
        rond("d_coeur_bouton_tete", f, kx, ky, 0.006 * u, { fond: "primaire" }),
      )
    }
    return els
  },
}

// ── 408. Embauchoir ──────────────────────────────────────────────────────────
// Le bottier : un cuir clair, une bottine lacée au pied, son talon et sa semelle, l'embauchoir de bois à côté, le marteau du cordonnier, une pointe en tête.
const embauchoir: Theme = {
  id: "embauchoir", nom: "Embauchoir", ambiance: "Rétro",
  description: "Le bottier : un cuir clair, une bottine montante au pied avec sa tige lacée, son bout rond, son talon et sa semelle cousue, un embauchoir de bois couché à côté, le marteau du bottier, une petite pointe en tête.",
  pourQui: "Bottiers, chausseurs sur mesure, souliers faits main, ateliers de chaussures",
  palette: { fond: "#EFE6D9", surface: "#FFFBF4", texte: "#22170E", primaire: "#5A3218", accent: "#2B4A5C", discret: "#5A4A3C" },
  polices: SERIFS,
  textes: textesDe("primaire", 0.104, 0.064),
  etiquette: { forme: "contour", trait: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.12, y: 0.1 }, decorEcran: true,
  decor: (f, c) => {
    const { y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const xD = X(f, 0.96), bx = xD - 0.17 * u
    // La bottine : la tige, le pied et son bout rond, le talon, la semelle.
    els.push(
      D({ id: "d_tige", genre: "pastille", x: bx, y: y1 - 0.17 * a, w: 0.06 * u, h: 0.15 * a, fond: "primaire", rayon: 0.008 * u }),
      D({ id: "d_pied_bottine", genre: "pastille", x: bx, y: y1 - 0.065 * a, w: 0.15 * u, h: 0.05 * a, fond: "primaire", rayon: 0.025 * u }),
      D({ id: "d_semelle", genre: "pastille", x: bx, y: y1 - 0.018 * a, w: 0.155 * u, h: 0.01 * a, fond: "texte", rayon: 0.004 * u }),
      D({ id: "d_talon", genre: "pastille", x: bx, y: y1 - 0.018 * a, w: 0.035 * u, h: 0.018 * a, fond: "texte" }),
    )
    // Le laçage : les œillets et les brins croisés.
    for (let k = 0; k < 4; k++) {
      els.push(rond(`d_oeillet${k}`, f, bx + 0.05 * u, y1 - 0.15 * a + k * 0.026 * a, 0.004 * u, { fond: "surface" }))
      if (k < 3) els.push(trait(`d_lacet${k}`, bx + 0.05 * u, y1 - 0.137 * a + k * 0.026 * a, 0.03 * a, 0.003 * u, 30, "surface"))
    }
    // L'embauchoir de bois couché, à gauche.
    const ex = xD - 0.3 * u
    els.push(
      D({ id: "d_embauchoir", genre: "pastille", x: ex, y: y1 - 0.035 * a, w: 0.1 * u, h: 0.03 * a, fond: "discret", opacite: 0.7, rayon: 0.015 * u }),
      rond("d_bouton_embauchoir", f, ex + 0.01 * u, y1 - 0.045 * a, 0.007 * u, { fond: "accent" }),
    )
    // Le marteau du bottier, dressé.
    els.push(
      trait("d_manche_marteau", ex + 0.03 * u, y1 - 0.09 * a, 0.07 * a, 0.006 * u, 20, "accent"),
      trait("d_tete_marteau", ex + 0.042 * u, y1 - 0.125 * a, 0.012 * a, 0.035 * u, 20, "texte", { rayon: 0.004 * u }),
    )
    // En tête, une pointe de bottier (absente avec une photo).
    if (!c.photo) {
      const y0 = bornes(c, 0).y0, kx = X(f, 0.09), ky = y0 + 0.04 * a
      els.push(
        D({ id: "d_tete_pointe_tete", genre: "pastille", x: kx - 0.012 * u, y: ky - 0.016 * a, w: 0.024 * u, h: 0.006 * a, fond: "primaire", rayon: 0.003 * u }),
        D({ id: "d_tige_pointe_tete", genre: "pastille", x: kx - 0.002 * u, y: ky - 0.01 * a, w: 0.004 * u, h: 0.03 * a, fond: "primaire" }),
      )
    }
    return els
  },
}

export const THEMES_MAINS: readonly Theme[] = [maillet, verresouffle, dentelle, cannage, buste, casse, gant, embauchoir]
