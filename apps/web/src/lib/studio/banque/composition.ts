// composition.ts — le moteur de la banque de thèmes (v457).
//
// Un THÈME décrit un style (palette, polices, traitement de chaque rôle de
// texte, décor, alignement). Une ANNONCE décrit son contenu (étiquette, titre,
// date, prix…, rangés par rôle). Ce moteur les croise pour n'importe quel
// format : il MESURE chaque texte avec la fonction même du rendu
// (`ajuster`, sur les vraies chasses des polices), empile les lignes réellement remplies, réduit l'ensemble s'il
// ne tient pas, puis le place (centré, en haut ou en bas) dans la zone du
// thème — hors des bandeaux d'Instagram pour une story.
//
// Conséquence : aucune case vide réservée à un fait absent, aucun texte coupé,
// et un thème nouveau n'est que des données et un décor. Module PUR.

import { FORMATS, ECART_DES_VOISINES, ajuster, composer, corpsLu, corpsCumules, hauteurDuTexte, sansPictogrammes, type Element, type FormatId, type Role } from "../scene"
import type { Identite } from "../identite"
import { bornesDuCadre, utile, type OptionsDeDisposition } from "../gabarit"
import { QR_COTE_MIN } from "../qr"
import { POLICES, jeuDeLaPage, type JeuDePolices } from "../typo"
import { largeurDe } from "../chasse"
import { pictoPour, pictoDeLigne } from "../dessins"
import { jeuChoisi } from "../libertes"
import type { Usage } from "../changements"
import { LIGNES_DE_MENU } from "../champs"

// Le vocabulaire d'un style (ses types, les places et les rendus de la photo) vit dans theme.ts depuis v579.
import { ECHELLE_MAX, ECHELLE_MAX_STORY, REMPLISSAGE_STORY, MARGE_Y_STORY, COTE_DU_LOGO, ELAN_MAX, REMPLISSAGE_ECARTE, ECHELLE_MAX_COLONNES, PLANCHER_DES_BLOCS } from "./reglagesDeComposition"
import { LIBELLES, LIBELLES_DE } from "./libelles"
import { DEBORD_DU_MENU, MENU_EN_DEUX, PART_MIN_DES_PLATS, ELAN_DU_MENU, LIGNES_DU_PLAT, HEURE_COTE_A_COTE } from "./listeALEcran"
import { PLACES_DE_PHOTO, type PlaceDePhoto, type RoleTexte, type StyleTexte, type Boite, type Theme } from "./theme"
export { PLACES_DE_PHOTO, EFFETS_DE_PHOTO } from "./theme"
export type { PlaceDePhoto, RoleTexte, StyleTexte, Boite, CtxDecor, Ambiance, Theme } from "./theme"
import { CONTENU, APRES_LISTE, EN_LISTE, RAPPEL, AVEC_PHOTO, type Ligne } from "./lignesDuContenu"
export { CONTENU } from "./lignesDuContenu"


/** Tailles plancher du pied, en fraction de la largeur (formats écran). */
export const NOM_MIN = 0.028
/**
 * H5 — le plancher de lisibilité d'une information (hors titre), en px sur le petit côté ramené à 1080.
 * Posé par « la meilleure des deux » : la composition avec plancher n'est gardée que si le titre n'y perd
 * pas plus de `PERTE_DU_TITRE_MAX` (décision du propriétaire, 18 déc.).
 */
export const PLANCHER_INFO = 24
export const PERTE_DU_TITRE_MAX = 0.05
export const MENTION_TAILLE = 0.026

export const PAR_ECRAN: Partial<Record<FormatId, number>> = { story: 4, post: 4, a4: 8, carre: 3, paysage: 3 }

/** Les places de photo qu'un style accepte : la sienne, le bandeau et le médaillon, et celles qu'il ouvre. */
export const placesDePhoto = (t: Pick<Theme, "photo" | "photosPossibles">): PlaceDePhoto[] =>
  PLACES_DE_PHOTO.filter(p => p === t.photo || p === "haut" || p === "medaillon" || (t.photosPossibles ?? []).includes(p))

// ── Mesure : `ajuster` lui-même (scene.ts), donc les vraies chasses ───────────

type Mesure = { taille: number; lignes: number; h: number; /** La ligne la plus large, en px. */ largeur: number }

/**
 * H4 (décision du 23 déc.) : le nom d'un plat de menu ne descend pas sous 85 % de son corps — au-delà, il est
 * coupé à ses lignes, au corps de ses voisins, et l'éditeur le dit (le nom entier y reste). Même seuil que
 * `ECART_DES_VOISINES` : à 85 %, une ligne ne se voit pas plus petite que les autres.
 */
export const PLAT_TRONQUE = ECART_DES_VOISINES

/** Les textes qu'`ajuster` devrait couper à l'échelle en cours (remis à zéro par `construire`). */
let coupes = 0

/**
 * Mesure un texte PAR `ajuster` lui-même : la boîte est taillée pour le corps
 * et les lignes que le rendu posera, au pixel. Un texte qui ne tient pas même au
 * plancher est compté dans `coupes` : la composition entière se réduit alors.
 */
function mesurer(texte: string, st: StyleTexte, jeu: JeuDePolices, wPx: number, taillePx: number, lignesMax: number, reduction?: number): Mesure {
  const p = POLICES[jeu[st.police]]
  const interligne = st.interligne ?? p.interligne
  const police = jeu[st.police], poids = st.poids ?? 400, esp = (st.espacement ?? 0) * taillePx
  const car = { ...(st.bloc ? { bloc: st.bloc } : {}), ...(st.accentue && st.accentue.police !== police ? { accent: st.accentue } : {}), ...(reduction ? { reduction } : {}) }
  const r = ajuster(sansPictogrammes(texte), wPx, Infinity, taillePx, lignesMax, police, !!st.majuscules, esp, interligne, poids, car)
  // Une coupe demandée (H4) ne réduit pas la composition : elle est voulue.
  if (r.deborde) coupes++
  const n = Math.max(1, r.lignes.length)
  // Un titre mêlé : chaque ligne a son corps (et l'une, sa police) — hauteur et largeur le suivent.
  const corps = (i: number) => r.tailles?.[i] ?? r.taille
  const largeur = r.lignes.reduce((m, l, i) => Math.max(m, largeurDe(l, i === r.accent && st.accentue ? st.accentue.police : police, poids, corps(i), esp * (corps(i) / r.taille))), 0)
  return { taille: r.taille, lignes: n, h: (r.lignes.length ? corpsCumules(r) : r.taille) * interligne, largeur }
}

// ── Composition ──────────────────────────────────────────────────────────────

type Bloc = { h: number; poser: (y: number) => Element[]; /** Corps réellement posé, en px (titre seulement). */ corps?: number }

/** L'effet posé sur la photo : celui du gérant, sinon celui du style. */
const effetDeLaPhoto = (t: Pick<Theme, "photoEffet">, opts: OptionsDeDisposition) =>
  opts.photoEffet === "couleur" ? undefined : opts.photoEffet === "nb" || opts.photoEffet === "teinte" ? opts.photoEffet : t.photoEffet

/**
 * L'ÉCRAN 16:9 (v530) : l'annonce est composée comme le carré — mêmes règles, mêmes
 * tailles relatives, même décor — puis posée dans l'écran. Avec une photo, elle la
 * laisse prendre toute la gauche, de bord à bord ; sans photo (ou en médaillon),
 * elle se tient au centre, entre deux marges à la couleur du fond du style (`ecran` pour en changer).
 * Tout ce qui se mesure en fraction de la largeur (abscisses, corps, traits,
 * arrondis) est remis à l'échelle du carré.
 */
function composerEnPaysage(t: Theme, usage: Usage, lignesListe: number | undefined, opts: OptionsDeDisposition): Element[] {
  const F = FORMATS.paysage, k = F.h / F.w
  const place = placesDePhoto(t).includes(opts.photoPlace as PlaceDePhoto) ? opts.photoPlace as PlaceDePhoto : t.photo
  const aCote = !!opts.photo && AVEC_PHOTO.includes(usage) && place !== "medaillon"
  const x0 = aCote ? 1 - k : (1 - k) / 2
  // LE VRAI DÉCOR D'ÉCRAN (v573) : le style dessine son décor sur l'écran entier ; la zone du texte lui est
  // donnée dans les mesures de l'écran. Ces éléments-là sont déjà à l'échelle : on ne les réduit pas.
  const natif = !aCote && !!t.decorEcran, natifs = new Set<string>()
  const tc: Theme = !natif ? t : { ...t, decor: (_f, c) => {
    const els = t.decor("paysage", { photo: c.photo, haut: c.haut, bas: c.bas, zone: { ...c.zone, x: x0 + c.zone.x * k, w: c.zone.w * k } })
    for (const e of els) natifs.add(e.id)
    return els
  } }
  // LE MENU À L'ÉCRAN (v579) : sans photo à côté, l'écran a de la largeur libre de part et d'autre de la colonne ;
  // un menu long s'y pose sur deux colonnes, et ses lignes s'écrivent plus gros.
  const poser = (debord: number) => composerTheme(tc, usage, "carre", lignesListe, aCote ? { ...opts, photo: false } : opts, debord)
  // LA LISTE GARDE LA MEILLEURE DES DEUX (v582, v584) : quatre lignes aux jours longs (« Du mardi au vendredi »)
  // s'écrivaient jusqu'à 20 % plus petit sur deux colonnes que dans le carré. Les deux sont composées ; les deux
  // colonnes restent si aucune ligne n'y perd et si le titre n'y laisse pas plus d'un dixième, sinon c'est le carré.
  const corps = (els: Element[], re: RegExp) => Math.min(Infinity, ...els.filter(e => re.test(e.id) && e.taille !== undefined).map(e => e.taille!))
  let pose = poser(aCote ? 0 : DEBORD_DU_MENU)
  if (!aCote && EN_LISTE.includes(usage)) {
    const large = pose
    natifs.clear()
    const etroit = poser(0)
    const perd = [/^h\d_heures$/, /^h\d_jours$/, /^p\d_nom$/, /^p\d_prix$/, /^l\d_titre$/, /^l\d_date$/, /^l\d_info$/].some(re => corps(large, re) < corps(etroit, re) * 0.999) || corps(large, /^(sur)?titre$/) < corps(etroit, /^(sur)?titre$/) * 0.9
    if (perd) pose = etroit
    else { natifs.clear(); pose = poser(DEBORD_DU_MENU) }
  }
  const carre0 = pose.map(e => natifs.has(e.id) ? e : ({
    ...e, x: x0 + e.x * k, w: e.w * k,
    ...(e.taille !== undefined ? { taille: e.taille * k } : {}),
    ...(e.epaisseur !== undefined ? { epaisseur: e.epaisseur * k } : {}),
    ...(e.rayon !== undefined ? { rayon: e.rayon * k } : {}),
  }))
  // H2 : l'écran en deux, s'il vaut mieux que l'écran d'avant (natif ou carré posé). Le menu et le programme ont leur
  // propre écran, en colonnes (v579, v588) : il écrit leurs lignes plus gros qu'un panneau de droite ne le peut.
  // Avec une photo (médaillon compris), l'écran garde sa composition d'avant, relue et bancée (v725).
  const enDeux = t.ecranEnDeux !== false && !aCote && opts.textes && !LISTES_EN_COLONNES.includes(usage) && !(opts.photo && AVEC_PHOTO.includes(usage)) ? enDeuxAuMieux(t, usage, lignesListe, opts, natif ? carre0 : [...carre0, ...margesDe(t, x0)]) : null
  if (enDeux) return enDeux
  const carre = carre0
  if (aCote) {
    const effet = effetDeLaPhoto(t, opts)
    // Posée APRÈS l'annonce : un décor qui déborde du carré s'arrête au bord de la photo, comme au bord du carré.
    return [...carre, { id: "photo", libelle: "Photo", genre: "photo", champ: "photo", siVide: "masquer", x: 0, y: 0, w: x0, h: 1, ...(effet ? { effet } : {}) }]
  }
  if (natif) return carre
  // Les marges viennent APRÈS : elles coupent net le décor qui déborde du carré.
  return [...carre, ...margesDe(t, x0)]
}

