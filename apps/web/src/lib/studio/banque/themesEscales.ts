// themesEscales.ts — la collection « Escales » : huit styles de plus dans la banque du Studio (v717).
//
// Huit objets de plus : un bon cadeau noué de son ruban, un tableau des départs à palettes, une étiquette
// d'apothicaire, une lame de tarot, une portée de partition, une grappe de ballons, un noren de cantine japonaise
// et les barres d'un égaliseur. Mêmes règles que themes.ts : contrastes vérifiés par le banc, décors en rôles de
// couleur seulement, dans les bords, les coins ou la réserve, jamais sur la photo ; aucun sinus ni cosinus (le
// serveur et le navigateur doivent tomber sur le même chiffre). Module PUR.

import type { Element } from "../scene"
import type { Theme } from "./composition"
import { A, U, X, D, rond, cadre, losange, dessin, ST, bornes, type Textes } from "./outilsDeDecor"

// ── 121. Bon cadeau ──────────────────────────────────────────────────────────
// Un bon cadeau : un papier poudré, un double liseré framboise, un ruban noué dans le coin et un pointillé à détacher.
const bon: Theme = {
  id: "bon", nom: "Bon cadeau", ambiance: "Festif",
  description: "Un bon cadeau : un papier poudré, un double liseré framboise, un ruban noué dans le coin et un pointillé à détacher.",
  pourQui: "Boutiques de cadeaux, instituts, chocolatiers, parfumeries, concept stores et toute offre à glisser sous le sapin",
  palette: { fond: "#FBEFE8", surface: "#FFFFFF", texte: "#2B1B24", primaire: "#A81F45", accent: "#D49A2A", discret: "#5E4A55" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.033, "primaire", { majuscules: true, espacement: 0.05, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.058, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.05, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.16, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.15, y: 0.085 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = X(f, 0.05), xR = X(f, 0.1), lR = 0.026 * u
    const els: Element[] = [
      cadre("d_bord", x, y0, y1, { bordure: "primaire", epaisseur: 0.005 * u, rayon: 0.02 * u }),
      cadre("d_bord2", x + 0.014 * u, y0 + 0.014 * a, y1 - 0.014 * a, { bordure: "accent", epaisseur: 0.002 * u, rayon: 0.012 * u }),
      // Le ruban qui descend le long du bord gauche, dans la marge.
      D({ id: "d_rubanV", genre: "pastille", x: xR - lR / 2, y: y0, w: lR, h: y1 - y0, fond: "primaire", opacite: 0.9 }),
    ]
    // Le pointillé à détacher, au pied, dans la marge du bas.
    const n = f === "paysage" ? 44 : 26, xa = X(f, 0.16), xb = X(f, 0.9), pas = (xb - xa) / n
    for (let k = 0; k < n; k++) els.push(D({ id: `d_pt${k}`, genre: "trait", x: xa + k * pas, y: y1 - 0.05 * a, w: pas * 0.5, h: 0.0028, fond: "discret", opacite: 0.8 }))
    // Le nœud en tête, là où le ruban croise le haut : deux boucles et le nœud. Pas de nœud sur une photo.
    if (!c.photo) {
      const cy = y0 + 0.08 * a, lb = 0.07 * u, hb = 0.032 * a
      els.push(
        D({ id: "d_boucle1", genre: "pastille", x: xR - lb, y: cy - hb / 2, w: lb, h: hb, fond: "primaire", rayon: hb, rotation: -24 }),
        D({ id: "d_boucle2", genre: "pastille", x: xR, y: cy - hb / 2, w: lb, h: hb, fond: "primaire", rayon: hb, rotation: 24 }),
        rond("d_noeud", f, xR, cy, 0.016 * u, { fond: "accent" }),
      )
    }
    return els
  },
}

// ── 122. Tableau des départs ─────────────────────────────────────────────────
// Le tableau d'une gare : des rangées de palettes noires fendues en deux, un jaune de quai, des capitales serrées.
const solari: Theme = {
  id: "solari", nom: "Tableau des départs", ambiance: "Brut",
  description: "Le tableau d'une gare : des rangées de palettes noires fendues en deux, un jaune de quai et des capitales serrées.",
  pourQui: "Agences de voyages, auberges de jeunesse, buffets de gare, écoles de langues, bars de quai et soirées « destination »",
  palette: { fond: "#121417", surface: "#23272C", texte: "#F5F5F0", primaire: "#FFC629", accent: "#5EC8F2", discret: "#B9BDC2" },
  polices: { titre: "archivo", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.03, "primaire", { majuscules: true, espacement: 0.02 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, interligne: 0.98 }),
    titre: ST("titre", 0.058, "texte", { majuscules: true }),
    cle: ST("accent", 0.034, "primaire", { majuscules: true }),
    sous: ST("corps", 0.04, "primaire", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.06 }),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "left", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond" },
  marge: { x: 0.12, y: 0.085 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const n = f === "paysage" ? 16 : 10, xa = X(f, 0.05), xb = X(f, 0.95), pas = (xb - xa) / n, h = 0.062 * a
    const els: Element[] = []
    // Une rangée de palettes : chacune fendue d'un trait à mi-hauteur, comme les volets qui tombent.
    const rangee = (id: string, y: number) => {
      for (let k = 0; k < n; k++) {
        const x = xa + k * pas + 0.003 * u, w = pas - 0.006 * u
        els.push(
          D({ id: `${id}${k}`, genre: "pastille", x, y, w, h, fond: "surface", rayon: 0.006 * u }),
          D({ id: `${id}${k}_f`, genre: "trait", x, y: y + h / 2 - 0.0012, w, h: 0.0024, fond: "fond" }),
        )
      }
      els.push(D({ id: `${id}_quai`, genre: "trait", x: xa, y: y + h + 0.008 * a, w: xb - xa, h: 0.004 * a, fond: "primaire" }))
    }
    if (!c.photo) rangee("d_hP", y0)
    rangee("d_bP", y1 - h - 0.012 * a)
    return els
  },
}

