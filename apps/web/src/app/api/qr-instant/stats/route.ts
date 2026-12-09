// /api/qr-instant/stats?id=<uuid> — statistiques DÉTAILLÉES d'un lien dynamique
// (par jour / appareil / pays, 30 derniers jours). Réservé au plan Pro et au-dessus
// (canDynStats). Données réelles agrégées depuis
// instant_scan_events (RLS : le propriétaire ne lit que ses événements).

import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { canDynStats } from "@/lib/plans"
import { aggregateScanEvents } from "@/lib/scanStats"
import { toutesLesLignes } from "@/lib/lectureParPages"

export async function GET(req: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const id = req.nextUrl.searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 })

  // Gating : stats détaillées uniquement à partir du plan Pro.
  const { data: prof } = await supabase.from("profiles").select("plan").eq("id", user.id).single()
  if (!canDynStats(prof?.plan)) return NextResponse.json({ detailed: false })

  const since = new Date(Date.now() - 30 * 86400000).toISOString()
  // Par tranches : `.limit(5000)` ne passait pas le plafond du projet (1 000
  // lignes par réponse). Au-delà de 1 000 scans en 30 jours, les jours les plus
  // anciens disparaissaient EN SILENCE et le total affiché était faux.
  let events: { scanned_at: string; device: string | null; country: string | null }[]
  try {
    events = await toutesLesLignes((de, a) => supabase
      .from("instant_scan_events")
      .select("scanned_at, device, country")
      .eq("instant_qr_id", id).eq("user_id", user.id) // RLS + double filtre : ne lit que ses propres scans
      .gte("scanned_at", since)
      .order("scanned_at", { ascending: false }).order("id", { ascending: false })
      .range(de, a))
  } catch {
    // Une lecture incomplète ne s'affiche pas comme un chiffre.
    return NextResponse.json({ error: "Statistiques indisponibles" }, { status: 503 })
  }

  const stats = aggregateScanEvents(events, 30, Date.now())
  return NextResponse.json({ detailed: true, ...stats })
}
