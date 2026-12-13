// ─────────────────────────────────────────────────────────────────────────────
// PRÉVENIR LE PROPRIÉTAIRE D'UN NOUVEAU MESSAGE — côté serveur uniquement.
//
// Cette logique vivait dans /api/emails/new-lead, une route ANONYME que le
// navigateur appelait après l'enregistrement du lead. Lu dans le code le
// 4 septembre : n'importe qui pouvait l'appeler directement, sans lead réel,
// avec un contenu libre et sans borne — un relais d'e-mails ouvert, depuis
// @qrowg.com, vers le propriétaire de n'importe quelle page.
//
// Désormais c'est /api/leads qui appelle ceci, APRÈS l'insertion réussie, avec
// les champs déjà bornés. La route publique n'existe plus.
// ─────────────────────────────────────────────────────────────────────────────
import { texteDeLEmail } from "./emailLayout"
import { Resend } from "resend"
import { createAdminClient } from "@/lib/supabase/server"
import { EMAIL_FROM } from "@/lib/emailFrom"
import { escapeHtml as esc } from "@/lib/escapeHtml"
import { emailShell, emailH1, emailButton } from "@/lib/emailLayout"
import { pageAffichee } from "@/lib/versionEnLigne"
import { destinataireDuBloc } from "@/lib/destinataireLead"
import { lienEmail, lienTelephone, adresseEmailValide } from "./lienDeContact"
import { peutRecevoir } from "./consentementEmail"

const TYPE_LABELS: Record<string, string> = {
  quote: "Demande de devis", reservation: "Réservation", booking: "Réservation événement",
  register: "Inscription événement", rsvp: "Réponse RSVP", form: "Nouveau message",
  serveur: "Appel en salle",
}


export type LeadPourEmail = {
  pageId: string
  /** Bloc a l'origine du message : sert a lire l'adresse choisie par le commercant. */
  blockId?: string | null
  type?: string | null
  name?: string | null
  email?: string | null
  phone?: string | null
  message?: string | null
  data?: Record<string, unknown> | null
}

/** Borne les champs libres avant de les mettre dans un e-mail (défense en profondeur). */
export function bornerLead(l: LeadPourEmail): LeadPourEmail {
  const s = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null)
  const data: Record<string, unknown> = {}
  if (l.data && typeof l.data === "object") {
    for (const [k, v] of Object.entries(l.data).slice(0, 30)) {
      if (!Object.hasOwn(l.data, k)) continue
      data[k.slice(0, 60)] = typeof v === "string" ? v.slice(0, 500) : v == null ? "" : String(v).slice(0, 500)
    }
  }
  return { pageId: l.pageId, blockId: s(l.blockId, 80), type: s(l.type, 40), name: s(l.name, 200), email: s(l.email, 200), phone: s(l.phone, 60), message: s(l.message, 3000), data }
}

