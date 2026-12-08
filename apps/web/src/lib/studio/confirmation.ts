// confirmation.ts — confirmer une adresse de récapitulatif qui n'est pas
// l'adresse de connexion.
//
// L'adresse de connexion est vérifiée par l'inscription : elle est confirmée
// d'office. Une autre adresse (l'associé, le community manager, la boîte du
// bar) ne reçoit RIEN tant que sa propriétaire n'a pas cliqué le lien qu'on
// lui envoie — sinon n'importe quel compte pourrait faire écrire QRowg à
// n'importe qui.
//
// Le lien ne porte PAS l'adresse (elle finirait dans les journaux d'accès) :
// seulement le compte, une échéance et une empreinte signée de
// (compte, adresse en minuscules, échéance). L'empreinte se recalcule avec
// l'adresse ENREGISTRÉE au moment du clic : changer l'adresse invalide les
// liens déjà partis. Comparaison en temps constant (`secretsEgaux`).
//
// Le clic ouvre une page qui demande un geste (un bouton) : un antivirus de
// messagerie qui « visite » les liens ne confirme donc rien à la place de la
// destinataire.
// Module PUR.

import { createHmac } from "node:crypto"
import { secretsEgaux } from "@/lib/secretQuiSeCompare"
import { emailShell, emailH1, emailP, emailButton } from "@/lib/emailLayout"
import { escapeHtml } from "@/lib/escapeHtml"

/** Sept jours : le temps d'ouvrir sa boîte après un week-end de service. */
export const DUREE_DU_LIEN_MS = 7 * 24 * 3600 * 1000
const ID = /^[A-Za-z0-9-]{1,64}$/ // un identifiant de compte (UUID en base) ; la sécurité tient à l'empreinte, pas au format

/** Un secret DÉDIÉ : faire tourner le secret des crons ne doit pas invalider les liens partis. */
export const secretDuStudio = (): string => process.env.STUDIO_SECRET || ""

export function empreinteDuLien(compte: string, adresse: string, echeance: number, secret: string): string {
  return createHmac("sha256", secret).update(`studio-destinataire:${compte}:${adresse.trim().toLowerCase()}:${echeance}`).digest("base64url")
}

/** Le lien à envoyer, ou null sans secret serveur (on refuse plutôt que de signer avec rien). */
export function lienDeConfirmation(appUrl: string, compte: string, adresse: string, maintenant: Date, secret: string): string | null {
  if (!secret || !ID.test(compte) || !adresse) return null
  const x = maintenant.getTime() + DUREE_DU_LIEN_MS
  const q = new URLSearchParams({ u: compte, x: String(x), j: empreinteDuLien(compte, adresse, x, secret) })
  return `${appUrl.replace(/\/+$/, "")}/auth/destinataire?${q}`
}

export type LienLu = { compte: string; echeance: number; jeton: string }

/** Les paramètres d'un lien, ou null s'ils ne ressemblent à rien. */
export function lireLeLien(p: Record<string, string | string[] | undefined>): LienLu | null {
  const un = (v: unknown) => (typeof v === "string" ? v : "")
  const compte = un(p.u), x = un(p.x), jeton = un(p.j)
  if (!ID.test(compte) || !/^\d{10,16}$/.test(x) || !/^[A-Za-z0-9_-]{20,100}$/.test(jeton)) return null
  return { compte, echeance: Number(x), jeton }
}

export type Verdict = "ok" | "deja" | "expire" | "invalide"

/**
 * Ce lien confirme-t-il l'adresse enregistrée ? « deja » : elle l'est (un
 * second clic n'est pas une erreur). Sans adresse enregistrée, ou si elle a
 * changé depuis l'envoi : « invalide ».
 */
export function verdictDuLien(l: LienLu, enregistree: { adresse: string | null; confirmee: boolean }, maintenant: Date, secret: string): Verdict {
  if (!secret || !enregistree.adresse) return "invalide"
  if (!secretsEgaux(l.jeton, empreinteDuLien(l.compte, enregistree.adresse, l.echeance, secret))) return "invalide"
  if (enregistree.confirmee) return "deja"
  if (maintenant.getTime() > l.echeance) return "expire"
  return "ok"
}

/** « ge•••@example.com » : assez pour se reconnaître, pas assez pour être recopié. */
export function adresseMasquee(a: string): string {
  const [local, domaine] = a.trim().split("@")
  if (!domaine) return "•••"
  return `${local.slice(0, Math.min(2, Math.max(1, local.length - 1)))}•••@${domaine}`
}

export function emailDeConfirmation(args: { commerce: string; lien: string }): { sujet: string; html: string } {
  const commerce = args.commerce.trim() || "Un commerce"
  const sujet = `${commerce} souhaite vous envoyer ses visuels`
  const html = emailShell({
    preheader: `Confirmez cette adresse pour recevoir les visuels de ${commerce}.`,
    content: [
      emailH1("Confirmer votre adresse"),
      emailP(`<strong>${escapeHtml(commerce)}</strong> a choisi cette adresse pour recevoir les visuels que QRowg Studio prépare pour ses annonces (fermetures, horaires, soirées) : fichiers, légende et échéances.`),
      emailP("Rien ne vous sera envoyé tant que vous n'aurez pas confirmé. Le lien est valable sept jours."),
      emailButton("Confirmer mon adresse", args.lien),
      emailP("Vous ne connaissez pas ce commerce ? Ignorez ce message : sans confirmation, vous ne recevrez rien.", 0),
    ].join(""),
    footer: "QRowg · message envoyé à la demande d'un commerce utilisateur de QRowg",
  })
  return { sujet, html }
}

// ── Lecture et confirmation (base injectée : le client admin côté serveur) ──

type Base = any

/** L'adresse enregistrée pour ce compte, et si elle est confirmée. */
export async function destinataireEnregistre(admin: Base, compte: string): Promise<{ adresse: string | null; confirmee: boolean }> {
  const { data } = await admin.from("studio_preferences").select("destinataire, destinataire_confirme_le").eq("user_id", compte).maybeSingle()
  return { adresse: data?.destinataire ?? null, confirmee: !!data?.destinataire_confirme_le }
}

/**
 * Le geste de la destinataire. N'écrit que si l'adresse enregistrée est
 * TOUJOURS celle que le lien signe (filtre sur la valeur lue) : une adresse
 * changée entre la lecture et l'écriture n'est pas confirmée par erreur.
 */
export async function confirmerParLien(admin: Base, l: LienLu, maintenant: Date, secret: string): Promise<Verdict> {
  const d = await destinataireEnregistre(admin, l.compte)
  const v = verdictDuLien(l, d, maintenant, secret)
  if (v !== "ok") return v
  const { data, error } = await admin.from("studio_preferences")
    .update({ destinataire_confirme_le: maintenant.toISOString() })
    .eq("user_id", l.compte).eq("destinataire", d.adresse).is("destinataire_confirme_le", null)
    .select("user_id")
  if (error) throw new Error("confirmation non enregistrée")
  return data?.length ? "ok" : "invalide"
}
