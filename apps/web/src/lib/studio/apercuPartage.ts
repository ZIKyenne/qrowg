// L10 — Un lien de partage à relire.
//
// « Tu peux jeter un œil avant que je publie ? » : le gérant envoie l'aperçu de
// TOUS les visuels d'une annonce à un associé, qui l'ouvre sans compte. Comme
// l'adresse de l'écran (ecran.ts), le lien est signé par STUDIO_SECRET ; à la
// différence de l'écran, il montre une annonce PAS ENCORE publiée. D'où trois
// bornes :
//   · il ne vaut que pour UNE annonce (son identifiant est dans la signature) ;
//   · il PÉRIME : 7 jours, la date de fin est dans la signature aussi ;
//   · il ne montre rien si la formule du compte n'inclut plus le Studio, ni une
//     annonce supprimée. Il montre la version COURANTE : une correction faite
//     après l'envoi se voit en rouvrant le lien.
// Sans secret serveur, pas de lien. En essai, pas de lien non plus (les
// visuels d'essai portent un filigrane : on ne les fait pas circuler).
// Module PUR, sauf `annonceARelire` (base injectée : le client admin côté serveur).

import { createHmac } from "node:crypto"
import { secretsEgaux } from "@/lib/secretQuiSeCompare"
import { canStudio } from "@/lib/plans"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** Combien de jours le lien vit. */
export const JOURS_DU_LIEN = 7

export function empreinteDeLApercu(projetId: string, expire: number, secret: string): string {
  return createHmac("sha256", secret).update(`studio-apercu:${projetId}:${expire}`).digest("base64url")
}

/** L'adresse à envoyer, ou null (pas de secret, identifiant illisible). `maintenant` en millisecondes. */
export function lienDApercu(appUrl: string, projetId: string, secret: string | undefined, maintenant: number): string | null {
  if (!secret || !UUID.test(projetId)) return null
  const expire = Math.floor(maintenant / 1000) + JOURS_DU_LIEN * 86_400
  const q = new URLSearchParams({ p: projetId, e: String(expire), j: empreinteDeLApercu(projetId, expire, secret) })
  return `${appUrl.replace(/\/+$/, "")}/auth/apercu?${q}`
}

export type LienDApercuLu = { projet: string; expire: number; jeton: string }

export function lireLeLienDApercu(q: Record<string, unknown>): LienDApercuLu | null {
  const un = (v: unknown) => (typeof v === "string" ? v : "")
  const projet = un(q.p), e = un(q.e), jeton = un(q.j)
  if (!UUID.test(projet) || !/^\d{9,11}$/.test(e) || !/^[A-Za-z0-9_-]{20,100}$/.test(jeton)) return null
  return { projet, expire: Number(e), jeton }
}

/** "valable" : signé et pas encore périmé ; "perime" : signé mais passé ; "invalide" : rien de sûr. */
export function etatDuLien(l: LienDApercuLu, secret: string, maintenant: number): "valable" | "perime" | "invalide" {
  if (!secret || !secretsEgaux(l.jeton, empreinteDeLApercu(l.projet, l.expire, secret))) return "invalide"
  // Une fin plus lointaine que la durée de vie d'un lien n'a pas été donnée par le serveur.
  if (l.expire > Math.floor(maintenant / 1000) + JOURS_DU_LIEN * 86_400 + 60) return "invalide"
  return l.expire * 1000 > maintenant ? "valable" : "perime"
}

// ── Lecture (base injectée) ──────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Base = any
export type AnnonceARelire = { id: string; usage: string; faits: Record<string, string>; modele_id: string; identite: Record<string, unknown> | null; retouches: Record<string, unknown> | null; a_confirmer: string[] | null }

/** L'annonce à montrer, ou null : supprimée, ou formule sans Studio. Une lecture ratée LÈVE (la page le dit, au lieu de « introuvable »). */
export async function annonceARelire(admin: Base, projetId: string): Promise<AnnonceARelire | null> {
  const { data: p, error } = await admin.from("studio_projets").select("id, user_id, usage, faits, modele_id, identite, retouches, a_confirmer").eq("id", projetId).maybeSingle()
  if (error) throw new Error("lecture de l'annonce")
  if (!p) return null
  const { data: profil, error: e2 } = await admin.from("profiles").select("plan").eq("id", p.user_id).maybeSingle()
  if (e2) throw new Error("lecture de la formule")
  if (!canStudio(profil?.plan)) return null
  const { user_id: _u, ...annonce } = p
  return annonce as AnnonceARelire
}
