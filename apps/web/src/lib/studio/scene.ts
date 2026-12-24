// scene.ts — LA définition de rendu du Studio, commune à l'aperçu, aux PNG,
// au PDF et aux pièces jointes.
//
// Une annonce = un modèle × un format × des faits × une identité × des
// retouches. `composer` en tire une scène entièrement résolue : positions en
// pixels du format, couleurs hexadécimales, et surtout LIGNES DE TEXTE DÉJÀ
// COUPÉES. Le navigateur (aperçu) et le moteur serveur (next/og) n'ont plus
// rien à décider : ils posent les mêmes lignes aux mêmes endroits. C'est ce
// qui empêche l'aperçu de promettre une mise en page que le fichier ne tient
// pas.
//
// La mesure du texte est RÉELLE depuis v514 : les chasses viennent des fichiers
// de police (chasse.ts, metriques.ts). L'aperçu et le serveur lisent la même table.
// Module PUR.

import type { Identite } from "./identite"
import { couleursDuQr, qrVectoriel, QR_COTE_MIN } from "./qr"
import { POLICES, jeuDeLaPage, type JeuDePolices, type PoliceId } from "./typo"
import { couleurQuiTient } from "./papier"
import { CAPITALE_ACCENTUEE, JOUR_SOUS_L_ACCENT, couperALaLargeur, hautDesAccents, largeurDe } from "./chasse"
import { dessinDe } from "./dessins"

export type FormatId = "story" | "post" | "rappel" | "a4" | "carre" | "paysage"

export type DefFormat = {
  id: FormatId
  /** Forme courte (onglets, boutons). */
  libelle: string
  /** C1 : forme longue (fichiers, messages, listes) — la seule autre table de noms de format. */
  long: string
  /** Taille de travail de la scène, en px. */
  w: number
  h: number
  sortie: "png" | "pdf"
  /** Taille du fichier produit (le PDF A4 est rendu plus fin que sa scène). */
  rendu: { w: number; h: number }
  /** Bandeaux masqués par l'interface d'Instagram (fraction de la hauteur). */
  zoneHaut: number
  zoneBas: number
}

export const FORMATS: Record<FormatId, DefFormat> = {
  story: { id: "story", libelle: "Story", long: "Story d'annonce", w: 1080, h: 1920, sortie: "png", rendu: { w: 1080, h: 1920 }, zoneHaut: 0.13, zoneBas: 0.18 },
  rappel: { id: "rappel", libelle: "Story du jour J", long: "Story du jour J", w: 1080, h: 1920, sortie: "png", rendu: { w: 1080, h: 1920 }, zoneHaut: 0.13, zoneBas: 0.18 },
  post: { id: "post", libelle: "Post", long: "Post Instagram", w: 1080, h: 1350, sortie: "png", rendu: { w: 1080, h: 1350 }, zoneHaut: 0, zoneBas: 0 },
  a4: { id: "a4", libelle: "Affiche", long: "Affiche", w: 1240, h: 1754, sortie: "pdf", rendu: { w: 1654, h: 2339 }, zoneHaut: 0, zoneBas: 0 },
  // v530 : le carré (fil et annonces) et le paysage 16:9 (l'écran du bar).
  carre: { id: "carre", libelle: "Carré", long: "Post carré", w: 1080, h: 1080, sortie: "png", rendu: { w: 1080, h: 1080 }, zoneHaut: 0, zoneBas: 0 },
  paysage: { id: "paysage", libelle: "Écran", long: "Écran de la salle", w: 1920, h: 1080, sortie: "png", rendu: { w: 1920, h: 1080 }, zoneHaut: 0, zoneBas: 0 },
}
export const FORMAT_IDS = Object.keys(FORMATS) as FormatId[]

/**
 * LES PAPIERS DE L'AFFICHE (v530) : la même scène que l'affiche A4, posée sur une
 * autre feuille. Ce ne sont pas des formats de l'éditeur — rien ne s'y retouche à
 * part : ils se tirent de l'A4, à la demande. Le chevalet est une feuille A4 à
 * couper en deux bandes et à plier : deux chevalets, deux faces A6 chacun.
 */
export type PapierId = "a5" | "a3" | "chevalet" | "imp_a5" | "imp_a4" | "imp_a3"
export type DefPapier = {
  id: PapierId; libelle: string; /** La feuille, en mm (le format FINI, pour un fichier d'imprimeur). */ feuille: "a5" | "a4" | "a3"; mm: { w: number; h: number }
  /** Largeur du rendu du format, en px. */ rendu: number; aide: string
  /** FICHIER POUR L'IMPRIMEUR (v531) : fonds perdus de 3 mm, traits de coupe, QR vectoriel (impression.ts). */
  imprimeur?: boolean
}
export const PAPIERS: Record<PapierId, DefPapier> = {
  a5: { id: "a5", libelle: "A5", feuille: "a5", mm: { w: 148, h: 210 }, rendu: 1654, aide: "Pour un comptoir ou une vitrine." },
  a3: { id: "a3", libelle: "A3", feuille: "a3", mm: { w: 297, h: 420 }, rendu: 2339, aide: "À faire imprimer : la plupart des imprimantes s'arrêtent au A4." },
  chevalet: { id: "chevalet", libelle: "Chevalet de table", feuille: "a4", mm: { w: 210, h: 297 }, rendu: 1654, aide: "Une feuille A4 : coupez-la en deux bandes, pliez chaque bande. Deux chevalets à poser sur les tables." },
  // 300 points par pouce au format fini : 1748 px pour 148 mm, 2480 px pour 210 mm. L'A3 reprend les pixels de l'A4 (≈ 212 ppp) : une affiche se lit de loin.
  imp_a5: { id: "imp_a5", libelle: "A5", feuille: "a5", mm: { w: 148, h: 210 }, rendu: 1748, imprimeur: true, aide: "Fichier pour l'imprimeur : textes et QR en tracés, image à 300 points par pouce, fonds perdus de 3 mm et traits de coupe. Couleurs converties en CMJN pour la presse : les teintes très vives y sont plus sourdes qu'à l'écran." },
  imp_a4: { id: "imp_a4", libelle: "A4", feuille: "a4", mm: { w: 210, h: 297 }, rendu: 2480, imprimeur: true, aide: "Fichier pour l'imprimeur : textes et QR en tracés, image à 300 points par pouce, fonds perdus de 3 mm et traits de coupe. Couleurs converties en CMJN pour la presse : les teintes très vives y sont plus sourdes qu'à l'écran." },
  imp_a3: { id: "imp_a3", libelle: "A3", feuille: "a3", mm: { w: 297, h: 420 }, rendu: 2480, imprimeur: true, aide: "Fichier pour l'imprimeur : textes et QR en tracés, image à environ 210 points par pouce (une affiche se lit de loin), fonds perdus de 3 mm et traits de coupe. Couleurs converties en CMJN pour la presse : les teintes très vives y sont plus sourdes qu'à l'écran." },
}
export const PAPIER_IDS = Object.keys(PAPIERS) as PapierId[]
export const estUnPapier = (v: unknown): v is PapierId => typeof v === "string" && Object.hasOwn(PAPIERS, v)
/** Tout ce qui peut devenir un fichier : un format de l'éditeur, ou un papier tiré de l'affiche. */
export type FichierId = FormatId | PapierId

