// desabonnement.ts — « Ne plus recevoir ces e-mails », dans chaque récapitulatif.
//
// Qui reçoit le récapitulatif n'a pas forcément de compte QRowg (l'associé, le
// community manager, la boîte du bar) : il ne peut pas « aller dans les
// réglages ». Le lien du message est donc sa seule porte, et il doit suffire.
//
// Ce que fait le désabonnement : il RETIRE l'adresse des réglages du commerce
// (adresse, confirmation, envoi automatique). Plus rien ne peut y partir, ni
// tout seul ni à la main. Pour la remettre, le commerce doit la ressaisir — et
// une adresse qui n'est pas celle de connexion repasse par le lien à confirmer.
//
// Mêmes règles que la confirmation (`confirmation.ts`) et que le désabonnement
// des rapports (`lib/desabonnementDuRapport.ts`) :
//   · le lien ne porte PAS l'adresse (journaux d'accès) : le compte et une
//     empreinte signée de (compte, adresse en minuscules). Elle se recalcule
//     avec l'adresse ENREGISTRÉE : un lien parti vers une ancienne adresse ne
//     désabonne pas la nouvelle ;
//   · ouvrir le lien n'écrit RIEN (un antivirus de messagerie visite les
//     liens) : la page demande un bouton. Le POST « un clic » des messageries
//     (RFC 8058) passe par la même fonction ;
//   · l'écriture se confirme par la ligne qu'elle rend ;
//   · pas d'échéance : un message de l'an dernier doit encore pouvoir désabonner.
// Sans secret serveur, pas de lien — et sans lien, le récapitulatif ne part pas.

import { createHmac } from "node:crypto"
import { secretsEgaux } from "@/lib/secretQuiSeCompare"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Base = any

const ID = /^[A-Za-z0-9-]{1,64}$/

export function empreinteDeDesabonnement(compte: string, adresse: string, secret: string): string {
  return createHmac("sha256", secret).update(`studio-desabonnement:${compte}:${adresse.trim().toLowerCase()}`).digest("base64url")
}

const parametres = (compte: string, adresse: string, secret: string) => new URLSearchParams({ u: compte, j: empreinteDeDesabonnement(compte, adresse, secret) })
const racine = (appUrl: string) => appUrl.replace(/\/+$/, "")
const signable = (compte: string, adresse: string, secret: string) => !!secret && ID.test(compte) && !!adresse.trim()

/** Le lien visible du message (page à bouton), ou null sans secret serveur. */
export function lienDeDesabonnement(appUrl: string, compte: string, adresse: string, secret: string | undefined): string | null {
  if (!signable(compte, adresse, secret ?? "")) return null
  return `${racine(appUrl)}/auth/destinataire/arret?${parametres(compte, adresse, secret!)}`
}

/** L'adresse du désabonnement « un clic » (en-tête List-Unsubscribe, POST). */
export function lienUnClic(appUrl: string, compte: string, adresse: string, secret: string | undefined): string | null {
  if (!signable(compte, adresse, secret ?? "")) return null
  return `${racine(appUrl)}/api/studio/desabonnement?${parametres(compte, adresse, secret!)}`
}

export type LienLu = { compte: string; jeton: string }

/** Les paramètres d'un lien (adresse ou formulaire), ou null s'ils ne ressemblent à rien. */
export function lireLeLien(p: Record<string, unknown>): LienLu | null {
  const un = (v: unknown) => (typeof v === "string" ? v : "")
  const compte = un(p.u), jeton = un(p.j)
  if (!ID.test(compte) || !/^[A-Za-z0-9_-]{20,100}$/.test(jeton)) return null
  return { compte, jeton }
}

/** Ce lien désigne-t-il l'adresse enregistrée aujourd'hui ? Pur. */
export function lienReconnu(l: LienLu, adresse: string | null | undefined, secret: string): boolean {
  if (!secret || !adresse || !adresse.trim()) return false
  return secretsEgaux(l.jeton, empreinteDeDesabonnement(l.compte, adresse, secret))
}

export type Etat = { ok: true; adresse: string } | { ok: false }

/**
 * L'adresse que ce lien peut désabonner. Ne modifie rien. Un jeton faux, une
 * adresse déjà retirée ou changée se disent pareil : la page ne sert pas à
 * deviner quel compte écrit à qui.
 */
export async function adresseDuLien(admin: Base, l: LienLu, secret: string): Promise<Etat> {
  const { data, error } = await admin.from("studio_preferences").select("destinataire").eq("user_id", l.compte).maybeSingle()
  if (error) throw new Error("réglages illisibles")
  const adresse = typeof data?.destinataire === "string" ? data.destinataire : null
  return lienReconnu(l, adresse, secret) ? { ok: true, adresse: adresse! } : { ok: false }
}

export type Issue = "fait" | "introuvable" | "panne"

/**
 * Le geste : l'adresse quitte les réglages. N'écrit que si elle est TOUJOURS
 * celle que le lien signe (filtre sur la valeur lue). Les récapitulatifs qui
 * attendaient d'être groupés pour elle ne partiront pas.
 */
export async function couperLeRecap(admin: Base, l: LienLu, secret: string): Promise<Issue> {
  const e = await adresseDuLien(admin, l, secret)
  if (!e.ok) return "introuvable"
  const { data, error } = await admin.from("studio_preferences")
    .update({ destinataire: null, destinataire_confirme_le: null, envoi_auto: false })
    .eq("user_id", l.compte).eq("destinataire", e.adresse)
    .select("user_id")
  if (error) throw new Error("désabonnement non enregistré")
  if (!data?.length) return "panne"
  await admin.from("studio_envois").update({ statut: "prepare" }).eq("user_id", l.compte).eq("statut", "regroupe")
  return "fait"
}
