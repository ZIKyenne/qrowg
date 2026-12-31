import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"
import { escapeHtml as esc } from "@/lib/escapeHtml"
import { emailShell, emailH1 } from "@/lib/emailLayout"
import { rateLimit, ipOf } from "@/lib/rateLimit"
import { adresseEmailValide, lienEmail } from "@/lib/lienDeContact"
import { champBorne, limite } from "@/lib/limitesDeSaisie"
import { envoyerEmail } from "@/lib/envoyerEmail"
import { ADRESSE_DE_CONTACT } from "@/lib/adresseDeContact"

// Le formulaire /contact. Un message part par e-mail vers CONTACT_EMAIL ; s'il ne
// part pas, il est rangé dans `contact_messages` ; si rien ne l'a reçu, on le DIT.
//
// Avant le 13 déc., la route répondait « envoyé » dans tous les cas : la réponse de
// Resend n'était pas lue (une adresse mal formée en `replyTo` suffit à un refus),
// et l'archivage passait par la session du visiteur, que la table refuse — aucune
// ligne n'y est jamais entrée.
//
// La table ne reçoit que ce que l'e-mail n'a pas porté : pas de seconde copie des
// coordonnées de chaque visiteur, ni de son adresse IP.

const refus = (error: string, status = 400) => NextResponse.json({ error }, { status })

/** L'e-mail que reçoit l'équipe. Tout ce que le visiteur a tapé est échappé. */
function corpsDuMessage(m: { name: string; email: string; subject: string; message: string }): string {
  return emailShell({
    preheader: `Message de ${m.name}`,
    content: `
      <div style="display:inline-block;background:rgba(201,168,76,0.12);border:1px solid rgba(201,168,76,0.3);border-radius:20px;padding:5px 14px;color:#C9A84C;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;margin-bottom:16px;">Formulaire de contact</div>
      ${emailH1("Nouveau message de contact")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;margin:0 0 18px;">
        <tr><td style="color:#8A8478;padding:4px 0;">Nom</td><td style="color:#F5F0E8;text-align:right;font-weight:600;">${esc(m.name)}</td></tr>
        <tr><td style="color:#8A8478;padding:4px 0;">Email</td><td style="text-align:right;"><a href="${lienEmail(m.email) ?? "#"}" style="color:#C9A84C;font-weight:600;text-decoration:none;">${esc(m.email)}</a></td></tr>
        <tr><td style="color:#8A8478;padding:4px 0;">Sujet</td><td style="color:#F5F0E8;text-align:right;font-weight:500;">${esc(m.subject)}</td></tr>
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:rgba(201,168,76,0.06);border:1px solid rgba(201,168,76,0.2);border-radius:12px;">
        <tr><td style="padding:16px 18px;font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#F5F0E8;line-height:1.6;white-space:pre-wrap;">${esc(m.message)}</td></tr>
      </table>`,
  })
}

export async function POST(req: NextRequest) {
  const ip = ipOf(req)
  // Anti-spam : 3 messages par adresse et par heure, via le limiteur partagé
  // (Upstash quand il est configuré).
  if (!(await rateLimit("contact:" + ip, 3, 3600_000))) return refus("Trop de messages envoyés. Veuillez réessayer plus tard.", 429)

  const body = await req.json().catch(() => null)
  if (!body || typeof body !== "object") return refus("Requête illisible.")
  // Honeypot anti-bot (champ caché) : on ne dit rien à un robot.
  if ((body as any).website) return NextResponse.json({ success: true })

  const b = body as Record<string, unknown>
  const name = champBorne(b.name, "contactNom")
  if (!name || name.length < 2) return refus("Nom invalide.")
  const email = adresseEmailValide(b.email)?.toLowerCase()
  if (!email) return refus("E-mail invalide.")
  // Sur une ligne : le sujet devient un en-tête d'e-mail.
  const subject = champBorne(typeof b.subject === "string" ? b.subject.replace(/\s+/g, " ") : null, "contactSujet")
  if (!subject || subject.length < 3) return refus("Sujet trop court.")
  const message = typeof b.message === "string" ? b.message.trim() : ""
  if (message.length < 10) return refus("Message trop court (min. 10 caractères).")
  if (message.length > limite("contactMessage")) return refus(`Message trop long (max. ${limite("contactMessage")} caractères).`)

  const to = process.env.CONTACT_EMAIL
  if (!to) console.warn("Contact: CONTACT_EMAIL absent -> message rangé dans contact_messages")
  if (to && await envoyerEmail({ to, replyTo: email, subject: `[Contact] ${subject}`, html: corpsDuMessage({ name, email, subject, message }) }, "/api/contact")) {
    return NextResponse.json({ success: true })
  }

  // L'e-mail n'est pas parti : le message ne doit pas se perdre pour autant.
  // Clé de service : la table n'est ouverte à aucun visiteur.
  try {
    const { error } = await createAdminClient().from("contact_messages").insert({ name, email, subject, message })
    if (!error) return NextResponse.json({ success: true })
    console.error("[contact] message non rangé :", error.message)
  } catch (e) {
    console.error("[contact] message non rangé :", (e as Error)?.message)
  }
  return refus(`Votre message n'a pas pu être envoyé. Réessayez dans quelques minutes, ou écrivez directement à ${ADRESSE_DE_CONTACT}.`, 502)
}
