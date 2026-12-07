import "server-only"

// espace.ts — à quel espace Studio ce compte a-t-il accès, et avec quels droits ?
//
// L'espace est celui du compte PROPRIÉTAIRE (comme pour les pages) : un membre
// d'équipe travaille dans le Studio de son propriétaire. La formule lue est
// celle du propriétaire — c'est lui qui paie. Toute lecture passe ensuite par
// le client de la session (RLS `can_read_owner`) ; la clé de service n'est
// employée qu'APRÈS cette vérification, pour rendre un fichier ou lire le
// stockage privé.

import { createAdminClient, createServerSupabaseClient } from "@/lib/supabase/server"
import { accessibleOwnerIds } from "@/lib/team"
import { canStudio } from "@/lib/plans"

export type Espace = {
  userId: string
  email: string
  supabase: any
  admin: any
  /** Le compte propriétaire dont on ouvre le Studio. */
  proprietaire: string
  /** La formule du propriétaire donne-t-elle accès aux projets persistants ? */
  acces: boolean
}

export async function espaceStudio(proprietaireDemande?: string | null): Promise<Espace | null> {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const admin = createAdminClient()
  const ids = await accessibleOwnerIds(supabase as any, user.id)
  const { data: plans } = await admin.from("profiles").select("id, plan").in("id", ids)
  const avecStudio = (plans ?? []).filter((p: any) => canStudio(p.plan)).map((p: any) => p.id as string)
  let proprietaire = user.id
  if (proprietaireDemande && ids.includes(proprietaireDemande)) proprietaire = proprietaireDemande
  else if (!avecStudio.includes(user.id) && avecStudio.length) proprietaire = avecStudio[0]
  return { userId: user.id, email: user.email ?? "", supabase, admin, proprietaire, acces: avecStudio.includes(proprietaire) }
}

/**
 * Le projet, lu SOUS RLS : null si ce compte n'y a pas accès.
 * `actif` : la formule de son propriétaire inclut toujours le Studio. Après un
 * passage à une formule inférieure, les projets restent consultables et leurs
 * fichiers téléchargeables ; seules les nouvelles générations s'arrêtent.
 */
export async function projetAccessible(e: Espace, projetId: string): Promise<(Record<string, any> & { actif: boolean }) | null> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projetId)) return null
  const { data } = await e.supabase.from("studio_projets").select("*").eq("id", projetId).maybeSingle()
  if (!data) return null
  const { data: prof } = await e.admin.from("profiles").select("plan").eq("id", data.user_id).maybeSingle()
  return { ...data, actif: canStudio(prof?.plan) }
}
