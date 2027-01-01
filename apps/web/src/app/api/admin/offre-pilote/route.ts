// /api/admin/offre-pilote — accorde l'offre pilote (3 mois d'Établissement) au
// compte qui possède une page, désignée par son adresse publique (feuille de
// route 2027, décision du 1er janv.). Les règles sont dans lib/offrePilote.
//
// POST { slug } → { ok: true, fin } | { error }. Qui n'est pas administrateur
// reçoit 404, comme les autres routes d'administration. L'accès lit l'adresse de
// la SESSION, jamais une colonne de profil. Aucune adresse e-mail ne circule :
// la page désigne le compte.

import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient, createAdminClient } from "@/lib/supabase/server"
import { estAdministrateur } from "@/lib/admin"
import { accorderPilote, PHRASES_REFUS, DUREE_PILOTE_JOURS } from "@/lib/offrePilote"

const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !estAdministrateur(user.email)) return NextResponse.json({ error: "Introuvable" }, { status: 404 })

  const corps = await req.json().catch(() => null) as { slug?: unknown } | null
  // On accepte l'adresse collée telle quelle : « qrowg.com/mon-bar », « /mon-bar », « @mon-bar ».
  const brut = typeof corps?.slug === "string" ? corps.slug.trim().toLowerCase() : ""
  const slug = brut.replace(/^https?:\/\//, "").replace(/^[^/]*\//, "").replace(/^@/, "").replace(/[/?#].*$/, "")
  if (!SLUG.test(slug)) return NextResponse.json({ error: "Adresse de page illisible." }, { status: 400 })

  const admin = createAdminClient() as any
  const page = await admin.from("pages").select("user_id").eq("slug", slug).maybeSingle()
  if (page.error) return NextResponse.json({ error: "La base n'a pas répondu." }, { status: 503 })
  if (!page.data?.user_id) return NextResponse.json({ error: "Aucune page à cette adresse." }, { status: 404 })

  const profil = await admin.from("profiles").select("plan, pro_bonus_until, plan_before_bonus").eq("id", page.data.user_id).maybeSingle()
  const seuil = new Date(Date.now() + 31 * 864e5).toISOString()
  const pilotes = await admin.from("profiles").select("id", { count: "exact", head: true }).gt("pro_bonus_until", seuil)
  if (profil.error || !profil.data || pilotes.error) return NextResponse.json({ error: "La base n'a pas répondu." }, { status: 503 })

  const decision = accorderPilote(profil.data, pilotes.count ?? 0)
  if (!decision.ok) return NextResponse.json({ error: PHRASES_REFUS[decision.refus] }, { status: 409 })

  // Le déclencheur enforce_pro_bonus passe le compte en Établissement à l'écriture.
  const maj = await admin.from("profiles").update(decision.maj).eq("id", page.data.user_id).select("id")
  if (maj.error || !maj.data?.length) return NextResponse.json({ error: "L'offre n'a pas pu être enregistrée." }, { status: 503 })
  return NextResponse.json({ ok: true, fin: decision.maj.pro_bonus_until, jours: DUREE_PILOTE_JOURS })
}
