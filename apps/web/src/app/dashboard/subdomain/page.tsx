import { createServerSupabaseClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import SubdomainPanel from "./SubdomainPanel"
import { SOUS_DOMAINES_ACTIFS } from "@/lib/adressesDuNom"
import { PageHeader } from "@/components/ui/PageHeader"
import { largeurDuContenu } from "@/lib/largeurDesEcrans"

export const metadata = { title: `${SOUS_DOMAINES_ACTIFS ? "Sous-domaine" : "Adresse QRowg"} — QRowg` }

export default async function SubdomainServerPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .single()

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", padding:"var(--qd-gouttiere) var(--qd-gouttiere) 80px", fontFamily: "inherit" }}>
      <div style={{ maxWidth: largeurDuContenu("formulaire"), marginRight:"auto" }}>
        {/* v1347 : le seul écran du menu sans titre de page — il s'ouvrait sur une carte titrée en 15 px. */}
        <PageHeader title={SOUS_DOMAINES_ACTIFS ? "Sous-domaine" : "Adresse QRowg"} gap={28}
          sub={SOUS_DOMAINES_ACTIFS ? "Vos pages sur votre-nom.qrowg.com." : "Vos pages sur qrowg.com/@votre-nom."} />
        <SubdomainPanel currentUsername={profile?.username ?? null} />
      </div>
    </div>
  )
}
