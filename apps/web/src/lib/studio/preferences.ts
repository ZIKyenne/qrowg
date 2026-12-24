// preferences.ts — quand le Studio agit, et jusqu'où.
//
// Trois modes par usage :
//   · « auto »     : une publication pertinente PRÉPARE les annonces ;
//   · « proposer » : elle affiche l'action, le gérant confirme ;
//   · « demande »  : rien ne se passe tant que le gérant ne lance pas le Studio.
//
// Pendant le pilote, l'automatique n'existe que pour les comptes nommés dans
// `STUDIO_PILOTE` (identifiants de comptes séparés par des virgules) : un
// compte hors pilote réglé sur « auto » est traité comme « proposer ».
// L'ENVOI du récapitulatif est un réglage distinct de la génération, et il
// exige en plus un destinataire confirmé et `STUDIO_ENVOI=1` côté serveur
// (sans quoi le récapitulatif est préparé, visible, mais ne part pas).
// Module PUR.

import type { Usage } from "./changements"
import { marqueLue, type Marque } from "./marque"
import { FORMAT_IDS, type FormatId } from "./scene"
import { MODELE_PAR_DEFAUT, modele } from "./modeles"

export type Mode = "auto" | "proposer" | "demande"
export const MODES: readonly Mode[] = ["auto", "proposer", "demande"]
export const LIBELLE_MODE: Record<Mode, string> = { auto: "Préparer à la publication", proposer: "Me proposer les visuels", demande: "Préparer sur demande" }

/** Usages qu'une PUBLICATION peut déclencher (une source structurée existe sur la page). */
// `menu` (v534) : l'ardoise du jour écrite dans Ma carte en est la source ; il reste aussi créable à la main.
// `plat` (v537) : un produit ajouté à la carte en est la source (« Nouveau à la carte ») ; lui aussi reste créable à la main.
export const USAGES_ACTIFS: readonly Usage[] = ["fermeture", "horaires", "soiree", "programme", "menu", "plat"]
/** Usages créés à la demande seulement : la page n'en donne aucune source structurée. */
export const USAGES_A_LA_MAIN: readonly Usage[] = ["plat", "cocktail", "recrutement", "promo", "menu", "match", "avis", "concours", "privatisation", "annonce"]
/** Tout ce que le Studio sait composer. */
export const USAGES_STUDIO: readonly Usage[] = [...new Set([...USAGES_ACTIFS, ...USAGES_A_LA_MAIN])]
/** Un compte Instagram tel que le serveur le garde : sans espaces autour, sans « @ » devant. */
export const compteInstagram = (v: string | null | undefined): string => (v ?? "").trim().replace(/^@/, "")
/**
 * Les réglages à l'écran diffèrent-ils de ceux qui sont enregistrés ? (v599) Comparés comme le serveur les garde : il
 * retire le « @ » que le champ invite à taper, et ne distingue pas la casse d'une adresse. Sans cela, la barre
 * « Modifications non enregistrées » restait affichée après un enregistrement réussi, et réenregistrer n'y changeait rien.
 */
export function reglagesModifies(local: Preferences, enregistres: Preferences, destinataire: string, destinataireEnregistre: string): boolean {
  const cle = (p: Preferences) => JSON.stringify({ ...p, instagram: compteInstagram(p.instagram) })
  return cle(local) !== cle(enregistres) || destinataire.trim().toLowerCase() !== destinataireEnregistre.trim().toLowerCase()
}

export const LIBELLE_USAGE: Record<Usage, string> = {
  fermeture: "Fermeture exceptionnelle", horaires: "Horaires", soiree: "Soirée", programme: "Programme",
  plat: "Plat du jour ou formule", cocktail: "Cocktail ou nouveauté", recrutement: "Recrutement",
  promo: "Promotion ou happy hour", menu: "Menu du jour", match: "Match retransmis", avis: "Avis client",
  concours: "Jeu concours", privatisation: "Privatisation", annonce: "Annonce libre",
}

/** Ce qui, sur la PAGE, déclenche l'usage — quand ce n'est pas le nom de l'annonce (v537 : un produit ajouté donne un « plat »). */
export const libelleDuDeclencheur = (u: Usage): string => (u === "plat" ? "Nouveau produit à la carte" : LIBELLE_USAGE[u])

export const FORMATS_PAR_DEFAUT: Partial<Record<Usage, FormatId[]>> = {
  fermeture: ["story", "post", "a4"], soiree: ["post", "story", "rappel"], programme: ["story", "post"],
  plat: ["post", "story"], cocktail: ["post", "story"], recrutement: ["post", "story", "a4"], horaires: ["post", "story", "a4"],
  promo: ["post", "story"], menu: ["post", "story", "a4"], match: ["post", "story"], avis: ["post", "story"],
  concours: ["post", "story"], privatisation: ["post", "story", "a4"], annonce: ["post", "story", "a4"],
}