export type Role = "fond" | "surface" | "texte" | "primaire" | "accent" | "discret"

/** Un élément tel que le modèle le dessine (coordonnées en fractions du format). */
export type Element = {
  id: string
  libelle: string
  genre: "texte" | "cadre" | "trait" | "pastille" | "photo" | "qr" | "dessin"
  /** Photo (v518) : en noir et blanc, ou en noir et blanc sous un voile de la couleur `teinte` (défaut : primaire). */
  effet?: "nb" | "teinte"
  teinte?: Role
  /** Dessin vectoriel (v516) : sa désignation dans `dessins.ts` (« picto:verre », « eclat:12 »…), peint en `couleur`. */
  dessin?: string
  /** Texte lié à un fait (`periode`, `nom`…) ou texte fixe. */
  champ?: string
  texte?: string
  x: number
  y: number
  w: number
  h: number
  /** Corps du texte en fraction de la largeur du format. */
  taille?: number
  lignes?: number
  /** Rôle typographique : la police vient du jeu de la scène (modèle ou page). */
  police?: "titre" | "corps" | "accent"
  poids?: 400 | 600
  couleur?: Role
  fond?: Role
  bordure?: Role
  epaisseur?: number
  rayon?: number
  align?: "left" | "center" | "right"
  majuscules?: boolean
  espacement?: number
  /** Élément décoratif : verrouillé par défaut, ne se déplace pas par erreur. */
  verrouille?: boolean
  /** Masqué tant que son champ est vide (ex. réouverture inconnue). */
  siVide?: "masquer"
  // ── Banque de thèmes (v457) : tous facultatifs, absents = rendu d'avant ──
  /** Fond en dégradé : de `fond` (ou `de`) vers `vers`, opacités facultatives. */
  degrade?: { de?: Role; vers: Role; angle?: number; deOpacite?: number; versOpacite?: number; radial?: boolean }
  /** Opacité de l'élément entier (0 à 1). */
  opacite?: number
  /** Rotation en degrés (décor). */
  rotation?: number
  /** Halo lumineux (texte : enseigne néon ; cadre : lueur autour). */
  lueur?: Role
  /** Ombre portée nette décalée (texte, style affiche pop). */
  ombre?: Role
  /** Interligne propre (sinon celui de la police). */
  interligne?: number
  /**
   * TITRE EN BLOC (v519) : sur plusieurs lignes, chaque ligne prend la largeur de la plus
   * longue — les lignes courtes grossissent, jusqu'à ce rapport (2 = deux fois le corps).
   */
  bloc?: number
  /** Une ligne du titre dans une autre police (l'italique d'une famille, le romain d'une italique). */
  accentue?: { police: PoliceId; ligne: "premiere" | "derniere" }
  /**
   * H4 (décision du 23 déc.) : le texte ne descend pas sous cette part de son corps — au-delà, il est COUPÉ
   * proprement (points de suspension) au lieu de s'écrire plus petit que ses voisins. Le texte entier reste
   * dans l'éditeur ; la coupe est un conseil, pas un blocage.
   */
  reductionMin?: number
  /** Décor de fond : ne bouge jamais avec la composition (pied QR compris). */
  decor?: boolean
}

/** Ce que le gérant a changé sur UN format : jamais les faits, seulement la disposition. */
/** `cadrage` : le point de la photo gardé visible (0 à 1 sur chaque axe). */
export type Retouche = { dx?: number; dy?: number; echelle?: number; masque?: boolean; align?: "left" | "center" | "right"; cadrage?: { x: number; y: number; /** Agrandissement de la photo dans son cadre (1 à 3). */ zoom?: number } }
export type Retouches = Partial<Record<FormatId, Record<string, Retouche>>>

export type ElementPose = {
  id: string
  libelle: string
  genre: Element["genre"]
  x: number
  y: number
  w: number
  h: number
  lignes: string[]
  taille: number
  /** Le corps de CHAQUE ligne, quand elles diffèrent (titre en bloc) : `taille` reste le corps de base. */
  tailles?: number[]
  /** L'écart (px) ouvert au-dessus de chaque ligne : une capitale accentuée ne touche pas la ligne du dessus (v728). */
  ecarts?: number[]
  /** La ligne posée dans une autre police. */
  accent?: { ligne: number; policeId: PoliceId }
  interligne: number
  couleur: string
  fond: string | null
  bordure: string | null
  epaisseur: number
  rayon: number
  align: "left" | "center" | "right"
  police: "titre" | "corps" | "accent"
  /** La police effectivement posée (rôle résolu dans le jeu de la scène). */
  policeId: PoliceId
  poids: 400 | 600
  espacement: number
  verrouille: boolean
  /** Le texte n'a pas tenu, même réduit : il a été coupé. */
  deborde: boolean
  /** H4 : coupé exprès à son nombre de lignes, au corps de ses voisins (`reductionMin`) — un conseil, pas un blocage. */
  tronque?: boolean
  /** Photo : son adresse et le point gardé visible. */
  photo?: { src: string; x: number; y: number; /** Agrandissement (1 = la photo remplit juste son cadre). */ zoom?: number; nb?: boolean; /** Voile de couleur posé sur la photo (rgba). */ voile?: string }
  /** Dessin : son tracé, plein ou au trait, déjà résolu (jamais une saisie). */
  dessin?: { vbW: number; vbH: number; chemin: string; plein: boolean; trait: number }
  /** QR : matrice vectorielle et couleurs (foncé sur clair). */
  qr?: { modules: number; chemin: string; sombre: string; clair: string }
  /** Dégradé CSS déjà résolu (couleurs rgba issues d'hexadécimaux validés : jamais d'url()). */
  degrade?: string
  opacite?: number
  rotation?: number
  lueur?: string
  ombre?: string
}

