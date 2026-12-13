// Ce qu'on dit aux administrateurs d'un signalement (serveur seulement).
import { emailShell, emailH1, emailP, emailButton } from "@/lib/emailLayout"
import { escapeHtml } from "@/lib/escapeHtml"
import { MOTIFS, adresseDeLaCible, estUrgent, type Signalement } from "@/lib/signalement"

export function sujetDuSignalement(s: Signalement): string {
  return `${estUrgent(s.motif) ? "URGENT — " : ""}QRowg — signalement (${MOTIFS[s.motif]}) : ${s.cible === "page" ? "page" : "QR"} ${s.reference}`
}

export function corpsDuSignalement(s: Signalement, appUrl: string): string {
  const adresse = adresseDeLaCible(s, appUrl)
  return emailShell({
    preheader: sujetDuSignalement(s),
    content: [
      emailH1(estUrgent(s.motif) ? "Un contenu est signalé comme dangereux" : "Un contenu est signalé"),
      emailP(`<b>${escapeHtml(MOTIFS[s.motif])}</b> — ${s.cible === "page" ? "page" : "QR Code"} <a href="${escapeHtml(adresse)}" style="color:#C9A84C">${escapeHtml(adresse)}</a>`),
      s.details ? emailP(`« ${escapeHtml(s.details)} »`) : "",
      s.contact ? emailP(`Contact laissé : ${escapeHtml(s.contact)}`) : emailP("Aucun contact laissé."),
      emailP("Ouvrez l'adresse avec prudence. La modération suspend ou classe le signalement en un clic : le contenu suspendu ne s'affiche plus et ne redirige plus."),
      emailButton("Modérer →", `${appUrl}/dashboard/signalements`),
    ].join(""),
  })
}