// ── 123. Apothicaire ─────────────────────────────────────────────────────────
// L'étiquette d'un bocal d'apothicaire : un parchemin, un double filet vert pharmacie, des losanges aux coins.
const apothicaire: Theme = {
  id: "apothicaire", nom: "Apothicaire", ambiance: "Élégant",
  description: "L'étiquette d'un bocal d'apothicaire : un parchemin, un double filet vert pharmacie, des losanges aux quatre coins.",
  pourQui: "Savonneries, tisaneries, drogueries, parfumeurs, barbiers à l'ancienne, épiceries fines et salons de thé",
  palette: { fond: "#EFE6D2", surface: "#F8F1E1", texte: "#1F2B23", primaire: "#2C5A41", accent: "#8E5F27", discret: "#4B564D" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.033, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.1, "texte", { majuscules: true, espacement: 0.02, interligne: 1.0, poids: 600 }),
    titre: ST("titre", 0.064, "texte", { poids: 600 }),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.08, poids: 600 }),
    sous: ST("accent", 0.054, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.2, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "filet", trait: "accent" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.085 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = X(f, 0.05), i = 0.02 * u
    const els: Element[] = [
      cadre("d_filet1", x, y0, y1, { bordure: "primaire", epaisseur: 0.006 * u }),
      cadre("d_filet2", x + i, y0 + i * A(f), y1 - i * A(f), { bordure: "primaire", epaisseur: 0.0022 * u }),
    ]
    // Un losange plein à chaque coin, à cheval sur les deux filets ; ceux du haut s'effacent devant une photo.
    const coins: [string, number, number][] = [["d_cBG", x + i / 2, y1 - (i / 2) * A(f)], ["d_cBD", 1 - x - i / 2, y1 - (i / 2) * A(f)]]
    if (!c.photo) coins.push(["d_cHG", x + i / 2, y0 + (i / 2) * A(f)], ["d_cHD", 1 - x - i / 2, y0 + (i / 2) * A(f)])
    for (const [id, cx, cy] of coins) els.push(losange(id, f, cx, cy, 0.034 * u, "accent"), losange(`${id}_c`, f, cx, cy, 0.014 * u, "surface"))
    // Le filet d'étiquette au pied, coupé d'un petit losange.
    const yP = y1 - 0.055 * a
    els.push(
      D({ id: "d_piedG", genre: "trait", x: X(f, 0.3), y: yP, w: 0.17 * u, h: 0.0024, fond: "accent" }),
      D({ id: "d_piedD", genre: "trait", x: 1 - X(f, 0.3) - 0.17 * u, y: yP, w: 0.17 * u, h: 0.0024, fond: "accent" }),
      losange("d_piedL", f, 0.5, yP + 0.0012, 0.016 * u, "primaire"),
    )
    return els
  },
}

