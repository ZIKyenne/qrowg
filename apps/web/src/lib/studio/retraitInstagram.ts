// Studio QRowg — le retrait demandé depuis Instagram (v544, lot C).
//
// Le gérant peut retirer QRowg depuis Instagram même, sans passer par le Studio.
// Meta prévient alors l'application par une « demande signée » : c'est ce module
// qui la lit. Deux portes, même lecture :
//   - le retrait d'autorisation : le jeton ne vaut plus rien, on l'efface ;
//   - la demande de suppression des données : on efface en plus les identifiants
//     Instagram gardés avec les publications, et on rend un code de suivi.
//
// Rien n'est cru sans la signature (HMAC-SHA256 du corps encodé, par le secret
// de l'application). L'identifiant du compte n'est jamais journalisé.
//
// Non vérifié sur un appel réel : la forme vient de la documentation de Meta
// (relue le 17 décembre 2026), qui ne dit pas lequel des deux secrets signe pour
// une connexion « Instagram ». On accepte donc l'un ou l'autre quand les deux
// sont posés.

import { createHmac } from "crypto"
import { secretsEgaux } from "@/lib/secretQuiSeCompare"

type Base = any

export const AGE_MAX_MS = 24 * 3600 * 1000
const AVANCE_MAX_MS = 5 * 60 * 1000

const deBase64Url = (s: string): Buffer | null => (/^[A-Za-z0-9_-]+={0,2}$/.test(s) ? Buffer.from(s.replace(/=+$/, ""), "base64url") : null)

export type Demande = { compteId: string; emiseLe: number | null }

/** Lit une demande signée. `null` si la signature n'est d'aucun de nos secrets, si elle est trop vieille ou mal formée. */
/** La demande signée de Meta (champ `signed_request` du formulaire), lue puis vérifiée. Partagée par les deux routes. */
export async function demandeDeLaRequete(req: Request, secrets: (string | undefined)[], maintenant = new Date()): Promise<Demande | null> {
  let signee: string | null = null
  try { const v = (await req.formData()).get("signed_request"); signee = typeof v === "string" ? v : null } catch { signee = null }
  return lireLaDemande(signee, secrets, maintenant)
}

export function lireLaDemande(signee: string | null | undefined, secrets: (string | undefined)[], maintenant: Date): Demande | null {
  if (!signee || signee.length > 4000) return null
  const coupe = signee.indexOf(".")
  if (coupe <= 0) return null
  const signature = deBase64Url(signee.slice(0, coupe)), corps = signee.slice(coupe + 1), clair = deBase64Url(corps)
  if (!signature || !clair) return null
  const donnee = signature.toString("hex")
  const bonne = secrets.filter((s): s is string => !!s).some(s => secretsEgaux(donnee, createHmac("sha256", s).update(corps).digest("hex")))
  if (!bonne) return null
  let p: any
  try { p = JSON.parse(clair.toString("utf8")) } catch { return null }
  if (!p || typeof p !== "object") return null
  if (p.algorithm !== undefined && String(p.algorithm).toUpperCase() !== "HMAC-SHA256") return null
  const compteId = typeof p.user_id === "string" || typeof p.user_id === "number" ? String(p.user_id) : ""
  if (!/^\d{1,40}$/.test(compteId)) return null
  let emiseLe: number | null = null
  if (p.issued_at !== undefined) {
    const t = Number(p.issued_at) * 1000
    if (!Number.isFinite(t)) return null
    // Une demande rejouée plus tard ne doit pas délier un compte relié de nouveau.
    if (maintenant.getTime() - t > AGE_MAX_MS || t - maintenant.getTime() > AVANCE_MAX_MS) return null
    emiseLe = t
  }
  return { compteId, emiseLe }
}

/** Le code de suivi rendu à Meta : il ne dit rien du compte et ne demande aucune table. */
export function codeDeSuivi(d: Demande, secret: string): string {
  return createHmac("sha256", `studio-suppression:${secret}`).update(`${d.compteId}:${d.emiseLe ?? 0}`).digest("hex").slice(0, 20)
}

/** Où le gérant lit ce qu'il advient de sa demande. */
export const adresseDeSuivi = (appUrl: string) => `${appUrl.replace(/\/+$/, "")}/privacy#instagram`

export type Retrait = { ok: true; comptes: number } | { ok: false }

/**
 * Efface le jeton de tout compte QRowg relié à ce compte Instagram. `tout` :
 * efface aussi les identifiants Instagram gardés avec ses publications (la ligne
 * reste, pour qu'une annonce déjà partie ne reparte pas ; un envoi interrompu
 * garde son conteneur, sans quoi une reprise publierait deux fois).
 */
export async function retirerDepuisInstagram(admin: Base, compteId: string, tout: boolean): Promise<Retrait> {
  const lus = await admin.from("studio_comptes_sociaux").select("user_id").eq("reseau", "instagram").eq("compte_id", compteId)
  if (lus.error) return { ok: false }
  const comptes: string[] = (lus.data ?? []).map((l: { user_id: string }) => l.user_id)
  for (const u of comptes) {
    if (tout) {
      const p = await admin.from("studio_publications").update({ conteneur_id: null, media_id: null }).eq("user_id", u).eq("reseau", "instagram").neq("statut", "en_cours")
      if (p.error) return { ok: false }
    }
    const r = await admin.from("studio_comptes_sociaux").delete().eq("user_id", u).eq("reseau", "instagram").eq("compte_id", compteId)
    if (r.error) return { ok: false }
  }
  return { ok: true, comptes: comptes.length }
}