export type Scene = { format: FormatId; w: number; h: number; fond: string; police: Identite["police"]; polices: JeuDePolices; elements: ElementPose[] }

const INTERLIGNE = 1.14
/** Les anciennes familles (« serif », « sans ») désignent Cormorant et DM Sans. */
const policeDe = (famille: string): PoliceId => (famille === "serif" ? "cormorant" : famille === "sans" ? "dmsans" : (famille in POLICES ? famille as PoliceId : "dmsans"))
export const REDUCTION_MIN = 0.42

/** Coupe `texte` en lignes de `max` signes au plus, mot à mot. */
export function couper(texte: string, max: number): string[] {
  const lignes: string[] = []
  for (const para of texte.split(/\n/)) {
    let l = ""
    for (const mot of para.split(/\s+/).filter(Boolean)) {
      if (!l) { l = mot; continue }
      if ((l + " " + mot).length <= max) l += " " + mot
      else { lignes.push(l); l = mot }
    }
    lignes.push(l)
  }
  return lignes.filter((l, i, t) => l || (i > 0 && i < t.length - 1))
}

/**
 * Ajuste un texte à sa boîte : réduit le corps jusqu'à ce qu'il tienne en
 * `lignesMax` lignes et dans la hauteur. Au plancher, coupe proprement.
 * La largeur est MESURÉE (chasse.ts) : la coupe suit les vraies chasses de la
 * police, les lignes sont équilibrées, les espaces insécables respectées.
 */
export function ajuster(texte: string, wPx: number, hPx: number, taillePx: number, lignesMax: number, famille: string, majuscules: boolean, espacement = 0, interligne = INTERLIGNE, poids = 400, car: Caractere = {}): Ajustement {
  // Fonction pure, appelée des dizaines de fois avec les mêmes arguments pendant
  // qu'une composition cherche son échelle : le résultat est gardé.
  const cle = [texte, wPx, hPx, taillePx, lignesMax, famille, majuscules, espacement, interligne, poids, car.bloc ?? 0, car.accent?.police ?? "", car.accent?.ligne ?? "", car.reduction ?? 0].join("|#|")
  const connu = AJUSTEMENTS.get(cle)
  if (connu) return copie(connu)
  if (AJUSTEMENTS.size > 20_000) AJUSTEMENTS.clear()
  const r = ajusterVraiment(texte, wPx, hPx, taillePx, lignesMax, famille, majuscules, espacement, interligne, poids, car)
  AJUSTEMENTS.set(cle, r)
  return copie(r)
}
/** Ce qui donne une voix à un titre de plusieurs lignes : voir `Element.bloc` et `Element.accentue`. */
export type Caractere = { bloc?: number; accent?: { police: PoliceId; ligne: "premiere" | "derniere" }; /** H4 : la part du corps sous laquelle on coupe au lieu de réduire. */ reduction?: number }
/** `tailles` : le corps de chaque ligne quand elles diffèrent ; `accent` : le rang de la ligne posée dans l'autre police. */
export type Ajustement = { lignes: string[]; taille: number; deborde: boolean; tailles?: number[]; accent?: number; tronque?: boolean; /** L'écart (px) ajouté AU-DESSUS de chaque ligne, pour qu'une capitale accentuée ne touche pas la ligne du dessus. */ ecarts?: number[] }
const copie = (r: Ajustement): Ajustement => ({ ...r, lignes: [...r.lignes], ...(r.tailles ? { tailles: [...r.tailles] } : {}), ...(r.ecarts ? { ecarts: [...r.ecarts] } : {}) })

/** La hauteur des lignes d'un texte, en corps cumulés (à multiplier par l'interligne). */
export const corpsCumules = (r: { lignes: readonly string[]; taille: number; tailles?: readonly number[] }) =>
  r.tailles ? r.tailles.reduce((a, b) => a + b, 0) : r.lignes.length * r.taille
/** La hauteur réellement occupée par un texte posé. */
export const sommeDesEcarts = (r: { ecarts?: readonly number[] }) => r.ecarts ? r.ecarts.reduce((a, b) => a + b, 0) : 0
export const hauteurDuTexte = (e: Pick<ElementPose, "lignes" | "taille" | "tailles" | "interligne" | "ecarts">) => corpsCumules(e) * e.interligne + sommeDesEcarts(e)

/**
 * LE MÉLANGE (v519). La ligne accentuée est mesurée dans SA police (et réduite si elle
 * dépasse) ; en bloc, chaque ligne est portée à la largeur de la plus longue. Un interlettrage
 * suit le corps : la largeur d'une ligne reste proportionnelle à son corps.
 */