// ── 124. Tarot ───────────────────────────────────────────────────────────────
// Une lame de tarot : une nuit violette, un double cadre d'or, un soleil en tête, une lune au pied, des étoiles.
const tarot: Theme = {
  id: "tarot", nom: "Tarot", ambiance: "Élégant",
  description: "Une lame de tarot : une nuit violette, un double cadre d'or, un soleil en tête, une lune au pied et des étoiles aux coins.",
  pourQui: "Salons de voyance, librairies ésotériques, bars à thème, soirées astrologie, boutiques de bougies et créatrices de bijoux",
  palette: { fond: "#15123A", surface: "#211D4F", texte: "#F6EEDC", primaire: "#E2B65A", accent: "#C9A2F0", discret: "#CFC7E3" },
  polices: { titre: "cormorant", corps: "dmsans", accent: "cormorant-i" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.11, "texte", { majuscules: true, espacement: 0.05, interligne: 1.0 }),
    titre: ST("titre", 0.064, "texte", { majuscules: true, espacement: 0.03 }),
    cle: ST("corps", 0.034, "primaire", { majuscules: true, espacement: 0.1, poids: 600 }),
    sous: ST("accent", 0.056, "accent"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.24, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.09 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.03), u = U(f), a = u * A(f)
    const x = X(f, 0.05), i = 0.018 * u
    const els: Element[] = [
      cadre("d_or1", x, y0, y1, { bordure: "primaire", epaisseur: 0.004 * u, rayon: 0.012 * u }),
      cadre("d_or2", x + i, y0 + i * A(f), y1 - i * A(f), { bordure: "primaire", epaisseur: 0.0018 * u, rayon: 0.006 * u, opacite: 0.7 }),
      dessin("d_lune", f, 0.5, y1 - 0.06 * a, 0.07 * u, "picto:lune", "primaire"),
    ]
    if (!c.photo) els.push(dessin("d_soleil", f, 0.5, y0 + 0.06 * a, 0.08 * u, "picto:soleil", "primaire"))
    // Des étoiles dans les coins, à l'intérieur du cadre ; celles du haut s'effacent devant une photo.
    const etoiles: [string, number, number, number][] = [["d_eBG", X(f, 0.12), y1 - 0.06 * a, 0.04], ["d_eBD", X(f, 0.88), y1 - 0.06 * a, 0.04], ["d_eBD2", X(f, 0.82), y1 - 0.1 * a, 0.022]]
    if (!c.photo) etoiles.push(["d_eHG", X(f, 0.12), y0 + 0.06 * a, 0.04], ["d_eHD", X(f, 0.88), y0 + 0.06 * a, 0.04], ["d_eHG2", X(f, 0.18), y0 + 0.1 * a, 0.022])
    for (const [id, cx, cy, cote] of etoiles) els.push(dessin(id, f, cx, cy, cote * u, "picto:etoile", "accent"))
    return els
  },
}

