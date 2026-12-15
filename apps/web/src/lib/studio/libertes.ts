// libertes.ts — les libertés de base du gérant sur un style (v526).
//
// Trois choses qu'il peut changer sans quitter le style :
//   · UN TEXTE LIBRE : une ligne de plus (« Entrée libre »), un champ comme les
//     autres (`champs.ts`), posée par la composition et déplaçable du doigt ;
//   · LA POLICE DU TITRE : parmi celles du style — le style a trois voix (titre,
//     texte, accent), le titre peut prendre l'une des deux autres ;
//   · UNE COULEUR D'ACCENT : la couleur vive du style, remplacée par la sienne.
//
// Aucune ne peut casser l'affiche : la police vient du jeu du style (mêmes
// fichiers, mêmes mesures), et une couleur qui ne se détacherait pas du fond
// est refusée à la saisie ET ignorée au rendu (le style ou ses couleurs ont pu
// changer depuis). Le texte posé dessus reste corrigé par `lisibles` (scene.ts).
// Module PUR.

import { rapportContraste } from "@/lib/contrasteQr"
import type { Couleurs } from "./identite"
import type { JeuDePolices, PoliceId } from "./typo"

// ── La police du titre ───────────────────────────────────────────────────────

/** La voix que prend le titre : la sienne (absent), celle du texte ou celle de l'accent. */
export const VOIX_DU_TITRE = ["corps", "accent"] as const
export type VoixDuTitre = (typeof VOIX_DU_TITRE)[number]
const estUneVoix = (v: unknown): v is VoixDuTitre => v === "corps" || v === "accent"

/** Le jeu de polices tel que le gérant l'a réglé : le titre dans la voix choisie. Un choix inconnu ne change rien. */
export function jeuChoisi(jeu: JeuDePolices, voix: unknown): JeuDePolices {
  return estUneVoix(voix) && jeu[voix] !== jeu.titre ? { ...jeu, titre: jeu[voix] } : jeu
}

const NOMS: Record<PoliceId, string> = {
  cormorant: "Cormorant", "cormorant-leger": "Cormorant léger", "cormorant-i": "Cormorant italique",
  dmsans: "DM Sans", "dmsans-titre": "DM Sans", "dmsans-noir": "DM Sans noir",
  dmserif: "DM Serif", "dmserif-i": "DM Serif italique", anton: "Anton", archivo: "Archivo Black",
  caveat: "Caveat", pacifico: "Pacifico", spacemono: "Space Mono", unbounded: "Unbounded",
}
export const nomDeLaPolice = (id: PoliceId) => NOMS[id]

export type PoliceAuChoix = { voix: "" | VoixDuTitre; police: PoliceId; nom: string }

/** Les polices que le titre peut prendre : celle du style d'abord, puis ses autres voix (sans doublon). Une seule = pas de choix. */
export function policesDuTitre(jeu: JeuDePolices): PoliceAuChoix[] {
  const liste: PoliceAuChoix[] = [{ voix: "", police: jeu.titre, nom: NOMS[jeu.titre] }]
  for (const voix of VOIX_DU_TITRE) if (!liste.some(p => p.police === jeu[voix])) liste.push({ voix, police: jeu[voix], nom: NOMS[jeu[voix]] })
  return liste
}

// ── La couleur d'accent ──────────────────────────────────────────────────────

const HEX6 = /^#[0-9a-f]{6}$/i
/** En dessous, la couleur se confond avec le fond : un filet ou un aplat ne se verrait plus. */
export const ECART_AU_FOND = 2

/** La couleur telle qu'on la range (« #RRGGBB » en capitales), ou null. */
export function couleurPropre(v: unknown): string | null {
  return typeof v === "string" && HEX6.test(v.trim()) ? v.trim().toUpperCase() : null
}

/** Cette couleur peut-elle servir d'accent sur ce fond ? */
export function accentPossible(v: unknown, fond: string): boolean {
  const c = couleurPropre(v)
  return !!c && (rapportContraste(c, fond) ?? 0) >= ECART_AU_FOND
}

/**
 * Les couleurs du style avec l'accent du gérant : il remplace la couleur vive
 * (`primaire`), et `accent` quand le style n'en fait qu'une. Refusée (trop
 * proche du fond, ou pas une couleur) : les couleurs reviennent telles quelles.
 */
export function couleursAvecAccent(c: Couleurs, accent: unknown): Couleurs {
  if (!accentPossible(accent, c.fond)) return c
  const a = couleurPropre(accent)!
  return { ...c, primaire: a, ...(c.accent.toUpperCase() === c.primaire.toUpperCase() ? { accent: a } : {}) }
}

/** Douze teintes franches et quatre claires (pour les fonds sombres ou soutenus) : de quoi trouver la sienne sans roue chromatique. */
export const NUANCES = ["#D7263D", "#E8590C", "#F2A900", "#F4C95D", "#2E8B57", "#0E9AA7", "#1F6FEB", "#4338CA", "#9333EA", "#D81B72", "#FFE39A", "#FFD1DC", "#BFE9FF", "#CFF5E1", "#111111", "#FFFFFF"] as const

/** Les couleurs proposées : celles de la page d'abord, puis les teintes franches — seulement celles qui se détachent du fond. */
export function nuancesProposees(fond: string, page?: Pick<Couleurs, "primaire" | "accent"> | null): string[] {
  const vues = new Set<string>()
  return [page?.primaire, page?.accent, ...NUANCES].map(couleurPropre).filter((c): c is string => !!c && accentPossible(c, fond) && !vues.has(c) && !!vues.add(c))
}

// ── Rangement (serveur) ──────────────────────────────────────────────────────

export const CLES_DES_LIBERTES = ["police_titre", "accent"] as const

/**
 * Les faits une fois les libertés demandées rangées. L'éditeur renvoie TOUS les
 * faits : une clé absente = retour au style (ou « Annuler »). Renvoie la phrase
 * du refus si la demande ne tient pas.
 */
export function rangerLesLibertes(faits: Record<string, string>, demandes: Record<string, unknown>, fond: string): Record<string, string> | { refus: string } {
  const { police_titre: _p, accent: _a, ...reste } = faits
  const suite: Record<string, string> = { ...reste }
  const voix = demandes.police_titre
  if (voix !== undefined && voix !== "") {
    if (!estUneVoix(voix)) return { refus: "Cette police ne fait pas partie du style." }
    suite.police_titre = voix
  }
  const accent = demandes.accent
  if (accent !== undefined && accent !== "") {
    const c = couleurPropre(accent)
    if (!c) return { refus: "Cette couleur n'est pas valide." }
    // Inchangée, elle reste : c'est le style (ou ses couleurs) qui a changé sous elle ; le rendu l'ignore tant qu'elle ne va pas.
    if (c !== faits.accent && !accentPossible(c, fond)) return { refus: "Cette couleur se confond avec le fond de ce style : choisissez-en une qui s'en détache." }
    suite.accent = c
  }
  return suite
}
