import { createServerSupabaseClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { accessibleOwnerIds } from "@/lib/team"
import PagesClient from "./PagesClient"
import { BLOCS_DE_CARTE } from "@/app/dashboard/builder/shared-renderer/models/epuises"
import { avisDeDestination, avisUtileAvecEtat } from "@/lib/destinationDuQr"
import type { OverrideDest } from "@/app/q/[code]/qrResolve"

export const metadata: Metadata = { title: "Mes pages - QRowg" }

// Mes pages — la liste des projets existants (audit du 14 novembre, C1/C2).
// Destination commune du menu « Pages » et du lien « Tout voir » de l'accueil.
// Le plafond suit le modèle de quota : 300 pages créables au plus (lib/quota).
const PLAFOND_LISTE = 300

export default async function MesPagesPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const ownerIds = await accessibleOwnerIds(supabase, user.id)
  const { data: pages } = await supabase
    .from("pages")
    .select("id, title, slug, status, total_views, updated_at, created_at, qr_codes(id, short_code, status, created_at, total_scans, expires_at, dest_override), blocks(type)")
    .in("user_id", ownerIds)
    .order("updated_at", { ascending: false })
    .limit(PLAFOND_LISTE)

  type QrDeLaPage = {
    id: string; short_code: string | null; status: string | null; created_at: string | null
    total_scans: number | null; expires_at: string | null; dest_override: unknown
  }

  // Le QR « de la page » = son plus ancien (celui créé avec elle) ; les autres sont des supports.
  const liste = ((pages as any[]) ?? []).map(({ qr_codes, blocks, ...p }) => {
    const qrs = ((qr_codes as QrDeLaPage[] | null) ?? [])
      .filter(q => q.short_code).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
    const carte = ((blocks as { type: string }[] | null) ?? []).some(b => (BLOCS_DE_CARTE as readonly string[]).includes(b.type))
    // Ce qu'un client voit en scannant le QR de cette page, aujourd'hui. Le
    // jugement vient du même juge que le scan (lib/ouMeneLeScan) : l'écran ne
    // réécrit aucune règle, il lit un verdict. Pas de QR = rien d'imprimé, donc
    // rien à dire.
    const premier = qrs[0]
    const avis = premier
      ? avisDeDestination({
          statut: premier.status,
          expireLe: premier.expires_at,
          override: premier.dest_override as OverrideDest,
          pageId: p.id,
          page: { slug: p.slug, status: p.status },
          scans: premier.total_scans,
        })
      : null
    // Chaque ligne porte déjà son état (« Brouillon », « En pause ») : on ne le
    // redit pas. Une urgence, elle, passe toujours.
    const aMontrer = avisUtileAvecEtat(avis, { etatMontre: true }) ? avis : null
    return {
      ...p, carte,
      qr: premier?.short_code ?? null, qrId: premier?.id ?? null, qrStatut: premier?.status ?? null,
      avis: aMontrer ? { urgence: aMontrer.urgence, titre: aMontrer.titre, detail: aMontrer.detail } : null,
    }
  })
  return <PagesClient pages={liste} />
}