// ── 125. Partition ───────────────────────────────────────────────────────────
// Une page de partition : un papier ivoire, une portée en tête et au pied, ses notes, un bordeaux de programme.
const partition: Theme = {
  id: "partition", nom: "Partition", ambiance: "Élégant",
  description: "Une page de partition : un papier ivoire, une portée en tête et au pied avec ses notes, un bordeaux de programme de concert.",
  pourQui: "Écoles de musique, conservatoires, chorales, salles de concert classique, luthiers et magasins de pianos",
  palette: { fond: "#FAF7F0", surface: "#FFFFFF", texte: "#1A1A1A", primaire: "#8C1C2B", accent: "#1F3A68", discret: "#55524C" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.031, "primaire", { majuscules: true, espacement: 0.05, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.06, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.052, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.18, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "encadre", trait: "primaire" },
  marge: { x: 0.15, y: 0.11 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const ec = 0.011 * a, xa = X(f, 0.07), xb = X(f, 0.93)
    const els: Element[] = []
    // Une portée : cinq lignes, une barre à chaque bout, et une phrase de notes posée dessus (ligne 0 = la plus haute).
    const portee = (id: string, yH: number, notes: readonly (readonly [number, number])[]) => {
      for (let l = 0; l < 5; l++) els.push(D({ id: `${id}_l${l}`, genre: "trait", x: xa, y: yH + l * ec, w: xb - xa, h: 0.0016, fond: "texte", opacite: 0.6 }))
      els.push(
        D({ id: `${id}_b1`, genre: "trait", x: xa, y: yH, w: 0.002 * u, h: 4 * ec + 0.0016, fond: "texte" }),
        D({ id: `${id}_b2`, genre: "trait", x: xb - 0.006 * u, y: yH, w: 0.006 * u, h: 4 * ec + 0.0016, fond: "texte" }),
      )
      notes.forEach(([px, ligne], k) => {
        const cx = xa + px * (xb - xa), cy = yH + ligne * ec, r = 0.0105 * u
        els.push(
          rond(`${id}_n${k}`, f, cx, cy, r, { fond: k % 3 === 2 ? "primaire" : "texte" }),
          D({ id: `${id}_q${k}`, genre: "trait", x: cx + r - 0.0022 * u, y: cy - 3.2 * ec, w: 0.0022 * u, h: 3.2 * ec, fond: k % 3 === 2 ? "primaire" : "texte" }),
        )
      })
    }
    if (!c.photo) portee("d_pH", y0 + 0.02 * a, [[0.1, 3], [0.22, 2], [0.34, 1.5], [0.46, 2.5], [0.58, 1], [0.7, 2], [0.82, 3.5], [0.92, 2]])
    portee("d_pB", y1 - 0.02 * a - 4 * ec, [[0.08, 2], [0.2, 3], [0.32, 2.5], [0.44, 1], [0.56, 1.5], [0.68, 3], [0.8, 2.5], [0.9, 1.5]])
    return els
  },
}

// ── 126. Ballons ─────────────────────────────────────────────────────────────
// Une fête d'anniversaire : un jaune beurre, deux grappes de ballons fuchsia et bleus dans les marges, des confettis.
const ballons: Theme = {
  id: "ballons", nom: "Ballons", ambiance: "Festif",
  description: "Une fête d'anniversaire : un jaune beurre, deux grappes de ballons fuchsia et bleus dans les marges, quelques confettis.",
  pourQui: "Anniversaires, fêtes d'enfants, magasins de fête, ludothèques, crêperies familiales et goûters du mercredi",
  palette: { fond: "#FFF4D6", surface: "#FFFFFF", texte: "#2A1F3D", primaire: "#C2255C", accent: "#1F7FB8", discret: "#5E5470" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "caveat" },
  textes: {
    etiquette: ST("corps", 0.033, "primaire", { majuscules: true, espacement: 0.04, poids: 600 }),
    hero: ST("titre", 0.088, "texte", { interligne: 1.02 }),
    titre: ST("titre", 0.047, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.06, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.12, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "pastille", fond: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface", pilule: true },
  marge: { x: 0.155, y: 0.075 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const els: Element[] = []
    const ballon = (id: string, cx: number, cy: number, couleur: "primaire" | "accent", fil: number) => {
      const w = 0.07 * u, h = 0.088 * a
      els.push(
        D({ id: `${id}_fil`, genre: "trait", x: cx - 0.0012 * u, y: cy + h / 2, w: 0.0024 * u, h: fil, fond: "discret", opacite: 0.7 }),
        losange(`${id}_noeud`, f, cx, cy + h / 2, 0.014 * u, couleur),
        D({ id, genre: "pastille", x: cx - w / 2, y: cy - h / 2, w, h, fond: couleur, rayon: w / 2 }),
        D({ id: `${id}_reflet`, genre: "pastille", x: cx - w * 0.28, y: cy - h * 0.32, w: w * 0.18, h: h * 0.22, fond: "surface", rayon: w * 0.09, opacite: 0.55 }),
      )
    }
    // La grappe du bas, dans la marge gauche : ses fils tombent au pied de l'image.
    ballon("d_bB1", X(f, 0.075), y1 - 0.26 * a, "primaire", 0.17 * a)
    ballon("d_bB2", X(f, 0.115), y1 - 0.18 * a, "accent", 0.1 * a)
    // La grappe du haut, dans la marge droite ; elle s'efface devant une photo.
    if (!c.photo) {
      ballon("d_bH1", X(f, 0.925), y0 + 0.07 * a, "accent", 0.1 * a)
      ballon("d_bH2", X(f, 0.885), y0 + 0.15 * a, "primaire", 0.08 * a)
    }
    // Des confettis : de petits rectangles tournés, aux quatre coins de la marge.
    const confettis: [number, number, "primaire" | "accent", number][] = [[0.06, 0.04, "accent", 30], [0.93, 0.95, "primaire", -20], [0.88, 0.9, "accent", 50], [0.14, 0.95, "primaire", 15], [0.95, 0.55, "primaire", -35], [0.04, 0.5, "accent", 25]]
    confettis.forEach(([px, py, couleur, r], k) => {
      if (c.photo && py < 0.5) return
      els.push(D({ id: `d_cf${k}`, genre: "pastille", x: X(f, px) - 0.01 * u, y: y0 + py * (y1 - y0) - 0.004 * a, w: 0.02 * u, h: 0.008 * a, fond: couleur, rotation: r }))
    })
    return els
  },
}

// ── 127. Noren ───────────────────────────────────────────────────────────────
// Le rideau d'une cantine japonaise : trois pans indigo suspendus à leur tringle, un cercle blanc et son point vermillon.
const noren: Theme = {
  id: "noren", nom: "Noren", ambiance: "Minimal",
  description: "Le rideau d'une cantine japonaise : trois pans indigo suspendus à leur tringle, un cercle blanc et son point vermillon.",
  pourQui: "Cantines japonaises, comptoirs d'udon et d'onigiri, épiceries asiatiques, salons de thé et cours de cuisine",
  palette: { fond: "#F2ECDF", surface: "#FFFFFF", texte: "#1B1B1B", primaire: "#1E3A5F", accent: "#C23A2B", discret: "#57534A" },
  polices: { titre: "dmserif", corps: "dmsans", accent: "dmserif-i" },
  textes: {
    etiquette: ST("corps", 0.031, "accent", { majuscules: true, espacement: 0.06, poids: 600 }),
    hero: ST("titre", 0.104, "texte", { interligne: 1.0 }),
    titre: ST("titre", 0.06, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("accent", 0.05, "primaire"),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("corps", 0.022, "primaire", { majuscules: true, espacement: 0.2, poids: 600 }),
  } satisfies Textes,
  etiquette: { forme: "texte" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "surface" },
  marge: { x: 0.15, y: 0.07 },
  // Le noren tient la tête : le texte commence dessous (en story, il pend sous le bandeau d'Instagram).
  reserve: f => (f === "story" || f === "rappel" ? {} : { haut: 0.13 * A(f) }),
  decorEcran: true,
  decor: (f, c) => {
    const u = U(f), a = u * A(f)
    const story = f === "story" || f === "rappel"
    const yT = story ? 0.012 : Math.max(0.015, c.haut - 0.03), hP = (story ? 0.085 : 0.135) * a
    const xa = X(f, 0.06), xb = X(f, 0.94), g = 0.012 * u, wP = (xb - xa - 2 * g) / 3
    const els: Element[] = [D({ id: "d_tringle", genre: "trait", x: X(f, 0.03), y: yT, w: X(f, 0.97) - X(f, 0.03), h: 0.007 * a, fond: "texte" })]
    for (let k = 0; k < 3; k++) els.push(D({ id: `d_pan${k}`, genre: "pastille", x: xa + k * (wP + g), y: yT + 0.007 * a, w: wP, h: hP, fond: "primaire" }))
    const cy = yT + 0.007 * a + hP * 0.52
    els.push(rond("d_mon", f, 0.5, cy, 0.034 * u, { fond: "surface" }), rond("d_monPoint", f, 0.5, cy, 0.017 * u, { fond: "accent" }))
    // Un double filet vermillon au pied.
    const yB = Math.min(0.975, c.bas + 0.01)
    els.push(
      D({ id: "d_pied1", genre: "trait", x: xa, y: yB - 0.012 * a, w: xb - xa, h: 0.003 * a, fond: "accent" }),
      D({ id: "d_pied2", genre: "trait", x: xa, y: yB, w: xb - xa, h: 0.0015 * a, fond: "accent" }),
    )
    return els
  },
}

// ── 128. Égaliseur ───────────────────────────────────────────────────────────
// Les barres d'un égaliseur : une nuit d'encre, des colonnes qui montent du vert menthe au rose, des capitales larges.
const egaliseur: Theme = {
  id: "egaliseur", nom: "Égaliseur", ambiance: "Festif",
  description: "Les barres d'un égaliseur : une nuit d'encre, des colonnes qui montent du vert menthe au rose et des capitales larges.",
  pourQui: "Soirées DJ, radios associatives, podcasts, studios d'enregistrement, salles de concert électro et écoles de MAO",
  palette: { fond: "#0D0B1E", surface: "#1A1733", texte: "#F4F2FF", primaire: "#39E5B3", accent: "#FF4FA3", discret: "#B7B3D6" },
  polices: { titre: "unbounded", corps: "dmsans", accent: "spacemono" },
  textes: {
    etiquette: ST("accent", 0.031, "primaire", { majuscules: true, espacement: 0.02 }),
    hero: ST("titre", 0.086, "texte", { majuscules: true, interligne: 1.0 }),
    titre: ST("titre", 0.047, "texte"),
    cle: ST("corps", 0.034, "primaire", { poids: 600 }),
    sous: ST("corps", 0.04, "accent", { poids: 600 }),
    texte: ST("corps", 0.033, "texte"),
    discret: ST("corps", 0.03, "discret"),
    signature: ST("accent", 0.022, "primaire", { majuscules: true, espacement: 0.08 }),
  } satisfies Textes,
  etiquette: { forme: "contour", trait: "primaire" },
  align: "center", vertical: "centre", liste: "colonnes", separateur: "discret", photo: "medaillon",
  cle: { forme: "plein", fond: "primaire", texte: "fond", pilule: true },
  marge: { x: 0.12, y: 0.085 }, decorEcran: true,
  decor: (f, c) => {
    const { y0, y1 } = bornes(c, 0.02), u = U(f), a = u * A(f)
    const H = [0.35, 0.6, 0.85, 0.5, 1, 0.65, 0.4, 0.75, 0.95, 0.55, 0.3, 0.7, 0.9, 0.45, 0.8, 0.6, 0.35, 0.95, 0.65, 0.5, 0.85, 0.4, 0.7, 0.55]
    const n = f === "paysage" ? 40 : 24, xa = X(f, 0.06), xb = X(f, 0.94), pas = (xb - xa) / n, w = pas * 0.62
    const els: Element[] = []
    for (let k = 0; k < n; k++) {
      const h = H[k % H.length] * 0.08 * a, x = xa + k * pas + (pas - w) / 2
      els.push(D({ id: `d_eqB${k}`, genre: "pastille", x, y: y1 - h, w, h, fond: "primaire", rayon: w / 3, degrade: { de: "accent", vers: "primaire", angle: 180 } }))
      if (!c.photo) {
        const hh = H[(k + 7) % H.length] * 0.04 * a
        els.push(D({ id: `d_eqH${k}`, genre: "pastille", x, y: y0, w, h: hh, fond: "primaire", rayon: w / 3, opacite: 0.55 }))
      }
    }
    return els
  },
}

export const THEMES_ESCALES: readonly Theme[] = [bon, solari, apothicaire, tarot, partition, ballons, noren, egaliseur]