function melange(lignes: string[], taille: number, wPx: number, mesure: (l: string) => number, car: Caractere, poids: number, espacement: number): Pick<Ajustement, "tailles" | "accent"> {
  if (lignes.length < 2 || (!car.bloc && !car.accent)) return {}
  const iA = car.accent ? (car.accent.ligne === "premiere" ? 0 : lignes.length - 1) : -1
  const larg = lignes.map((l, i) => (i === iA ? largeurDe(l, car.accent!.police, poids, taille, espacement) : mesure(l)))
  const k = larg.map(w => (w > wPx ? wPx / w : 1))
  if (car.bloc) {
    const cible = Math.max(...larg.map((w, i) => w * k[i]))
    larg.forEach((w, i) => { if (w > 0) k[i] = Math.min(Math.max(1, car.bloc!), cible / w) })
  }
  // Une ligne qui dépasse est TOUJOURS réduite, même de 1 % (une citation de six lignes sortait de 7 px, v529) ;
  // seul l'agrandissement d'un bloc a un seuil.
  return { ...(k.some(x => x < 0.999 || x - 1 > 0.02) ? { tailles: k.map(x => taille * x) } : {}), ...(iA >= 0 ? { accent: iA } : {}) }
}
const AJUSTEMENTS = new Map<string, Ajustement>()

/**
 * L'écart à ouvrir AU-DESSUS d'une ligne (pas la première) qui porte une capitale accentuée, pour que
 * l'accent ne touche pas la ligne du dessus. Chaque ligne a sa hauteur (corps × interligne) et y centre
 * ascendante + descendante : de base à base, il y a interligne × la moyenne des deux corps, + (A − D) / 2 ×
 * (cᵢ − cᵢ₋₁) — une ligne plus petite que celle du dessus (titre en bloc) s'en rapproche. Il faut le haut de
 * l'accent plus un jour ; seule cette ligne s'écarte, les autres gardent l'interligne du style.
 */
function ecartsSousLesAccents(lignes: readonly string[], taille: number, mix: Pick<Ajustement, "tailles" | "accent">, interligne: number, police: PoliceId, poids: number, car: Caractere): number[] | undefined {
  let ecarts: number[] | undefined
  for (let i = 1; i < lignes.length; i++) {
    if (!CAPITALE_ACCENTUEE.test(lignes[i])) continue
    const m = hautDesAccents(i === mix.accent && car.accent ? car.accent.police : police, poids)
    if (!m) continue
    const ci = mix.tailles?.[i] ?? taille, cp = mix.tailles?.[i - 1] ?? taille
    const manque = (m[0] + JOUR_SOUS_L_ACCENT) * ci - (interligne * (ci + cp)) / 2 - ((m[1] - m[2]) / 2) * (ci - cp)
    if (manque > 0.05) (ecarts ??= lignes.map(() => 0))[i] = Math.round(manque * 10) / 10
  }
  return ecarts
}

function ajusterVraiment(texte: string, wPx: number, hPx: number, taillePx: number, lignesMax: number, famille: string, majuscules: boolean, espacement: number, interligne: number, poids: number, car: Caractere): Ajustement {
  const t = majuscules ? texte.toLocaleUpperCase("fr-FR") : texte
  if (!t.trim()) return { lignes: [], taille: taillePx, deborde: false }
  const police = policeDe(famille)
  let taille = taillePx
  const plancher = taillePx * Math.max(REDUCTION_MIN, car.reduction ?? 0)
  for (;;) {
    const mesure = (l: string) => largeurDe(l, police, poids, taille, espacement)
    const c = couperALaLargeur(t, wPx, mesure)
    const mix = melange(c.lignes, taille, wPx, mesure, car, poids, espacement)
    const ecarts = ecartsSousLesAccents(c.lignes, taille, mix, interligne, police, poids, car)
    if (c.tient && c.lignes.length <= lignesMax && corpsCumules({ lignes: c.lignes, taille, ...mix }) * interligne + sommeDesEcarts({ ecarts }) <= hPx + 0.5) return { lignes: c.lignes, taille, deborde: false, ...mix, ...(ecarts ? { ecarts } : {}) }
    if (taille * 0.92 < plancher) {
      // Au plancher, un écart sous un accent ne vaut pas une coupe : sans lui, le texte tient entier (v728).
      if (ecarts && c.tient && c.lignes.length <= lignesMax && corpsCumules({ lignes: c.lignes, taille, ...mix }) * interligne <= hPx + 0.5) return { lignes: c.lignes, taille, deborde: false, ...mix }
      const garde = c.lignes.slice(0, Math.max(1, Math.min(lignesMax, Math.floor(hPx / (taille * interligne)))))
      const der = garde.length - 1
      let fin = garde[der]
      // Les points de suspension remplacent ce qui dépasse : la ligne coupée tient, elle aussi.
      do { fin = fin.slice(0, -1).trimEnd() } while (fin.length > 1 && mesure(fin + "…") > wPx)
      garde[der] = fin + "…"
      // H4 : une coupe demandée (le texte garde le corps de ses voisins) n'est pas un débordement.
      return car.reduction ? { lignes: garde, taille, deborde: false, tronque: true } : { lignes: garde, taille, deborde: true }
    }
    taille *= 0.92
  }
}

const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
const hex = (v: unknown, repli: string) => (typeof v === "string" && HEX.test(v.trim()) ? v.trim() : repli)

/**
 * Les couleurs telles que le moteur de rendu les reçoit : hexadécimales, rien
 * d'autre. Une valeur comme `url(https://…)` ferait TÉLÉCHARGER cette adresse
 * par le moteur (satori traite `background: url()` comme une image) et par le
 * navigateur de l'aperçu. Revalidées ici, au rendu, quelle que soit leur
 * provenance (page, réglages, ligne en base).
 */
export function couleursSures(c: Partial<Record<keyof Identite["couleurs"], unknown>> | null | undefined): Identite["couleurs"] {
  const fond = hex(c?.fond, "#FFFFFF"), texte = hex(c?.texte, "#111111")
  return { fond, surface: hex(c?.surface, fond), texte, primaire: hex(c?.primaire, texte), accent: hex(c?.accent, texte), discret: hex(c?.discret, texte) }
}

/**
 * Le texte d'une affiche, sans pictogrammes (emojis, drapeaux, leurs
 * modificateurs). Le moteur de rendu irait chercher chacun sur un CDN au moment
 * du rendu : une adresse externe dans une chaîne qui ne doit en joindre aucune,
 * et un fichier qui dépend de la disponibilité d'un tiers. ©, ® et ™ restent.
 */
