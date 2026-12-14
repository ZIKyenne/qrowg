// Helpers Équipe (serveur). Le « workspace » est le compte du propriétaire
// (teams.owner_id) ; les membres accèdent à son contenu via la RLS (Phase 2).
import type { SupabaseClient } from "@supabase/supabase-js"
import { slugifyBase } from "@/lib/slug"
import { canTeam } from "@/lib/plans"

export type TeamRole = "owner" | "admin" | "editor" | "viewer"
export const ROLE_RANK: Record<TeamRole, number> = { owner: 3, admin: 2, editor: 1, viewer: 0 }
export const roleAtLeast = (role: TeamRole | null | undefined, min: TeamRole): boolean =>
  role ? ROLE_RANK[role] >= ROLE_RANK[min] : false

// Rôles assignables à un membre invité (jamais « owner » ni « viewer » dans ce MVP).
export const ASSIGNABLE_ROLES: TeamRole[] = ["editor", "admin"]

// L'équipe possédée par l'utilisateur (créée à la demande). `admin` = client service-role.
export async function getOrCreateOwnTeam(admin: SupabaseClient, userId: string, name: string) {
  const { data: existing } = await admin.from("teams").select("*").eq("owner_id", userId).limit(1).maybeSingle()
  if (existing) return existing as any

  const base = slugifyBase(name) || "equipe"
  let slug = base
  for (let i = 1; ; i++) {
    const { data: taken } = await admin.from("teams").select("id").eq("slug", slug).maybeSingle()
    if (!taken) break
    slug = `${base}-${i}`
  }
  const { data: created, error } = await admin
    .from("teams")
    .insert({ owner_id: userId, name: name || "Mon équipe", slug })
    .select("*")
    .single()
  if (error) throw new Error(error.message)
  return created as any
}

// Équipe « primaire » de l'utilisateur : la sienne si elle sert, sinon celle dont il
// est membre, sinon la sienne (créée au besoin). Donne un contexte d'équipe unique
// et cohérent (le propriétaire gère la sienne ; un membre voit celle du propriétaire).
//
// « Si elle sert » (v512) : ouvrir l'écran Équipe suffit à créer une équipe vide.
// Elle passait devant l'équipe rejointe ensuite : l'administrateur invité ne voyait
// que la sienne, ne gérait rien, et ne pouvait même pas quitter l'autre.
export async function getPrimaryTeam(admin: SupabaseClient, userId: string, name: string) {
  const { data: owned } = await admin.from("teams").select("*").eq("owner_id", userId).limit(1).maybeSingle()
  if (owned && await equipeEnService(admin, (owned as any).id, userId)) return owned as any
  const { data: mem } = await admin.from("team_members").select("teams(*)").eq("user_id", userId).order("joined_at", { ascending: false }).limit(1).maybeSingle()
  if ((mem as any)?.teams) return (mem as any).teams
  return owned as any ?? getOrCreateOwnTeam(admin, userId, name)
}

/** Une équipe qu'on possède et qui sert : sa formule l'ouvre, ou quelqu'un y est déjà. */
async function equipeEnService(admin: SupabaseClient, teamId: string, proprietaire: string): Promise<boolean> {
  const { data: prof } = await admin.from("profiles").select("plan").eq("id", proprietaire).maybeSingle()
  if (canTeam((prof as any)?.plan)) return true
  const { data: membre } = await admin.from("team_members").select("id").eq("team_id", teamId).limit(1).maybeSingle()
  return !!membre
}

// IDs des propriétaires dont `userId` peut voir le contenu : lui-même + les
// propriétaires des équipes dont il est membre. À utiliser dans les listings
// (.in("user_id", ids)) pour que les membres voient le contenu partagé.
// Marche avec le client authentifié (la RLS autorise la lecture de ses propres
// team_members + des teams où il est membre).
// Dans le NAVIGATEUR, la réponse est gardée 60 s (20 nov.) : la coquille la
// redemandait à chaque changement d'écran, et chaque écran une fois de plus —
// deux allers-retours réseau avant le moindre compteur. Une équipe change
// rarement ; une minute de retard sur un nouveau membre est sans conséquence.
// Côté serveur (une requête = un rendu), aucun cache : la RLS reste le juge.
const MEMO_MS = 60_000
const memo = new Map<string, { at: number; ids: Promise<string[]> }>()

export async function accessibleOwnerIds(client: SupabaseClient, userId: string): Promise<string[]> {
  if (typeof window === "undefined") return lireOwnerIds(client, userId)
  const deja = memo.get(userId)
  if (deja && Date.now() - deja.at < MEMO_MS) return deja.ids
  const ids = lireOwnerIds(client, userId)
  memo.set(userId, { at: Date.now(), ids })
  ids.catch(() => memo.delete(userId))
  return ids
}

/**
 * Ce compte tient-il la page de `proprietaire` (la sienne, ou celle de son équipe) ?
 * Avoir pu LIRE la page ne le prouve pas : toute page publiée est lisible par tout
 * compte connecté (policy « Lecture pages publiées »), sans ses blocs. L'éditeur
 * ouvrait ainsi la page en ligne d'un autre — titre et thème, contenu vide (v405).
 */
export async function tientLaPage(client: SupabaseClient, proprietaire: string | null | undefined): Promise<boolean> {
  if (!proprietaire) return false
  const { data: { user } } = await client.auth.getUser()
  if (!user) return false
  return (await accessibleOwnerIds(client, user.id)).includes(proprietaire)
}

/** Oublie la réponse gardée (après avoir rejoint ou quitté une équipe). */
export function oublierOwnerIds(userId?: string) {
  if (userId) memo.delete(userId)
  else memo.clear()
}

/** Codes d'une fonction SQL qui n'existe pas encore (migration à venir). */
const FONCTION_ABSENTE = new Set(["PGRST202", "42883"])

/**
 * Les propriétaires d'équipes OUVERTES (plan qui comprend l'équipe) dont `userId`
 * est membre — juge en base : `proprietaires_accessibles` (migration
 * 20261214100000). `null` = la fonction n'est pas encore là : on lit alors
 * l'appartenance seule, comme avant. Toute autre erreur ferme : soi seul.
 */
async function proprietairesOuverts(client: SupabaseClient, userId: string): Promise<string[] | null> {
  try {
    const { data, error } = await client.rpc("proprietaires_accessibles", { p_user: userId })
    if (error) return FONCTION_ABSENTE.has((error as any).code) ? null : []
    return ((data as any[]) ?? []).map(r => r?.owner_id).filter((o): o is string => typeof o === "string")
  } catch {
    return null
  }
}

async function lireOwnerIds(client: SupabaseClient, userId: string): Promise<string[]> {
  const ids = new Set<string>([userId])
  const ouverts = await proprietairesOuverts(client, userId)
  if (ouverts) {
    for (const o of ouverts) ids.add(o)
    return [...ids]
  }
  const { data } = await client.from("team_members").select("teams(owner_id)").eq("user_id", userId)
  for (const r of data ?? []) {
    const o = (r as any).teams?.owner_id
    if (o) ids.add(o)
  }
  return [...ids]
}

// Rôle de `userId` dans l'équipe `team` : owner (propriétaire) ou rôle de membre.
export async function resolveRole(admin: SupabaseClient, team: { id: string; owner_id: string }, userId: string): Promise<TeamRole | null> {
  if (team.owner_id === userId) return "owner"
  const { data } = await admin.from("team_members").select("role").eq("team_id", team.id).eq("user_id", userId).maybeSingle()
  return (data?.role as TeamRole) ?? null
}
