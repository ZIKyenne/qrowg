// lib/sousDomaine.ts — la règle UNIQUE d'un nom d'utilisateur, qui est aussi un
// sous-domaine (`nom.qrowg.com`, résolu par app/api/subdomain/resolve).
//
// Deux écrans écrivent la même colonne `profiles.username` : la page
// Sous-domaine (par /api/subdomain) et l'écran Profil (directement, sous RLS).
// Jusqu'à v415, seule la première connaissait les noms réservés : depuis le
// Profil, un compte pouvait prendre « admin », « support » ou « billing », et
// `admin.qrowg.com` aurait servi sa page. Les deux passent maintenant par ici,
// et la base applique la même liste (migration 20261128130000, gardée par
// lib/sousDomaine.test.ts : les deux listes ne peuvent pas diverger).

import { LIMITES } from "@/lib/limitesDeSaisie"

export const NOMS_RESERVES: ReadonlySet<string> = new Set([
  "www","app","api","admin","dashboard","auth","login","signup","register",
  "support","help","blog","docs","status","mail","smtp","ftp","dev","staging",
  "production","beta","test","demo","static","assets","cdn","media","images",
  "qrfolio","qrowg","team","account","profile","settings","billing","pricing","legal",
  "terms","privacy","contact","about","careers","press","partners",
])

/** 3 à 30 caractères ; lettres minuscules, chiffres, - et _ ; commence et finit par un alphanumérique. */
export const FORME_DU_NOM = /^[a-z0-9][a-z0-9_-]*[a-z0-9]$/

export type VerdictDuNom = { ok: true; nom: string } | { ok: false; raison: string }

/** Ce que l'utilisateur a tapé (ou ce qu'un corps de requête contient) → un nom valable, ou la raison du refus. */
export function verifierNom(brut: unknown): VerdictDuNom {
  if (typeof brut !== "string" || !brut.trim()) return { ok: false, raison: "Le sous-domaine est requis" }
  const nom = brut.trim().toLowerCase()
  if (nom.length < 3) return { ok: false, raison: "Minimum 3 caractères" }
  if (nom.length > LIMITES.sousDomaine) return { ok: false, raison: `Maximum ${LIMITES.sousDomaine} caractères` }
  if (!FORME_DU_NOM.test(nom)) {
    return { ok: false, raison: "Uniquement lettres minuscules, chiffres, - et _ (commence et finit par une lettre ou un chiffre)" }
  }
  if (NOMS_RESERVES.has(nom)) return { ok: false, raison: "Ce nom est réservé" }
  return { ok: true, nom }
}
