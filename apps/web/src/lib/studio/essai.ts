// essai.ts — K3 : l'essai du Studio a une durée et un nombre d'annonces (décision 18 du 23 déc.).
//
// 14 jours et 3 annonces, comptés pour le COMPTE (le propriétaire de l'espace) :
//   · le compteur de jours part du premier signe d'usage du Studio — la plus ancienne annonce,
//     ou le plus ancien événement mesuré (qui survit à la suppression des annonces : supprimer
//     ne remet pas l'horloge à zéro) ;
//   · les annonces comptées sont celles qui existent : en supprimer une libère sa place
//     (le gérant reste maître de ses données ; l'horloge, elle, tourne) ;
//   · l'essai fini, rien n'est effacé : les fichiers déjà prêts restent téléchargeables,
//     aucun nouveau n'est préparé, aucune annonce n'est créée.
// Ne joue que pour l'accès « essai » (drapeau `STUDIO_ESSAI`, éteint) : la formule n'a pas de plafond.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Base = any

export const ESSAI_JOURS = 14
export const ESSAI_ANNONCES = 3
const JOUR = 86_400_000

export type EssaiLu = { debut: string | null; annonces: number }
export type BilanDEssai = { joursRestants: number; annoncesRestantes: number; termine: boolean; plein: boolean }

/** Pure. Sans début lisible, l'essai n'a pas commencé : tout reste offert. */
export function bilanDeLEssai(e: EssaiLu, maintenant: Date): BilanDEssai {
  const t = e.debut ? Date.parse(e.debut) : NaN
  const ecoules = Number.isFinite(t) ? Math.max(0, maintenant.getTime() - t) / JOUR : 0
  const joursRestants = Math.max(0, Math.ceil(ESSAI_JOURS - ecoules))
  const annoncesRestantes = Math.max(0, ESSAI_ANNONCES - Math.max(0, Math.trunc(e.annonces) || 0))
  return { joursRestants, annoncesRestantes, termine: joursRestants === 0, plein: annoncesRestantes === 0 }
}

export const REFUS_ESSAI_TERMINE = "Votre essai du Studio est terminé : vos annonces et leurs fichiers restent là. La formule Établissement permet d'en préparer de nouveaux."
export const REFUS_ESSAI_PLEIN = `L'essai du Studio offre ${ESSAI_ANNONCES} annonces à la fois : supprimez-en une, ou passez à la formule Établissement pour en créer d'autres.`

/** La phrase qui refuse une NOUVELLE annonce en essai, ou null. Pure. */
export function refusDeCreationEnEssai(b: BilanDEssai): string | null {
  return b.termine ? REFUS_ESSAI_TERMINE : b.plein ? REFUS_ESSAI_PLEIN : null
}

/** Ce que l'écran dit de l'essai en cours. Pure. */
export function phraseDuDecompte(b: BilanDEssai): string {
  if (b.termine) return "Essai terminé."
  const j = `${b.joursRestants} jour${b.joursRestants > 1 ? "s" : ""}`
  const a = b.annoncesRestantes === 0 ? "plus d'annonce à créer" : `${b.annoncesRestantes} annonce${b.annoncesRestantes > 1 ? "s" : ""} à créer`
  return `Il reste ${j} d'essai, ${a}.`
}

/** Lit l'essai d'un compte. Au moindre doute de lecture : null (l'appelant ne bloque pas sur une panne). */
export async function lireLEssai(admin: Base, userId: string): Promise<EssaiLu | null> {
  try {
    const [projets, premier, evenement] = await Promise.all([
      admin.from("studio_projets").select("id", { count: "exact", head: true }).eq("user_id", userId),
      admin.from("studio_projets").select("cree_le").eq("user_id", userId).order("cree_le", { ascending: true }).limit(1).maybeSingle(),
      admin.from("studio_evenements").select("cree_le").eq("user_id", userId).order("cree_le", { ascending: true }).limit(1).maybeSingle(),
    ])
    if (projets.error || premier.error) return null
    const dates = [premier.data?.cree_le, evenement.error ? null : evenement.data?.cree_le].filter((d): d is string => typeof d === "string" && Number.isFinite(Date.parse(d)))
    const debut = dates.sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? null
    return { debut, annonces: Number(projets.count) || 0 }
  } catch {
    return null
  }
}