/** L11 : les durées qu'on peut choisir pour chaque annonce de l'écran de la salle (colonne `ecran`). */
export const SECONDES_PAR_DEFAUT = 12
export const DUREES_DE_L_ECRAN = [8, 12, 20] as const
/** La durée réglée, lue : une valeur hors de la liste (ou la colonne absente avant migration) rend la durée par défaut. */
export function secondesLues(reglage: unknown): number {
  const s = reglage && typeof reglage === "object" ? (reglage as { secondes?: unknown }).secondes : undefined
  return (DUREES_DE_L_ECRAN as readonly unknown[]).includes(s) ? (s as number) : SECONDES_PAR_DEFAUT
}

export type Preferences = {
  modes: Partial<Record<Usage, Mode>>
  formats: Partial<Record<Usage, FormatId[]>>
  modeles: Partial<Record<Usage, string>>
  destinataire: string
  destinataireConfirme: boolean
  envoiAuto: boolean
  instagram: string
  /** L7 : la marque posée sur chaque annonce neuve (colonne `marque`, migration 20261225090000). */
  marque?: Marque
  /** L11 : secondes par annonce sur l'écran de la salle (colonne `ecran`, migration 20261225100000). */
  ecranSecondes?: number
}

const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,180}\.[a-z]{2,24}$/i
export const emailValide = (v: unknown): v is string => typeof v === "string" && v.length <= 254 && EMAIL.test(v.trim())

export function preferencesLues(row: Record<string, any> | null | undefined): Preferences {
  const r = row ?? {}
  const modes: Preferences["modes"] = {}
  const formats: Preferences["formats"] = {}
  const modeles: Preferences["modeles"] = {}
  for (const u of USAGES_STUDIO) {
    // Le mode n'a de sens que pour un usage qu'une publication déclenche.
    if (USAGES_ACTIFS.includes(u)) { const m = r.modes?.[u]; modes[u] = MODES.includes(m) ? m : "proposer" }
    const f = Array.isArray(r.formats?.[u]) ? (r.formats[u] as unknown[]).filter((x): x is FormatId => FORMAT_IDS.includes(x as FormatId)) : null
    formats[u] = f && f.length ? f : FORMATS_PAR_DEFAUT[u] ?? []
    modeles[u] = modele(r.modeles?.[u], u)?.id ?? MODELE_PAR_DEFAUT[u]
  }
  return {
    modes, formats, modeles,
    destinataire: emailValide(r.destinataire) ? r.destinataire.trim() : "",
    destinataireConfirme: emailValide(r.destinataire) && !!r.destinataire_confirme_le,
    envoiAuto: r.envoi_auto === true,
    instagram: typeof r.instagram === "string" ? r.instagram.slice(0, 31) : "",
    marque: marqueLue(r.marque),
    ecranSecondes: secondesLues(r.ecran),
    // L'ancien réglage « sans mention » (colonne mention_alcool) n'est plus lu : la mention est toujours ajoutée (P0.1).
  }
}

export function estPilote(userId: string, envPilote: string | undefined): boolean {
  return (envPilote ?? "").split(",").map(s => s.trim()).filter(Boolean).includes(userId)
}

export type Declenchement = "preparer" | "proposer" | "rien"

export function declenchement(p: Preferences, usage: Usage, pilote: boolean): Declenchement {
  if (!USAGES_ACTIFS.includes(usage)) return "rien"
  const m = p.modes[usage] ?? "proposer"
  if (m === "demande") return "rien"
  if (m === "auto") return pilote ? "preparer" : "proposer"
  return "proposer"
}

export type DecisionEnvoi = { envoyer: true } | { envoyer: false; raison: "pas_de_destinataire" | "non_confirme" | "envoi_manuel" | "envoi_desactive" }

/** Le récapitulatif part-il tout seul ? (Un envoi demandé par le gérant ne passe que les deux premiers contrôles.) */
export function decisionEnvoi(p: Preferences, demandeExplicite: boolean, envEnvoi: string | undefined): DecisionEnvoi {
  if (!p.destinataire) return { envoyer: false, raison: "pas_de_destinataire" }
  if (!p.destinataireConfirme) return { envoyer: false, raison: "non_confirme" }
  if (envEnvoi !== "1") return { envoyer: false, raison: "envoi_desactive" }
  if (!demandeExplicite && !p.envoiAuto) return { envoyer: false, raison: "envoi_manuel" }
  return { envoyer: true }
}
