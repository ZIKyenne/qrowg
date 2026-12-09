// desabonnementDuRapport — le lien « Se désabonner » des rapports par e-mail.
//
// Trois défauts, relevés le 9 décembre (deux abonnés actifs en production) :
//   - un simple GET désabonnait. Or un antivirus de messagerie (Safe Links,
//     filtres d'entreprise) ouvre les liens d'un e-mail tout seul : l'abonné
//     pouvait perdre son rapport sans avoir rien demandé ;
//   - l'écriture n'était pas confirmée : on annonçait « désabonné » sans le savoir ;
//   - la confirmation redirigeait vers `/unsubscribed`, une page qui n'existe pas.
//
// Désormais : le lien ouvre `/desabonnement`, qui VÉRIFIE et n'écrit rien ; le
// bouton poste ; l'écriture se confirme par la ligne qu'elle rend. Le POST
// « un clic » des messageries (RFC 8058, en-tête List-Unsubscribe-Post) passe
// par la même porte.

import { jetonValide } from "@/lib/secretQuiSeCompare"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Base = any

export type Frequence = "weekly" | "monthly"
export type LienDeDesabonnement = { user: string; freq: Frequence; token: string }
export type Verdict =
  | { ok: true; id: string; freq: Frequence; actif: boolean }
  | { ok: false; motif: "invalide" | "introuvable" }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Le lien tel qu'il arrive (adresse ou formulaire). null s'il est incomplet ou mal formé. */
export function lireLeLienDeDesabonnement(p: Record<string, unknown>): LienDeDesabonnement | null {
  const v = (k: string) => (typeof p[k] === "string" ? (p[k] as string) : "")
  const user = v("user"), freq = v("freq"), token = v("token")
  if (!UUID.test(user) || (freq !== "weekly" && freq !== "monthly") || !token || token.length > 200) return null
  return { user, freq, token }
}

export const nomDuRapport = (f: Frequence): string => (f === "weekly" ? "hebdomadaire" : "mensuel")

/** L'abonnement que ce lien désigne, si son jeton l'ouvre. Ne modifie rien. */
export async function abonnementDuLien(admin: Base, l: LienDeDesabonnement): Promise<Verdict> {
  const { data, error } = await admin.from("report_subscriptions")
    .select("id, enabled").eq("user_id", l.user).eq("frequency", l.freq).maybeSingle()
  if (error) throw new Error("abonnement illisible")
  if (!data) return { ok: false, motif: "introuvable" }
  // Un jeton faux et un abonnement absent se disent pareil : la page ne sert
  // pas d'oracle pour savoir qui est abonné à quoi.
  if (!jetonValide(l.token, data.id)) return { ok: false, motif: "introuvable" }
  return { ok: true, id: data.id, freq: l.freq, actif: data.enabled !== false }
}

export type Issue = "fait" | "deja" | "introuvable" | "panne"

/** Coupe le rapport. « fait » seulement si la base rend la ligne écrite. */
export async function couperLeRapport(admin: Base, l: LienDeDesabonnement): Promise<Issue> {
  const v = await abonnementDuLien(admin, l)
  if (!v.ok) return "introuvable"
  if (!v.actif) return "deja"
  const { data, error } = await admin.from("report_subscriptions")
    .update({ enabled: false }).eq("id", v.id).select("id")
  if (error) throw new Error("désabonnement non enregistré")
  return data?.length ? "fait" : "panne"
}

/** L'adresse de la page de confirmation (lien visible de l'e-mail). */
export function lienDeLaPage(appUrl: string, userId: string, freq: Frequence, token: string): string {
  const q = new URLSearchParams({ user: userId, freq, token })
  return `${appUrl}/desabonnement?${q}`
}

/** L'adresse du désabonnement « un clic » (en-tête List-Unsubscribe, POST). */
export function lienUnClic(appUrl: string, userId: string, freq: Frequence, token: string): string {
  const q = new URLSearchParams({ user: userId, freq, token })
  return `${appUrl}/api/reports/unsubscribe?${q}`
}
