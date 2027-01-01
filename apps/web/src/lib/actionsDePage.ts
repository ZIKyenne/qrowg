// actionsDePage.ts — ce qu'on peut faire d'une page, selon son état.
//
// Audit du 14 novembre 2026 (C1/C2) : le menu « Pages » menait à la galerie de
// modèles, et « Mes pages → Tout voir » au studio de QR. Aucun écran ne listait
// les projets existants. L'écran /dashboard/pages le fait ; ce module dit, pour
// chaque ligne, quelles actions ont un sens. Module PUR.
//
// Règle : une action n'est proposée que si elle aboutit. Un brouillon n'a pas
// d'adresse publique : « Ouvrir » ou « Partager » y mèneraient à une 404.

import { lienQrDeLaPage } from "./qrDeLaPage"

export const LIEN_MES_PAGES = "/dashboard/pages"

export type PageListee = {
  id: string; slug: string; status: string | null
  /** short_code du QR de la page, s'il existe. */ qr?: string | null
  /** La page porte une carte (bloc Menu) : « Ma carte » y règle les produits épuisés. */ carte?: boolean
  /** Identifiant et statut du QR de la page (qr_codes.id / status) : la pause se fait ici. */
  qrId?: string | null
  qrStatut?: string | null
}

export type ActionDePage =
  | { cle: "modifier"; libelle: string; href: string }
  | { cle: "ouvrir"; libelle: string; href: string; externe: true }
  | { cle: "partager"; libelle: string }
  | { cle: "qr"; libelle: string; href: string }
  | { cle: "stats"; libelle: string; href: string }
  | { cle: "imprimer"; libelle: string; href: string }
  | { cle: "carte"; libelle: string; href: string }
  | { cle: "pause"; libelle: string }
  | { cle: "reactiver"; libelle: string }

export const estEnLigne = (p: Pick<PageListee, "status">) => p.status === "published"

/**
 * Le QR de la page est-il en pause ? C'est ce que voit un client qui scanne :
 * un écran « en pause » au lieu de la page.
 */
export const qrEnPause = (p: Pick<PageListee, "qrStatut">) => p.qrStatut === "paused"

/**
 * Le geste de pause proposé pour la page, ou null. Il n'existe que là où la
 * route /api/qr-status l'accepte (ALLOWED_TRANSITIONS) : un QR actif (statut
 * absent = actif, historique) se met en pause, un QR en pause se réactive. Un QR
 * archivé, expiré ou en brouillon se règle dans le studio, pas ici.
 */
export function gesteDePause(p: Pick<PageListee, "qrId" | "qrStatut">): "pause" | "reactiver" | null {
  if (!p.qrId) return null
  if (p.qrStatut === "active" || p.qrStatut == null) return "pause"
  if (p.qrStatut === "paused") return "reactiver"
  return null
}

/** Ce que dit la fenêtre avant d'arrêter les scans. La réactivation ne se confirme pas. */
export function confirmationDePause(nom: string): { titre: string; texte: string; verbe: string } {
  return {
    titre: "Mettre la page en pause",
    texte: `Le QR de « ${nom} » affichera un écran « en pause » au lieu de la page, jusqu'à ce que vous la réactiviez. Le code imprimé reste valable.`,
    verbe: "Mettre en pause",
  }
}

/** Phrase de succès, une fois le serveur d'accord. */
export function phraseApresPause(geste: "pause" | "reactiver", nom: string): string {
  return geste === "pause"
    ? `« ${nom} » est en pause : son QR affiche un écran de pause.`
    : `« ${nom} » est réactivée : son QR mène de nouveau à la page.`
}

function actionDePause(p: PageListee): ActionDePage[] {
  const g = gesteDePause(p)
  if (g === "pause") return [{ cle: "pause", libelle: "Mettre en pause" }]
  if (g === "reactiver") return [{ cle: "reactiver", libelle: "Réactiver" }]
  return []
}

export const lienMaCarte = (pageId: string) => `/dashboard/pages/${encodeURIComponent(pageId)}/carte`

export const lienStatsDeLaPage = (pageId: string) =>
  `/dashboard/analytics?page=${encodeURIComponent(pageId)}`

/** « Mon établissement » (1er janv. 2027) : la page d'un bar ou d'un restaurant en cinq fiches. */
export const lienMonEtablissement = (pageId: string) => `/dashboard/pages/${encodeURIComponent(pageId)}`

