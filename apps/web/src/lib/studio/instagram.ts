// instagram.ts — ce que le Studio dit à Instagram, et rien d'autre (v543).
//
// L'API d'Instagram « avec connexion Instagram » (compte professionnel, sans
// page Facebook). Adresses relevées dans la documentation de Meta le
// 17 décembre 2026 ; elles n'ont JAMAIS été appelées pour de vrai par ce code
// (lot A : tout passe par un double au banc). À relire le jour de l'essai réel.
//
//   1. Le gérant est envoyé chez Instagram, qui le renvoie avec un code.
//   2. Le code s'échange contre un jeton court, puis contre un jeton de 60 jours.
//   3. Le jeton se prolonge (60 jours de plus) tant qu'il n'a pas expiré.
//   4. Publier = créer un « conteneur » depuis une image publique en JPEG,
//      attendre qu'il soit prêt, puis le publier.
//
// `appeler` est injecté : le banc donne un double, le serveur un `fetch` borné.
// Aucun jeton, aucun secret n'est jamais mis dans un message d'erreur.

import type { FormatId } from "./scene"

/** Les supports qu'Instagram reçoit, et le format du fichier qui part. Une story part sans légende. */
export const SUPPORTS_INSTAGRAM: Record<string, FormatId> = { post: "post", carre: "carre", story: "story", rappel: "rappel" }
export const STORIES_INSTAGRAM: ReadonlySet<string> = new Set(["story", "rappel"])

export const VERSION_API = "v26.0"
export const PERMISSIONS = ["instagram_business_basic", "instagram_business_content_publish"] as const
const GRAPHE = `https://graph.instagram.com/${VERSION_API}`

export type Appel = (url: string, init?: { method?: string; body?: URLSearchParams }) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>
/** `detail` (K4) : ce qu'Instagram a dit, tel quel (souvent en anglais) — pour le suivi des erreurs, jamais pour le gérant. */
export type ErreurInstagram = { ok: false; raison: "refus" | "reseau" | "jeton"; phrase: string; detail?: string }
type Rendu<T> = ({ ok: true } & T) | ErreurInstagram

/** L'adresse où envoyer le gérant. `etat` : la preuve signée que la demande vient de nous. */
export function adresseDeConnexion(appId: string, retour: string, etat: string): string {
  const q = new URLSearchParams({ client_id: appId, redirect_uri: retour, response_type: "code", scope: PERMISSIONS.join(","), state: etat })
  return `https://www.instagram.com/oauth/authorize?${q}`
}

/** Ce qu'Instagram a répondu, réduit à un code et un message court SANS rien de secret. */
function erreurDe(statut: number, corps: unknown): ErreurInstagram {
  const e = (corps as { error?: { code?: number; message?: string; error_user_msg?: string }; error_message?: string } | null) ?? null
  const code = e?.error?.code
  // 190 : jeton expiré ou retiré par le gérant depuis Instagram.
  if (code === 190 || statut === 401) return { ok: false, raison: "jeton", phrase: "Instagram ne reconnaît plus la connexion de ce compte. Reliez-le de nouveau dans les réglages du Studio." }
  const dit = String(e?.error?.error_user_msg || e?.error?.message || e?.error_message || "").replace(/\s+/g, " ").slice(0, 140)
  const detail = `${statut}${code !== undefined ? ` · code ${code}` : ""}${dit ? ` · ${dit}` : ""}`
  return { ok: false, raison: "refus", phrase: phraseDuRefus(code, statut), detail }
}

/**
 * K4 : Instagram répond en anglais ; le gérant lit une phrase en français qui dit quoi faire. Seuls les
 * codes génériques de l'API Graph sont traduits (limites de débit, autorisations, blocage) ; les autres
 * gardent une phrase prudente avec leur numéro. Le message d'origine part au suivi des erreurs (`detail`).
 * À confirmer sur de vrais refus au lot B : aucun appel réel n'a encore été fait.
 */
export function phraseDuRefus(code: number | undefined, statut: number): string {
  if (code === 4 || code === 17 || code === 32 || code === 613 || statut === 429) return "Instagram limite le nombre de demandes pour le moment. Réessayez dans une heure : rien n'a été publié."
  if (code === 10 || (code !== undefined && code >= 200 && code <= 299) || statut === 403) return "Instagram n'autorise pas la publication pour ce compte. Reliez-le de nouveau dans les réglages du Studio, en laissant la publication autorisée."
  if (code === 368) return "Instagram a bloqué cette action pour ce compte pendant un moment. Publiez depuis l'application Instagram, ou réessayez plus tard."
  if (statut >= 500) return "Instagram a un problème de son côté. Réessayez dans quelques minutes : rien n'a été publié."
  return `Instagram a refusé la demande${code !== undefined ? ` (code ${code})` : ""}. Réessayez ; si cela recommence, téléchargez l'image et publiez-la depuis Instagram.`
}

async function demander(appeler: Appel, url: string, init?: { method?: string; body?: URLSearchParams }): Promise<{ ok: true; corps: any } | ErreurInstagram> {
  try {
    const r = await appeler(url, init)
    const corps = await r.json().catch(() => null)
    if (!r.ok || (corps as any)?.error) return erreurDe(r.status, corps)
    return { ok: true, corps }
  } catch {
    return { ok: false, raison: "reseau", phrase: "Instagram n'a pas répondu. Réessayez dans un instant." }
  }
}

