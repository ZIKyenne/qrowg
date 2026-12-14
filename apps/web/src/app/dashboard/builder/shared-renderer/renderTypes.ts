// Contextes MINIMAUX passés aux adapters (capacités explicites, pas 50 callbacks).
// Éditeur et public ont des contextes distincts → aucune capacité éditeur ne peut fuiter
// dans le rendu public.

import type { CSSProperties, ReactNode } from "react"
import { surFond, CONTRASTE_MIN, MARGE_VOILE } from "../couleurLisible"
import type { PageTheme } from "../types"
import { isLightTheme, surfaceTokens } from "./models/layoutStyle"

// Adapter ÉDITEUR : couleurs + style de surface + édition inline (capacité fournie).
export type EditorRenderCtx = {
  theme: PageTheme
  primary: string
  text: string
  muted: string
  accent: string
  surfaceStyle: CSSProperties        // l'objet `s` (background + fontFamily) du builder
  canEdit: boolean
  edit: (key: string) => (value: string) => void
}

// Adapter PUBLIC : couleurs résolues + ids + tracking (jamais d'édition inline).
export type PublicRenderCtx = {
  theme: PageTheme
  G: string
  TEXT: string
  MUTED: string
  FONT_D: string
  FONT_B: string
  pageId: string
  blockId: string
  trackClick: (target: string) => void
  /** Ce bloc porte-t-il le <h1> de la page ? Une page n'en a qu'un, et c'est le
   *  premier `profile` qui a un nom. L'aperçu de l'éditeur, lui, n'en rend
   *  jamais : un <h1> dans un canvas de tableau de bord serait un titre de plus
   *  dans la page du tableau de bord. */
  titrePrincipal?: boolean
  /** Une grande carte qui n'est pas la première de la page : elle s'affiche repliée. */
  carteRepliee?: boolean
  /** Le total RÉEL de vues de la page publiée, que seul `visit_counter` lit.
   *  Absent partout ailleurs (galerie de modèles, bancs d'essai) : le bloc ne
   *  publie alors rien, plutôt qu'un chiffre de démonstration. (Rendu unique, lot 2.) */
  totalVues?: number
  /** Pour les formulaires (rendu unique, lot 6) : le nom du commerce, qui dit
   *  au client à qui il confie ses informations, et l'adresse du compte, repli
   *  du brouillon de courrier si l'enregistrement échoue. Ce que l'ancien rendu
   *  recevait déjà, rien de plus. */
  nomCommerce?: string | null
  courrielDuCompte?: string
}

export type EditorAdapterProps = { content: Record<string, any>; ctx: EditorRenderCtx }
export type PublicAdapterProps = { content: Record<string, any>; ctx: PublicRenderCtx }

// ─────────────────────────────────────────────────────────────────────────────
// CONTEXTE UNIFIÉ — blocs « mise en page libre »
// -----------------------------------------------------------------------------
// Les blocs de la vague Layout n'ont PAS d'édition inline (tout se règle dans le
// panneau de réglages). Leur vue est donc STRICTEMENT identique des deux côtés :
// une seule vue partagée, deux adapters d'une ligne. La parité éditeur/public est
// garantie par construction, pas par un test de comparaison.
// `scale` réduit les tailles dans le canvas de l'éditeur (aperçu plus étroit).
// `mode` sert uniquement à neutraliser les liens dans l'éditeur.
export type UnifiedCtx = {
  mode: "editor" | "public"
  theme: PageTheme
  G: string          // couleur primaire résolue
  TEXT: string
  MUTED: string
  SURFACE: string
  FONT_D: string
  FONT_B: string
  scale: number      // 1 en public, < 1 dans le canvas éditeur
  trackClick: (target: string) => void
  // Surfaces adaptatives : s'inversent sur un thème clair (voir models/layoutStyle).
  light: boolean
  FILL: string        // fond de carte discret
  LINE: string        // bordure / filet
  LINE_STRONG: string // pointillés, séparateurs marqués
  /** Vrai seulement en public, sur le bloc qui porte le <h1> de la page. */
  titrePrincipal: boolean
  /**
   * Rend lisible une couleur de SENS sur le fond de la page du client.
   *
   * Les statuts (« Ouvert », « Fermé », « En stock ») et les pastilles de
   * mots-clés (« bio », « certifié ») portent des couleurs écrites en dur dans
   * le produit, choisies pour son fond noir. Sorties telles quelles sur un thème
   * clair, elles descendaient à 1,1 : 1 — illisibles (relevé du 11 septembre).
   * `lisible` conserve la teinte et déplace la clarté jusqu'au seuil demandé ;
   * une couleur déjà lisible est rendue inchangée.
   */
  lisible: (couleur: string, min?: number) => string
}