const LISTES_EN_COLONNES: readonly Usage[] = ["programme", "menu"]
const margesDe = (t: Theme, x0: number): Element[] => [0, 1 - x0].map((x, i) => ({ id: i ? "d_marge_d" : "d_marge_g", libelle: "Marge de l'écran", genre: "cadre" as const, x, y: 0, w: x0, h: 1, fond: t.ecran ?? "fond", decor: true, verrouille: true }))

/** H2 : ce que le titre doit gagner pour que l'écran passe en deux — il ne doit pas y perdre (v734 ; 1,15 avant). */
export const GAIN_DU_TITRE_EN_DEUX = 1.0
/** H2 : au-delà de ce gain, le titre en vaut la peine à lui seul ; en deçà, le panneau de droite doit être plein (VIDE_MAX_SANS_GAIN). */
export const GAIN_FRANC_EN_DEUX = 1.15
/** H2 : la part de l'écran donnée à la tête ; le carré du reste y tient à 99,6 % de sa taille. */
export const PART_DE_LA_TETE = 0.44
/** H2 inversé (v731) : la tête en carré sur 55 % de l'écran (à 97,8 % de sa largeur), le reste en post sur 45 % (à 100 %). */
export const PART_DE_LA_TETE_INVERSE = 0.55
/** H2 : aucun texte n'y perd plus de 3 % (l'étiquette du post de gauche, à 44 % de l'écran, en perd 2 : invisible à quelques mètres). */
export const TOLERANCE_EN_DEUX = 0.97
/** H2 : la tête seule peut grandir un quart plus loin qu'une annonce entière (le plafond d'échelle est fait pour un format plein). */
export const ECHELLE_DE_LA_TETE = 1.25
const TITRE_EN_DEUX = /^(titre|periode|citation|surtitre)$/

/**
 * L'ÉCRAN EN DEUX (H2, v724) : la tête de l'annonce — surtitre, titre, et pour une liste ce qui la présente — est
 * composée seule dans un post, posé à gauche sur 44 % de l'écran ; le reste (date, description, liste, signature)
 * dans un carré, à droite, à 99,6 % de sa taille : chaque partie a toute la hauteur pour elle, le titre grandit
 * sans rien pousser et le reste ne rapetisse pas. Le décor est celui du style, une fois par panneau.
 * Gardé seulement si aucun texte n'y est plus petit que dans l'écran d'avant et si le titre y gagne au moins 15 %.
 */
/** Le plus grand vide admis entre deux textes du panneau de droite, en part de la hauteur (v729). */
export const VIDE_MAX_EN_DEUX = 0.42
/**
 * v734 — QUAND LE TITRE N'Y GAGNE PAS 15 %, l'écran en deux vaut encore mieux que le carré posé entre deux marges vides
 * (l'écran entier sert, aucun texte n'y perd) — à condition que le panneau de droite soit plein : un avis n'y laissait
 * que « Camille · Avis Google » au-dessus d'un grand vide (revue du 24 déc.).
 */
export const VIDE_MAX_SANS_GAIN = 0.3
export const BLOCS_SANS_GAIN = 3
const SIGNATURE = /^(nom|signature|mention|instagram|adresse|reseaux)/

/**
 * L'ordre des essais (v734) : d'abord ce qui grandit franchement le titre (l'écran en deux, puis l'inversé), ensuite
 * l'écran en deux où le titre ne perd rien. L'inversé sans gain franc n'est pas essayé : sa signature y perd 20 %.
 */
function enDeuxAuMieux(t: Theme, usage: Usage, lignesListe: number | undefined, opts: OptionsDeDisposition, avant: Element[]): Element[] | null {
  return composerEnDeux(t, usage, lignesListe, opts, avant, false, GAIN_FRANC_EN_DEUX)
    ?? composerEnDeux(t, usage, lignesListe, opts, avant, true, GAIN_FRANC_EN_DEUX)
    ?? composerEnDeux(t, usage, lignesListe, opts, avant, false, GAIN_DU_TITRE_EN_DEUX)
}