export function sansPictogrammes(t: string): string {
  return t
    .replace(/[\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u200D\uFE0E\uFE0F\u20E3]/gu, "")
    .replace(/\p{Extended_Pictographic}/gu, m => ("©®™‼⁉".includes(m) ? m : ""))
    .replace(/[ \t]{2,}/g, " ")
    .replace(/^[ \t]+|[ \t]+$/gm, "")
}

/** « #RRGGBB » (ou « #RGB ») et une opacité → « rgba(r, g, b, a) ». */
export function rgba(hexa: string, a = 1): string {
  let h = hexa.replace("#", "")
  if (h.length === 3) h = h.split("").map(x => x + x).join("")
  const n = parseInt(h, 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.round(borne(a, 0, 1) * 1000) / 1000})`
}

export function composer(
  formatId: FormatId,
  elements: readonly Element[],
  textes: Record<string, string>,
  identite: Identite,
  retouches: Record<string, Retouche> = {},
  polices: JeuDePolices = jeuDeLaPage(identite.police),
  /** Garde les petits ornements sous le texte : pour juger une composition telle que le style l'a posée. */
  brut = false,
): Scene {
  const f = FORMATS[formatId]
  const c = couleursSures(identite.couleurs)
  const couleur = (r: Role | undefined, repli: string) => (r ? c[r] : repli)
  const effets = (e: Element) => ({
    ...(e.degrade ? { degrade: e.degrade.radial
      ? `radial-gradient(circle at center, ${rgba(c[e.degrade.de ?? e.fond ?? "fond"], e.degrade.deOpacite ?? 1)} 0%, ${rgba(c[e.degrade.vers], e.degrade.versOpacite ?? 1)} 70%)`
      : `linear-gradient(${Math.round(e.degrade.angle ?? 180)}deg, ${rgba(c[e.degrade.de ?? e.fond ?? "fond"], e.degrade.deOpacite ?? 1)} 0%, ${rgba(c[e.degrade.vers], e.degrade.versOpacite ?? 1)} 100%)` } : {}),
    ...(e.opacite !== undefined && e.opacite < 1 ? { opacite: borne(e.opacite, 0, 1) } : {}),
    ...(e.rotation ? { rotation: borne(e.rotation, -180, 180) } : {}),
    ...(e.lueur ? { lueur: c[e.lueur] } : {}),
    ...(e.ombre ? { ombre: c[e.ombre] } : {}),
  })
  const poses: ElementPose[] = []
  for (const e of elements) {
    // La mention sanitaire ne se retouche ni en taille ni en visibilité, et reste dans
    // le cadre : sans elle, une annonce liée à l'alcool partirait sans son message légal.
    const r0 = retouches[e.id] ?? {}
    const r: typeof r0 = e.id === "mention" ? { ...r0, masque: false, echelle: Math.max(1, r0.echelle ?? 1), dx: borne(r0.dx ?? 0, -e.x, 1 - e.x - e.w), dy: borne(r0.dy ?? 0, -e.y, 1 - e.y - e.h) } : r0
    const source = e.champ ? (textes[e.champ] ?? "") : (e.texte ?? "")
    const brut = e.genre === "texte" ? sansPictogrammes(source) : source
    if (r.masque || ((e.genre === "texte" || e.genre === "photo" || e.genre === "qr") && e.siVide === "masquer" && !brut.trim())) {
      continue
    }
    if (e.genre === "qr") {
      const m = qrVectoriel(brut)
      if (!m) continue
      // Un carré, jamais sous le côté minimal du format : le QR reste lisible même si on le réduit.
      const cote = Math.max(QR_COTE_MIN[formatId] ?? 0.15, Math.min(e.w * f.w, e.h * f.h) / f.w * borne(r.echelle ?? 1, 0.5, 1.8)) * f.w
      const x = borne(e.x + (r.dx ?? 0), 0, 1) * f.w, y = borne(e.y + (r.dy ?? 0), 0, 1) * f.h
      poses.push({
        id: e.id, libelle: e.libelle, genre: "qr", x: Math.min(x, f.w - cote), y: Math.min(y, f.h - cote), w: cote, h: cote,
        lignes: [], taille: 0, interligne: INTERLIGNE, couleur: c.texte, fond: null, bordure: null, epaisseur: 0, rayon: (e.rayon ?? 0) * f.w,
        align: "center", police: "corps", policeId: polices.corps, poids: 400, espacement: 0, verrouille: !!e.verrouille, deborde: false,
        qr: { ...m, ...couleursDuQr(c) },
      })
      continue
    }
    // Un dessin inconnu de la bibliothèque ne dessine rien.
    const trace = e.genre === "dessin" ? dessinDe(e.dessin) : null
    if (e.genre === "dessin" && !trace) continue
    const echelle = borne(r.echelle ?? 1, 0.5, 1.8)
    // Un filet vertical est plus fin que 2 % de la largeur : le plancher ne vaut pas pour lui (v515).
    // Sur l'écran 16:9, le décor est celui du carré posé dans l'écran : son plancher se compte sur la largeur
    // du CARRÉ, sinon un point ou un rivet de 2 % devenait un ovale presque deux fois trop large (v554).
    const largeurMin = (e.genre === "trait" ? 0.001 : 0.02) * (e.decor && formatId === "paysage" ? f.h / f.w : 1)
    const w = borne(e.w * (e.genre === "texte" ? Math.max(1, echelle) : echelle), largeurMin, 1) * f.w
    const h = e.h * echelle * f.h
    const x = borne(e.x + (r.dx ?? 0), -0.2, 1) * f.w
    const y = borne(e.y + (r.dy ?? 0), -0.2, 1) * f.h
    const police = e.police ?? "corps"
    const policeId = polices[police]
    const interligne = e.interligne ?? POLICES[policeId].interligne
    const taille0 = (e.taille ?? 0.04) * f.w * echelle
    const car: Caractere = {
      ...(e.bloc ? { bloc: e.bloc } : {}),
      ...(e.accentue && Object.hasOwn(POLICES, e.accentue.police) && e.accentue.police !== policeId ? { accent: e.accentue } : {}),
      ...(e.reductionMin ? { reduction: e.reductionMin } : {}),
    }
    const fit: Ajustement = e.genre === "texte"
      ? ajuster(brut, w, h, taille0, e.lignes ?? 3, policeId, !!e.majuscules, e.espacement ? e.espacement * taille0 : 0, interligne, e.poids ?? 400, car)
      : { lignes: [], taille: taille0, deborde: false }
    poses.push({
      id: e.id, libelle: e.libelle, genre: e.genre, x, y, w, h,
      lignes: fit.lignes, taille: Math.round(fit.taille * 10) / 10, interligne, ...(fit.ecarts ? { ecarts: fit.ecarts } : {}),
      ...(fit.tailles ? { tailles: fit.tailles.map(v => Math.round(v * 10) / 10) } : {}),
      ...(fit.accent !== undefined && car.accent ? { accent: { ligne: fit.accent, policeId: car.accent.police } } : {}),
      couleur: couleur(e.couleur, c.texte), fond: e.fond ? c[e.fond] : null, bordure: e.bordure ? c[e.bordure] : null,
      epaisseur: (e.epaisseur ?? 0) * f.w, rayon: (e.rayon ?? 0) * f.w,
      align: r.align ?? e.align ?? "center", police, policeId, poids: e.poids ?? 400, ...effets(e),
      espacement: e.espacement ? Math.round(e.espacement * fit.taille * 10) / 10 : 0,
      verrouille: !!e.verrouille, deborde: fit.deborde, ...(fit.tronque ? { tronque: true } : {}),
      ...(trace ? { dessin: trace } : {}),
      ...(e.genre === "photo" ? { photo: {
        src: brut, x: borne(r.cadrage?.x ?? 0.5, 0, 1), y: borne(r.cadrage?.y ?? 0.5, 0, 1),
        ...((r.cadrage?.zoom ?? 1) > 1 ? { zoom: borne(r.cadrage!.zoom!, 1, 3) } : {}),
        ...(e.effet ? { nb: true } : {}),
        ...(e.effet === "teinte" ? { voile: rgba(c[e.teinte ?? "primaire"], 0.4) } : {}),
      }, fond: e.fond ? c[e.fond] : c.surface } : {}),
    })
  }
  return { format: formatId, w: f.w, h: f.h, fond: c.fond, police: identite.police, polices, elements: lisibles(brut ? poses : sansOrnementSousLeTexte(poses, elements, retouches, f.w * f.h), c.fond, f.w) }
}

/** Au-delà de cette part de l'image, un motif fait l'identité du style (un soleil, un anneau) : il reste. */
export const ORNEMENT_MAX = 0.025

/**
 * Un PETIT ornement du décor (une étoile de Minuit, une vague de Lino, une goutte d'Aquarelle) qu'un texte
 * recouvre en partie s'efface : « THE RED FISH ·✦ @THEREDFISH » (revue du 24 déc. : 2 373 chevauchements
 * relevés, dont les petits ornements sous la signature et la mention de 14 styles). Un texte posé tout
 * entier dans le motif (un prix sur sa pastille) le garde ; un élément retouché par l'utilisateur reste où il l'a mis.
 */
function sansOrnementSousLeTexte(poses: ElementPose[], elements: readonly Element[], retouches: Record<string, Retouche>, aire: number): ElementPose[] {
  const ornements = new Set(elements.filter(e => e.decor && !retouches[e.id] && (e.genre === "dessin" || e.genre === "pastille" || (e.genre === "cadre" && e.rayon !== undefined && e.rayon * 2 >= e.w - 1e-6))).map(e => e.id))
  if (!ornements.size) return poses
  const encres = poses.filter(p => p.genre === "texte" && p.lignes.length).map(p => {
    const larg = Math.min(p.w, Math.max(...p.lignes.map((l, i) => largeurDe(l, p.accent?.ligne === i ? p.accent.policeId : p.policeId, p.poids, p.tailles?.[i] ?? p.taille, p.espacement))))
    const hT = Math.min(p.h, hauteurDuTexte(p))
    return { x: p.align === "left" ? p.x : p.align === "right" ? p.x + p.w - larg : p.x + (p.w - larg) / 2, y: p.y + (p.h - hT) / 2, w: larg, h: hT }
  })
  const sous = (m: ElementPose) => encres.some(t => {
    const ix = Math.min(t.x + t.w, m.x + m.w) - Math.max(t.x, m.x), iy = Math.min(t.y + t.h, m.y + m.h) - Math.max(t.y, m.y)
    const dedans = t.x >= m.x - 2 && t.x + t.w <= m.x + m.w + 2 && t.y >= m.y - 2 && t.y + t.h <= m.y + m.h + 2
    return ix > 2 && iy > 2 && !dedans
  })
  return poses.filter(p => !(ornements.has(p.id) && p.w * p.h < aire * ORNEMENT_MAX && sous(p)))
}

/**
 * Le contraste qu'un texte doit tenir (WCAG) : 4,5 pour le texte courant, 3
 * pour le grand. Une story de 1080 px se lit sur un écran d'environ 390 px :
 * « grand » = 6 % de la largeur au moins (≈ 24 px affichés), 4,8 % en gras.
 */
/**
 * Les informations qu'on vient chercher (date, heure, prix, réouverture…) : jamais le seuil « grand texte ».
 * Cahier Studio §6 — une date rouge sur bordeaux passait à 3:1 et ressortait mal sur un téléphone.
 */
export const INFOS_CLES: ReadonlySet<string> = new Set(["date_phrase", "rappel_heure", "prix", "reouverture", "details", "effet", "cal_jour", "cal_num", "cal_mois", "cal_heure"])

export function seuilDeLecture(e: Pick<ElementPose, "taille" | "poids"> & { id?: string }, largeur: number): number {
  if (e.id && INFOS_CLES.has(e.id)) return 4.5
  const t = e.taille / largeur
  return t >= 0.06 || (e.poids === 600 && t >= 0.048) ? 3 : 4.5
}

const contient = (x: ElementPose, px: number, py: number) => {
  if (px < x.x || px > x.x + x.w || py < x.y || py > x.y + x.h) return false
  // Un disque (rayon ≥ moitié du côté) : le coin de sa boîte n'est pas sous lui.
  if (x.rayon * 2 < Math.min(x.w, x.h) - 1) return true
  const dx = (px - x.x - x.w / 2) / (x.w / 2), dy = (py - x.y - x.h / 2) / (x.h / 2)
  return dx * dx + dy * dy <= 1
}

/**
 * Chaque texte se lit sur ce qui est VRAIMENT sous lui : son propre fond, sinon
 * la dernière forme pleine posée avant lui à l'endroit où il s'écrit (là où
 * l'alignement le met, pas le centre de sa boîte), sinon le fond de la scène.
 * Sous le seuil, sa couleur est rapprochée du noir ou du blanc juste assez,
 * teinte gardée. Mesuré le 11 déc. : l'accent des styles portait des jours,
 * des dates, la signature et la mention sanitaire entre 2,75 et 4,4 ; l'heure
 * d'un programme « Affiche » s'écrivait en rouge sur son soleil rouge (1,0).
 * Sous une photo, un dégradé ou une forme translucide, le fond réel est
 * inconnu : on n'y touche pas.
 */
export function lisibles(poses: readonly ElementPose[], fondScene: string, largeur: number): ElementPose[] {
  return poses.map((e, i) => {
    if (e.genre !== "texte" || !e.lignes.length) return e
    // Un texte translucide ou tourné ne se mesure pas ainsi. Son propre `fond`, le rendu ne le peint pas (RenduScene) : on ne s'y fie pas.
    if ((e.opacite ?? 1) < 1 || e.rotation || e.degrade) return e
    const larg = Math.min(e.w, Math.max(...e.lignes.map(l => l.length)) * (e.taille * 0.55 + e.espacement))
    const x0 = e.align === "left" ? e.x : e.align === "right" ? e.x + e.w - larg : e.x + (e.w - larg) / 2
    const hTexte = Math.min(e.h, hauteurDuTexte(e))
    const y0 = e.y + (e.h - hTexte) / 2
    const ys = hTexte > e.taille * 1.5 ? [y0 + e.taille / 2, y0 + hTexte - e.taille / 2] : [y0 + hTexte / 2]
    const sous: (ElementPose | null)[] = []
    for (const py of ys) for (const px of [x0 + 2, x0 + larg / 2, x0 + larg - 2]) {
      sous.push(poses.slice(0, i).filter(x => x.genre !== "texte" && x.genre !== "qr" && (x.fond || x.degrade || x.genre === "photo") && contient(x, px, py)).pop() ?? null)
    }
    if (sous.some(x => x && (x.genre === "photo" || x.rotation))) return e
    let fonds: string[]
    if (sous.some(x => x && (x.degrade || (x.opacite ?? 1) < 1))) {
      // Un dégradé ou un voile sous le texte : on ne savait pas le mesurer, on laissait. Pour une
      // information clé (date, heure, prix), on compose les teintes qu'il prend réellement à ces points.
      if (!INFOS_CLES.has(e.id)) return e
      const t = ys.flatMap(py => [x0 + 2, x0 + larg / 2, x0 + larg - 2].map(px => teintesSous(poses.slice(0, i), px, py, fondScene)))
      if (t.some(x => !x)) return e
      fonds = [...new Set(t.flat() as string[])]
    } else fonds = [...new Set(sous.map(x => x?.fond ?? fondScene))]
    const couleur = couleurQuiTient(e.couleur, fonds, seuilDeLecture(e, largeur))
    return couleur === e.couleur ? e : { ...e, couleur }
  })
}

type Rgba = [number, number, number, number]
const STOP = /rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/g
const hexa = (h: string): Rgba | null => {
  const m = /^#?([0-9a-f]{6})$/i.exec(h.length === 4 ? `#${[...h.slice(1)].map(x => x + x).join("")}` : h)
  return m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)).concat(1) as Rgba : null
}
const enHexa = (c: number[]) => "#" + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, "0")).join("")
const sur = (haut: Rgba, bas: number[], a: number) => [0, 1, 2].map(k => haut[k] * haut[3] * a + bas[k] * (1 - haut[3] * a))

