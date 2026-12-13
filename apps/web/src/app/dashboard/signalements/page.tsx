import { redirect, notFound } from "next/navigation"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { estAdministrateur } from "@/lib/admin"
import Moderation from "./Moderation"

export const metadata = { title: "Signalements — QRowg", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

// La modération des signalements (vague 2, point 6). Même doctrine que
// /dashboard/pilotage : `notFound()` pour qui n'est pas administrateur,
// `ADMIN_EMAILS` vide ⇒ personne. La liste est lue par /api/admin/signalements.
export default async function SignalementsPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")
  if (!estAdministrateur(user.email)) notFound()
  return <Moderation />
}
