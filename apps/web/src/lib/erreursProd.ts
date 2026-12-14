// erreursProd.ts — être prévenu d'une erreur de production (feuille de route, vague 4 point 3).
//
// Avant : une erreur serveur ou navigateur ne prévenait personne. L'écran d'erreur
// s'affichait au client, une ligne se perdait dans les journaux de l'hébergeur.
//
// Ici, option « maison » (décision du 12 déc.) : aucune dépendance, aucun outil externe.
//   1. une ligne reconnaissable dans les journaux, TOUJOURS (« [ERREUR] ») ;
//   2. l'erreur comptée dans `erreurs_prod`, une ligne par empreinte (même erreur, même
//      lieu = même ligne) : la base dit si c'est nouveau ou si ça revient après 24 h ;
//   3. un e-mail aux administrateurs (ADMIN_EMAILS) dans ces deux cas, 6 par heure au plus.
//      Table absente (migration pas encore appliquée) : l'e-mail part quand même, une fois
//      par empreinte et par 24 h, sur le limiteur.
//
// Rien de personnel n'est gardé : le message est nettoyé (e-mails, jetons, identifiants,
// nombres longs masqués), le lieu est un chemin sans requête dont les identifiants sont
// remplacés par « :id ». Rien ici ne jette : un signalement raté ne fait rien échouer.

import { administrateurs } from "@/lib/admin"
import { rateLimit } from "@/lib/rateLimit"
import { emailShell, emailH1, emailP, texteDeLEmail } from "@/lib/emailLayout"
import { EMAIL_FROM } from "@/lib/emailFrom"
import { escapeHtml } from "@/lib/escapeHtml"
import { fetchBorne } from "@/lib/appelQuiNAttendPas"

export type OrigineErreur = "serveur" | "navigateur"
export type ErreurSignalee = { origine: OrigineErreur; message: string; lieu: string; genre?: string }

export const MESSAGE_MAX = 300
export const LIEU_MAX = 120
export const ALERTES_PAR_HEURE = 6

/** Le message sans rien de personnel ni d'unique : deux occurrences d'une même erreur se ressemblent. */
export function nettoyerMessage(brut: unknown): string {
  return String(brut ?? "")
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "<email>")
    .replace(/\bhttps?:\/\/[^\s"'<>]+/g, u => u.split(/[?#]/)[0])
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "<id>")
    .replace(/\b(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{20,}\b/g, "<jeton>")
    .replace(/\d{4,}/g, "<n>")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MESSAGE_MAX)
}

