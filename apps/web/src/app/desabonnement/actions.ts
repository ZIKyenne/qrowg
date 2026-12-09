"use server"

// Le clic « Me désabonner » de la page /desabonnement. Pas de session : l'abonné
// lit peut-être son e-mail sur un autre appareil. Le jeton signé est la clé.

import { redirect } from "next/navigation"
import { createAdminClient } from "@/lib/supabase/server"
import { couperLeRapport, lireLeLienDeDesabonnement, type Issue } from "@/lib/desabonnementDuRapport"

export async function confirmerDesabonnement(formData: FormData): Promise<void> {
  const l = lireLeLienDeDesabonnement({ user: formData.get("user"), freq: formData.get("freq"), token: formData.get("token") })
  let issue: Issue = "introuvable"
  if (l) {
    try { issue = await couperLeRapport(createAdminClient(), l) } catch { issue = "panne" }
  }
  redirect(`/desabonnement?issue=${issue}${l ? `&freq=${l.freq}` : ""}`)
}
