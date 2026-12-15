// identite.ts — l'identité visuelle du commerce, reprise de sa page QRowg.
//
// Rien n'est saisi deux fois : le nom vient du bloc profil (sinon du titre de
// la page), l'adresse de `adresseDuCommerce`, le compte Instagram du bloc
// réseaux, les couleurs et la police du thème de la page. Le logo est
// FACULTATIF : sans logo, les créations n'en affichent pas — aucune initiale,
// aucun pictogramme inventé à sa place.
//
// Lisibilité : si le thème donne un texte trop pâle sur son fond (rapport
// inférieur à 4,5), le texte bascule sur le noir ou le blanc le plus lisible.
// Une affiche de porte se lit de loin. Module PUR.

import { adresseDuCommerce, imageDeLaPage } from "@/lib/ficheDuCommerce"
import { rapportContraste } from "@/lib/contrasteQr"
import { photoAutorisee, prefixeDesImages } from "./photo"
import { normalizePageTheme } from "@/app/dashboard/builder/types"

export type Couleurs = { fond: string; surface: string; texte: string; primaire: string; accent: string; discret: string }
export type FamillePolice = "serif" | "sans"

export type Identite = {
  nom: string
  adresse: string
  instagram: string
  couleurs: Couleurs
  police: FamillePolice
  /** URL https d'un logo choisi par le gérant — vide par défaut. */
  logo: string
  photo: string
}

type Bloc = { type: string; content?: Record<string, any> | null }

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
const hex = (v: unknown, repli: string) => (typeof v === "string" && HEX.test(v.trim()) ? v.trim() : repli)

const SERIFS = /(serif|playfair|cormorant|fraunces|lora|garamond|merriweather|bodoni|didot|dm serif|libre baskerville|crimson|abril|prata|cinzel|marcellus)/i
const SANS_EXPLICITE = /sans/i

export function familleDePolice(nom: unknown): FamillePolice {
  const n = String(nom ?? "")
  if (SANS_EXPLICITE.test(n) && !/dm serif/i.test(n)) return "sans"
  return SERIFS.test(n) ? "serif" : "sans"
}

/** Le texte lisible sur `fond` : celui du thème s'il tient 4,5, sinon noir ou blanc. */
export function texteLisible(texte: string, fond: string): string {
  const r = rapportContraste(texte, fond)
  if (r !== null && r >= 4.5) return texte
  const blanc = rapportContraste("#ffffff", fond) ?? 0
  const noir = rapportContraste("#111111", fond) ?? 0
  return blanc >= noir ? "#ffffff" : "#111111"
}

/** Une couleur d'accent assez visible sur le fond (3 au moins), sinon le texte. */
export function accentLisible(accent: string, fond: string, texte: string): string {
  const r = rapportContraste(accent, fond)
  return r !== null && r >= 3 ? accent : texte
}

function instagramDesBlocs(blocs: readonly Bloc[]): string {
  for (const b of blocs) {
    const c = b.content ?? {}
    const v = b.type === "social_links" ? c.instagram : b.type === "social_feature" && /instagram/i.test(String(c.network ?? c.url ?? "")) ? c.url : b.type === "instagram_feed" ? c.cta_url : null
    if (typeof v !== "string" || !v.trim()) continue
    const m = /instagram\.com\/([A-Za-z0-9._]{1,30})/i.exec(v) ?? /^@?([A-Za-z0-9._]{1,30})$/.exec(v.trim())
    if (m) return `@${m[1]}`
  }
  return ""
}

/**
 * Le logo du commerce : l'image de profil de SA page, si le moteur a le droit de
 * la charger (stockage de QRowg, JPEG ou PNG). Sinon rien : ni initiale, ni pictogramme.
 */
export function logoDeLaPage(avatar: unknown): string {
  return photoAutorisee(avatar, prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL)) ? avatar : ""
}

export function identiteDeLaPage(page: { title?: string | null; theme?: unknown }, blocs: readonly Bloc[]): Identite {
  const t = normalizePageTheme(page.theme ?? {})
  const fond = hex(t.bg, "#111111")
  const texte = texteLisible(hex(t.text, "#f5f0e6"), fond)
  const profil = blocs.find(b => b.type === "profile")?.content ?? {}
  const nom = (typeof profil.name === "string" && profil.name.trim()) || (page.title ?? "").trim()
  return {
    nom,
    adresse: adresseDuCommerce(blocs),
    instagram: instagramDesBlocs(blocs),
    couleurs: {
      fond,
      surface: hex(t.surface, fond),
      texte,
      primaire: accentLisible(hex(t.primary, texte), fond, texte),
      accent: accentLisible(hex(t.accent, hex(t.primary, texte)), fond, texte),
      discret: accentLisible(hex(t.muted, texte), fond, texte),
    },
    police: familleDePolice(t.fontDisplay),
    logo: logoDeLaPage(profil.avatar),
    photo: imageDeLaPage(blocs),
  }
}

/** Les réglages du gérant passent avant ce que la page laisse déduire. */
export function identiteAvecReglages(base: Identite, reglages: { instagram?: string | null; logo?: string | null } | null): Identite {
  if (!reglages) return base
  const insta = typeof reglages.instagram === "string" ? reglages.instagram.trim() : ""
  const logo = typeof reglages.logo === "string" && /^https:\/\/\S+$/i.test(reglages.logo) ? reglages.logo : base.logo
  return { ...base, instagram: insta ? (insta.startsWith("@") ? insta : `@${insta}`) : base.instagram, logo }
}
