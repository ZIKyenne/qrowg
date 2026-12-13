// envoyerEmail.ts — un e-mail refusé n'est pas un e-mail parti.
//
// Resend ne LÈVE pas ses refus : il les rend (`{ data, error }`). Sept envois du
// produit attendaient l’envoi dans un `try/catch` et ne lisaient
// pas la réponse. Résultat : « Message envoyé ! » sur /contact, « Invitation
// envoyée » dans l'équipe, et les e-mails de paiement du webhook Stripe, sans que
// personne n'apprenne jamais qu'ils n'étaient pas partis.
//
// Ici la réponse est lue, une fois : refusé ou en panne, l'appelant reçoit `false`
// (à lui de ne pas dire le contraire) et l'incident rejoint le suivi des erreurs
// — sans l'adresse du destinataire, que `nettoyerMessage` masque.
//
// Serveur uniquement. N'échoue jamais : il répond.

import { Resend } from "resend"
import { EMAIL_FROM } from "@/lib/emailFrom"
import { texteDeLEmail } from "@/lib/emailLayout"
import { signalerErreur } from "@/lib/erreursProd"

export type EmailAEnvoyer = { to: string; subject: string; html: string; replyTo?: string }

export async function envoyerEmail(m: EmailAEnvoyer, lieu: string): Promise<boolean> {
  const cle = process.env.RESEND_API_KEY
  // Poste de développement, aperçu : pas de clé, pas d'envoi — et pas d'alerte.
  if (!cle) { console.warn(`[email] RESEND_API_KEY absente : rien n'est parti de ${lieu}`); return false }
  let raison: string
  try {
    const { error } = await new Resend(cle).emails.send({ from: EMAIL_FROM, ...m, text: texteDeLEmail(m.html) })
    if (!error) return true
    raison = error.message
  } catch (e) {
    raison = (e as Error)?.message ?? String(e)
  }
  await signalerErreur({ origine: "serveur", message: `E-mail non parti : ${raison}`, lieu, genre: "email" })
  return false
}
