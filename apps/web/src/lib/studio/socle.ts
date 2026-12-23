import "server-only"

// socle.ts — ce que partagent le moteur du Studio et ses rendus (J12 : sorti de
// moteur.ts) : l'environnement du serveur, les dépendances remplaçables par les
// bancs, le signalement des pannes, et quelques lectures communes.

import { EMAIL_FROM } from "@/lib/emailFrom"
import { texteDeLEmail } from "@/lib/emailLayout"
import { signalerErreur } from "@/lib/erreursProd"
import type { sceneDuProjet } from "./modeles"
import type { PapierId } from "./scene"

export type Base = any
export const BUCKET = "studio-exports"

/** `secret` : signe le lien de désabonnement (STUDIO_SECRET). Sans lui, aucun récapitulatif ne part. */
export type Env = { pilote?: string; envoi?: string; resendKey?: string; secret?: string; /** `STUDIO_QR_TIRAGE` : « 1 » donne à chaque affiche son QR (tirages.ts). */ tirages?: string; /** `STUDIO_ESSAI` : « 1 » ouvre l'essai avec filigrane aux autres formules (acces.ts). */ essai?: string; appUrl: string; from: string }
export const envDuServeur = (): Env => ({
  pilote: process.env.STUDIO_PILOTE,
  envoi: process.env.STUDIO_ENVOI,
  resendKey: process.env.RESEND_API_KEY,
  secret: process.env.STUDIO_SECRET,
  tirages: process.env.STUDIO_QR_TIRAGE,
  essai: process.env.STUDIO_ESSAI,
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com",
  from: EMAIL_FROM,
})

type Fichier = { octets: Buffer; type: string; extension: "png" | "pdf" }
export type Dependances = {
  rendre?: (scene: ReturnType<typeof sceneDuProjet>, papier?: PapierId) => Promise<Fichier>
  envoyer?: (payload: Record<string, unknown>, opts: { idempotencyKey: string }) => Promise<{ id?: string | null; erreur?: string | null }>
}

export async function rendreParDefaut(scene: ReturnType<typeof sceneDuProjet>, papier?: PapierId): Promise<Fichier> {
  const { rendreFichier } = await import("./rendreFichier")
  return rendreFichier(scene, papier)
}

export async function envoyerParDefaut(env: Env, payload: Record<string, unknown>, opts: { idempotencyKey: string }) {
  const { Resend } = await import("resend")
  const html = String(payload.html ?? "")
  const r = await new Resend(env.resendKey).emails.send({ ...(payload as any), html, text: texteDeLEmail(html) }, opts)
  return { id: (r as any)?.data?.id ?? null, erreur: (r as any)?.error?.message ?? null }
}

/** Une erreur en une ligne, pour une colonne `erreur` : J9 — une adresse e-mail (un refus du fournisseur cite souvent le destinataire) n'y est jamais recopiée. */
export const court = (e: unknown) => String((e as any)?.message ?? e ?? "erreur").replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "<email>").replace(/\s+/g, " ").slice(0, 200)

/** Une panne du Studio rejoint le suivi des erreurs (v513) : elle restait dans une
 *  colonne que personne ne lit. Une alerte par panne et par jour, sans contenu du commerce. */
export const signaler = (admin: Base | undefined, ou: string, e: unknown) =>
  signalerErreur({ origine: "serveur", message: `Studio — ${ou} : ${court(e)}`, lieu: "lib/studio/moteur", genre: "studio" }, admin).catch(() => {})

export async function planDe(admin: Base, userId: string): Promise<string | null> {
  const { data } = await admin.from("profiles").select("plan").eq("id", userId).maybeSingle()
  return data?.plan ?? null
}

export const COLONNES_PROJET = "id, user_id, page_id, usage, source_type, source_cle, revision_source, modele_id, modele_version, identite, faits_origine, faits, conflits, alertes, retouches, version, etat, a_confirmer, alcool, relu_version, maj_le"

export const TENTATIVES_MAX = 4
/** J9 : la dernière tentative a échoué — plus aucun filet ne reprendra ce travail. Le suivi le dit, une fois. */
export const abandonne = (tentatives: number | null | undefined) => (tentatives ?? 0) >= TENTATIVES_MAX
