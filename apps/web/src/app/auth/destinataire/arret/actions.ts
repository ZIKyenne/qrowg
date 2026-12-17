"use server"

// Le clic « Ne plus recevoir ces e-mails » de la page /auth/destinataire/arret.
// Pas de session : la personne n'a pas forcément de compte QRowg. Le lien signé
// est la seule clé. Règle : lib/studio/desabonnement.ts.

import { redirect } from "next/navigation"
import { createAdminClient } from "@/lib/supabase/server"
import { secretDuStudio } from "@/lib/studio/confirmation"
import { couperLeRecap, lireLeLien, type Issue } from "@/lib/studio/desabonnement"

export async function confirmerLArret(formData: FormData): Promise<void> {
  const l = lireLeLien({ u: formData.get("u"), j: formData.get("j") })
  let issue: Issue = "introuvable"
  if (l) {
    try { issue = await couperLeRecap(createAdminClient(), l, secretDuStudio()) } catch { issue = "panne" }
  }
  redirect(`/auth/destinataire/arret?issue=${issue}`)
}
