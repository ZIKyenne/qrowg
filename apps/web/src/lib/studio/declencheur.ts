import "server-only"

// declencheur.ts — la seule porte entre une publication et le Studio.
//
// Appelé APRÈS qu'une publication a réussi (builder : `publishPage` ; Ma carte :
// fermeture annoncée ou levée — gestes qui mettent la page en ligne
// immédiatement). Jamais par une sauvegarde automatique ni un brouillon.
//
// Le travail est confié à `after()` : la réponse de publication part d'abord,
// le Studio travaille ensuite. Si l'instance s'arrête en route, la tâche reste
// en base et le filet (`reprendre` : ouverture du Studio, cron) la termine.
// Toute erreur est avalée ici : le Studio ne fait jamais échouer une publication.

import { after } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"
import { studioPermis } from "./acces"
import { apresPublication, signaler } from "./moteur"

/** Programme le traitement Studio ; renvoie le lien de suivi quand le compte a le Studio. */
export async function signalerPublication(pageId: string, origine: "publication" | "ma-carte"): Promise<string | null> {
  try {
    const admin = createAdminClient()
    const { data: page } = await admin.from("pages").select("user_id").eq("id", pageId).maybeSingle()
    if (!page) return null
    const { data: prof } = await admin.from("profiles").select("plan").eq("id", page.user_id).maybeSingle()
    if (!studioPermis(prof?.plan, process.env.STUDIO_ESSAI)) return null
    after(async () => { await apresPublication(createAdminClient(), pageId, origine) })
    return `/dashboard/studio?page=${encodeURIComponent(pageId)}`
  } catch (e) {
    // J9 : la publication réussit quand même ; le suivi des erreurs, lui, l'apprend.
    await signaler(undefined, "déclencheur", e)
    return null
  }
}
