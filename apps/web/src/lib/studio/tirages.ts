import "server-only"

// tirages.ts — un QR par affiche (v539).
//
// Au premier fichier A4 d'une création, le serveur lui donne SON QR : une
// ligne de `qr_codes` de plus sur la même page, nommée « Affiche · … », comme
// un support « Vitrine ». Rien de parallèle : le scan passe par `/q/[code]`,
// se compte dans `scans`, et l'affiche apparaît dans « Par support ».
// `studio_tirages` ne fait que lier la création à son QR.
//
//   · Une clé par création, pas par version : le QR imprimé survit à une
//     correction (les versions suivantes le reprennent).
//   · Idempotent : `unique (projet_id, emplacement)` + relecture. Le perdant
//     d'une course retire le QR qu'il venait de créer (aucun scan possible).
//   · Jamais bloquant : table absente, quota atteint, QR mis en pause ou
//     redirigé, page dépubliée → null, et l'affiche garde le QR de la page.
//   · Le juge reste `destinationDuStudio` (donc `ouMeneLeScan`) : le QR d'un
//     tirage ne s'imprime que s'il mène AUJOURD'HUI à la page.
//   · Éteint sans `STUDIO_QR_TIRAGE=1` : rien n'est lu ni créé.
// Cadrage : docs/STUDIO-P3-CADRAGE.md.

import { initialQrStatus } from "@/lib/quota"
import { uniqueShortCode } from "@/lib/shortCode"
import { destinationDuStudio } from "./destination"
import { titreDuProjet } from "./titres"
import type { Usage } from "./changements"
import type { FaitsProjet } from "./modeles"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Base = any

export const EMPLACEMENT = "affiche"
export const tiragesOuverts = (drapeau: string | undefined): boolean => drapeau === "1"

/** Le nom du QR dans « Par support » et dans la liste des QR de la page (60 caractères, comme tout support). */
export function nomDuTirage(p: { usage: Usage; faits: FaitsProjet }): string {
  return `Affiche · ${titreDuProjet(p)}`.replace(/\s+/g, " ").trim().slice(0, 60)
}

export type ProjetTire = { id: string; user_id: string; page_id: string | null; version: number; usage: Usage; faits: FaitsProjet }

/**
 * L'adresse que le QR de cette affiche encode (`…/q/<code>`), ou null si
 * l'affiche doit garder le QR de la page. Crée le QR au premier appel.
 */
export async function qrDuTirage(admin: Base, p: ProjetTire, appUrl: string, plan: string | null, maintenant = new Date()): Promise<string | null> {
  try {
    if (!p.page_id) return null
    const { data: page } = await admin.from("pages").select("id, slug, status").eq("id", p.page_id).maybeSingle()
    if (!page || page.status !== "published") return null
    const lire = async () => {
      const { data, error } = await admin.from("studio_tirages").select("id, version, qr_code_id").eq("projet_id", p.id).eq("emplacement", EMPLACEMENT).maybeSingle()
      return error ? null : (data as { id: string; version: number; qr_code_id: string } | null)
    }
    let t = await lire()
    if (!t) {
      // Un QR de page actif compte pour la formule : au plafond, on n'en crée pas.
      if ((await initialQrStatus(admin, p.user_id, plan)) !== "active") return null
      const short_code = await uniqueShortCode(admin)
      const { data: qr, error } = await admin.from("qr_codes").insert({ page_id: p.page_id, user_id: p.user_id, short_code, status: "active", label: nomDuTirage(p) }).select("id").maybeSingle()
      if (error || !qr) return null
      const { error: refus } = await admin.from("studio_tirages").insert({ user_id: p.user_id, projet_id: p.id, version: p.version, qr_code_id: qr.id, emplacement: EMPLACEMENT })
      // Course perdue (un autre traitement a lié son QR) ou table absente : le QR tout juste créé ne sert à rien.
      if (refus) await admin.from("qr_codes").delete().eq("id", qr.id)
      t = await lire()
      if (!t) return null
    }
    const { data: qr } = await admin.from("qr_codes").select("short_code, status, expires_at, dest_override, page_id").eq("id", t.qr_code_id).maybeSingle()
    if (!qr || qr.page_id !== p.page_id || qr.dest_override) return null
    const d = destinationDuStudio(appUrl, page, [qr], maintenant)
    if (!d?.suivi) return null
    if (t.version !== p.version) await admin.from("studio_tirages").update({ version: p.version }).eq("id", t.id)
    return d.qr
  } catch {
    return null
  }
}

/**
 * `qr` (K2) : l'adresse que porte AUJOURD'HUI le fichier de l'affiche — celle du tirage s'il mène encore à
 * la page (mêmes conditions que `qrDuTirage`), null sinon (le fichier reprend alors le QR de la page).
 * Absente quand on ne l'a pas demandée.
 */
