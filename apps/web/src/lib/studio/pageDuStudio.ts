import "server-only"
import { versionDe, pageAffichee } from "@/lib/versionEnLigne"

// pageDuStudio.ts — ce qu'une page apporte à une création : son identité
// visuelle, ses photos publiées, la destination de son QR.
//
// Tout est lu avec le client de la SESSION (RLS) : une page d'un autre espace
// ne donne rien, même publiée. La destination et les photos sont calculées
// ici, côté serveur — le navigateur ne fait que choisir parmi elles.

import type { Espace } from "./espace"
import { identiteAvecReglages, identiteDeLaPage, type Identite } from "./identite"
import { photosDeLaPage, prefixeDesImages } from "./photo"
import { destinationDuStudio, type Destination } from "./destination"

export type ContexteDePage = { pageId: string; titre: string; identite: Identite; photos: string[]; destination: Destination | null }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function contexteDeLaPage(e: Espace, pageId: string | null | undefined, instagram?: string | null): Promise<ContexteDePage | null> {
  if (!pageId || !UUID.test(pageId)) return null
  // `*` : version_publiee (D1-B). Photos, nom, adresse : ce que voient les clients
  // (la version publiée), pas un brouillon — « seulement une photo PUBLIÉE » (P0.1).
  const { data: ligne } = await e.supabase.from("pages").select("*").eq("id", pageId).maybeSingle()
  if (!ligne || ligne.user_id !== e.proprietaire) return null
  const version = ligne.status === "published" ? versionDe(ligne) : null
  const page = version ? pageAffichee(ligne) : ligne
  const [{ data: blocs }, { data: qrs }] = await Promise.all([
    version
      ? Promise.resolve({ data: [...(version.blocks ?? [])].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)) })
      : e.supabase.from("blocks").select("id, type, content, is_visible, position").eq("page_id", pageId).order("position", { ascending: true }),
    e.supabase.from("qr_codes").select("short_code, status, expires_at, dest_override, page_id").eq("page_id", pageId).order("created_at", { ascending: true }).limit(20),
  ])
  const b = (blocs ?? []) as any[]
  const identite = identiteAvecReglages(identiteDeLaPage(page, b), { instagram })
  const photos = photosDeLaPage(b, prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL))
  const destination = destinationDuStudio(process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com", page, (qrs ?? []) as any[])
  return { pageId, titre: page.title || page.slug || "Ma page", identite, photos, destination }
}