/**
 * Une couleur peut être posée sur le fond de la page OU sur une carte : les deux
 * existent sur le même écran, et un badge tinté ajoute encore son propre voile.
 * On exige donc le seuil sur les DEUX, en corrigeant d'abord sur l'un puis sur
 * l'autre — sinon on obtient un badge lisible sur le fond et limite sur la carte,
 * ce qu'on mesurait encore à 4,2 : 1 après un premier essai.
 */
/** Une seule règle de lisibilité pour les deux contextes (vague 2, 23 nov.). L'ancien moteur, qui l'importait aussi, est supprimé au point 4 de la vague 4. */
export function fabriqueLisible(theme: PageTheme | undefined) {
  const bg = (theme as any)?.bg || "#080808"
  const surface = (theme as any)?.surface || bg
  // Marge : un badge pose souvent sa propre teinte (`${couleur}18`) entre le texte
  // et la carte. Viser le seuil exact laissait la mesure réelle à 4,48 pour un
  // minimum de 4,5. On vise donc un cran au-dessus, et le voile est absorbé.
  return (couleur: string, min: number = CONTRASTE_MIN) => {
    const vise = min + MARGE_VOILE
    return surFond(surFond(couleur, bg, vise), surface, vise)
  }
}

export function editorCtx(ctx: EditorRenderCtx): UnifiedCtx {
  return {
    mode: "editor",
    theme: ctx.theme,
    G: ctx.primary,
    TEXT: ctx.text,
    MUTED: ctx.muted,
    SURFACE: ctx.theme.surface || "#111009",
    FONT_D: ctx.theme.fontDisplay || "inherit",
    FONT_B: ctx.theme.fontBody || "inherit",
    scale: 0.86,
    trackClick: () => {},
    titrePrincipal: false,
    lisible: fabriqueLisible(ctx.theme),
    ...themeSurfaces(ctx.theme),
  }
}

// Facteur commun aux deux contextes : décide clair/sombre une seule fois.
function themeSurfaces(theme: PageTheme | undefined) {
  const light = isLightTheme(theme as any)
  return { light, ...surfaceTokens(light) }
}

export function publicCtx(ctx: PublicRenderCtx): UnifiedCtx {
  return {
    mode: "public",
    theme: ctx.theme,
    G: ctx.G,
    TEXT: ctx.TEXT,
    MUTED: ctx.MUTED,
    SURFACE: (ctx.theme as any)?.surface || "#111009",
    FONT_D: ctx.FONT_D,
    FONT_B: ctx.FONT_B,
    scale: 1,
    trackClick: ctx.trackClick,
    titrePrincipal: ctx.titrePrincipal === true,
    lisible: fabriqueLisible(ctx.theme),
    ...themeSurfaces(ctx.theme),
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TEXTE ÉDITABLE — sans faire entrer l'éditeur dans le bundle public.
//
// Quatre blocs laissent le commerçant corriger un texte directement dans
// l'aperçu (profile, rich_text, team, announcement). Jusqu'ici, la seule façon
// de garder cette capacité en migrant un bloc était d'écrire DEUX adapters qui
// recopient la même géométrie — c'est-à-dire de réintroduire exactement la
// divergence que le renderer partagé existe pour supprimer.
//
// La vue partagée reçoit donc un rendu de texte en paramètre : l'adapter éditeur
// en fournit un qui s'appuie sur InlineEditable, l'adapter public un qui rend un
// élément ordinaire. Une seule géométrie, aucun import croisé — un bloc partagé
// ne tire jamais InlineEditable, qui vit du côté éditeur.
export type RenduTexte = (p: {
  valeur: string
  /** Clé du champ à écrire quand le commerçant corrige le texte. */
  cle: string
  style: CSSProperties
  multiligne?: boolean
  balise?: "p" | "span" | "h1" | "h2"
  placeholder?: string
}) => ReactNode

// L'implémentation figée (celle du public) vit dans primitives/TexteInline.tsx :
// ce fichier ne contient que des types, il ne doit pas devenir un module JSX.

// Échelle : arrondit une taille de référence (pensée pour le public) au contexte.
export function sz(u: UnifiedCtx, n: number): number {
  return Math.max(1, Math.round(n * u.scale))
}