export type AfficheSuivie = { scans: number; depuis: string; qr?: string | null }

/**
 * « N scans de cette affiche ». Lu avec le client de la SESSION (RLS). Des
 * scans, jamais des personnes : un même téléphone peut scanner deux fois.
 * Avec `page` et `appUrl` (K2), dit aussi quel QR l'affiche imprime : l'aperçu montre le même que le fichier.
 */
export async function scansDeLAffiche(supabase: Base, projetId: string, lieu?: { appUrl: string; pageId: string | null }, maintenant = new Date()): Promise<AfficheSuivie | null> {
  try {
    const { data: t, error } = await supabase.from("studio_tirages").select("qr_code_id, cree_le").eq("projet_id", projetId).eq("emplacement", EMPLACEMENT).maybeSingle()
    if (error || !t) return null
    const { data: qr } = await supabase.from("qr_codes").select("total_scans, short_code, status, expires_at, dest_override, page_id").eq("id", t.qr_code_id).maybeSingle()
    if (!qr) return null
    const suivie: AfficheSuivie = { scans: Math.max(0, Number(qr.total_scans) || 0), depuis: String(t.cree_le ?? "") }
    if (lieu) {
      suivie.qr = null
      if (lieu.pageId && qr.page_id === lieu.pageId && !qr.dest_override) {
        const { data: page } = await supabase.from("pages").select("id, slug, status").eq("id", lieu.pageId).maybeSingle()
        const d = page ? destinationDuStudio(lieu.appUrl, page, [qr], maintenant) : null
        if (d?.suivi) suivie.qr = d.qr
      }
    }
    return suivie
  } catch {
    return null
  }
}

/** K2 : une affiche prête sans QR propre (plafond de QR atteint, QR du tirage en pause…) — dit, pas tu. */
export const AFFICHE_AU_QR_DE_LA_PAGE = "Cette affiche porte le QR de votre page : ses scans se comptent avec ceux de la page."

/** La phrase de l'éditeur. Pure. */
export function phraseDeLAffiche(a: AfficheSuivie, jour: (iso: string) => string): string {
  if (a.qr === null) return AFFICHE_AU_QR_DE_LA_PAGE
  const depuis = /^\d{4}-\d{2}-\d{2}/.test(a.depuis) ? ` depuis le ${jour(a.depuis.slice(0, 10))}` : ""
  if (a.scans <= 0) return "Cette affiche a son propre QR. Aucun scan pour l'instant."
  return `Cette affiche a son propre QR : ${a.scans} scan${a.scans > 1 ? "s" : ""}${depuis}.`
}

/**
 * K2 (décision 17) : une annonce supprimée n'a plus d'affiche à suivre — son QR passe EN PAUSE et sort du
 * quota (seuls les QR actifs comptent). Lu AVANT la suppression (la ligne de tirage part avec l'annonce),
 * mis en pause APRÈS : une suppression ratée ne coupe jamais une affiche vivante.
 * Motif « manual » : la réconciliation de plan ne réveille jamais ce QR. Rien n'est supprimé : l'historique
 * des scans reste, et le gérant peut le réactiver depuis la liste de ses QR.
 */
export const MESSAGE_AFFICHE_RETIREE = "Cette affiche n'est plus en service."

/** Les QR d'affiche d'une création. Table absente ou erreur : aucun (jamais bloquant). */
export async function qrDesTirages(admin: Base, projetId: string): Promise<string[]> {
  try {
    const { data, error } = await admin.from("studio_tirages").select("qr_code_id").eq("projet_id", projetId)
    if (error || !Array.isArray(data)) return []
    return [...new Set((data as { qr_code_id: string | null }[]).map(t => t.qr_code_id).filter((id): id is string => !!id))]
  } catch {
    return []
  }
}

/** Met en pause les QR ACTIFS parmi `ids`. Rend true si la base a répondu sans erreur. */
export async function mettreEnPauseLesTirages(admin: Base, userId: string, ids: readonly string[]): Promise<boolean> {
  if (!ids.length) return true
  try {
    const viser = (patch: Record<string, unknown>) =>
      admin.from("qr_codes").update(patch).in("id", [...ids]).eq("user_id", userId).eq("status", "active")
    const { error } = await viser({ status: "paused", paused_reason: "manual", pause_message: MESSAGE_AFFICHE_RETIREE })
    if (!error) return true
    // Colonnes de motif absentes (migration ancienne) : la pause seule suffit à sortir du quota.
    const { error: encore } = await viser({ status: "paused" })
    return !encore
  } catch {
    return false
  }
}