export async function notifierProprietaireLead(brut: LeadPourEmail): Promise<{ envoye: boolean; raison?: string; id?: string }> {
  const { pageId, blockId, type, name, email, phone, message, data } = bornerLead(brut)
  try {
    const admin = createAdminClient()

    // Propriétaire de la page + préférences
    // Vague 4 (types générés) : la lecture demandait `pages.blocks`, une colonne qui
    // n'existe pas (les blocs ont leur table). La base refusait la requête, `page`
    // revenait vide, et l'e-mail au commerçant ne partait JAMAIS (« page introuvable »).
    // Présent depuis le 6 sept. ; aucune demande reçue en production à ce jour.
    const [{ data: page }, { data: blocsDeLaPage }] = await Promise.all([
      admin.from("pages").select("*").eq("id", pageId).single(),   // `*` : version_publiee
      admin.from("blocks").select("id, content").eq("page_id", pageId),
    ])
    if (!page) return { envoye: false, raison: "page introuvable" }
    // Le visiteur a écrit depuis la version EN LIGNE (D1-B) : une adresse à moitié
    // tapée dans le brouillon, ou un bloc qui en est retiré, ne détourne pas sa demande.
    const enLigne = pageAffichee({ ...page, blocks: blocsDeLaPage ?? [] } as Record<string, any>)

    const { data: profile } = await admin
      .from("profiles")
      .select("email, full_name, preferences")
      .eq("id", page.user_id)
      .single()

    // L'adresse saisie sur le bloc prime sur celle du compte : c'est ce que le
    // commercant a explicitement demande. A defaut, l'adresse du compte.
    const to = destinataireDuBloc(enLigne.blocks, blockId) ?? profile?.email
    if (!to) return { envoye: false, raison: "pas de destinataire" }
    // Respecte l'opt-out si défini
    if (!peutRecevoir("lead", profile?.preferences)) return { envoye: false, raison: "opt-out" }

    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) return { envoye: false, raison: "Resend non configuré" }
    const resend = new Resend(apiKey)

    const label = (type && Object.hasOwn(TYPE_LABELS, type) ? TYPE_LABELS[type] : null) || "Nouveau message"
    const rows: string[] = []
    if (name) rows.push(`<tr><td style="color:#8A8478;padding:4px 0">Nom</td><td style="color:#F5F0E8;text-align:right;font-weight:600">${esc(name)}</td></tr>`)
    // L'adresse vient du visiteur : « a@b.fr?bcc=… » mettrait le commerçant en
    // copie cachée d'un tiers dès qu'il clique pour répondre (lot v114).
    const repondre = lienEmail(email)
    if (email) rows.push(`<tr><td style="color:#8A8478;padding:4px 0">Email</td><td style="text-align:right">${repondre ? `<a href="${repondre}" style="color:#C9A84C;font-weight:600">${esc(email)}</a>` : esc(email)}</td></tr>`)
    if (phone) rows.push(`<tr><td style="color:#8A8478;padding:4px 0">Téléphone</td><td style="text-align:right"><a href="${lienTelephone(phone)}" style="color:#C9A84C;font-weight:600">${esc(phone)}</a></td></tr>`)
    Object.entries(data || {}).forEach(([k, v]) => {
      if (["nom", "email", "telephone"].includes(k.toLowerCase())) return
      rows.push(`<tr><td style="color:#8A8478;padding:4px 0">${esc(k)}</td><td style="color:#F5F0E8;text-align:right;font-weight:500">${esc(String(v))}</td></tr>`)
    })

    const content = `
      <div style="display:inline-block;background:rgba(201,168,76,0.12);border:1px solid rgba(201,168,76,0.3);border-radius:20px;padding:5px 14px;color:#C9A84C;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:16px;">${esc(label)}</div>
      ${emailH1("Nouveau message reçu")}
      <p style="margin:0 0 22px;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#8A8478;">Depuis votre page <strong style="color:#B8B2A4;">« ${esc(enLigne.title)} »</strong></p>
      ${message ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:rgba(201,168,76,0.06);border:1px solid rgba(201,168,76,0.2);border-radius:12px;margin:0 0 18px;"><tr><td style="padding:16px 18px;font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#F5F0E8;line-height:1.6;white-space:pre-wrap;">${esc(message)}</td></tr></table>` : ""}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;margin:0 0 28px;">${rows.join("")}</table>
      ${emailButton("Voir dans mes messages →", "https://qrowg.com/dashboard/leads")}
    `
    const html = emailShell({ preheader: `${label} sur votre page « ${enLigne.title} »`, content })

    const { data: sent, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to,
      // L'adresse et le nom viennent du VISITEUR et partent dans les en-têtes (v411).
      // Bruts, une adresse mal tapée (« jean@gmail ») faisait refuser TOUT l'envoi —
      // le message était en base, le commerçant jamais prévenu — et une liste
      // (« a@x.fr, b@y.fr ») l'aurait fait répondre à un tiers.
      replyTo: adresseEmailValide(email) ?? undefined,
      subject: `${label} — ${(name || "").replace(/[\r\n\t]+/g, " ").trim() || "nouveau contact"}`,
      html,
      text: texteDeLEmail(html),
    })
    if (error) return { envoye: false, raison: String((error as any)?.message || error) }
    return { envoye: true, id: sent?.id }
  } catch (e) {
    return { envoye: false, raison: e instanceof Error ? e.message : "erreur" }
  }
}