/** Le code du retour → un jeton de 60 jours, et l'identité du compte. */
export async function jetonDepuisLeCode(appeler: Appel, a: { appId: string; appSecret: string; retour: string; code: string }, maintenant: Date): Promise<Rendu<{ jeton: string; expireLe: string; compteId: string; nom: string }>> {
  const court = await demander(appeler, "https://api.instagram.com/oauth/access_token", {
    method: "POST", body: new URLSearchParams({ client_id: a.appId, client_secret: a.appSecret, grant_type: "authorization_code", redirect_uri: a.retour, code: a.code }),
  })
  if (!court.ok) return court
  // La réponse existe sous deux formes selon les versions : à plat, ou dans `data[0]`.
  const c = Array.isArray(court.corps?.data) ? court.corps.data[0] : court.corps
  if (!c?.access_token) return { ok: false, raison: "refus", phrase: "Instagram n'a pas donné d'accès." }
  const accordees = Array.isArray(c.permissions) ? c.permissions : String(c.permissions ?? "").split(",")
  if (!accordees.includes("instagram_business_content_publish")) return { ok: false, raison: "refus", phrase: "Vous n'avez pas autorisé la publication. Reliez de nouveau le compte en laissant cette autorisation cochée." }
  const long = await demander(appeler, `https://graph.instagram.com/access_token?${new URLSearchParams({ grant_type: "ig_exchange_token", client_secret: a.appSecret, access_token: c.access_token })}`)
  if (!long.ok) return long
  if (!long.corps?.access_token) return { ok: false, raison: "refus", phrase: "Instagram n'a pas donné d'accès durable." }
  const moi = await demander(appeler, `${GRAPHE}/me?${new URLSearchParams({ fields: "user_id,username,account_type", access_token: long.corps.access_token })}`)
  if (!moi.ok) return moi
  const compteId = String(moi.corps?.user_id ?? moi.corps?.id ?? "")
  if (!/^\d{1,32}$/.test(compteId)) return { ok: false, raison: "refus", phrase: "Instagram n'a pas dit de quel compte il s'agit." }
  return { ok: true, jeton: long.corps.access_token, expireLe: echeance(maintenant, long.corps.expires_in), compteId, nom: String(moi.corps?.username ?? "").slice(0, 60) }
}

const echeance = (maintenant: Date, secondes: unknown) => new Date(maintenant.getTime() + (Number(secondes) > 0 ? Number(secondes) : 60 * 86_400) * 1000).toISOString()

/** Soixante jours de plus pour un jeton encore valable. */
export async function prolongerLeJeton(appeler: Appel, jeton: string, maintenant: Date): Promise<Rendu<{ jeton: string; expireLe: string }>> {
  const r = await demander(appeler, `https://graph.instagram.com/refresh_access_token?${new URLSearchParams({ grant_type: "ig_refresh_token", access_token: jeton })}`)
  if (!r.ok) return r
  if (!r.corps?.access_token) return { ok: false, raison: "refus", phrase: "Instagram n'a pas prolongé l'accès." }
  return { ok: true, jeton: r.corps.access_token, expireLe: echeance(maintenant, r.corps.expires_in) }
}

/** Étape 1 de la publication : le conteneur. Une story n'a pas de légende. */
export async function creerLeConteneur(appeler: Appel, a: { compteId: string; jeton: string; image: string; legende?: string; story?: boolean }): Promise<Rendu<{ conteneurId: string }>> {
  const corps = new URLSearchParams({ image_url: a.image, access_token: a.jeton })
  if (a.story) corps.set("media_type", "STORIES")
  else if (a.legende) corps.set("caption", a.legende.slice(0, LEGENDE_MAX))
  const r = await demander(appeler, `${GRAPHE}/${a.compteId}/media`, { method: "POST", body: corps })
  if (!r.ok) return r
  const id = String(r.corps?.id ?? "")
  return /^\d{1,40}$/.test(id) ? { ok: true, conteneurId: id } : { ok: false, raison: "refus", phrase: "Instagram n'a pas accepté l'image." }
}

/** La légende d'Instagram tient en 2 200 signes. */
export const LEGENDE_MAX = 2200

export type EtatDuConteneur = "pret" | "en_cours" | "publie" | "erreur"
/** Où en est le conteneur ? « publie » : il l'a DÉJÀ été — on ne le republie pas. */
export async function etatDuConteneur(appeler: Appel, conteneurId: string, jeton: string): Promise<Rendu<{ etat: EtatDuConteneur }>> {
  const r = await demander(appeler, `${GRAPHE}/${conteneurId}?${new URLSearchParams({ fields: "status_code", access_token: jeton })}`)
  if (!r.ok) return r
  const s = String(r.corps?.status_code ?? "")
  return { ok: true, etat: s === "FINISHED" ? "pret" : s === "PUBLISHED" ? "publie" : s === "IN_PROGRESS" ? "en_cours" : "erreur" }
}

/** Étape 2 : publier le conteneur. C'est ICI que quelque chose devient public. */
export async function publierLeConteneur(appeler: Appel, a: { compteId: string; jeton: string; conteneurId: string }): Promise<Rendu<{ mediaId: string }>> {
  const r = await demander(appeler, `${GRAPHE}/${a.compteId}/media_publish`, { method: "POST", body: new URLSearchParams({ creation_id: a.conteneurId, access_token: a.jeton }) })
  if (!r.ok) return r
  const id = String(r.corps?.id ?? "")
  return id ? { ok: true, mediaId: id.slice(0, 64) } : { ok: false, raison: "refus", phrase: "Instagram n'a pas confirmé la publication." }
}
