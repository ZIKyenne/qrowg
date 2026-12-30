// Modeles PURS de `profile` et `rich_text` (aucun React).
//
// `profile` est le bloc le plus pose de toutes les pages : c'est le nom, la
// photo et l'accroche. Il etait ecrit deux fois, avec deux ecarts :
//   • la page publiee masque le bloc entier quand rien n'est rempli ; l'apercu
//     dessinait quand meme le cadre et ses deux champs vides ;
//   • l'avatar de l'apercu etait un <img> brut, celui de la page passait par
//     SmartImage — et l'initiale n'y avait pas la meme police.
//
// `rich_text` : les deux cotes avaient leur PROPRE echelle de tailles — 11/13/15
// dans l'apercu, 13/14/16 en ligne. Le rapport n'etait pas le meme : « petit »
// paraissait 15 % plus petit que « normal » dans l'apercu, alors que l'ecart
// reel n'est que de 7 %. Le commercant choisissait donc sa taille sur une
// comparaison faussee. Une seule echelle desormais, reduite d'un seul facteur.

import { initialeDuNom } from "@/lib/initiale"

const txt = (v: unknown): string => (typeof v === "string" ? v.trim() : "")

export type Profil = { avatar: string; nom: string; accroche: string; badges: string[]; montrerAvatar: boolean; couverture: string }

export function profil(c: Record<string, any> | null | undefined): Profil | null {
  const src = c || {}
  const nom = txt(src.name)
  const accroche = txt(src.tagline)
  const avatar = txt(src.avatar)
  const badges = txt(src.badge).split(/[,\n]/).map(b => b.trim()).filter(Boolean).slice(0, 5)
  // L'avatar apparait s'il y a une PHOTO, et s'il n'est pas explicitement masque.
  // 30 déc. : sans photo, il dessinait l'initiale dans un disque coloré — un avatar
  // par défaut, le même « B » sur Bella Napoli, Big Bite et Brasserie Lucien. Une
  // page sans logo commence maintenant par son nom, en grand.
  const montrerAvatar = txt(src.hide_avatar) !== "Masquer" && !!avatar
  // 30 déc. : une photo de couverture (la salle, la vitrine, un plat) en tête de
  // page — ce qui sépare une page d'établissement d'un « lien en bio ». Jamais
  // d'image par défaut : sans photo, l'en-tête reste celui d'avant.
  const couverture = txt(src.cover)
  if (!montrerAvatar && !nom && !accroche && badges.length === 0 && !couverture) return null
  return { avatar, nom, accroche, badges, montrerAvatar, couverture }
}

/** Initiale affichee quand il n'y a pas de photo. */
// v870 : la même initiale que l'image de partage (lib/initiale) — « Le Bistrot » donne « B », pas « L ».
// Le moteur partagé est le rendu de la page publique : v856 n'avait corrigé qu'un chemin mort.
export function initialeProfil(nom: string): string {
  return initialeDuNom(nom, "?")
}

// ── Texte libre ─────────────────────────────────────────────────────────────
// Trois tailles de reference — celles de la page publiee ; l'apercu les reduit
// d'un facteur unique. Toutes au-dessus du plancher de lisibilite de 12 px.
const TAILLES: Record<string, number> = { small: 13, normal: 14, large: 16 }
export const TAILLE_MINIMALE = 13

export type TexteLibre = { texte: string; taille: number; align: "left" | "center" | "right" }

export function texteLibre(c: Record<string, any> | null | undefined): TexteLibre | null {
  const src = c || {}
  const texte = txt(src.text)
  if (!texte) return null
  const a = txt(src.align)
  return {
    texte,
    taille: TAILLES[txt(src.size)] ?? TAILLES.normal,
    align: a === "center" || a === "right" ? a : "left",
  }
}
