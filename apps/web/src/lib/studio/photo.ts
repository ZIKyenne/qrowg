// photo.ts — les photos qu'une création du Studio peut porter.
//
// Le moteur de rendu serveur ne charge aucune ressource distante quelconque :
// une photo n'est acceptée que si elle est déjà PUBLIÉE sur la page du projet
// ET hébergée dans le stockage public de QRowg (bucket `page-assets`). Le
// serveur la télécharge lui-même, bornée en taille et en type, et la passe au
// moteur en données inline. Une adresse tapée dans le navigateur, une image
// Unsplash ou un serveur tiers ne sont jamais appelés.
// Module PUR.

type Bloc = { type: string; content?: Record<string, any> | null; is_visible?: boolean | null; visible?: boolean | null }

/** Le préfixe public du bucket des images de page, pour une base Supabase donnée. */
export function prefixeDesImages(supabaseUrl: string | undefined): string | null {
  try {
    const u = new URL(String(supabaseUrl ?? ""))
    if (u.protocol !== "https:" && !(u.protocol === "http:" && /^(localhost|127\.0\.0\.1)$/.test(u.hostname))) return null
    return `${u.origin}/storage/v1/object/public/page-assets/`
  } catch {
    return null
  }
}

const EXTENSION = /\.(jpe?g|png)(?:\?.*)?$/i

/** Cette adresse est-elle une image QRowg que le moteur a le droit de charger ? */
export function photoAutorisee(url: unknown, prefixe: string | null): url is string {
  if (!prefixe || typeof url !== "string" || url.length > 1000) return false
  if (!url.startsWith(prefixe)) return false
  const reste = url.slice(prefixe.length)
  // Pas de remontée de dossier, pas d'encodage qui en cacherait une.
  if (/\.\.|%2e|%2f|\\/i.test(reste)) return false
  return EXTENSION.test(reste)
}

/** Toutes les photos publiées sur la page (blocs visibles), dans l'ordre, sans doublon. */
export function photosDeLaPage(blocs: readonly Bloc[], prefixe: string | null, max = 24): string[] {
  const vues = new Set<string>()
  const visiter = (v: unknown, profondeur: number) => {
    if (vues.size >= max || profondeur > 3) return
    if (typeof v === "string") { if (photoAutorisee(v, prefixe)) vues.add(v); return }
    if (Array.isArray(v)) { v.forEach(x => visiter(x, profondeur + 1)); return }
    if (v && typeof v === "object") Object.values(v).forEach(x => visiter(x, profondeur + 1))
  }
  for (const b of blocs) if (b.is_visible !== false && b.visible !== false) visiter(b.content ?? {}, 0)
  return [...vues]
}

/** Types et taille acceptés au téléchargement (côté serveur). */
export const PHOTO_MAX_OCTETS = 6 * 1024 * 1024
export function typeDePhotoAccepte(contentType: string | null): "image/jpeg" | "image/png" | null {
  const t = (contentType ?? "").split(";")[0].trim().toLowerCase()
  return t === "image/jpeg" || t === "image/jpg" ? "image/jpeg" : t === "image/png" ? "image/png" : null
}
