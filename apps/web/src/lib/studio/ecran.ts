// ecran.ts — la boucle pour l'écran du bar (v540).
//
// Une adresse à ouvrir sur la télé : les annonces EN COURS du commerce y
// défilent, plein écran, sans compte ni téléchargement. Elle se met à jour
// toute seule : une soirée passée sort de la boucle le lendemain, une
// nouvelle annonce publiée y entre.
//
// Ce qui défile — et seulement cela :
//   · une annonce PRÊTE (ni mise de côté, ni retirée de la page, ni en
//     désaccord, ni à confirmer, ni annonce d'alcool à relire) ;
//   · qui n'est pas passée (le jour même, elle sert encore) ;
//   · que le gérant a déclarée PUBLIÉE sur au moins un support. L'adresse de
//     l'écran ne demande pas de compte : elle ne montre donc que ce qui est
//     déjà public. Une annonce en préparation n'y apparaît jamais.
//
// L'adresse : le compte et une empreinte signée par STUDIO_SECRET, comme les
// autres liens sans session du Studio (confirmation.ts, desabonnement.ts).
// Sans secret, pas d'adresse. Elle ne périme pas : une télé reste allumée des
// mois. Elle ne se révoque pas une à une (il faudrait une table) — c'est
// pourquoi elle ne montre que du déjà public.
// Module PUR, sauf `creationsDeLEcran` (base injectée : le client admin côté serveur).

import { createHmac } from "node:crypto"
import { secretsEgaux } from "@/lib/secretQuiSeCompare"
import { dernierJour, estPassee } from "./parcours"
import { etatDuProjet } from "./projets"
import type { Usage } from "./changements"
import { canStudio } from "@/lib/plans"
import { SECONDES_PAR_DEFAUT, secondesLues } from "./preferences"
export { DUREES_DE_L_ECRAN, secondesLues } from "./preferences"

const ID = /^[A-Za-z0-9-]{1,64}$/

export function empreinteDeLEcran(compte: string, secret: string): string {
  return createHmac("sha256", secret).update(`studio-ecran:${compte}`).digest("base64url")
}

/** L'adresse à ouvrir sur la télé, ou null sans secret serveur. */
export function lienDeLEcran(appUrl: string, compte: string, secret: string | undefined): string | null {
  if (!secret || !ID.test(compte)) return null
  const q = new URLSearchParams({ u: compte, j: empreinteDeLEcran(compte, secret) })
  return `${appUrl.replace(/\/+$/, "")}/auth/ecran?${q}`
}

export type LienLu = { compte: string; jeton: string }

export function lireLeLien(p: Record<string, unknown>): LienLu | null {
  const un = (v: unknown) => (typeof v === "string" ? v : "")
  const compte = un(p.u), jeton = un(p.j)
  if (!ID.test(compte) || !/^[A-Za-z0-9_-]{20,100}$/.test(jeton)) return null
  return { compte, jeton }
}

export const lienReconnu = (l: LienLu, secret: string): boolean => !!secret && secretsEgaux(l.jeton, empreinteDeLEcran(l.compte, secret))

export type CreationDEcran = {
  id: string; usage: Usage; faits: Record<string, string>; etat: string; version: number
  conflits?: unknown[] | null; a_confirmer?: string[] | null; alcool?: boolean | null; relu_version?: number | null
}

/** Au-delà, la boucle devient trop longue pour qu'on revoie une annonce en buvant un verre. */
export const ANNONCES_MAX = 12
/** Secondes par annonce : le temps de lire un titre, une date et une ligne. */
export const SECONDES_PAR_ANNONCE = SECONDES_PAR_DEFAUT
/** La télé relit les annonces toutes les dix minutes. */
export const MINUTES_ENTRE_DEUX_LECTURES = 10

/**
 * Les annonces de la boucle, dans l'ordre : ce qui arrive le plus tôt d'abord,
 * puis les annonces sans date (horaires, recrutement), les plus récentes en tête.
 * `projets` arrive du plus récemment modifié au plus ancien.
 */
