// compositionEnDeux.ts — l'écran paysage et l'écran en deux (H2, v724-v734), sorti de composition.ts (plafond de 800 lignes, v868).
// Même moteur, mêmes réglages ; composition.ts le réexporte. Module PUR.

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
import { ECHELLE_MAX, ECHELLE_MAX_STORY, REMPLISSAGE_STORY, MARGE_Y_STORY, COTE_DU_LOGO, ELAN_MAX, REMPLISSAGE_ECARTE, ECHELLE_MAX_COLONNES, PLANCHER_DES_BLOCS } from "./reglagesDeComposition"
import { LIBELLES, LIBELLES_DE } from "./libelles"
import { DEBORD_DU_MENU, MENU_EN_DEUX, PART_MIN_DES_PLATS, ELAN_DU_MENU, LIGNES_DU_PLAT, HEURE_COTE_A_COTE } from "./listeALEcran"
import { PLACES_DE_PHOTO, type PlaceDePhoto, type RoleTexte, type StyleTexte, type Boite, type Theme } from "./theme"
import { CONTENU, APRES_LISTE, EN_LISTE, RAPPEL, AVEC_PHOTO, type Ligne } from "./lignesDuContenu"
import { composerTheme, mesurer, style, PLANCHER_INFO, placesDePhoto, effetDeLaPhoto } from "./composition"

/**
 * L'ÉCRAN 16:9 (v530) : l'annonce est composée comme le carré — mêmes règles, mêmes
 * tailles relatives, même décor — puis posée dans l'écran. Avec une photo, elle la
 * laisse prendre toute la gauche, de bord à bord ; sans photo (ou en médaillon),
 * elle se tient au centre, entre deux marges à la couleur du fond du style (`ecran` pour en changer).
 * Tout ce qui se mesure en fraction de la largeur (abscisses, corps, traits,
 * arrondis) est remis à l'échelle du carré.
 */
export function composerEnPaysage(t: Theme, usage: Usage, lignesListe: number | undefined, opts: OptionsDeDisposition): Element[] {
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
export const margesDe = (t: Theme, x0: number): Element[] => [0, 1 - x0].map((x, i) => ({ id: i ? "d_marge_d" : "d_marge_g", libelle: "Marge de l'écran", genre: "cadre" as const, x, y: 0, w: x0, h: 1, fond: t.ecran ?? "fond", decor: true, verrouille: true }))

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
export function enDeuxAuMieux(t: Theme, usage: Usage, lignesListe: number | undefined, opts: OptionsDeDisposition, avant: Element[]): Element[] | null {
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