function composerEnDeux(t: Theme, usage: Usage, lignesListe: number | undefined, opts: OptionsDeDisposition, avant: Element[], inverse = false, gainMin = GAIN_DU_TITRE_EN_DEUX): Element[] | null {
  const E = FORMATS.paysage
  // L'ÉCRAN INVERSÉ (v731) : un titre long (« Gagnez un dîner pour deux ») s'écrivait plus petit dans le post de
  // gauche, trop étroit, que dans le carré d'avant — 259 écrans sur 1 632 refusés pour cela. La tête prend alors le
  // carré, sur 55 % de l'écran, et le reste le post, sur 45 %. Mêmes juges que l'écran en deux ordinaire : ils n'en
  // laissent passer qu'une dizaine — ailleurs, la signature perdrait 20 % dans le post étroit (mesuré le 24 déc.).
  const P = inverse ? PART_DE_LA_TETE_INVERSE : PART_DE_LA_TETE
  const [fTete, fReste]: [FormatId, FormatId] = inverse ? ["carre", "post"] : ["post", "carre"]
  const tete = composerTheme(t, usage, fTete, lignesListe, { ...opts, partie: "titre" })
  const reste = composerTheme(t, usage, fReste, lignesListe, { ...opts, photo: false, partie: "reste" })
  // Le post tient dans 44 % de la largeur, le carré dans le reste ; tous deux vont du haut au bas de l'écran (le
  // post s'y étire de 2 %, le carré de 0,4 % : invisible), pour que leurs décors se rejoignent à la même hauteur.
  // Ce qui doit rester rond ou carré (pictogramme, macaron, disque) garde ses proportions, centré où il était.
  const panneau = (f: FormatId, x0: number, largeur: number) => ({ x0, sx: largeur, sy: 1, y0: 0, propre: (largeur * E.w * FORMATS[f].h) / FORMATS[f].w / E.h })
  const rond = (e: Element) => e.genre === "dessin" || (e.rayon !== undefined && e.rayon * 2 >= e.w - 1e-6)
  const poser = (els: Element[], p: ReturnType<typeof panneau>, suffixe: string, pris: Set<string>): Element[] => els.map(e => ({
    ...e, id: pris.has(e.id) ? `${e.id}${suffixe}` : e.id, x: p.x0 + e.x * p.sx, w: e.w * p.sx,
    ...(rond(e) ? { y: p.y0 + (e.y + e.h / 2) * p.sy - (e.h * p.propre) / 2, h: e.h * p.propre } : { y: p.y0 + e.y * p.sy, h: e.h * p.sy }),
    ...(e.taille !== undefined ? { taille: e.taille * p.sx } : {}),
    ...(e.epaisseur !== undefined ? { epaisseur: e.epaisseur * p.sx } : {}),
    ...(e.rayon !== undefined ? { rayon: e.rayon * p.sx } : {}),
  }))
  // Un motif du décor de gauche qui chevauche la couture (le soleil de Tropique, le disque de Vinyle, une lueur) n'est
  // pas coupé en deux : il s'efface, le panneau de droite porte le sien — l'écran se lit d'un seul tenant. Ce qui est
  // large (une bande, un cadre — mais pas une lueur en dégradé, qu'une coupe nette trahirait) reste, et le fond du panneau de droite le coupe net.
  const aCheval = (e: Element) => e.decor && e.genre !== "texte" && e.x < P - 0.002 && e.x + e.w > P + 0.002 && (!!e.degrade || e.w < P * 0.9)
  // UNE BANDE DE BORD À BORD (damier, frise, guirlande) se dessine à l'échelle de son panneau : le post, plus étroit,
  // la rapetisse, et les deux moitiés ne se raccordaient pas à la couture. Celle du panneau de droite est recopiée à
  // gauche, à la même échelle et à la même hauteur ; celles du post s'effacent (toutes : les lignes d'un cahier n'y sont pas aussi nombreuses).
  const bande = (e: Element) => !!e.decor && e.genre !== "texte" && e.x <= 0.01 && e.x + e.w >= 0.99 && e.h < 0.25
  // Une frise faite de motifs séparés (les losanges de Bavière, le damier de Diner, la guirlande de Guinguette) se
  // traite de même : une rangée de petits motifs au bord haut ou bas qui couvre presque toute la largeur du panneau.
  const rang = (e: Element, cote: "haut" | "bas") => !!e.decor && e.genre !== "texte" && e.w < 0.5 && (cote === "haut" ? e.y + e.h / 2 <= 0.18 : e.y + e.h / 2 >= 0.82)
  const frise = (cote: "haut" | "bas") => {
    // Deux motifs posés au même endroit (les étoiles doubles de Zellige) n'en font qu'un : sinon le pas mesuré valait 0.
    const m = reste.filter(e => rang(e, cote)).map(e => [Math.max(0, e.x), Math.min(1, e.x + e.w)] as const).sort((a, b) => a[0] - b[0])
      .filter((x, i, t) => !i || Math.abs(x[0] - t[i - 1][0]) > 1e-3 || Math.abs(x[1] - t[i - 1][1]) > 1e-3)
    let couvert = 0, fin = 0
    for (const [a, b] of m) { couvert += Math.max(0, b - Math.max(a, fin)); fin = Math.max(fin, b) }
    // Des rayures accolées à une bande de bord à bord (le vichy de Vichy : bandes en travers, rayures en long) sont le
    // même motif, même si elles ne couvrent que la moitié de la largeur : recopier l'une sans l'autre mêlait deux échelles.
    const rangs = reste.filter(e => rang(e, cote)), y0 = Math.min(...rangs.map(e => e.y)), y1 = Math.max(...rangs.map(e => e.y + e.h))
    const accolee = reste.some(e => bande(e) && e.y < y1 + 0.01 && e.y + e.h > y0 - 0.01)
    // Un damier (Snack) ne couvre que la moitié de son bord — un carreau, un vide — mais à pas constant : c'est une frise.
    const pas = m.slice(1).map((x, i) => x[0] - m[i][0])
    const reguliere = pas.length >= 4 && Math.max(...pas) - Math.min(...pas) < 0.005
    // Il peut laisser un vide d'un pas à un bout (les carreaux du haut et du bas alternent) : il reste une frise.
    const marge = reguliere ? pas[0] + 0.005 : 0
    return m.length >= 5 && (couvert >= 0.6 || accolee || reguliere) && (m[0]?.[0] ?? 1) <= 0.08 + marge && fin >= 0.92 - marge
  }
  const frises = (["haut", "bas"] as const).filter(frise)
  // DES RAYURES SUR TOUT LE FOND (Régence) : des bandes de haut en bas, au pas constant, d'un bord à l'autre. Le post,
  // plus étroit, les amincissait — elles ne se raccordaient pas (v725 refusait le style). Celles de droite sont recopiées.
  const verticale = (e: Element) => !!e.decor && e.genre !== "texte" && e.y <= 0.01 && e.h >= 0.98 && e.w < 0.2
  const rayures = (() => {
    const m = reste.filter(verticale).sort((a, b) => a.x - b.x)
    const pas = m.slice(1).map((e, i) => e.x - m[i].x)
    return m.length >= 5 && Math.max(...pas) - Math.min(...pas) < 0.005 && m[0].x <= pas[0] + 0.005 && m[m.length - 1].x + m[m.length - 1].w >= 0.92
  })()
  const aRecopier = (e: Element) => bande(e) || frises.some(c => rang(e, c)) || (rayures && verticale(e))
  const recopiable = reste.some(bande) || frises.length > 0 || rayures
  // UN FOND EN DÉGRADÉ (l'aube d'Aurore, la vignette de Velours) recommencé dans chaque panneau marquait la couture :
  // celui du panneau de droite s'étend à tout l'écran, sous tout le reste, et celui du post s'efface.
  const plein = (e: Element) => !!e.decor && !!e.degrade && e.x <= 0.01 && e.x + e.w >= 0.99 && e.y <= 0.01 && e.y + e.h >= 0.99
  const fondsDeDroite = reste.filter(plein)
  // Le filet qui borde une frise recopiée (sous le damier de Bistrot) se pose à la hauteur de son jumeau de droite :
  // resté à celle du post, il barrait les carreaux recopiés à l'échelle du carré (revue du 24 déc.).
  const jumeaux = new Map(reste.map(e => [e.id, e]))
  const aligne = (e: Element): Element => {
    const j = jumeaux.get(e.id)
    return recopiable && j && e.decor && e.genre === "trait" && (e.y + e.h / 2 <= 0.2 || e.y + e.h / 2 >= 0.8) ? { ...e, y: j.y, h: j.h } : e
  }
  const poses = poser(tete.filter(e => !(recopiable && aRecopier(e)) && !(fondsDeDroite.length && plein(e))).map(aligne), panneau(fTete, 0, P), "", new Set())
  // Ce qui s'efface emporte ce qu'il portait (les trous du fromage de Fromager restaient en l'air).
  const effaces = poses.filter(aCheval)
  const dans = (e: Element, b: Element) => e.decor && e.x + e.w / 2 >= b.x && e.x + e.w / 2 <= b.x + b.w && e.y + e.h / 2 >= b.y && e.y + e.h / 2 <= b.y + b.h && e.w * e.h < b.w * b.h
  const gauche0 = poses.filter(e => !aCheval(e) && !effaces.some(b => dans(e, b)))
  const idsRecopies = new Set(reste.filter(aRecopier).map(e => e.id))
  const droite0 = poser(reste, panneau(fReste, P, 1 - P), "_d", new Set(gauche0.map(e => e.id)))
  const fonds = droite0.filter((e, i) => plein(reste[i])).map(e => ({ ...e, x: 0, w: 1 }))
  const droite = droite0.filter((e, i) => !plein(reste[i]))
  // Recopiée autant de fois qu'il faut pour couvrir le panneau de gauche (deux fois quand il est le plus large).
  const fois = Math.ceil(P / (1 - P) - 1e-9)
  const recopies = droite0.filter((e, i) => idsRecopies.has(reste[i].id) && !plein(reste[i])).flatMap(e => Array.from({ length: fois }, (_, k) => ({ ...e, id: `${e.id.replace(/_d$/, "")}_g${k ? k + 1 : ""}`, x: e.x - (k + 1) * (1 - P) })))
  const gauche = gauche0
  // Le décor de gauche s'arrête à la couture : ce qui débordait du post (un disque, des cercles coupés au bord) serait
  // passé sous le texte de droite. Un fond plein ouvre le panneau de droite et le coupe net, comme le bord du post.
  const couture: Element = { id: "d_fond_d", libelle: "Fond du panneau de droite", genre: "cadre", x: P, y: 0, w: 1 - P, h: 1, fond: "fond", decor: true, verrouille: true }
  // Tout le décor sous tous les textes : un décor du panneau de droite qui déborde à gauche (les rayons de Quiz) passait
  // sur le titre, posé avant lui.
  // Sans rien qui passe la couture, pas de fond à poser : il cacherait le dégradé étendu.
  const deborde = gauche.some(e => e.decor && e.x + e.w > P + 0.002)
  // Une recopie prolonge le motif de droite : elle ne fait pas poser le fond de couture, qui tranchait le dernier pic de
  // Chalet ; elle reste SOUS le décor de gauche (posée par-dessus, la bande de Cassette cachait sa cassette).
  // UN ORNEMENT EN DOUBLE À LA COUTURE : l'étoile qui flanquait le titre dans le carré (Varsity) reste au bord gauche du
  // panneau de droite, contre celle du post — elle n'encadre plus rien, elle s'efface.
  // Un PETIT ornement seulement : les vagues de Marée ou de Plage, qui finissent et reprennent à la couture, restent.
  const pres = (e: Element, bord: number) => e.decor && e.genre === "dessin" && e.w < 0.06 && e.h < 0.1 && Math.abs(bord) < 0.07
  const orphelins = new Set(droite.filter(d => pres(d, d.x - P) && gauche.some(g => pres(g, P - g.x - g.w) && Math.abs(g.y + g.h / 2 - d.y - d.h / 2) < 0.05)).map(d => d.id))
  const sortie = [...fonds, ...recopies, ...gauche.filter(e => e.decor), ...(deborde && !fonds.length ? [couture] : []), ...droite.filter(e => e.decor && !orphelins.has(e.id)), ...gauche.filter(e => !e.decor), ...droite.filter(e => !e.decor)]
  // Le corps qui S'AFFICHE, pas celui qui est demandé : une étiquette longue, dans le panneau étroit de gauche, se
  // réduit au rendu pour tenir sur sa ligne (14 px au lieu de 20, mesuré). On compose donc les deux écrans pour de bon.
  const jeu = jeuChoisi(t.polices === "page" ? jeuDeLaPage(opts.police === "serif" ? "serif" : "sans") : t.polices, opts.policeTitre)
  const neutre = { nom: "", adresse: "", instagram: "", logo: "", photo: "", police: opts.police ?? "sans", couleurs: { fond: "#000000", surface: "#111111", texte: "#FFFFFF", primaire: "#FFFFFF", accent: "#FFFFFF", discret: "#FFFFFF" } } as unknown as Identite
  const corps = (els: Element[]) => new Map(composer("paysage", els, opts.textes ?? {}, neutre, {}, jeu).elements
    .filter(e => e.genre === "texte" && e.lignes.length).map(e => [e.id.replace(/_d$/, ""), corpsLu(e, E.h)] as const))
  const a = corps(avant), n = corps(sortie)
  // Un texte peut perdre 3 % — jamais au point de passer sous le plancher de lisibilité (H5), qu'il tenait avant.
  for (const [id, c] of a) {
    const v = n.get(id) ?? Infinity
    // Une ligne de liste (jour, heure, plat, prix, soirée d'un programme) ne perd RIEN (v725) : c'est la règle de la
    // meilleure des deux (v582) ; les colonnes du menu et du programme les écrivaient plus gros, elles restent.
    const tolerance = /^[hlp]\d_/.test(id) ? 0.999 : TOLERANCE_EN_DEUX
    if (v < c * tolerance || (v < PLANCHER_INFO - 0.5 && v < c * 0.999)) return null
  }
  const titre = [...a.keys()].find(id => TITRE_EN_DEUX.test(id) && id !== "surtitre") ?? [...a.keys()].find(id => TITRE_EN_DEUX.test(id))
  if (!titre || (n.get(titre) ?? 0) < (a.get(titre) ?? Infinity) * gainMin) return null
  // Sans son titre, le carré remonte ses textes : la description d'Affiche ou de Pop passait alors sur le disque ou
  // les points du coin (revue du 24 déc.). Le panneau de droite n'est que ce carré mis à l'échelle : on y compare les
  // textes posés sur un motif à ceux du carré entier. Un chevauchement voulu (le prix sur son macaron) y est déjà.
  const idsAnneaux = new Set<string>()
  const surUnMotif = (els: Element[]) => {
    const src = new Map(els.map(e => [e.id, e]))
    const s = composer(fReste, els, opts.textes ?? {}, neutre, {}, jeu, true)
    const aire = s.w * s.h
    const motifs = s.elements.filter(p => { const e = src.get(p.id); return !!e?.decor && e.genre !== "texte" && e.genre !== "trait" && !(rayures && verticale(e)) && (e.genre === "dessin" || e.genre === "pastille" || rond(e)) && p.w * p.h < aire * 0.12 })
    // Un GRAND DISQUE PLEIN (le quart de cercle de Pop, le soleil d'un coin) se juge à son cercle, pas à sa boîte :
    // « Fermé » des horaires de Pop mordait sur le disque magenta (revue du 24 déc.).
    const disques = s.elements.filter(p => { const e = src.get(p.id); return !!e?.decor && !!e.fond && !e.degrade && rond(e) && Math.abs(p.w - p.h) < 2 && p.w * p.h >= aire * 0.12 })
    // UN ANNEAU (cercle sans fond : les ondes de Relief) se juge à son trait : la boîte du texte l'enjambe.
    const anneaux = s.elements.filter(p => { const e = src.get(p.id); return !!e?.decor && !e.fond && e.genre === "cadre" && rond(e) && Math.abs(p.w - p.h) < 2 })
    const paires = new Set<string>()
    for (const p of s.elements) {
      if (p.genre !== "texte" || !p.lignes.length) continue
      const larg = Math.min(p.w, Math.max(...p.lignes.map(l => largeurDe(l, p.policeId, p.poids, p.taille, p.espacement))))
      const x0 = p.align === "left" ? p.x : p.align === "right" ? p.x + p.w - larg : p.x + (p.w - larg) / 2
      const hT = Math.min(p.h, hauteurDuTexte(p)), y0 = p.y + (p.h - hT) / 2
      for (const m of motifs) {
        const ix = Math.min(x0 + larg, m.x + m.w) - Math.max(x0, m.x), iy = Math.min(y0 + hT, m.y + m.h) - Math.max(y0, m.y)
        const dedans = x0 >= m.x - 2 && x0 + larg <= m.x + m.w + 2 && y0 >= m.y - 2 && y0 + hT <= m.y + m.h + 2
        if (ix > 2 && iy > 2 && !dedans) paires.add(`${p.id}|${m.id}`)
      }
      for (const d of disques) {
        const r = d.w / 2, cx = d.x + r, cy = d.y + r
        const px = Math.max(x0, Math.min(cx, x0 + larg)), py = Math.max(y0, Math.min(cy, y0 + hT))
        const coins = [[x0, y0], [x0 + larg, y0], [x0, y0 + hT], [x0 + larg, y0 + hT]]
        const dedans = coins.every(([x, y]) => Math.hypot(x - cx, y - cy) <= r + 2)
        if (Math.hypot(px - cx, py - cy) < r - 2 && !dedans) paires.add(`${p.id}|${d.id}`)
      }
      for (const d of anneaux) {
        const r = d.w / 2, cx = d.x + r, cy = d.y + r
        const px = Math.max(x0, Math.min(cx, x0 + larg)), py = Math.max(y0, Math.min(cy, y0 + hT))
        const loin = Math.max(...[[x0, y0], [x0 + larg, y0], [x0, y0 + hT], [x0 + larg, y0 + hT]].map(([x, y]) => Math.hypot(x - cx, y - cy)))
        if (Math.hypot(px - cx, py - cy) < r - 2 && loin > r + 2) { paires.add(`${p.id}|${d.id}`); idsAnneaux.add(d.id) }
      }
    }
    return paires
  }
  const voulus = surUnMotif(composerTheme(t, usage, fReste, lignesListe, { ...opts, photo: false }))
  const nouveaux = [...surUnMotif(reste)].filter(k => !voulus.has(k)).map(k => k.split("|")[1])
  // Un ANNEAU fin du décor (ceux du soleil de Tropique) qui passe sous un texte remonté s'efface du panneau de droite :
  // refuser l'écran en deux pour lui retirait tout le style. Un motif plein, lui, garde l'écran d'avant.
  if (nouveaux.some(id => !idsAnneaux.has(id))) return null
  const anneauxOtes = new Set(nouveaux)
  // Un panneau de droite creux : chez Gazette, Kraft, Directe, le carré sans son titre garde ses textes en haut
  // et sa signature en bas — entre les deux, jusqu'aux deux tiers de l'écran restaient vides (revue du 24 déc.).
  // Au-delà de VIDE_MAX_EN_DEUX de la hauteur entre deux textes, l'écran d'avant, équilibré, est gardé.
  const posee = composer(fReste, reste, opts.textes ?? {}, neutre, {}, jeu)
  const bandes = posee.elements.filter(p => p.genre === "texte" && p.lignes.length).map(p => { const h = hauteurDuTexte(p), y = p.y + (p.h - h) / 2; return [y / posee.h, (y + h) / posee.h] as const }).sort((x, y) => x[0] - y[0])
  let fin = bandes[0]?.[1] ?? 0
  const franc = (n.get(titre) ?? 0) >= (a.get(titre) ?? Infinity) * GAIN_FRANC_EN_DEUX
  const videMax = franc ? VIDE_MAX_EN_DEUX : VIDE_MAX_SANS_GAIN
  // Sans gain franc, le panneau de droite porte au moins trois informations (signature et mention à part) : l'avis
  // (« Camille », « Avis Google ») y laissait un panneau presque vide.
  if (!franc && posee.elements.filter(p => p.genre === "texte" && p.lignes.length && !SIGNATURE.test(p.id)).length < BLOCS_SANS_GAIN) return null
  for (const [a, b] of bandes.slice(1)) { if (a - fin > videMax) return null; fin = Math.max(fin, b) }
  const otes = new Set(droite0.filter((e, i) => anneauxOtes.has(reste[i].id)).map(e => e.id))
  return otes.size ? sortie.filter(e => !otes.has(e.id)) : sortie
}