export function actionsDePage(p: PageListee): ActionDePage[] {
  // Une page à carte (bar, restaurant) se modifie par ses fiches ; l'éditeur de blocs
  // y reste, sous « Mise en page avancée ». Les autres pages ouvrent l'éditeur.
  const modifier = p.carte ? lienMonEtablissement(p.id) : `/dashboard/builder/${encodeURIComponent(p.id)}`
  if (!estEnLigne(p)) {
    // Brouillon : on le reprend. Rien d'autre n'aboutit tant qu'il n'est pas publié.
    return [{ cle: "modifier", libelle: "Reprendre", href: modifier }]
  }
  return [
    { cle: "modifier", libelle: "Modifier", href: modifier },
    // Le geste du soir, juste après Modifier : « plus de menthe » en un toucher.
    ...(p.carte ? [{ cle: "carte" as const, libelle: "Ma carte", href: lienMaCarte(p.id) }] : []),
    { cle: "ouvrir", libelle: "Ouvrir", href: `/${p.slug}`, externe: true },
    { cle: "partager", libelle: "Partager" },
    { cle: "qr", libelle: "QR", href: lienQrDeLaPage(p.id) },
    { cle: "stats", libelle: "Stats", href: lienStatsDeLaPage(p.id) },
    // Ma page → son QR → son support : l'atelier s'ouvre sur CE QR (audit C).
    ...(p.qr ? [{ cle: "imprimer" as const, libelle: "Imprimer", href: `/dashboard/print-studio?qr=${encodeURIComponent(p.qr)}` }] : []),
    // Le message de mise en pause (plan qui descend) renvoie ici : le geste qui
    // rallume se fait depuis la ligne, sans passer par le studio et son menu ⋯.
    ...actionDePause(p),
  ]
}

/**
 * Sur téléphone, six boutons par page faisaient deux rangées pleines par ligne
 * (relevé UX du 16 nov.). On en montre DEUX — le geste du jour : Modifier, puis
 * « Ma carte » pour une page à carte, sinon Ouvrir — et le reste sous « Plus ».
 * Un brouillon n'a qu'une action : rien à replier.
 */
export function separerActions(actions: readonly ActionDePage[]): { principales: ActionDePage[]; autres: ActionDePage[] } {
  if (actions.length <= 3) return { principales: [...actions], autres: [] }
  // Une page en pause : le geste du jour, c'est la rallumer.
  const seconde = actions.find(a => a.cle === "reactiver") ?? actions.find(a => a.cle === "carte") ?? actions.find(a => a.cle === "ouvrir")
  const principales = actions.filter(a => a.cle === "modifier" || a === seconde)
  return { principales, autres: actions.filter(a => !principales.includes(a)) }
}

export type FiltrePages = "toutes" | "en_ligne" | "en_pause" | "brouillons"

export function filtrerPages<T extends PageListee & { title?: string | null }>(pages: readonly T[], filtre: FiltrePages, recherche = ""): T[] {
  const q = recherche.trim().toLocaleLowerCase("fr")
  return pages.filter(p => {
    // v1008 : une page dont le QR est en pause n'est pas « en ligne » pour ses clients — elle avait
    // pourtant sa place dans ce filtre, et le compteur disait 2 quand la liste montrait « En pause ».
    if (filtre === "en_ligne" && (!estEnLigne(p) || qrEnPause(p))) return false
    if (filtre === "en_pause" && !(estEnLigne(p) && qrEnPause(p))) return false
    if (filtre === "brouillons" && estEnLigne(p)) return false
    if (!q) return true
    return `${p.title ?? ""} ${p.slug}`.toLocaleLowerCase("fr").includes(q)
  })
}

/**
 * v870 — Sur ordinateur, sept boutons de même poids par ligne (Modifier, Ouvrir, Partager, QR, Stats,
 * Imprimer, Mettre en pause) noyaient le geste principal. On en montre QUATRE — Modifier, le geste du
 * jour (Réactiver, Ma carte), Ouvrir, QR — et le reste sous « Plus », comme sur téléphone.
 */
export function separerActionsOrdinateur(actions: readonly ActionDePage[]): { principales: ActionDePage[]; autres: ActionDePage[] } {
  if (actions.length <= 5) return { principales: [...actions], autres: [] }
  const visibles = new Set<ActionDePage["cle"]>(["modifier", "reactiver", "carte", "ouvrir", "qr"])
  const principales = actions.filter(a => visibles.has(a.cle)).slice(0, 4)
  return { principales, autres: actions.filter(a => !principales.includes(a)) }
}
