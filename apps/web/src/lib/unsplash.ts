// unsplash — les obligations de l'API Unsplash, à un seul endroit (v453).
//
// La recherche de photos de l'atelier d'impression est en ligne (clé configurée
// en production). Les conditions de l'API demandent deux choses que l'atelier
// ne faisait pas :
//   - signaler qu'une photo est UTILISÉE (point d'accès `download`) quand on la
//     choisit — sans quoi l'application peut perdre son accès ;
//   - créditer le photographe et Unsplash par des LIENS portant
//     `utm_source=<application>&utm_medium=referral`.
// Module PUR.

export const UTM_SOURCE = "qrowg"

/** Un identifiant de photo Unsplash : court, sans rien qui puisse détourner l'adresse appelée. */
export const idPhotoValide = (id: unknown): id is string => typeof id === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(id)

/** L'adresse qui signale l'utilisation d'une photo (appelée côté serveur, avec la clé). */
export const adresseDeTelechargement = (id: string): string => `https://api.unsplash.com/photos/${encodeURIComponent(id)}/download`

/** Un lien de crédit : profil du photographe ou page d'accueil d'Unsplash, avec le marquage demandé. */
export function lienDeCredit(url?: string | null): string {
  let u: URL
  try { u = new URL(url || "https://unsplash.com/") } catch { u = new URL("https://unsplash.com/") }
  if (u.protocol !== "https:" || !/(^|\.)unsplash\.com$/.test(u.hostname)) u = new URL("https://unsplash.com/")
  u.searchParams.set("utm_source", UTM_SOURCE)
  u.searchParams.set("utm_medium", "referral")
  return u.toString()
}