export function composerTheme(t0: Theme, usage: Usage, format: FormatId, lignesListe: number | undefined, opts: OptionsDeDisposition = {}, debord = 0): Element[] {
  if (format === "paysage") return composerEnPaysage(t0, usage, lignesListe, opts)
  // Un style « aux couleurs de la page » en prend aussi la police : celle qui sera posée est celle qu'on mesure.
  // … et le titre peut prendre une autre voix du style (v526) : c'est avec elle qu'on mesure.
  const t = { ...t0, polices: jeuChoisi(t0.polices === "page" ? jeuDeLaPage(opts.police === "serif" ? "serif" : "sans") : t0.polices, opts.policeTitre) }
  const F = FORMATS[format]
  const W = F.w, H = F.h
  const { haut, bas } = utile(format)
  const rappel = format === "rappel"
  const libelleDe = (id: string) => LIBELLES_DE[usage]?.[id] ?? LIBELLES[id] ?? id
  const marge0 = (typeof t.marge === "function" ? t.marge(format) : t.marge) ?? { x: 0.1, y: 0.02 }
  // En story, la marge verticale écartait le texte d'un cadre arrêté aux bandeaux
  // d'Instagram. Le cadre va maintenant de bord à bord (v513) : les bandeaux font
  // déjà l'écart, la zone sûre est rendue entière au contenu.
  const marge = F.zoneHaut > 0 ? { x: marge0.x, y: Math.min(marge0.y, MARGE_Y_STORY) } : marge0
  const photo = !!opts.photo && !rappel && AVEC_PHOTO.includes(usage)
  // LE RAPPEL (v551) : « Ce soir » doit rester géant. La photo n'y prend donc aucune place : elle passe
  // en fond, sous un voile épais, dans les styles qui savent porter une photo plein cadre. Ailleurs, pas de photo.
  const fondDuRappel = rappel && !!opts.photo && AVEC_PHOTO.includes(usage) && placesDePhoto(t).includes("plein")
  const place: PlaceDePhoto = placesDePhoto(t).includes(opts.photoPlace as PlaceDePhoto) ? opts.photoPlace as PlaceDePhoto : t.photo
  const effetPhoto = effetDeLaPhoto(t, opts)
  const laPhoto = (o: { x: number; y: number; w: number; h: number; rayon?: number }): Element => ({ id: "photo", libelle: "Photo", genre: "photo", champ: "photo", siVide: "masquer", ...o, ...(effetPhoto ? { effet: effetPhoto } : {}) })
  const textes = opts.textes
  const rempli = (l: Ligne) => !textes || !l.champ || !!(textes[l.champ] ?? "").trim()
  const texteDe = (l: Ligne) => (l.champ ? textes?.[l.champ] ?? "Texte d'exemple" : l.texte ?? "")

  // La zone de contenu : marges du thème, bandeaux Instagram exclus.
  const reserve0 = typeof t.reserve === "function" ? t.reserve(format) : t.reserve
  // EN STORY, LE DÉCOR EST DÉJÀ SOUS LES BANDEAUX (v586) : il se dessine de bord à bord, dans les bandes qu'Instagram
  // recouvre. La place qu'un style lui réserve n'est retirée au texte que pour ce qui dépasse de ces bandes — le damier
  // de Diner y tient en entier, et le texte n'avait plus que 41 % de la hauteur.
  const cadre = F.zoneHaut > 0 && !t.reserveEnStory ? bornesDuCadre(format) : null
  const reserve = { haut: Math.max(0, (reserve0?.haut ?? 0) - (cadre ? haut - cadre.y0 : 0)), bas: Math.max(0, (reserve0?.bas ?? 0) - (cadre ? cadre.y1 - bas : 0)) }
  let zone: Boite = { x: marge.x, y: haut + marge.y + reserve.haut, w: 1 - 2 * marge.x, h: bas - haut - 2 * marge.y - reserve.haut - reserve.bas }
  const decor = t.decor(format, { photo: photo || fondDuRappel, zone, haut, bas, ...(F.zoneHaut > 0 ? { plein: bornesDuCadre(format) } : {}) })
  let vertical = t.vertical
  if (photo && place === "haut") {
    const ph = zone.h * (format === "post" ? 0.4 : 0.38)
    decor.push(laPhoto({ x: zone.x, y: zone.y, w: zone.w, h: ph, rayon: 0.012 }))
    zone = { ...zone, y: zone.y + ph + 0.025, h: zone.h - ph - 0.025 }
    vertical = "haut"
  }
  if (photo && place === "bord") {
    // DE BORD À BORD (v518) : la photo part du haut du format — sous l'interface d'Instagram
    // en story, elle n'y perd que du ciel — et se fond dans le fond avant le texte.
    const fin = zone.y + zone.h * (format === "post" ? 0.4 : 0.36)
    decor.unshift(
      laPhoto({ x: 0, y: 0, w: 1, h: fin }),
      { id: "d_fondu", libelle: "Fondu", genre: "cadre", x: 0, y: fin - 0.14, w: 1, h: 0.141, fond: "fond", degrade: { vers: "fond", angle: 180, deOpacite: 0, versOpacite: 1 }, decor: true, verrouille: true },
    )
    zone = { ...zone, y: fin + 0.015, h: zone.y + zone.h - fin - 0.015 }
    vertical = "haut"
  }
  if (photo && place === "plein") {
    decor.unshift(
      laPhoto({ x: 0, y: 0, w: 1, h: 1 }),
      { id: "d_voile", libelle: "Voile", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "fond", degrade: { vers: "fond", angle: 180, deOpacite: 0.05, versOpacite: 0.94 }, decor: true, verrouille: true },
    )
    zone = { ...zone, y: zone.y + zone.h * 0.4, h: zone.h * 0.6 }
    vertical = "bas"
  }
  if (fondDuRappel) decor.unshift(
    laPhoto({ x: 0, y: 0, w: 1, h: 1 }),
    { id: "d_voile", libelle: "Voile", genre: "cadre", x: 0, y: 0, w: 1, h: 1, fond: "fond", degrade: { vers: "fond", angle: 180, deOpacite: 0.76, versOpacite: 0.94 }, decor: true, verrouille: true },
  )

  const echelleTheme = t.echelle ?? 1
  const align = t.align
  const x = zone.x, w = zone.w

  // Le pied : QR de l'affiche (si demandé) ou signature et adresse.
  const qr = format === "a4" && !!opts.qr
  const fabriquerPied = (s: number): Bloc => {
    const els: ((y: number) => Element)[] = []
    let h = 0
    // Cahier §6 : le nom du commerce reste lisible sur un téléphone (≈ 10 px affichés), quel que soit le style
    // — même quand la composition entière se réduit (`s` < 1) pour tenir.
    const sig = format === "a4" ? t.textes.signature : { ...t.textes.signature, taille: Math.max(t.textes.signature.taille, NOM_MIN / s) }
    const nomChamp = format === "a4" ? "nom" : "signature"
    if (qr) {
      const cote = Math.max(QR_COTE_MIN.a4, 0.16)
      const coteH = (cote * W) / H
      const xT = x + cote + 0.04, wT = w - cote - 0.04
      const phrase = mesurer(textes?.qr_phrase ?? "Scannez pour retrouver notre page", t.textes.texte, t.polices, wT * W, t.textes.texte.taille * W * s, 3)
      // Le logo (v514) tient à gauche du nom, sur sa ligne : le QR garde toute sa place.
      const cL = opts.logo ? 0.07 : 0, hL = (cL * W) / H, decal = opts.logo ? cL + 0.02 : 0
      const nom = mesurer(textes?.nom ?? "Nom", sig, t.polices, (wT - decal) * W, sig.taille * W * s, 2)
      const rang = Math.max(nom.h / H, hL)
      const blocH = Math.max(coteH, phrase.h / H + rang + 0.012)
      const y0 = (blocH - phrase.h / H - rang - 0.012) / 2, yR = y0 + phrase.h / H + 0.012
      els.push(
        y => ({ id: "qr", libelle: "QR de votre page", genre: "qr", champ: "qr", siVide: "masquer", x, y: y + (blocH - coteH) / 2, w: cote, h: coteH, rayon: 0.006 }),
        y => ({ id: "qr_phrase", libelle: "Phrase du QR", genre: "texte", champ: "qr_phrase", siVide: "masquer", x: xT, y: y + y0, w: wT, h: (phrase.h / H) * 1.04, ...style(t.textes.texte, s), lignes: 3, align: "left" }),
        y => ({ id: "nom", libelle: "Nom du commerce", genre: "texte", champ: nomChamp, siVide: "masquer", x: xT + decal, y: y + yR + (rang - nom.h / H) / 2, w: wT - decal, h: (nom.h / H) * 1.04, ...style(sig, s), lignes: nom.lignes, align: "left" }),
      )
      if (opts.logo) els.push(y => ({ id: "logo", libelle: "Logo", genre: "photo", champ: "logo", siVide: "masquer", x: xT, y: y + yR + (rang - hL) / 2, w: cL, h: hL, rayon: cL / 2 }))
      h = blocH
    } else {
      // Deux lignes au plus : un nom long (« Le Comptoir des Amis de la Place… ») n'est plus coupé.
      const nom = mesurer(textes?.[nomChamp] ?? "Nom", sig, t.polices, w * W, sig.taille * W * s, 2)
      // Le logo du commerce (v514), au-dessus de son nom et aligné comme lui : un rond,
      // comme sur sa page. Absent s'il n'y en a pas — rien n'est dessiné à sa place.
      let dy = 0
      if (opts.logo) {
        const cote = COTE_DU_LOGO[format] ?? 0.12, hL = (cote * W) / H
        const xL = align === "left" ? x : x + (w - cote) / 2
        els.push(y => ({ id: "logo", libelle: "Logo", genre: "photo", champ: "logo", siVide: "masquer", x: xL, y, w: cote, h: hL, rayon: cote / 2 }))
        dy = hL + 0.012
      }
      els.push(y => ({ id: "nom", libelle: "Nom du commerce", genre: "texte", champ: nomChamp, siVide: "masquer", x, y: y + dy, w, h: (nom.h / H) * 1.04, ...style(sig, s), lignes: nom.lignes, align }))
      h = dy + (nom.h / H) * 1.04
      if (format === "a4" && (!textes || (textes.adresse ?? "").trim())) {
        const adr = mesurer(textes?.adresse ?? "Adresse", t.textes.discret, t.polices, w * W, t.textes.discret.taille * W * s * 0.9, 1)
        const y0 = h + 0.006
        els.push(y => ({ id: "adresse", libelle: "Adresse", genre: "texte", champ: "adresse", siVide: "masquer", x, y: y + y0, w, h: (adr.h / H) * 1.04, ...style(t.textes.discret, s * 0.9), lignes: 1, align }))
        h = y0 + (adr.h / H) * 1.04
      }
    }
    if (!textes || (textes.mention ?? "").trim()) {
      // La mention sanitaire : entière, et lisible à l'usage (≈ 9,5 px sur un écran de 360) ; l'A4 imprimé garde 0,022.
      const st = { ...t.textes.discret, taille: format === "a4" ? 0.022 : MENTION_TAILLE, majuscules: false, espacement: 0 }
      const m = mesurer(textes?.mention ?? "Mention", st, t.polices, w * W, st.taille * W, 2)
      const y0 = h + 0.008
      els.push(y => ({ id: "mention", libelle: "Mention sanitaire", genre: "texte", champ: "mention", siVide: "masquer", x, y: y + y0, w, h: (m.h / H) * 1.04, ...style(st, 1), lignes: 2, align }))
      h = y0 + (m.h / H) * 1.04
    }
    return { h, poser: y => els.map(f => f(y)) }
  }

  // Les lignes de texte du contenu (et la liste, pour un programme ou des horaires).
  const dansLOrdre = (ls: Ligne[]) => t.dateEnTete && usage === "soiree" && !rappel
    ? [...ls.filter(l => l.etiquette), ...ls.filter(l => l.role === "cle"), ...ls.filter(l => !l.etiquette && l.role !== "cle")]
    : ls
  // H2 : l'écran en deux compose la tête et le reste à part. Une liste reste avec le reste ; ses lignes d'en-tête vont à la tête.
  const partie = opts.partie
  const deTete = (l: Ligne) => EN_LISTE.includes(usage) || !!l.etiquette || l.role === "hero"
  const lignes = dansLOrdre((rappel ? RAPPEL : CONTENU[usage]).filter(rempli)).filter(l => !partie || (partie === "titre") === deTete(l))
  const mep = t.miseEnPage ?? "pile"
  const apres = (rappel || partie === "titre" ? [] : APRES_LISTE[usage] ?? []).filter(rempli)

  type Place = { x?: number; w?: number; align?: "left" | "center"; lignes?: number }
  // H5 : le plancher en cours (0 = aucun) et le plus petit corps d'information posé par la composition en cours.
  const plancherDuFormat = (PLANCHER_INFO * Math.min(W, H)) / 1080
  let plancherPx = 0, plusPetiteInfo = Infinity, plancherListes = false
  const auPlancher = (k: number, taillePlein: number) => (plancherPx > taillePlein * k ? plancherPx / taillePlein : k)
  function blocDeTexte(l: Ligne, s: number, elan = 1, o: Place = {}): Bloc {
    const x = o.x ?? zone.x, w = o.w ?? zone.w, align = o.align ?? t.align, nMax = o.lignes ?? l.lignes
    const st = t.textes[l.role]
    const k0 = s * echelleTheme * (l.echelle ?? 1) * (l.role === "hero" ? elan : 1)
    const k = l.role === "hero" ? k0 : auPlancher(k0, st.taille * W)
    const taille = st.taille * W * k
    if (l.role !== "hero") plusPetiteInfo = Math.min(plusPetiteInfo, taille)
    if (l.etiquette && t.etiquette.forme !== "texte") {
      const m = mesurer(texteDe(l), st, t.polices, w * W * 0.8, taille, 1)
      // La pastille épouse le texte MESURÉ, avec 0,8 corps d'air de chaque côté.
      const largeur = Math.min(w, (m.largeur + taille * 1.6) / W)
      const hBoite = (m.h + taille * 0.9) / H
      const gauche = align === "left" ? x : x + (w - largeur) / 2
      return {
        h: hBoite + (t.etiquette.forme === "filet" ? 0.012 : 0),
        poser: y => {
          const fondEtiquette: Element[] = t.etiquette.forme === "pastille"
            ? [{ id: "pastille", libelle: "Fond d'étiquette", genre: "pastille", x: gauche, y, w: largeur, h: hBoite, fond: t.etiquette.fond ?? "primaire", rayon: hBoite * (H / W) * 0.5, verrouille: true }]
            : t.etiquette.forme === "contour"
              ? [{ id: "pastille", libelle: "Contour d'étiquette", genre: "cadre", x: gauche, y, w: largeur, h: hBoite, bordure: t.etiquette.trait ?? "primaire", epaisseur: 0.003, rayon: hBoite * (H / W) * 0.5, verrouille: true }]
              : [{ id: "pastille", libelle: "Filet d'étiquette", genre: "trait", x: align === "left" ? x : x + (w - 0.12) / 2, y: y + hBoite + 0.004, w: 0.12, h: 0.003, fond: t.etiquette.trait ?? "primaire", verrouille: true }]
          return [...fondEtiquette, { id: l.id, libelle: "Petit titre au-dessus", genre: "texte", champ: l.champ, siVide: "masquer", x: gauche, y, w: largeur, h: hBoite, ...style(st, k), lignes: 1, align: "center" }]
        },
      }
    }
    const lie = l.champ ? { champ: l.champ, siVide: "masquer" as const } : { texte: l.texte }
    // LA DATE OU LE PRIX EN BLOC (v515) : la boîte épouse le texte mesuré.
    if (l.role === "cle" && t.cle && o.w === undefined) {
      const c = t.cle
      // LE MACARON (v517) : le texte doit tenir sur deux lignes dans le disque, à un corps qui se lit. Pas sur un menu (v587) : « Ce midi » n'est pas un prix.
      if (c.forme === "macaron" && usage !== "menu") {
        const p = POLICES[t.polices[st.police]]
        const D = 0.29 * W * Math.max(PLANCHER_DES_BLOCS, Math.min(1.3, s)), corps = D * 0.25
        const esp = (st.espacement ?? 0) * corps
        const r = ajuster(sansPictogrammes(texteDe(l)), D * 0.74, Infinity, corps, 2, t.polices[st.police], !!st.majuscules, esp, st.interligne ?? p.interligne, st.poids ?? 400)
        if (!r.deborde && r.taille >= D * 0.15) {
          const dents = c.dents ?? 0
          const ext = dents ? D / 0.8 : D, extF = ext / W, hF = ext / H, dF = D / W, dH = D / H
          const gauche = align === "left" ? x : x + (w - extF) / 2
          return {
            h: hF,
            poser: y => [
              ...(dents ? [{ id: "cle_dents", libelle: "Macaron", genre: "dessin" as const, dessin: `eclat:${dents}`, couleur: c.fond ?? "primaire" as Role, x: gauche, y, w: extF, h: hF, verrouille: true }] : []),
              // Le disque porte la couleur : c'est sur lui que la lisibilité du texte est jugée.
              { id: "cle_fond", libelle: "Fond du macaron", genre: "pastille", x: gauche + (extF - dF) / 2, y: y + (hF - dH) / 2, w: dF, h: dH, fond: c.fond ?? "primaire", rayon: dF / 2, verrouille: true },
              { id: l.id, libelle: libelleDe(l.id), genre: "texte", ...lie, x: gauche + (extF - dF * 0.74) / 2, y: y + (hF - dH * 0.5) / 2, w: dF * 0.74, h: dH * 0.5, ...style({ ...st, taille: corps / W, couleur: c.texte ?? st.couleur, lueur: undefined, ombre: undefined }, 1), lignes: 2, align: "center" },
            ],
          }
        }
      }
      const padX = taille * 0.6, padY = taille * 0.42
      const m = mesurer(texteDe(l), st, t.polices, w * W - 2 * padX, taille, nMax)
      // RÉDUIT POUR TENIR ENTRE SES MARGES, il est posé à ce corps : posé au corps demandé, le rendu le réajustait à
      // toute la boîte et il mordait sur le cadre (« Jusqu'à 60 personnes » de Terroir, écran en deux, revue du 24 déc.).
      // Jamais sous le plancher de lisibilité (H5) : là, il garde son corps et mange un peu de sa marge.
      const kc = m.taille < taille - 0.01 ? k * (Math.max(m.taille, Math.min(taille, plancherDuFormat + 0.5)) / taille) : k
      const largeur = c.large ? w : Math.min(w, (m.largeur + 2 * padX) / W)
      const hB = (m.h + 2 * padY) / H
      const gauche = align === "left" ? x : x + (w - largeur) / 2
      // Sur plusieurs lignes, une pilule devient une ellipse qui rogne les coins du texte : coins simplement adoucis.
      const rayon = c.pilule ? (m.lignes > 1 ? (taille * 0.6) / W : hB * (H / W) * 0.5) : 0.01
      // LA BANDE (v517) : de bord à bord, le texte reste dans les marges.
      if (c.forme === "bandeau") return {
        h: hB,
        poser: y => [
          { id: "cle_fond", libelle: "Bande de la date ou du prix", genre: "pastille", x: 0, y, w: 1, h: hB, fond: c.fond ?? "primaire", verrouille: true },
          { id: l.id, libelle: libelleDe(l.id), genre: "texte", ...lie, x, y, w, h: hB, ...style(c.texte ? { ...st, couleur: c.texte, lueur: undefined } : st, kc), lignes: nMax, align },
        ],
      }
      return {
        h: hB,
        poser: y => [
          c.forme !== "encadre"
            ? { id: "cle_fond", libelle: "Fond de la date ou du prix", genre: "pastille", x: gauche, y, w: largeur, h: hB, fond: c.fond ?? "primaire", rayon, verrouille: true }
            : { id: "cle_fond", libelle: "Cadre de la date ou du prix", genre: "cadre", x: gauche, y, w: largeur, h: hB, bordure: c.trait ?? "primaire", epaisseur: 0.003, rayon, verrouille: true },
          { id: l.id, libelle: libelleDe(l.id), genre: "texte", ...lie, x: gauche, y, w: largeur, h: hB, ...style(c.texte ? { ...st, couleur: c.texte, lueur: undefined } : st, kc), lignes: nMax, align: "center" },
        ],
      }
    }
    const m = mesurer(texteDe(l), st, t.polices, w * W, taille, nMax)
    const h = (m.h / H) * 1.04 + 0.5 / H
    // LE TITRE SUR SA BANDE (v515) : un aplat de bord à bord, le titre dedans.
    if (l.role === "hero" && t.bandeau && !(photo && place === "plein")) {
      const b = t.bandeau, padY = (m.taille * 0.32) / H, r = b.retrait ?? 0
      return {
        h: h + 2 * padY, corps: m.taille,
        poser: y => [
          { id: "bandeau", libelle: "Bande du titre", genre: "pastille", x: r, y, w: 1 - 2 * r, h: h + 2 * padY, fond: b.fond, verrouille: true },
          { id: l.id, libelle: libelleDe(l.id), genre: "texte", ...lie, x, y: y + padY, w, h, ...style({ ...st, couleur: b.texte, lueur: undefined, ombre: undefined }, k), lignes: nMax, align },
        ],
      }
    }
    return { h, corps: l.role === "hero" ? m.taille : undefined, poser: y => [{ id: l.id, libelle: libelleDe(l.id), genre: "texte", ...lie, x, y, w, h, ...style(st, k), lignes: nMax, align }] }
  }

  /** Soirée à date ferme : la tuile remplace la phrase de date (les faits `cal_*` sont vides sinon). */
  const tuile = (l: Ligne) => !!t.calendrier && (!t.calendrier.formats || t.calendrier.formats.includes(format)) && l.id === "date_phrase" && usage === "soiree" && !rappel && (!textes || !!(textes.cal_num ?? "").trim())

  /**
   * LA TUILE CALENDRIER (v517) : le mois sur une bande, le jour en grand, le jour de la
   * semaine dessous ; l'heure sous la tuile. Les quatre textes viennent des faits
   * (`cal_*`, `textesDesFaits`) : corriger la date corrige la tuile.
   */
  function blocCalendrier(s: number, o: Place = {}): Bloc {
    const c = t.calendrier ?? {}
    // Dans une colonne (v548), la tuile ne dépasse pas sa largeur et s'aligne comme elle.
    const x = o.x ?? zone.x, w = o.w ?? zone.w, align = o.align ?? t.align
    const u = Math.min(w, (o.w === undefined ? 0.25 : 0.19) * Math.max(PLANCHER_DES_BLOCS, Math.min(1.3, s))), uH = (u * W) / H
    const xT = align === "left" ? x : x + (w - u) / 2
    const heure = !textes || !!(textes.cal_heure ?? "").trim()
    const stH = t.textes.cle, kH = s * echelleTheme * 1.25
    const mH = heure ? mesurer(textes?.cal_heure ?? "21h", stH, t.polices, w * W, stH.taille * W * kH, 1) : null
    const hHeure = mH ? (mH.h / H) * 1.04 : 0, ecart = mH ? 0.012 : 0
    const T = (id: string, libelle: string, o: Partial<Element>): Element => ({ id, libelle, genre: "texte", champ: id, siVide: "masquer", x: xT + u * 0.05, w: u * 0.9, y: 0, h: 0, lignes: 1, align: "center", ...o })
    return {
      h: uH + ecart + hHeure,
      poser: y => [
        { id: "cal_fond", libelle: "Tuile du calendrier", genre: "pastille", x: xT, y, w: u, h: uH, fond: c.fond ?? "surface", bordure: c.bande ?? "primaire", epaisseur: 0.003, rayon: 0.008, verrouille: true },
        { id: "cal_bande", libelle: "Bande du mois", genre: "pastille", x: xT, y, w: u, h: uH * 0.27, fond: c.bande ?? "primaire", rayon: 0.008, verrouille: true },
        T("cal_mois", "Mois", { y, h: uH * 0.27, police: "corps", poids: 600, taille: u * 0.11, majuscules: true, espacement: 0.08, couleur: "fond" }),
        T("cal_num", "Jour du mois", { y: y + uH * 0.27, h: uH * 0.51, police: "titre", poids: t.textes.hero.poids ?? 400, taille: u * 0.42, couleur: "texte", interligne: 1 }),
        T("cal_jour", "Jour de la semaine", { y: y + uH * 0.77, h: uH * 0.2, police: "corps", poids: 600, taille: u * 0.095, majuscules: true, espacement: 0.1, couleur: "texte" }),
        ...(mH ? [{ id: "cal_heure", libelle: "Heure", genre: "texte" as const, champ: "cal_heure", siVide: "masquer" as const, x, y: y + uH + ecart, w, h: hHeure, ...style(stH, kH), lignes: 1, align }] : []),
      ],
    }
  }

  /** DEUX COLONNES (v515) : la date ou le prix à gauche, le texte à droite, un filet entre les deux. */
  function blocEnColonnes(cles: Ligne[], autres: Ligne[], s: number, g: number): Bloc {
    const wG = w * 0.36, gout = w * 0.07, xD = x + wG + gout, wD = w - wG - gout
    // Les colonnes ne suivent pas tout l'agrandissement : étroites, elles brideraient le titre.
    const sc = Math.min(s, ECHELLE_MAX_COLONNES)
    const pile = (ls: Ligne[], o: Place) => {
      const bs = ls.map(l => tuile(l) ? blocCalendrier(sc, o) : blocDeTexte(l, sc, 1, o))
      return { bs, h: bs.reduce((a, b, i) => a + b.h + (i ? g * 0.8 : 0), 0) }
    }
    const G = pile(cles, { x, w: wG, align: "left", lignes: 4 }), D = pile(autres, { x: xD, w: wD, align: "left" })
    const h = Math.max(G.h, D.h)
    const poser = (p: typeof G, y: number) => { const els: Element[] = []; for (const b of p.bs) { els.push(...b.poser(y)); y += b.h + g * 0.8 } return els }
    return {
      h,
      poser: y => [
        { id: "col_filet", libelle: "Filet des colonnes", genre: "trait", x: x + wG + gout / 2, y, w: 0.002, h, fond: t.separateur ?? t.textes.cle.couleur, opacite: 0.6, verrouille: true },
        ...poser(G, y), ...poser(D, y),
      ],
    }
  }

  function blocDeListe(s: number): Bloc | null {
    if (rappel || !EN_LISTE.includes(usage) || partie === "titre") return null
    const prog = usage === "programme"
    // LE MENU (v529) : le plat à gauche, son prix à droite — les lignes sont saisies, une ligne vide n'existe pas.
    const carte = usage === "menu"
    const max = prog ? PAR_ECRAN[format] ?? 4 : carte ? LIGNES_DE_MENU : 7
    const tete = (i: number) => (carte ? `p${i}_nom` : `h${i}_jours`)
    const tous = Array.from({ length: max }, (_, i) => i + 1)
    const remplis = textes ? tous.filter(i => (textes[tete(i)] ?? "").trim()) : tous
    const rangs = prog ? tous.slice(0, Math.max(1, Math.min(lignesListe ?? max, max))) : carte ? (remplis.length ? remplis : [1]) : tous.slice(0, Math.max(1, remplis.length))
    const n = rangs.length
    // DEUX COLONNES À L'ÉCRAN (v579) : la liste déborde du carré (des deux côtés, ou vers la droite pour un style
    // calé à gauche) ; chaque moitié du menu a sa colonne, les rangées restent alignées.
    // Les horaires (v581) y passent aussi : sept jours sur une colonne étroite s'écrivaient encore plus petit qu'un menu.
    // Sauf des plages doubles (« 11h30 – 14h30, 18h30 – 23h30 ») dans un style calé à gauche : la liste n'y déborde
    // que d'un côté, les jours y perdaient jusqu'à un cinquième de leur corps (mesuré sur six styles).
    const plageDouble = (txt: string) => txt.trim().length > 16
    // Le corps EXACT auquel un texte tient sur une ligne (v582) : une plage simple (« 9h30 – 19h ») ou un jour d'un
    // seul mot ne passe jamais à la ligne, et ne descend pas d'un cran entier pour un pixel de trop.
    const surUneLigne = (txt: string, st: StyleTexte, wPx: number, plein: number) => plein * Math.min(1, (wPx * 0.98) / Math.max(1, mesurer(txt, st, t.polices, 4 * W, plein, 1).largeur))
    const plagesDoubles = !carte && !prog && t.align === "left" && rangs.some(i => plageDouble(textes?.[`h${i}_heures`] ?? ""))
    const deux = !prog && debord > 0 && !t.menuEnColonne && !plagesDoubles && n >= MENU_EN_DEUX, gout = 0.06
    // LE PROGRAMME À L'ÉCRAN (v588) : les soirées côte à côte, une colonne chacune — la date, le nom dessous, l'heure.
    const cote = prog && debord > 0 && !t.menuEnColonne && n >= 2, etale = deux || cote, nc = cote ? n : 2
    const xL = etale && t.align !== "left" ? x - debord : x
    const wT = !etale ? w : t.align === "left" ? Math.min(w + 2 * debord, 1.24 - x) : w + 2 * debord
    const wL = etale ? (wT - gout * (nc - 1)) / nc : w
    const ids = rangs.map(i => prog ? { a: `l${i}_date`, b: `l${i}_titre`, c: `l${i}_info`, i } : carte ? { a: `p${i}_nom`, b: `p${i}_prix`, c: "", i } : { a: `h${i}_jours`, b: `h${i}_heures`, c: "", i })
    const enCorps = { ...t.textes.titre, police: "corps" as const, poids: 600 as const }
    const stCle = { ...t.textes.cle, majuscules: t.liste === "empile" ? true : t.textes.cle.majuscules, espacement: t.liste === "empile" ? 0.06 : t.textes.cle.espacement }
    const stA = carte ? enCorps : stCle
    const kPlat = opts.platLisible ? Math.max(0.6, t.textes.texte.taille / enCorps.taille) : 0.6 // v586, platLisible.ts
    // LE PRIX D'UN PLAT (v557) se lit comme le plat : dans la voix du style (celle de la date ou du prix), jamais plus petit que le nom.
    const stB = prog ? t.textes.titre : carte ? t.textes.cle : enCorps
    const stC = t.textes.discret
    let kA = s * echelleTheme * (prog ? (cote ? ELAN_DU_MENU : 1) * (t.liste === "empile" ? 0.62 : 0.72) : carte ? kPlat * (deux ? ELAN_DU_MENU : 1) : 0.78 * (deux ? ELAN_DU_MENU : 1))
    let kB = s * echelleTheme * (prog ? (cote ? ELAN_DU_MENU : 1) * 0.7 : carte ? kPlat * (deux ? ELAN_DU_MENU : 1) * Math.max(1, stA.taille / stB.taille) : 0.72 * (deux ? ELAN_DU_MENU : 1))
    const kC = auPlancher(s * echelleTheme * (cote ? HEURE_COTE_A_COTE : 0.8), stC.taille * W)
    plusPetiteInfo = Math.min(plusPetiteInfo, stC.taille * W * kC)
    const gapLigne = (prog ? 0.016 : 0.01) * s
    // Trois lignes au plus : au-delà, la tuile (plus haute qu'une ligne de texte) coûte 13 à 24 % au titre (mesuré, v549).
    const tuileDeLigne = !!t.calendrier?.lignes?.includes(format) && ids.length <= 3
    // Horaires : toujours deux colonnes (jours | heures), quel que soit le thème.
    // Sur deux colonnes, les horaires partagent la ligne d'après ce qu'ils disent : « Du lundi au vendredi | 9h – 19h »
    // donne la place aux jours, « Lundi | 11h30 – 14h30, 18h30 – 23h30 » aux heures (qui passent sur deux lignes).
    // Mesuré sur les vraies chasses : des jours en capitales espacées prennent plus de place que leur nombre de lettres.
    const partDesJours = (() => {
      if (!textes || !deux || carte) return 0.44
      const avant = coupes
      // Ce qui passera sur deux lignes ne demande qu'un peu plus de la moitié de sa largeur : des jours de trois mots
      // et plus (« Du mardi au vendredi »), une plage double. Une plage simple (« 9h30 – 19h ») tient sur UNE ligne (v582).
      const large = (cle: "a" | "b", st: StyleTexte, k: number) => Math.max(1, ...ids.map(i => {
        const txt = (textes[i[cle]] ?? "").trim(), plie = cle === "a" ? txt.split(/\s+/).length >= 3 : plageDouble(txt)
        return mesurer(txt, st, t.polices, 4 * W, st.taille * W * k, 1).largeur * (plie ? (cle === "a" ? 0.7 : 0.56) : 1)
      }))
      const lA = large("a", stA, kA), lB = large("b", stB, kB)
      coupes = avant
      return Math.max(0.3, Math.min(0.62, (lA + 0.02 * W) / (lA + 0.02 * W + lB)))
    })()
    // LE PRIX GARDE SA PLACE (v584) : sur deux colonnes, un cinquième de la ligne ne suffisait pas à « 14,50 € » dans la
    // voix du style — il s'écrivait jusqu'à 45 % plus petit que dans le carré. La colonne des prix prend la largeur
    // du plus long, mesurée ; les noms ont le reste (trois lignes au plus).
    const partDesPlats = (() => {
      if (!textes || !deux || !carte) return 0.8
      const avant = coupes
      const lB = Math.max(1, ...ids.map(i => mesurer((textes[i.b] ?? "").trim(), stB, t.polices, 4 * W, stB.taille * W * kB, 1).largeur))
      coupes = avant
      return Math.max(PART_MIN_DES_PLATS, Math.min(0.86, 1 - (lB * 1.04) / (wL * W)))
    })()
    const colA = deux ? (carte ? partDesPlats : partDesJours) : carte ? 0.72 : !prog ? 0.46 : t.liste === "colonnes" ? 0.3 : 1
    // Pictogrammes de ligne : TOUT OU RIEN (propriétaire, 18 déc.). Une seule ligne reconnue qui ne peut pas
    // recevoir le sien, et aucune ligne de l'écran n'en porte — pas de lignes inégales.
    let pictosPermis = true
    // Tous les prix d'un menu au même corps : celui du plus long (« 14,50 € »), sans descendre sous l'ancien.
    if (carte) {
      const avant = coupes, plein = stB.taille * W * kB, wPrix = (wL - wL * colA) * W
      const tenu = Math.min(...ids.map(({ b }) => mesurer(textes?.[b] ?? "12 €", stB, t.polices, wPrix, plein, 1).taille))
      coupes = avant
      kB = Math.max(s * echelleTheme * kPlat * (deux ? ELAN_DU_MENU : 1), kB * Math.min(1, tenu / plein))
    }
    // Sur deux colonnes, toutes les heures au même corps : celui de la plage la plus longue (« 11h30 – 14h30, 18h30 – 23h30 »).
    // Sur une colonne aussi (v585) quand une plage simple ne tiendrait pas sur sa ligne : « 9h30 – 19h » se coupait en
    // story chez Barbier. Toutes les heures prennent alors le corps auquel elle tient.
    if (!carte && !prog && (deux || !!textes && ids.some(({ b }) => !plageDouble(textes[b] ?? "") && surUneLigne(textes[b] ?? "", stB, (wL - wL * colA) * W, stB.taille * W * kB) < stB.taille * W * kB))) {
      const avant = coupes, plein = stB.taille * W * kB, wHeures = (wL - wL * colA) * W
      const tenu = Math.min(...ids.map(({ b }) => { const txt = textes?.[b] ?? "8h – 20h"; return plageDouble(txt) ? mesurer(txt, stB, t.polices, wHeures, plein, 2).taille : surUneLigne(txt, stB, wHeures, plein) }))
      coupes = avant
      kB *= Math.min(1, tenu / plein)
    }
    // Sur deux colonnes, tous les plats au même corps : celui du nom le plus long, pour que les deux colonnes se répondent.
    if (deux) {
      const avant = coupes, plein = stA.taille * W * kA, wNom = (wL * colA - 0.02) * W
      const tenu = Math.min(...ids.map(({ a }) => { const txt = (textes?.[a] ?? "Plat du jour").trim(); return !carte && !/\s/.test(txt) ? surUneLigne(txt, stA, wNom, plein) : mesurer(txt, stA, t.polices, wNom, plein, deux ? LIGNES_DU_PLAT : 2, carte ? PLAT_TRONQUE : undefined).taille }))
      coupes = avant
      kA *= Math.min(1, tenu / plein)
    }
    // Côte à côte, toutes les dates au même corps et tous les noms au même corps : celui du plus long, les colonnes se répondent.
    if (cote) {
      const avant = coupes, tenu = (cle: "a" | "b", st: StyleTexte, k: number, l: number) => Math.min(1, ...ids.map(i => mesurer(textes?.[i[cle]] ?? "Sam. 12 déc.", st, t.polices, wL * W, st.taille * W * k, l).taille / (st.taille * W * k)))
      kA *= tenu("a", stA, kA, 1); kB *= tenu("b", stB, kB, LIGNES_DU_PLAT); coupes = avant
    }
    // H5 : les colonnes (dates, jours, plats, heures, prix) montent aussi au plancher, d'un même pas — des corps
    // égaux restent égaux. Une passe à part : si elle coupe un texte ou coûte trop au titre, les infos seules montent.
    if (plancherListes) { kA = auPlancher(kA, stA.taille * W); kB = auPlancher(kB, stB.taille * W) }
    plusPetiteInfo = Math.min(plusPetiteInfo, stA.taille * W * kA, stB.taille * W * kB)
    // H1 : côte à côte, les heures se posent toutes à la même hauteur — sous le nom le plus haut de la rangée, pas
    // sous le sien : un nom sur trois lignes ne fait plus descendre son heure plus bas que celles des autres colonnes.
    // Mesure d'essai (déjà faite ligne à ligne plus bas) : elle ne compte pas comme une coupe de plus.
    const avantRangee = coupes
    const hauteurDesNoms = cote ? Math.max(...ids.map(({ b }) => (mesurer(textes?.[b] ?? "Nom de la soirée", stB, t.polices, wL * W, stB.taille * W * kB, LIGNES_DU_PLAT).h / H) * 1.04 + 0.004)) : 0
    coupes = avantRangee
    const lignesPosees: { h: number; poser: (y: number, x0?: number) => Element[] }[] = ids.map(({ a, b, c, i }) => {
      // La largeur d'une ligne : celle de sa colonne quand le menu en a deux.
      const w = wL
      const tA = textes?.[a] ?? "Ven. 12 déc.", tB = textes?.[b] ?? "Nom de la soirée", tC = c ? textes?.[c] ?? "" : ""
      const libA = prog ? `Soirée ${i} — date` : carte ? `Ligne ${i} — plat` : `Ligne ${i} — jours`, libB = prog ? `Soirée ${i} — nom` : carte ? `Ligne ${i} — prix` : `Ligne ${i} — heures`
      if (cote) {
        const al = t.align === "left" ? "left" as const : "center" as const, stH = { ...stC, couleur: t.textes.cle.couleur, poids: 600 as const }
        const mA = mesurer(tA, stA, t.polices, w * W, stA.taille * W * kA, 1), mB = mesurer(tB, stB, t.polices, w * W, stB.taille * W * kB, LIGNES_DU_PLAT)
        const hA = (mA.h / H) * 1.04 + 0.006, hB = (mB.h / H) * 1.04 + 0.004, hC = (mesurer(tC || "21h", stH, t.polices, w * W, stH.taille * W * kC, 1).h / H) * 1.04
        const hN = Math.max(hB, hauteurDesNoms)
        return { h: hA + hN + hC, poser: (y, xc = xL) => [
          { id: a, libelle: libA, genre: "texte", champ: a, siVide: "masquer", x: xc, y, w, h: hA, ...style(stA, kA), lignes: 1, align: al },
          { id: b, libelle: libB, genre: "texte", champ: b, siVide: "masquer", x: xc, y: y + hA, w, h: hB, ...style(stB, kB), lignes: LIGNES_DU_PLAT, align: al },
          { id: c, libelle: `Soirée ${i} — heure`, genre: "texte", champ: c, siVide: "masquer", x: xc, y: y + hA + hN, w, h: hC, ...style(stH, kC), lignes: 1, align: al },
        ] }
      }
      if (t.liste === "colonnes" || !prog) {
        const wA = w * colA - 0.02, wB = w - w * colA
        // Sur deux colonnes, les noms ont déjà le même corps (celui que le plus long tient, au plus 15 % sous les
        // autres) : celui qui ne tient pas s'y coupe, il ne rétrécit pas une seconde fois.
        const mA = mesurer(tA, stA, t.polices, wA * W, stA.taille * W * kA, deux ? LIGNES_DU_PLAT : 2, carte ? (deux ? 1 : PLAT_TRONQUE) : undefined)
        const mB = mesurer(tB, stB, t.polices, wB * W, stB.taille * W * kB, 2)
        const mC = c && (!textes || tC.trim()) ? mesurer(tC || "21h", stC, t.polices, wB * W, stC.taille * W * kC, 1) : null
        const hB = (mB.h + (mC?.h ?? 0)) / H
        // LA PETITE TUILE (v549) : dans un programme, la date de la ligne devient une tuile — le jour
        // de la semaine sur la bande, le quantième en grand, le mois dessous. Une date illisible reste un texte.
        if (prog && tuileDeLigne && (!textes || (textes[`l${i}_num`] ?? "").trim())) {
          const cal = t.calendrier ?? {}
          // Petite, pour ne rien prendre au titre ; le nom de la soirée récupère la largeur qu'elle libère.
          const u = Math.min(wA, 0.11 * Math.max(PLANCHER_DES_BLOCS, Math.min(1.3, s))), uH = (u * W) / H
          const xB = x + u + 0.035, wT = w - u - 0.035
          const mB = mesurer(tB, stB, t.polices, wT * W, stB.taille * W * kB, 2)
          const hB = (mB.h + (mC?.h ?? 0)) / H
          const h = Math.max(uH, hB * 1.04), dB = (h - hB * 1.04) / 2, dT = (h - uH) / 2
          const T = (suffixe: string, libelle: string, o: Partial<Element>): Element => ({ id: `l${i}_${suffixe}`, libelle: `Soirée ${i} — ${libelle}`, genre: "texte", champ: `l${i}_${suffixe}`, siVide: "masquer", x: x + u * 0.05, w: u * 0.9, y: 0, h: 0, lignes: 1, align: "center", ...o })
          return {
            h, poser: y => [
              { id: `l${i}_tuile`, libelle: `Soirée ${i} — tuile`, genre: "pastille", x, y: y + dT, w: u, h: uH, fond: cal.fond ?? "surface", bordure: cal.bande ?? "primaire", epaisseur: 0.003, rayon: 0.006, verrouille: true },
              { id: `l${i}_bande`, libelle: `Soirée ${i} — bande`, genre: "pastille", x, y: y + dT, w: u, h: uH * 0.3, fond: cal.bande ?? "primaire", rayon: 0.006, verrouille: true },
              T("sem", "jour de la semaine", { y: y + dT, h: uH * 0.3, police: "corps", poids: 600, taille: u * 0.18, majuscules: true, espacement: 0.06, couleur: "fond" }),
              T("num", "jour du mois", { y: y + dT + uH * 0.3, h: uH * 0.44, police: "titre", poids: t.textes.hero.poids ?? 400, taille: u * 0.42, couleur: "texte", interligne: 1 }),
              T("mois", "mois", { y: y + dT + uH * 0.74, h: uH * 0.22, police: "corps", poids: 600, taille: u * 0.18, couleur: "texte" }),
              { id: b, libelle: libB, genre: "texte", champ: b, siVide: "masquer", x: xB, y: y + dB, w: wT, h: (mB.h / H) * 1.04, ...style(stB, kB), lignes: 2, align: "left" },
              ...(c ? [{ id: c, libelle: `Soirée ${i} — heure`, genre: "texte" as const, champ: c, siVide: "masquer" as const, x: xB, y: y + dB + (mB.h / H) * 1.04, w: wT, h: ((mC?.h ?? stC.taille * W * kC) / H) * 1.04, ...style(stC, kC), lignes: 1, align: "left" as const }] : []),
            ],
          }
        }
        const h = Math.max(mA.h / H, hB) * 1.04
        // LE PICTOGRAMME D'UNE LIGNE (v550) : au bout de la ligne, d'après le nom de la soirée (concert, karaoké, match…).
        // Posé seulement si le nom garde sa taille et ses lignes dans la largeur qui reste : il ne coûte rien, ou il n'est pas là.
        const pL = prog && t.picto ? (textes ? pictoDeLigne(tB) : "note") : null
        // Même côté sur toutes les lignes : il suit le corps du nom, pas la hauteur de la ligne.
        const cP = Math.min(0.075, stB.taille * kB * 1.45), wP = wB - cP - 0.02
        // Mesure d'essai : elle ne doit pas compter comme une coupe de la composition.
        const avantEssai = coupes
        const mP = pL ? mesurer(tB, stB, t.polices, wP * W, stB.taille * W * kB, 2) : null
        coupes = avantEssai
        const tient = pL && mP && mP.h <= mB.h && mP.taille >= mB.taille && (cP * W) / H <= h ? pL : null
        if (pL && !tient) pictosPermis = false
        return {
          h, poser: (y, x0) => { const x = x0 ?? xL; const picto = pictosPermis ? tient : null; return [
            { id: a, libelle: libA, genre: "texte", champ: a, siVide: "masquer", x, y, w: wA, h: (mA.h / H) * 1.04, ...style(stA, kA), lignes: deux ? LIGNES_DU_PLAT : 2, align: "left", ...(carte ? { reductionMin: deux ? 1 : PLAT_TRONQUE } : {}) },
            { id: b, libelle: libB, genre: "texte", champ: b, siVide: "masquer", x: x + w * colA, y, w: picto ? wP : wB, h: (mB.h / H) * 1.04, ...style(stB, kB), lignes: 2, align: prog ? "left" : "right" },
            ...(picto ? [{ id: `l${i}_picto`, libelle: `Soirée ${i} — pictogramme`, genre: "dessin" as const, dessin: `picto:${picto}`, couleur: t.picto!.couleur, x: x + w - cP, y: y + (h - (cP * W) / H) / 2, w: cP, h: (cP * W) / H }] : []),
            ...(c ? [{ id: c, libelle: `Soirée ${i} — heure`, genre: "texte" as const, champ: c, siVide: "masquer" as const, x: x + w * colA, y: y + (mB.h / H) * 1.04, w: wB, h: ((mC?.h ?? stC.taille * W * kC) / H) * 1.04, ...style(stC, kC), lignes: 1, align: "left" as const }] : []),
          ] },
        }
      }
      // Empilé : la date en petites capitales au-dessus, le nom dessous, l'heure à droite.
      const wB = w * 0.72, wC = w * 0.26
      const mA = mesurer(tA, stA, t.polices, w * W, stA.taille * W * kA, 1)
      const mB = mesurer(tB, stB, t.polices, wB * W, stB.taille * W * kB, 2)
      const h = (mA.h + mB.h) / H * 1.04 + 0.004
      const yB = (mA.h / H) * 1.04 + 0.004
      return {
        h, poser: y => [
          { id: a, libelle: libA, genre: "texte", champ: a, siVide: "masquer", x, y, w, h: (mA.h / H) * 1.04, ...style(stA, kA), lignes: 1, align: "left" },
          { id: b, libelle: libB, genre: "texte", champ: b, siVide: "masquer", x, y: y + yB, w: wB, h: (mB.h / H) * 1.04, ...style(stB, kB), lignes: 2, align: "left" },
          { id: c, libelle: `Soirée ${i} — heure`, genre: "texte", champ: c, siVide: "masquer", x: x + w - wC, y: y + yB, w: wC, h: (mB.h / H) * 1.04, ...style({ ...stC, couleur: t.textes.cle.couleur, poids: 600 }, kC), lignes: 2, align: "right" },
        ],
      }
    })
    if (etale) {
      // La première moitié à gauche, la suite à droite ; une rangée a la hauteur de sa ligne la plus haute.
      const m = Math.ceil(n / nc), xs = Array.from({ length: nc }, (_, k) => xL + k * (wL + gout))
      const hs = Array.from({ length: m }, (_, r) => Math.max(lignesPosees[r].h, lignesPosees[r + m]?.h ?? 0))
      return {
        h: hs.reduce((a, h) => a + h, 0) + gapLigne * (m - 1),
        poser: y0 => {
          const els: Element[] = []
          let y = y0
          hs.forEach((h, r) => {
            for (const k of xs.keys()) {
              const j = r + k * m
              if (j >= n) continue
              els.push(...lignesPosees[j].poser(y, xs[k]))
              if (t.separateur && !cote && j + 1 < (k ? n : m)) els.push({ id: `sep${j + 1}`, libelle: "Séparateur", genre: "trait", x: xs[k], y: y + h + gapLigne / 2, w: wL, h: 0.0015, fond: t.separateur, opacite: 0.5, verrouille: true })
            }
            y += h + gapLigne
          })
          return els
        },
      }
    }
    const total = lignesPosees.reduce((a, l) => a + l.h, 0) + gapLigne * (n - 1)
    return {
      h: total,
      poser: y0 => {
        const els: Element[] = []
        let y = y0
        lignesPosees.forEach((l, i) => {
          els.push(...l.poser(y))
          y += l.h
          if (i < n - 1) {
            if (t.separateur) els.push({ id: `sep${i + 1}`, libelle: "Séparateur", genre: "trait", x, y: y + gapLigne / 2, w, h: 0.0015, fond: t.separateur, opacite: 0.5, verrouille: true })
            y += gapLigne
          }
        })
        return els
      },
    }
  }

  // Taille : la composition s'AJUSTE à la zone. Trop longue, elle se réduit ;
  // trop courte, elle s'agrandit (jusqu'à remplir `remplissage` de la hauteur
  // libre) : une affiche ne flotte pas au milieu du vide.
  const construire = (s: number, elan = 1) => {
    coupes = 0
    plusPetiteInfo = Infinity
    const g = 0.022 * Math.max(0.6, Math.min(1.3, s))
    const b: { b: Bloc; gap: number; apresHero: boolean }[] = []
    // LE PICTOGRAMME (v516) : au-dessus de tout, aligné comme le texte. Il suit l'échelle sans s'emballer.
    // LE MÉDAILLON (v518) : la photo dans un disque cerclé, en tête de l'annonce.
    if (photo && place === "medaillon" && partie !== "reste") {
      const d = 0.36 * Math.max(PLANCHER_DES_BLOCS, Math.min(1.25, s)), hD = (d * W) / H, a = 0.012, aH = (a * W) / H
      const xD = t.align === "left" ? x : x + (w - d) / 2
      b.push({ b: { h: hD, poser: y => [
        { id: "d_cercle", libelle: "Cercle de la photo", genre: "cadre", x: xD, y, w: d, h: hD, bordure: t.textes.cle.couleur, epaisseur: 0.003, rayon: d / 2, verrouille: true },
        laPhoto({ x: xD + a, y: y + aH, w: d - 2 * a, h: hD - 2 * aH, rayon: (d - 2 * a) / 2 }),
      ] }, gap: g * 1.1, apresHero: false })
    }
    if (t.picto && !photo && partie !== "reste") {
      const cote = (t.picto.cote ?? 0.11) * Math.max(PLANCHER_DES_BLOCS, Math.min(1.5, s)), hP = (cote * W) / H
      const xP = t.align === "left" ? x : x + (w - cote) / 2
      const p = t.picto
      b.push({ b: { h: hP, poser: y => [{ id: "picto", libelle: "Pictogramme", genre: "dessin", dessin: `picto:${pictoPour(usage, textes)}`, couleur: p.couleur, x: xP, y, w: cote, h: hP }] }, gap: g * 0.9, apresHero: false })
    }
    const iH = lignes.findIndex(l => l.role === "hero")
    const suite = lignes.slice(iH + 1)
    const cles = suite.filter(l => l.role === "cle"), autres = suite.filter(l => l.role !== "cle")
    // H2 : le reste d'un écran en deux n'a pas de titre ; ses colonnes (la date à gauche, le texte à droite) restent.
    const colonnes = mep === "colonnes" && !rappel && !EN_LISTE.includes(usage) && (iH >= 0 || partie === "reste") && cles.length > 0 && autres.length > 0
    for (const l of colonnes ? lignes.slice(0, iH + 1) : lignes) b.push({ b: tuile(l) ? blocCalendrier(s) : blocDeTexte(l, s, elan), gap: l.etiquette ? g * 0.9 : l.role === "hero" ? g * 1.25 : g, apresHero: l.role === "hero" })
    if (colonnes) b.push({ b: blocEnColonnes(cles, autres, s, g), gap: g, apresHero: false })
    const liste = blocDeListe(s)
    if (liste) b.push({ b: liste, gap: g * 1.2, apresHero: false })
    for (const l of apres) b.push({ b: blocDeTexte(l, s), gap: g, apresHero: false })
    const p: Bloc = partie === "titre" ? { h: 0, poser: () => [] } : fabriquerPied(Math.max(0.7, Math.min(1.2, s)))
    const besoin = b.reduce((a, x, i) => a + x.b.h + (i < b.length - 1 ? x.gap : 0), 0) + (t.filet ? 0.012 : 0)
    return { blocs: b, pied: p, besoin, dispo: zone.h - p.h - 0.03, coupe: coupes > 0, titre: b.reduce((a, x) => a + (x.b.corps ?? 0), 0), petite: plusPetiteInfo }
  }
  // En story, le cadre va de bord à bord (v513) : la zone sûre n'a plus à garder
  // d'air pour lui, le contenu peut la remplir — c'est là que les titres grandissent.
  const story = F.zoneHaut > 0
  // Écartée, la composition garde du vide entre sa tête et son pied : c'est lui qui fait l'affiche.
  const cible = mep === "ecarte" ? Math.max(REMPLISSAGE_ECARTE, story ? t.remplissageStory ?? 0 : 0) : story ? Math.max(t.remplissage ?? 0.8, REMPLISSAGE_STORY) : t.remplissage ?? 0.8
  // H5 : la composition est résolue sans plancher, puis — si une information y passe dessous — avec ; la meilleure des deux.
  const resoudre = () => {
  let s = 1
  let c = construire(1)
  if (c.besoin > c.dispo || c.coupe) {
    // Le carré (v530) est court : une annonce dense y descend un cran plus bas que sur un format en hauteur.
    const plancher = H <= W ? 0.36 : 0.45
    for (let tour = 0; tour < (H <= W ? 11 : 8) && (c.besoin > c.dispo || c.coupe) && s >= plancher; tour++) {
      s *= c.besoin > c.dispo ? Math.max(0.7, Math.min(0.96, (c.dispo / c.besoin) ** 0.9)) : 0.9
      c = construire(s)
    }
  } else {
    // Recherche de l'échelle la plus grande qui tient dans la part visée.
    // H2 : la tête seule d'un écran en deux a toute la hauteur pour elle — l'étiquette peut y grandir avec le titre.
    let bas = 1, haut = story ? ECHELLE_MAX_STORY : partie === "titre" ? ECHELLE_MAX * ECHELLE_DE_LA_TETE : ECHELLE_MAX
    for (let tour = 0; tour < 7; tour++) {
      const m = (bas + haut) / 2
      const e = construire(m)
      if (e.besoin <= e.dispo * cible && !e.coupe) bas = m
      else haut = m
    }
    s = bas
    c = construire(s)
    // L'ÉLAN DU TITRE (v514) : la hauteur encore libre va au titre seul. Les textes
    // secondaires gardent leur taille ; le titre prend celle que la largeur lui
    // laisse — quitte à passer sur une ligne de plus, s'il en sort plus gros.
    for (let elan = 1.08; elan <= ELAN_MAX + 0.001; elan += 0.08) {
      const e = construire(s, elan)
      if (e.besoin <= e.dispo * cible && !e.coupe && e.titre > c.titre * 1.02) c = e
    }
  }
  return { c, tient: c.besoin <= c.dispo + 1e-9 && !c.coupe }
  }
  const sans = resoudre()
  let c = sans.c
  if (!opts.sansPlancher && sans.c.petite < plancherDuFormat - 0.5) {
    plancherPx = plancherDuFormat
    // D'abord tout au plancher, listes comprises ; sinon les informations seules ; sinon rien.
    for (const listes of [true, false]) {
      plancherListes = listes
      const avec = resoudre()
      if (avec.tient && avec.c.titre >= sans.c.titre * (1 - PERTE_DU_TITRE_MAX)) { c = avec.c; break }
    }
    plancherPx = 0; plancherListes = false
  }
  const { blocs, pied, dispo } = c

  const filet = t.bandeau ? undefined : t.filet
  const filetH = t.filet ? 0.012 : 0
  const contenuH = blocs.reduce((a, x, i) => a + x.b.h + (i < blocs.length - 1 ? x.gap : 0), 0) + filetH
  // ÉCARTÉE (v515) : la tête part du haut, le reste se cale en bas.
  const iTitre = blocs.findIndex(x0 => x0.apresHero)
  const coupe = mep === "ecarte" && iTitre >= 0 ? (t.coupure === "avant-titre" ? iTitre : iTitre + 1) : -1
  const ecarte = coupe > 0 && coupe < blocs.length
  const hauteurDepuis = (k: number) => blocs.slice(k).reduce((a, x0, i, r) => a + x0.b.h + (i < r.length - 1 ? x0.gap : 0), 0) + (iTitre >= k ? filetH : 0)
  let y = ecarte || vertical === "haut" ? zone.y : vertical === "bas" ? zone.y + Math.max(0, dispo - contenuH) : zone.y + Math.max(0, (dispo - contenuH) / 2)
  const sortie: Element[] = [...decor]
  for (const [i, x0] of blocs.entries()) {
    if (ecarte && i === coupe) y = Math.max(y, zone.y + dispo - hauteurDepuis(coupe))
    sortie.push(...x0.b.poser(y))
    y += x0.b.h
    if (x0.apresHero && filet) {
      const fw = filet.largeur
      sortie.push({ id: "trait", libelle: "Filet", genre: "trait", x: align === "left" ? x : x + (w - fw) / 2, y: y + x0.gap * 0.45, w: fw, h: filet.epaisseur ?? 0.003, fond: filet.couleur, verrouille: true })
    }
    if (x0.apresHero) y += filetH
    if (i < blocs.length - 1) y += x0.gap
  }
  sortie.push(...pied.poser(zone.y + zone.h - pied.h))
  return sortie
}

function style(st: StyleTexte, k: number): Partial<Element> {
  return {
    taille: st.taille * k, police: st.police, poids: st.poids ?? 400, couleur: st.couleur,
    ...(st.majuscules ? { majuscules: true } : {}), ...(st.espacement ? { espacement: st.espacement } : {}),
    ...(st.interligne ? { interligne: st.interligne } : {}), ...(st.lueur ? { lueur: st.lueur } : {}), ...(st.ombre ? { ombre: st.ombre } : {}),
    ...(st.bloc ? { bloc: st.bloc } : {}), ...(st.accentue ? { accentue: st.accentue } : {}),
  }
}