export function annoncesDeLEcran<T extends CreationDEcran>(projets: readonly T[], publies: ReadonlySet<string>, aujourdhui: string, max = ANNONCES_MAX, /** L11 : annonces dont le visuel « Écran de la salle » est écarté — en pause sur l'écran. */ enPause: ReadonlySet<string> = new Set()): T[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(aujourdhui)) return []
  const retenues = projets.filter(p =>
    publies.has(p.id)
    && !enPause.has(p.id)
    && etatDuProjet({ etat: p.etat as never, conflits: (p.conflits ?? []) as never, a_confirmer: p.a_confirmer ?? [], alcool: !!p.alcool, relu_version: p.relu_version ?? null, version: p.version }) === "pret"
    && !estPassee(p.usage, p.faits, aujourdhui))
  const jour = (p: T) => dernierJour(p.usage, p.faits) || ""
  const datees = retenues.filter(p => jour(p)).sort((a, b) => jour(a).localeCompare(jour(b)))
  const sansDate = retenues.filter(p => !jour(p))
  return [...datees, ...sansDate].slice(0, max)
}

/**
 * Ce que l'écran montre après une relecture (v592) : ce qui vient d'être lu — sauf en PANNE, où il garde ce qu'il
 * montrait. Une télé allumée dans une salle ne passe pas à « Aucune annonce » parce qu'une lecture a raté.
 */
export const scenesAGarder = <T,>(montrees: T[], lues: T[], panne: boolean): T[] => (panne ? montrees : lues)

// ── Lecture (base injectée) ──────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Base = any
export type LigneDEcran = CreationDEcran & { modele_id: string; identite: Record<string, unknown> | null; retouches: Record<string, unknown> | null }

/**
 * Les annonces à faire défiler pour ce compte, dans l'ordre. null : la formule
 * du compte n'inclut plus le Studio (l'écran le dit au lieu de rester noir).
 */
export async function creationsDeLEcran(admin: Base, compte: string, aujourdhui: string): Promise<LigneDEcran[] | null> {
  // Une lecture ratée LÈVE (v592) : la base ne lève pas d'elle-même, et `data ?? []` rendait « aucune annonce » —
  // ou « formule sans Studio » — sur une panne d'une seconde. L'écran garde alors ce qu'il montrait.
  const { data: profil, error: e0 } = await admin.from("profiles").select("plan").eq("id", compte).maybeSingle()
  if (e0) throw new Error("lecture de la formule")
  if (!canStudio(profil?.plan)) return null
  const [{ data: projets, error: e1 }, { data: supports, error: e2 }] = await Promise.all([
    admin.from("studio_projets").select("id, usage, faits, etat, version, conflits, a_confirmer, alcool, relu_version, modele_id, identite, retouches, maj_le").eq("user_id", compte).order("maj_le", { ascending: false }).limit(60),
    admin.from("studio_supports").select("projet_id, support, statut").eq("user_id", compte),
  ])
  if (e1 || e2) throw new Error("lecture des annonces")
  const lignes = (supports ?? []) as { projet_id: string; support?: string; statut?: string }[]
  const publies = new Set(lignes.filter(s => s.statut === "publie").map(s => s.projet_id))
  // L11 : « Je n'utilise pas ce visuel » sur l'écran de la salle = l'annonce est en pause sur l'écran.
  const enPause = new Set(lignes.filter(s => s.support === "ecran" && s.statut === "ecarte").map(s => s.projet_id))
  return annoncesDeLEcran((projets ?? []) as LigneDEcran[], publies, aujourdhui, ANNONCES_MAX, enPause)
}

/** L11 : la durée par annonce réglée par le gérant. Une lecture ratée n'éteint pas l'écran : la durée par défaut. */
export async function secondesDeLEcran(admin: Base, compte: string): Promise<number> {
  try {
    const { data, error } = await admin.from("studio_preferences").select("*").eq("user_id", compte).maybeSingle()
    return error ? SECONDES_PAR_ANNONCE : secondesLues(data?.ecran)
  } catch { return SECONDES_PAR_ANNONCE }
}
