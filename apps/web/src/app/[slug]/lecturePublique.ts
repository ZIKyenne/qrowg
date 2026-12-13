// lecturePublique.ts — Une seule lecture en base par scan.
//
// Un scan faisait TROIS allers-retours vers Supabase : les métadonnées relisaient
// la page (avec ses blocs), puis la page se relisait elle-même, puis ses blocs —
// ces deux derniers l'un APRÈS l'autre. À chaud, chaque aller-retour coûte peu ;
// au réveil d'une fonction (mesuré le 20 nov. : +0,3 à +2 s sur le premier scan
// après 5 min de calme), chacun ouvre une connexion neuve. La page publique ne
// peut pas être mise en cache (le nonce CSP de v164 la rend dynamique, et on le
// garde), donc le temps se gagne ici : une requête, partagée entre
// `generateMetadata` et la page par `cache()` (même requête HTTP = même lecture).

import { cache } from "react"
import { createAdminClient } from "@/lib/supabase/server"
import { pageAffichee } from "@/lib/versionEnLigne"

// ── L'adresse de réveil ─────────────────────────────────────────────────────
//
// Mesuré le 21 nov. : le premier scan après quelques minutes de calme attend
// 2 à 3 s le démarrage de la fonction (0,4 s une fois chaude). Une sonde externe
// appelle cette adresse toutes les 5 min pour la garder chaude. Il FAUT qu'elle
// passe par cette route : une route /api vit dans une autre fonction (mesuré :
// /api réveillé, la page restait à 2,5 s ; une adresse de page, elle, la
// réveille → 0,4 s). Le `~` la rend impossible à prendre pour un commerçant
// (contrainte slug_format ^[a-z0-9_-]{2,60}$) ; elle n'est pas réservée, donc
// le middleware lui pose le nonce comme à une vraie page : même chemin.
export const ADRESSE_DE_REVEIL = "~reveil"
export const estLAdresseDeReveil = (slug: string) => slug === ADRESSE_DE_REVEIL

/** Au-delà, la lecture de la page est signalée (journaux Vercel). */
export const SEUIL_LECTURE_LENTE_MS = 300

/**
 * Ce que fait la sonde de réveil : une lecture minuscule, pour que la base soit
 * chaude elle aussi. Mesuré le 21 nov. (v321) : avec la seule fonction réveillée,
 * la lecture du premier scan après une pause prenait encore 620–685 ms (sous
 * 300 ms à chaud). Une ligne, une colonne, aucune donnée de commerçant renvoyée.
 */
export async function reveillerLaBase(): Promise<void> {
  await createAdminClient().from("pages").select("id").limit(1)
}

export interface BlocLu {
  position?: number | null
  is_visible?: boolean | null
  [cle: string]: unknown
}

/**
 * Les blocs que la page affiche : visibles, dans l'ordre de position — ce que
 * faisaient `.eq("is_visible", true).order("position")` côté base. Tri stable :
 * deux positions égales gardent l'ordre lu.
 */
export function blocsAffiches<T extends BlocLu>(blocs: T[] | null | undefined): T[] {
  return (blocs ?? [])
    .filter((b) => b.is_visible === true)
    .map((b, i) => [b, i] as const)
    .sort(([a, ia], [b, ib]) => (a.position ?? 0) - (b.position ?? 0) || ia - ib)
    .map(([b]) => b)
}

/**
 * La page publiée et TOUS ses blocs (masqués compris : `jugerPage`, dans les
 * métadonnées, les a toujours tous lus). Une page en pause est lue aussi, mais
 * ses blocs ne quittent jamais le serveur : la page ne les transmet pas.
 */
export const lirePagePubliee = cache(async (slug: string) => {
  const supabase = createAdminClient()
  const debut = Date.now()
  const { data } = await supabase
    .from("pages")
    .select("*, profiles(full_name, username, avatar_url, plan, free_published_since), blocks(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .single()
  // Le premier scan après une pause paie ~1 s de plus (mesuré le 21 nov., avec
  // ou sans blocs à dessiner). Une lecture lente se signale dans les journaux
  // Vercel : c'est ce qui dit si ce temps est celui de la base ou de la fonction.
  // Silencieux sous le seuil — un scan normal n'écrit rien.
  const duree = Date.now() - debut
  if (duree > SEUIL_LECTURE_LENTE_MS) console.warn(`[lecture-publique] lecture lente : ${duree} ms`)
  // Lignes brutes de la base, typées comme l'ancienne lecture `select("*")`.
  // Brouillon séparé (D1-B) : titre, thème et blocs de la VERSION PUBLIÉE quand la
  // page en a une — le brouillon de l'éditeur ne part jamais chez un client.
  return data ? pageAffichee(data as Record<string, any> & { blocks?: any[] }) : null
})
