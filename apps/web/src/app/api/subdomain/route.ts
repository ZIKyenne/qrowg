// app/api/subdomain/route.ts
// Gestion des sous-domaines personnalisés: vérification + réservation + modification
//
// La règle du nom (forme, longueur, noms réservés) vit dans lib/sousDomaine.ts,
// partagée avec l'écran Profil qui écrit la même colonne (v415).

import { createServerSupabaseClient, createAdminClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { serverError } from "@/lib/apiError"
import { rateLimit, ipOf } from "@/lib/rateLimit"
import { verifierNom } from "@/lib/sousDomaine"

// GET ?username=xxx — vérifier disponibilité
export async function GET(req: NextRequest) {
  const demande = req.nextUrl.searchParams.get("username")
  if (!demande?.trim()) return NextResponse.json({ error: "username requis" }, { status: 400 })

  const verdict = verifierNom(demande)
  if (!verdict.ok) {
    return NextResponse.json({ available: false, reason: verdict.raison })
  }
  const username = verdict.nom

  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  // Session obligatoire + limite de débit : cet endpoint dit si un nom est pris,
  // il ne doit pas servir à énumérer les comptes.
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  if (!(await rateLimit("subdomain:" + ipOf(req), 30, 60_000))) {
    return NextResponse.json({ error: "Trop de vérifications" }, { status: 429 })
  }

  // Le client de session ne voit que SA ligne de profiles depuis la fermeture de
  // la table : il répondait « disponible » pour tout nom pris par un autre compte,
  // et le POST retombait sur 23505. Le test d'unicité passe par la clé de service,
  // et ne renvoie qu'un booléen.
  const { data: existing, error: lectureErr } = await createAdminClient()
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle()
  if (lectureErr) return NextResponse.json({ error: "Vérification impossible" }, { status: 500 })

  if (existing) {
    // Si c'est le même utilisateur → "c'est le vôtre"
    if (existing.id === user.id) {
      return NextResponse.json({ available: false, reason: "C'est déjà votre sous-domaine actuel", isOwn: true })
    }
    return NextResponse.json({ available: false, reason: "Ce sous-domaine est déjà pris" })
  }

  return NextResponse.json({ available: true, subdomain: `${username}.qrowg.com` })
}

// POST — réserver ou modifier le sous-domaine
export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  // Un corps illisible, ou un nom qui n'est pas du texte, répondait 500 (v415).
  const corps = await req.json().catch(() => null)
  const verdict = verifierNom(corps?.username)
  if (!verdict.ok) return NextResponse.json({ error: verdict.raison }, { status: 400 })
  const clean = verdict.nom

  // Vérifier disponibilité (clé de service : le client de session ne voit que sa ligne).
  // Une lecture refusée n'est pas « libre » : on le dit au lieu d'écrire à l'aveugle.
  const { data: existing, error: lectureErr } = await createAdminClient()
    .from("profiles")
    .select("id")
    .eq("username", clean)
    .neq("id", user.id)
    .maybeSingle()
  if (lectureErr) return serverError("subdomain", lectureErr)

  if (existing) return NextResponse.json({ error: "Ce sous-domaine est déjà pris" }, { status: 409 })

  // Mettre à jour le username dans profiles (client de session : RLS = sa ligne)
  const { data, error } = await supabase
    .from("profiles")
    .update({ username: clean })
    .eq("id", user.id)
    .select("username")
    .single()

  // Course entre la vérification et l'écriture : l'index unique tranche (23505).
  if (error?.code === "23505") return NextResponse.json({ error: "Ce sous-domaine vient d'être pris" }, { status: 409 })
  if (error) return serverError("subdomain", error)

  return NextResponse.json({
    ok:        true,
    username:  data.username,
    subdomain: `${data.username}.qrowg.com`,
  })
}

// DELETE — libérer le sous-domaine
export async function DELETE() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  // Confirmé par la ligne relue : sans elle, une écriture qui ne touche rien
  // (RLS, profil absent) répondait « libéré » alors que le nom restait pris.
  const { data, error } = await supabase
    .from("profiles")
    .update({ username: null })
    .eq("id", user.id)
    .select("id")

  if (error) return serverError("subdomain", error)
  if (!data?.length) return NextResponse.json({ error: "Profil introuvable" }, { status: 404 })
  return NextResponse.json({ ok: true })
}