/** Le chemin sans requête ni ancre, identifiants masqués. */
export function lieuDe(brut: unknown): string {
  const chemin = String(brut ?? "").replace(/^https?:\/\/[^/]+/i, "").split(/[?#]/)[0] || "/"
  return chemin
    .split("/")
    .map(s => (/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(s) || /\d{3,}/.test(s) || s.length > 40 ? ":id" : s))
    .join("/")
    .slice(0, LIEU_MAX)
}

/** Ce que Next lève exprès (redirection, 404) et le bruit des navigateurs : pas des erreurs. */
export function estDuBruit(message: string, digest?: string): boolean {
  if (digest && /^(NEXT_REDIRECT|NEXT_NOT_FOUND|NEXT_HTTP_ERROR_FALLBACK|DYNAMIC_SERVER_USAGE|BAILOUT_TO_CLIENT_SIDE_RENDERING)/.test(digest)) return true
  // Le visiteur est parti avant la fin du chargement : rien n'a échoué (v510).
  if (/^(Error: )?The destination stream closed early\.?$/.test(message.trim())) return true
  return /^(Script error\.?|ResizeObserver loop|NEXT_REDIRECT|NEXT_NOT_FOUND)/.test(message.trim())
}

/** FNV-1a 32 bits, en hexadécimal : stable, sans dépendance, assez pour distinguer des erreurs. */
export function empreinteDe(e: ErreurSignalee): string {
  const s = `${e.origine}|${e.genre ?? ""}|${e.lieu}|${e.message}`
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 }
  return h.toString(16).padStart(8, "0")
}

export function sujetDeLAlerte(e: ErreurSignalee): string {
  return `QRowg — erreur ${e.origine} : ${e.message.slice(0, 80)}`
}

export function corpsDeLAlerte(e: ErreurSignalee, empreinte: string, quand: Date): string {
  return emailShell({
    preheader: sujetDeLAlerte(e),
    content: [
      emailH1(e.origine === "serveur" ? "Une erreur côté serveur" : "Une erreur dans le navigateur d'un visiteur"),
      emailP(`Le ${escapeHtml(quand.toISOString())}, sur <b>${escapeHtml(e.lieu)}</b>${e.genre ? ` (${escapeHtml(e.genre)})` : ""} :`),
      emailP(`<code>${escapeHtml(e.message)}</code>`),
      emailP(`Empreinte <b>${escapeHtml(empreinte)}</b> : la table <code>erreurs_prod</code> compte ses occurrences. Une même erreur ne réécrit que si elle revient après 24 h ; 6 alertes par heure au plus. Les journaux de l'hébergeur portent chaque occurrence sous « [ERREUR] ».`),
    ].join(""),
  })
}

type BaseErreurs = { rpc: (fn: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }> }

/**
 * Faut-il alerter ? La base le dit (nouvelle, ou revenue après 24 h) ; sans base
 * joignable, le limiteur tient le même rôle (une fois par empreinte et par 24 h).
 */
async function aAlerter(empreinte: string, e: ErreurSignalee, base: BaseErreurs | null): Promise<boolean> {
  if (base) {
    try {
      const { data, error } = await base.rpc("signaler_erreur", { p_empreinte: empreinte, p_origine: e.origine, p_lieu: e.lieu, p_message: e.message })
      if (!error && typeof data === "boolean") return data
    } catch { /* table absente, base injoignable : on passe au limiteur */ }
  }
  return rateLimit(`erreur:${empreinte}`, 1, 24 * 60 * 60_000)
}

async function baseDuServeur(): Promise<BaseErreurs | null> {
  try {
    const { createAdminClient } = await import("@/lib/supabase/server")
    return createAdminClient() as unknown as BaseErreurs
  } catch { return null }
}

/** Le point d'entrée unique : serveur (instrumentation) et navigateur (/api/erreurs). */
export async function signalerErreur(brut: { origine: OrigineErreur; message: unknown; lieu: unknown; genre?: string; digest?: string }, base?: BaseErreurs | null): Promise<"ignoree" | "comptee" | "alertee"> {
  try {
    const e: ErreurSignalee = {
      origine: brut.origine,
      message: nettoyerMessage(brut.message) || "(message vide)",
      lieu: lieuDe(brut.lieu),
      ...(brut.genre ? { genre: String(brut.genre).replace(/[^\w-]/g, "").slice(0, 20) } : {}),
    }
    if (estDuBruit(e.message, brut.digest)) return "ignoree"
    const empreinte = empreinteDe(e)
    console.error(`[ERREUR] ${e.origine} ${empreinte} ${e.lieu}${e.genre ? ` (${e.genre})` : ""} — ${e.message}`)
    const alerter = await aAlerter(empreinte, e, base === undefined ? await baseDuServeur() : base)
    const a = administrateurs()
    const cle = process.env.RESEND_API_KEY
    if (!alerter || !a.length || !cle) return "comptee"
    if (!(await rateLimit("alerte:erreurs", ALERTES_PAR_HEURE, 60 * 60_000))) return "comptee"
    const html = corpsDeLAlerte(e, empreinte, new Date())
    const res = await fetchBorne("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: EMAIL_FROM, to: a, subject: sujetDeLAlerte(e), html, text: texteDeLEmail(html) }),
    }, "visiteur")
    return res.ok ? "alertee" : "comptee"
  } catch { return "comptee" }
}
