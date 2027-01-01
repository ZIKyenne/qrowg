// offrePilote.ts — l'offre pilote des 20 premiers établissements (feuille de
// route 2027, décision du 1er janv. : 3 mois offerts).
//
// Elle réutilise le bonus du parrainage (migration 20261229090000) : poser
// `pro_bonus_until` suffit, le déclencheur `enforce_pro_bonus` passe le compte en
// Établissement tant que la date n'est pas passée, et `expire_pro_bonuses` lui
// rend sa formule d'avant (`plan_before_bonus`) à la fin. Aucune migration.
//
// Un pilote se reconnaît à la durée qui lui reste : plus de 31 jours, aucun
// mois de parrainage seul n'y arrive. Module PUR : la route lit et écrit.

const JOUR = 864e5
export const DUREE_PILOTE_JOURS = 90
export const PLACES_PILOTE = 20

export type ProfilPilote = { plan: string | null; pro_bonus_until: string | null; plan_before_bonus: string | null }

/** Le compte bénéficie-t-il d'une offre pilote en cours ? */
export function estPilote(p: Pick<ProfilPilote, "pro_bonus_until">, maintenant = Date.now()): boolean {
  const fin = p.pro_bonus_until ? Date.parse(p.pro_bonus_until) : NaN
  return Number.isFinite(fin) && fin - maintenant > 31 * JOUR
}

export type Refus = "places" | "deja" | "multi-sites"
export const PHRASES_REFUS: Record<Refus, string> = {
  places: `Les ${PLACES_PILOTE} places de l'offre pilote sont prises.`,
  deja: "Ce compte a déjà l'offre pilote.",
  "multi-sites": "Ce compte a déjà la formule Multi-sites : rien à offrir.",
}

/** Ce qu'il faut écrire dans le profil, ou la raison du refus. */
export function accorderPilote(
  p: ProfilPilote,
  pilotesEnCours: number,
  maintenant = Date.now(),
): { ok: true; maj: { pro_bonus_until: string; plan_before_bonus: string } } | { ok: false; refus: Refus } {
  if (p.plan === "business") return { ok: false, refus: "multi-sites" }
  if (estPilote(p, maintenant)) return { ok: false, refus: "deja" }
  if (pilotesEnCours >= PLACES_PILOTE) return { ok: false, refus: "places" }
  // Un mois de parrainage en cours s'ajoute aux 3 mois, comme deux parrainages
  // s'ajoutent entre eux ; la formule d'avant reste celle d'avant le premier bonus.
  const finBonus = p.pro_bonus_until ? Date.parse(p.pro_bonus_until) : NaN
  const bonusEnCours = Number.isFinite(finBonus) && finBonus > maintenant
  const depart = bonusEnCours ? finBonus : maintenant
  return {
    ok: true,
    maj: {
      pro_bonus_until: new Date(depart + DUREE_PILOTE_JOURS * JOUR).toISOString(),
      plan_before_bonus: bonusEnCours && p.plan_before_bonus ? p.plan_before_bonus : (p.plan === "pro" ? "pro" : p.plan === "starter" ? "starter" : "free"),
    },
  }
}
