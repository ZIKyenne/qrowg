// POST /api/leads/[id]/repondre — répondre par e-mail à un message reçu (Étape 4).
//
// Qui peut répondre : celui qui peut MODIFIER le message (propriétaire, admin ou
// éditeur de l'équipe). La preuve n'est pas recalculée ici : on marque le
// message lu avec le client de session, et la RLS « Maj leads equipe » tranche ;
// `.select("id")` dit si elle a laissé passer (une mise à jour refusée par la
// RLS ne lève pas d'erreur, elle ne touche aucune ligne).
//
// Ce que la route refuse, pour ne pas devenir un relais d'e-mails :
//  · une réponse vide ou trop longue (`nettoyerReponse`, jamais coupée) ;
//  · plus de 20 réponses par heure et par compte, 10 par message ;
//  · un message de plus de 90 jours, ou sans adresse valable.
//
// L'e-mail part de l'adresse d'envoi de QRowg, au nom de la page ; « Répondre »
// chez le client arrive à l'adresse de CONNEXION de celui qui répond (jamais
// `profiles.email`, réécrivable par l'utilisateur).
//
// Sans la table `lead_reponses` (migration 20261230090000 non appliquée), la
// route répond 503 et n'envoie rien : la réponse doit rester dans le fil.
import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient, createAdminClient } from "@/lib/supabase/server"
import { accessibleOwnerIds } from "@/lib/team"
import { rateLimit } from "@/lib/rateLimit"
import { envoyerEmail } from "@/lib/envoyerEmail"
import { pageAffichee } from "@/lib/versionEnLigne"
import { prenomAffichable } from "@/lib/accuseReceptionLead"
import { nettoyerReponse, peutRepondre, sujetDeLaReponse, htmlDeLaReponse } from "@/lib/reponseAuMessage"

const JOURS_MAX = 90
const PAR_MESSAGE_MAX = 10
const tableAbsente = (e: { code?: string; message?: string } | null) =>
  !!e && (e.code === "42P01" || e.code === "PGRST205" || /lead_reponses/i.test(e.message || ""))

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 })

  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Message introuvable" }, { status: 404 })

  const corps = await req.json().catch(() => ({} as Record<string, unknown>))
  const reponse = nettoyerReponse(corps?.texte)
  if (!reponse.ok) return NextResponse.json({ error: reponse.erreur }, { status: 400 })

  if (!(await rateLimit("repondre:" + user.id, 20, 3_600_000))) {
    return NextResponse.json({ error: "Trop de réponses envoyées en une heure. Réessayez un peu plus tard." }, { status: 429 })
  }

  const ownerIds = await accessibleOwnerIds(supabase as any, user.id)
  const { data: lead } = await supabase.from("leads")
    .select("id, user_id, page_id, type, name, email, message, status, created_at")
    .eq("id", id).in("user_id", ownerIds).maybeSingle()
  if (!lead || !lead.user_id) return NextResponse.json({ error: "Message introuvable" }, { status: 404 })
  if (!peutRepondre(lead)) return NextResponse.json({ error: "Ce message n'a pas d'adresse e-mail." }, { status: 400 })
  if (Date.now() - new Date(lead.created_at).getTime() > JOURS_MAX * 86_400_000) {
    return NextResponse.json({ error: `Ce message a plus de ${JOURS_MAX} jours : écrivez-lui depuis votre messagerie.` }, { status: 400 })
  }
  if (!user.email) return NextResponse.json({ error: "Votre compte n'a pas d'adresse e-mail pour recevoir la suite." }, { status: 400 })

  // Le droit d'écrire, prouvé par la base : un lecteur de l'équipe ne répond pas.
  // (Le message est lu : il vient d'être ouvert pour y répondre.)
  const { data: maj } = await supabase.from("leads").update({ is_read: true }).eq("id", lead.id).select("id")
  if (!maj?.length) return NextResponse.json({ error: "Vous ne pouvez pas répondre à ce message." }, { status: 403 })

  const admin = createAdminClient()
  const reponses = admin.from("lead_reponses" as any) as any
  const { count, error: errCompte } = await reponses.select("id", { count: "exact", head: true }).eq("lead_id", lead.id)
  if (tableAbsente(errCompte)) return NextResponse.json({ error: "La réponse depuis QRowg n'est pas encore disponible.", indisponible: true }, { status: 503 })
  if ((count ?? 0) >= PAR_MESSAGE_MAX) return NextResponse.json({ error: "Vous avez déjà beaucoup répondu à ce message : continuez depuis votre messagerie." }, { status: 429 })

  const { data: ligne } = await admin.from("pages").select("*").eq("id", lead.page_id).maybeSingle()
  const nomDeLaPage = ligne ? String(pageAffichee(ligne).title || "") : ""

  const parti = await envoyerEmail({
    to: lead.email!,
    subject: sujetDeLaReponse(nomDeLaPage, lead.type),
    html: htmlDeLaReponse({ nomDeLaPage, prenom: prenomAffichable(lead.name), texte: reponse.texte, messageInitial: lead.message }),
    replyTo: user.email,
  }, "api/leads/repondre")
  if (!parti) return NextResponse.json({ error: "La réponse n'est pas partie. Réessayez dans un instant." }, { status: 502 })

  // Partie : un message « Nouveau » passe « En cours » (un collègue ne répond pas une deuxième fois).
  const statut = lead.status === "new" || !lead.status ? "in_progress" : lead.status
  if (statut !== lead.status) await supabase.from("leads").update({ status: statut }).eq("id", lead.id)

  const { data: enregistree, error } = await reponses
    .insert({ lead_id: lead.id, owner_id: lead.user_id, auteur_id: user.id, corps: reponse.texte })
    .select("id, lead_id, corps, created_at").single()
  // Partie mais pas rangée : on le dit, sans prétendre l'inverse.
  if (error || !enregistree) return NextResponse.json({ ok: true, envoyee: true, rangee: false, statut })
  return NextResponse.json({ ok: true, envoyee: true, rangee: true, statut, reponse: enregistree })
}
