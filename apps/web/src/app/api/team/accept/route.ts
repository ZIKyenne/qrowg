import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient, createAdminClient } from "@/lib/supabase/server"
import { canTeam, teamLimit } from "@/lib/plans"
import { etatInvitation } from "@/lib/invitationsEquipe"
import { signalerErreur } from "@/lib/erreursProd"

// POST — accepter une invitation via son token (l'utilisateur connecté rejoint l'équipe).
export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  let body: { token?: string } = {}
  try { body = await req.json() } catch {}
  const token = (body.token ?? "").trim()
  if (!token) return NextResponse.json({ error: "Lien d’invitation incomplet : ouvrez le lien reçu par e-mail." }, { status: 400 })

  const admin = createAdminClient()
  const { data: inv } = await admin.from("team_invitations")
    .select("id, team_id, email, role, accepted_at, expires_at, created_at")
    .eq("token", token)
    .maybeSingle()
  if (!inv) return NextResponse.json({ error: "Invitation introuvable ou expirée." }, { status: 404 })
  if (inv.accepted_at) return NextResponse.json({ error: "Invitation déjà utilisée." }, { status: 410 })
  // Même règle que la liste et le compteur de sièges — `lib/invitationsEquipe`.
  if (etatInvitation({ expires_at: inv.expires_at, created_at: inv.created_at }) === "expiree") {
    return NextResponse.json({ error: "Invitation expirée. Demandez-en une nouvelle." }, { status: 410 })
  }

  // L'e-mail de l'invitation doit correspondre au compte connecté — celui de la
  // CONNEXION (auth), jamais `profiles.email` : l'utilisateur réécrit cette
  // colonne lui-même depuis le navigateur (la RLS ne verrouille que plan et
  // stripe_customer_id). Un lien transféré + un profil réécrit faisaient entrer
  // n'importe qui, au rôle de l'invitation (v398, joué dans bancEquipe.test).
  if (!user.email || user.email.trim().toLowerCase() !== inv.email.trim().toLowerCase()) {
    return NextResponse.json({ error: "Cette invitation vise une autre adresse e-mail." }, { status: 403 })
  }

  // Revérifier le plan + les sièges du PROPRIÉTAIRE au moment de l'acceptation :
  // l'invitation a pu être émise en Business puis le compte rétrogradé (le token
  // resterait sinon valide et donnerait un accès payant après rétrogradation).
  const { data: team } = await admin.from("teams").select("owner_id").eq("id", inv.team_id).single()
  if (!team) return NextResponse.json({ error: "Équipe introuvable." }, { status: 404 })
  const { data: ownerProf } = await admin.from("profiles").select("plan").eq("id", team.owner_id).single()
  if (!canTeam(ownerProf?.plan)) {
    return NextResponse.json({ error: "La fonction Équipe n'est plus active sur ce compte." }, { status: 403 })
  }
  // Siège disponible ? (sauf si déjà membre — l'acceptation est idempotente.)
  const { data: already } = await admin.from("team_members")
    .select("user_id").eq("team_id", inv.team_id).eq("user_id", user.id).maybeSingle()
  if (!already) {
    const limit = teamLimit(ownerProf?.plan) ?? 0
    const { count } = await admin.from("team_members")
      .select("id", { count: "exact", head: true }).eq("team_id", inv.team_id)
    if ((count ?? 0) >= limit) {
      return NextResponse.json({ error: "L'équipe est complète (limite de sièges atteinte)." }, { status: 403 })
    }
  }

  // Rejoint l'équipe (idempotent).
  const { error: joinErr } = await admin.from("team_members")
    .upsert({ team_id: inv.team_id, user_id: user.id, role: inv.role, invited_by: null }, { onConflict: "team_id,user_id" })
  if (joinErr) return NextResponse.json({ error: "Impossible de rejoindre l'équipe." }, { status: 500 })

  // L'entrée dans l'équipe a eu lieu : un échec ici ne la dément pas, mais le lien
  // resterait valable après un retrait de l'équipe. Il est donc signalé.
  const { error: marqueErr } = await admin.from("team_invitations").update({ accepted_at: new Date().toISOString() }).eq("id", inv.id)
  if (marqueErr) await signalerErreur({ origine: "serveur", message: `Invitation acceptée mais non marquée : ${marqueErr.message}`, lieu: "/api/team/accept", genre: "equipe" })

  return NextResponse.json({ ok: true, teamId: inv.team_id })
}
