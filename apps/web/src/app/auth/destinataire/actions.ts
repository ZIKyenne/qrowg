"use server"

// Le clic de la destinataire d'un récapitulatif Studio. Pas de session : la
// personne n'a pas forcément de compte QRowg. Le lien signé est la seule clé.

import { redirect } from "next/navigation"
import { createAdminClient } from "@/lib/supabase/server"
import { confirmerParLien, lireLeLien, secretDuStudio } from "@/lib/studio/confirmation"

export async function confirmerDestinataire(formData: FormData): Promise<void> {
  const l = lireLeLien({ u: String(formData.get("u") ?? ""), x: String(formData.get("x") ?? ""), j: String(formData.get("j") ?? "") })
  let issue = "invalide"
  if (l) {
    try { issue = await confirmerParLien(createAdminClient(), l, new Date(), secretDuStudio()) } catch { issue = "panne" }
  }
  redirect(`/auth/destinataire?issue=${issue}`)
}