/**
 * Les teintes que prend le fond à un point : chaque couche (aplat, voile, dégradé échantillonné en cinq
 * pas) composée sur les précédentes. `null` si une couche ne se calcule pas (photo, rotation). Module PUR.
 */
export function teintesSous(couches: readonly ElementPose[], px: number, py: number, fondScene: string): string[] | null {
  let teintes: number[][] = [hexa(fondScene) ?? [0, 0, 0]]
  for (const x of couches) {
    if (x.genre === "texte" || x.genre === "qr" || !contient(x, px, py)) continue
    if (x.genre === "photo" || x.rotation) return null
    const a = x.opacite ?? 1
    let haut: Rgba[]
    if (x.degrade) {
      const stops = [...x.degrade.matchAll(STOP)].map(m => [+m[1], +m[2], +m[3], +m[4]] as Rgba)
      if (stops.length < 2) return null
      const [d, v] = [stops[0], stops[stops.length - 1]]
      // La position exacte du point dans le dégradé quand on la connaît (vertical, ou radial depuis le centre,
      // arrêt à 70 % comme dans `composer`) ; sinon tout l'éventail, en cinq pas.
      const angle = /^linear-gradient\((\d+)deg/.exec(x.degrade)?.[1]
      // CSS « circle at center » : le rayon va jusqu'au coin le plus loin (demi-diagonale).
      const rayon = Math.hypot(x.w / 2, x.h / 2) * 0.7
      const pos = x.degrade.startsWith("radial-gradient")
        ? (rayon ? Math.hypot(px - x.x - x.w / 2, py - x.y - x.h / 2) / rayon : 1)
        : angle === "180" ? (py - x.y) / x.h : angle === "0" ? 1 - (py - x.y) / x.h : null
      const pas = pos == null ? [0, 0.25, 0.5, 0.75, 1] : [Math.max(0, Math.min(1, pos))]
      haut = pas.map(k => d.map((c, j) => c + (v[j] - c) * k) as Rgba)
    } else if (x.fond) {
      const h = hexa(x.fond)
      if (!h) return null
      haut = [h]
    } else continue
    teintes = teintes.flatMap(b => haut.map(h => sur(h, b, a)))
    teintes = [...new Map(teintes.map(t => [enHexa(t), t])).values()].slice(0, 60)
  }
  return [...new Set(teintes.map(enHexa))]
}

export type Alerte = { element: string; niveau: "bloquant" | "attention"; phrase: string }

/**
 * H6 — le corps sous lequel un texte se lit mal, compté sur une largeur de 1080 (story, post).
 * Les styles posent leurs textes secondaires à 20-22 au moins : seul un texte RÉDUIT pour tenir
 * (trop long) descend dessous — c'est celui que le gérant peut raccourcir.
 */
export const CORPS_LISIBLE_MIN = 20
const POUR: Partial<Record<FormatId, string>> = { story: "une story", rappel: "une story", post: "un post", carre: "un post carré", a4: "une affiche", paysage: "un écran" }

/** Le plus petit corps d'un texte posé, ramené à une largeur de 1080 (le petit côté : l’écran 16:9 pose un carré de 1080). */
export const corpsLu = (e: Pick<ElementPose, "taille" | "tailles">, largeur: number) => (Math.min(e.taille, ...(e.tailles ?? [])) * 1080) / largeur

/** Ce qu'il faut regarder avant de publier : texte coupé, texte sous l'interface d'Instagram, hors cadre. */
export function controlesDeScene(s: Scene): Alerte[] {
  const f = FORMATS[s.format]
  const alertes: Alerte[] = []
  for (const e of s.elements) {
    if (e.genre === "qr") {
      if (e.x < 0 || e.y < 0 || e.x + e.w > s.w + 1 || e.y + e.h > s.h + 1) alertes.push({ element: e.id, niveau: "bloquant", phrase: "Le QR sort du cadre : il ne serait pas lisible en entier." })
      else if (f.zoneHaut && (e.y < f.zoneHaut * s.h || e.y + e.h > (1 - f.zoneBas) * s.h)) alertes.push({ element: e.id, niveau: "attention", phrase: "Le QR passe sous l'interface d'Instagram." })
      continue
    }
    if (e.genre !== "texte" || !e.lignes.length) continue
    const hTexte = hauteurDuTexte(e)
    // Le texte est centré verticalement dans sa boîte (convention du rendu).
    const haut = e.y + Math.max(0, (e.h - hTexte) / 2)
    if (e.deborde) alertes.push({ element: e.id, niveau: "bloquant", phrase: `« ${e.libelle} » est trop long pour ce format : il a été coupé. Raccourcissez-le ou agrandissez l'élément.` })
    if (e.x < 0 || e.y < 0 || e.x + e.w > s.w + 1 || haut + hTexte > s.h + 1) alertes.push({ element: e.id, niveau: "bloquant", phrase: `« ${e.libelle} » sort du cadre.` })
    else if (f.zoneHaut && (haut < f.zoneHaut * s.h || haut + hTexte > (1 - f.zoneBas) * s.h)) alertes.push({ element: e.id, niveau: "attention", phrase: `« ${e.libelle} » passe sous l'interface d'Instagram (haut ou bas de la story).` })
  }
  return alertes
}

/**
 * H6 — le conseil d'un graphiste, à part des contrôles : le corps réel de chaque texte est connu, on le dit.
 * Ce n'est ni une panne ni un blocage (le visuel tient) : l'éditeur l'ajoute aux alertes, la publication l'ignore.
 * Un texte déjà coupé a son alerte propre.
 */
export function conseilsDeLisibilite(s: Scene): Alerte[] {
  const conseils: Alerte[] = []
  for (const e of s.elements) {
    if (e.genre !== "texte" || !e.lignes.length || e.deborde) continue
    const lu = corpsLu(e, Math.min(s.w, s.h))
    if (lu < CORPS_LISIBLE_MIN) conseils.push({ element: e.id, niveau: "attention", phrase: `« ${e.libelle} » fera ${Math.round(lu)} px : trop petit pour ${POUR[s.format] ?? "ce format"}. Raccourcissez-le.` })
  }
  // H4 (23 déc.) — un nom de plat coupé à deux lignes : il garde le corps de ses voisins, le gérant le sait.
  for (const e of s.elements) {
    if (e.genre === "texte" && e.tronque && !conseils.some(c => c.element === e.id))
      conseils.push({ element: e.id, niveau: "attention", phrase: `« ${e.libelle} » est coupé sur l'image : son nom est long. Il reste entier ici ; raccourcissez-le pour qu'il se lise en entier.` })
  }
  // H4 — dans une liste, une ligne trop longue s'écrit plus petit que ses voisines : le défaut devient un conseil.
  const colonnes = new Map<string, { e: Scene["elements"][number]; lu: number }[]>()
  for (const e of s.elements) {
    const cle = e.genre === "texte" && e.lignes.length && !e.deborde ? /^(Ligne|Soirée) \d+ — (.+)$/.exec(e.libelle) : null
    if (cle) colonnes.set(`${cle[1]} ${cle[2]}`, [...(colonnes.get(`${cle[1]} ${cle[2]}`) ?? []), { e, lu: corpsLu(e, Math.min(s.w, s.h)) }])
  }
  for (const lignes of colonnes.values()) {
    if (lignes.length < 2) continue
    const plusGrand = Math.max(...lignes.map(l => l.lu))
    for (const { e, lu } of lignes) {
      if (lu >= plusGrand * ECART_DES_VOISINES || conseils.some(c => c.element === e.id)) continue
      conseils.push({ element: e.id, niveau: "attention", phrase: `« ${e.libelle} » s'écrit plus petit que les autres lignes (${Math.round(lu)} px contre ${Math.round(plusGrand)}) : son texte est long. Raccourcissez-le.` })
    }
  }
  return conseils
}

/** H4 — en dessous de 85 % du corps de ses voisines, une ligne de liste se voit plus petite. */
export const ECART_DES_VOISINES = 0.85
