import { createServerSupabaseClient } from "@/lib/supabase/server"
import { accessibleOwnerIds } from "@/lib/team"
import { redirect, notFound } from "next/navigation"
import type { Metadata } from "next"
import { carteDeLaPage } from "@/app/dashboard/builder/shared-renderer/models/epuises"
import { menuSectionViewModel } from "@/app/dashboard/builder/shared-renderer/models/menuSection"
import { menuTabsViewModel } from "@/app/dashboard/builder/shared-renderer/models/menuTabs"
import { rubriquesDesAutresCartes } from "@/app/dashboard/builder/shared-renderer/models/autresCartes"
import { fichesDeLEtablissement } from "@/lib/monEtablissement"
import MonEtablissement from "./MonEtablissement"

export const metadata: Metadata = { title: "Mon établissement - QRowg" }
export const dynamic = "force-dynamic"

// « Mon établissement » : la page en cinq fiches. Même lecture que Ma carte — sous RLS,
// parmi les pages du compte et de son équipe ; une page qu'on ne peut pas lire répond
// comme une page qui n'existe pas. Le brouillon de l'éditeur fait foi (c'est lui qu'on
// complète), pas la version publiée.
export default async function MonEtablissementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: page } = await supabase.from("pages").select("id, title, slug, status").eq("id", id).in("user_id", await accessibleOwnerIds(supabase, user.id)).maybeSingle()
  if (!page) notFound()
  const { data: blocs } = await supabase.from("blocks").select("id, type, content, is_visible, position").eq("page_id", id).order("position", { ascending: true })

  const lus = (blocs ?? []).map((b: any) => ({ id: b.id, type: b.type, content: b.content, position: b.position, visible: b.is_visible !== false }))
  const produits = carteDeLaPage(lus, { section: menuSectionViewModel, onglets: menuTabsViewModel, autres: rubriquesDesAutresCartes })
    .reduce((n, r) => n + r.plats.length, 0)
  return <MonEtablissement page={page as any} fiches={fichesDeLEtablissement(page.id, lus, produits, new Date())} />
}
