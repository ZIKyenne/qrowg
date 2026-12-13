// /api/admin/signalements — la modération (vague 2, point 6).
//
// GET  : les signalements, les plus récents d'abord (administrateurs seulement).
// POST : { id, action: "suspendre" | "retablir" | "classer" }.
//   - suspendre : la page ou le QR ne s'affiche plus et ne redirige plus
//     (`suspendu_le`, que seul le serveur peut écrire) ; tous les signalements
//     encore ouverts sur la même cible passent « suspendu » ;
//   - retablir  : la suspension est levée, ses signalements sont classés ;
//   - classer   : rien n'est suspendu, le signalement est fermé.
//
// Qui n'est pas administrateur reçoit 404, comme les écrans d'administration :
// la route n'avoue même pas exister. La décision d'accès lit l'adresse de la
// SESSION (user.email), jamais une colonne de profil.

import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { createServerSupabaseClient, createAdminClient } from "@/lib/supabase/server"
import { estAdministrateur } from "@/lib/admin"
import { oublierDestination } from "@/lib/derniereDestination"

const ACTIONS = ["suspendre", "retablir", "classer"] as const
type Action = (typeof ACTIONS)[number]
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function administrateur(): Promise<boolean> {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  return !!user && estAdministrateur(user.email)
}
const introuvable = () => NextResponse.json({ error: "Introuvable" }, { status: 404 })

export async function GET() {
  if (!(await administrateur())) return introuvable()
  const { data, error } = await (createAdminClient() as any)
    .from("signalements").select("*").order("cree_le", { ascending: false }).limit(200)
  if (error) return NextResponse.json({ error: "Les signalements n'ont pas pu être lus." }, { status: 503 })
  return NextResponse.json({ signalements: data ?? [] })
}

/** Pose ou lève la suspension sur la cible. `false` : rien n'a été écrit. */
async function suspension(base: any, cible: string, reference: string, quand: string | null): Promise<boolean> {
  if (cible === "page") {
    const { data, error } = await base.from("pages").update({ suspendu_le: quand }).eq("slug", reference).select("id")
    if (error || !data?.length) return false
    try { revalidatePath(`/${reference}`) } catch { /* hors requête (bancs) */ }
    return true
  }
  const qr = await base.from("qr_codes").update({ suspendu_le: quand }).eq("short_code", reference).select("id")
  const inst = qr.error || qr.data?.length ? { data: [], error: null } : await base.from("instant_qrs").update({ suspendu_le: quand }).eq("short_code", reference).select("id")
  if (qr.error || inst.error || !(qr.data?.length || inst.data?.length)) return false
  // Le secours de panne (dernière destination connue) ne doit pas rouvrir un QR suspendu.
  if (quand) await oublierDestination(reference)
  return true
}

export async function POST(req: NextRequest) {
  if (!(await administrateur())) return introuvable()
  const corps = await req.json().catch(() => null) as { id?: unknown; action?: unknown } | null
  const id = typeof corps?.id === "string" && UUID.test(corps.id) ? corps.id : null
  const action = ACTIONS.includes(corps?.action as Action) ? (corps!.action as Action) : null
  if (!id || !action) return NextResponse.json({ error: "Demande illisible." }, { status: 400 })

  const base = createAdminClient() as any
  const { data: s, error } = await base.from("signalements").select("id, cible, reference, statut").eq("id", id).maybeSingle()
  if (error) return NextResponse.json({ error: "Le signalement n'a pas pu être lu." }, { status: 503 })
  if (!s) return introuvable()

  const maintenant = new Date().toISOString()
  if (action !== "classer") {
    const fait = await suspension(base, s.cible, s.reference, action === "suspendre" ? maintenant : null)
    if (!fait) return NextResponse.json({ error: "Le contenu n'a pas pu être modifié (disparu, ou migration non appliquée)." }, { status: 409 })
  }
  const statut = action === "suspendre" ? "suspendu" : "classe"
  // Suspendre ferme aussi les signalements encore ouverts sur la même cible ;
  // rétablir classe tous ceux que la suspension avait fermés (la cible est en ligne).
  const maj = action === "classer"
    ? base.from("signalements").update({ statut, traite_le: maintenant }).eq("id", id)
    : base.from("signalements").update({ statut, traite_le: maintenant }).eq("cible", s.cible).eq("reference", s.reference).eq("statut", action === "suspendre" ? "nouveau" : "suspendu")
  const { error: errMaj } = await maj
  if (errMaj) return NextResponse.json({ error: "Le contenu est modifié, mais le signalement n'a pas pu être mis à jour." }, { status: 503 })
  return NextResponse.json({ ok: true, statut })
}
