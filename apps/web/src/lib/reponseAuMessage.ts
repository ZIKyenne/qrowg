// reponseAuMessage — répondre à un message reçu sans quitter QRowg (Étape 4).
//
// Avant : « Écrire » ouvrait la messagerie du téléphone (mailto:). Le commerçant
// quittait QRowg, recopiait le contexte, et rien ne gardait trace de la réponse :
// le message restait « Nouveau » et un collègue de l'équipe répondait une
// deuxième fois.
//
// Maintenant : la réponse s'écrit sous le message, part par e-mail au client
// (« Répondre » dans sa boîte arrive chez le commerçant : Reply-To = l'adresse de
// connexion de celui qui répond, jamais `profiles.email`, réécrivable), et reste
// dans le fil du message.
//
// Ce module est PUR : nettoyage du texte, sujet, e-mail, fil. La route
// /api/leads/[id]/repondre fait les vérifications d'accès et l'envoi.

import { emailShell, emailP } from "@/lib/emailLayout"
import { escapeHtml as esc } from "@/lib/escapeHtml"
import { adresseEmailValide } from "@/lib/lienDeContact"

/** Une réponse de commerçant, pas une lettre : 2 000 signes (comme /contact). */
export const REPONSE_MAX = 2000
/** Le message du client cité sous la réponse : assez pour se souvenir, pas plus. */
export const CITATION_MAX = 600

export type ReponseNettoyee = { ok: true; texte: string } | { ok: false; erreur: string }

/** Refuse plutôt que couper : une réponse tronquée en silence change de sens. */
export function nettoyerReponse(brut: unknown): ReponseNettoyee {
  if (typeof brut !== "string") return { ok: false, erreur: "Écrivez votre réponse." }
  const texte = brut.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").replace(/\n{3,}/g, "\n\n").trim()
  if (!texte) return { ok: false, erreur: "Écrivez votre réponse." }
  if (texte.length > REPONSE_MAX) return { ok: false, erreur: `Votre réponse dépasse ${REPONSE_MAX.toLocaleString("fr-FR")} caractères.` }
  return { ok: true, texte }
}

/** On ne propose « Répondre » qu'à un message qui porte une adresse qu'on accepterait d'écrire. */
export function peutRepondre(lead: { email?: string | null }): boolean {
  return adresseEmailValide(lead.email) !== null
}

/** Une ligne d'en-tête d'e-mail : sans retour à la ligne, bornée. */
function ligne(s: string, n: number): string {
  return s.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n)
}

export function sujetDeLaReponse(nomDeLaPage: string | null | undefined, type?: string | null): string {
  const nom = ligne(nomDeLaPage || "", 80)
  const objet = type === "reservation" || type === "booking" ? "votre réservation" : type === "quote" ? "votre demande de devis" : type === "register" ? "votre inscription" : "votre message"
  return nom ? `${nom} : réponse à ${objet}` : `Réponse à ${objet}`
}

/** Le texte de la réponse en paragraphes HTML, échappés. */
function paragraphes(texte: string): string {
  return texte.split(/\n{2,}/).map(p => emailP(esc(p).replace(/\n/g, "<br>"), 14)).join("")
}

export function htmlDeLaReponse(o: { nomDeLaPage: string | null | undefined; prenom?: string | null; texte: string; messageInitial?: string | null }): string {
  const nom = ligne(o.nomDeLaPage || "", 80)
  const prenom = ligne(o.prenom || "", 60)
  const cite = (o.messageInitial || "").trim()
  const citation = cite
    ? `<div style="margin:22px 0 0;padding:12px 16px;border-left:2px solid rgba(255,255,255,0.14);font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#8A8478;">`
      + `<p style="margin:0 0 4px;">Votre message :</p>`
      + `<p style="margin:0;">${esc(cite.length > CITATION_MAX ? cite.slice(0, CITATION_MAX).trimEnd() + "…" : cite).replace(/\n/g, "<br>")}</p></div>`
    : ""
  return emailShell({
    preheader: o.texte,
    brandName: nom || undefined,
    content: (prenom ? emailP(`Bonjour ${esc(prenom)},`, 14) : emailP("Bonjour,", 14)) + paragraphes(o.texte) + citation,
    // Le client n'a pas de compte QRowg : pas de « Gérer les notifications ».
    footer: `${nom ? esc(nom) + " vous a répondu" : "Réponse envoyée"} avec QRowg. Pour lui écrire, répondez simplement à cet e-mail.`,
  })
}

// ── Le fil d'un message ─────────────────────────────────────────────────────

export type Reponse = { id: string; lead_id: string; corps: string; created_at: string }

/** Les réponses d'un message, dans l'ordre où elles sont parties. */
export function reponsesDuMessage(leadId: string, reponses: readonly Reponse[]): Reponse[] {
  return reponses.filter(r => r.lead_id === leadId).slice().sort((a, b) => a.created_at.localeCompare(b.created_at))
}

/** Regroupe les réponses par message : une passe, pas un filtre par carte. */
export function reponsesParMessage(reponses: readonly Reponse[]): Map<string, Reponse[]> {
  const m = new Map<string, Reponse[]>()
  for (const r of reponses) {
    const l = m.get(r.lead_id)
    if (l) l.push(r); else m.set(r.lead_id, [r])
  }
  for (const l of m.values()) l.sort((a, b) => a.created_at.localeCompare(b.created_at))
  return m
}
