// Où mène ce QR, aujourd'hui ? Un seul juge, pour le scan comme pour l'écran.
//
// ── Pourquoi ce module existe ─────────────────────────────────────────────
//
// v419 a coûté cher : le scan avait trois chemins vers une page et un seul
// vérifiait la publication. La leçon tenait en une phrase — « un juge unique
// versLaPage » — et elle a été appliquée DANS la route. Mais la route est le
// seul endroit du produit qui sait ce qu'un scan fait.
//
// Conséquence, mesurée le 2 décembre : le tableau de bord ne le sait pas. Une
// page en brouillon y porte l'étiquette « Brouillon », ce qui est vrai et ne
// dit rien de ce qui compte — que le QR, lui, est peut-être déjà collé sur une
// table, et qu'un client qui le scanne tombe sur un mur. Le commerçant n'a
// aucun moyen de l'apprendre depuis son tableau de bord. Il l'apprend par un
// client.
//
// Deux routes existaient : réécrire les règles côté écran — soit un second
// juge, soit exactement le défaut de v419 remis au monde — ou sortir la
// DÉCISION de la route. C'est ce que fait ce module. La route garde ses effets
// (écrire l'expiration, oublier la destination, composer la réponse HTML) ;
// elle ne garde plus le jugement.
//
// ── Ce que ce module n'est pas ────────────────────────────────────────────
//
// Pas un accès à la base. Il reçoit ce qui a été lu, il rend une décision. Le
// cas « la page n'a pas été lue » a donc son propre verdict (`relire`) : la
// route relit, rappelle la même fonction, et c'est encore elle qui tranche —
// au lieu de refaire un contrôle de publication à la main, ce qu'elle faisait
// avant v419.
//
// Pur -> testable (ouMeneLeScan.test.ts).

import { resolveOverrideDest, type OverrideDest } from "@/app/q/[code]/qrResolve"
import type { RaisonDuMur } from "@/app/q/[code]/joindreLeCommerce"

/**
 * Les murs que le produit sait dresser. Le type vient de `joindreLeCommerce`,
 * qui écrit les phrases de ces murs : réécrire l'union ici en ferait une
 * seconde liste, et une raison ajoutée là-bas passerait inaperçue ici.
 */
export type { RaisonDuMur }

/** Une page telle que la base la rend : son adresse et son état de publication. */
export type PageDuQr = { slug?: string | null; status?: string | null } | null | undefined

/** Tout ce que le jugement lit d'un QR — rien d'autre. */
export type QrScanne = {
  /** `qr_codes.suspendu_le` posé par la modération (vague 2, pt 6). Rien ne passe outre. */
  suspendu?: boolean
  /** `qr_codes.status`. Absent = actif (les QR d'avant la colonne). */
  statut?: string | null
  /** `qr_codes.expires_at`. */
  expireLe?: string | null
  /** La destination forcée par le commerçant (`dest_override`). */
  override?: OverrideDest
  /** `qr_codes.page_id` : le QR est rattaché à une page. */
  pageId?: string | null
  /** La page du QR, telle qu'elle a été lue. `undefined` = pas lue. */
  page?: PageDuQr
  /** La page visée par un override de type « page ». `undefined` = pas lue. */
  pageDeLOverride?: PageDuQr
  /** La page du QR a déjà été relue en base : ne pas la redemander. */
  pageRelue?: boolean
}

export type VerdictDuScan =
  /** Le client arrive sur la page. */
  | { porte: "page"; slug: string }
  /** Le client part vers une adresse (lien, tel:, mailto:). */
  | { porte: "lien"; url: string }
  /** Le client tombe sur un mur, et lequel. */
  | { porte: "mur"; raison: RaisonDuMur }
  /** La date d'expiration est passée : à inscrire en base, puis mur « expire ». */
  | { porte: "expirer" }
  /** Cette page n'a pas été lue : la lire, puis rappeler ce juge. */
  | { porte: "relire"; pageId: string; quelle: "page" | "override" }

export type ContexteDuScan = {
  /** `?preview` : le propriétaire regarde son propre QR. Rien ne le bloque. */
  apercu?: boolean
  /** Pour les tests, et pour juger « au moment de l'impression ». */
  maintenant?: Date
}

/** Le QR est-il arrivé au bout de sa vie ? */
function dateDepassee(expireLe: string | null | undefined, maintenant: Date): boolean {
  if (!expireLe) return false
  const t = new Date(expireLe).getTime()
  if (!Number.isFinite(t)) return false
  return t < maintenant.getTime()
}

/**
 * La seule porte vers une page : son slug existe ET elle est publiée.
 *
 * Un aperçu passe outre — c'est le propriétaire qui regarde. `null` signifie
 * « cette page ne peut pas servir de destination » et laisse l'appelant
 * continuer sa cascade (page d'override disparue -> page du QR).
 */
function versLaPage(pg: PageDuQr, apercu: boolean): VerdictDuScan | null {
  if (!pg?.slug) return null
  if (pg.status !== "published" && !apercu) return { porte: "mur", raison: "brouillon" }
  return { porte: "page", slug: pg.slug }
}

/**
 * Où mène ce QR, maintenant. Déterministe : mêmes entrées -> même verdict.
 *
 * L'ordre des portes est celui de la route, et il compte : un QR en pause ne
 * mène nulle part, même si sa page est impeccable.
 */
export function ouMeneLeScan(e: QrScanne, ctx: ContexteDuScan = {}): VerdictDuScan {
  const apercu = !!ctx.apercu
  const statut = e.statut ?? "active"
  const maintenant = ctx.maintenant ?? new Date()

  // ── 0. Suspendu après un signalement : ni la page, ni le lien, ni l'aperçu ──
  if (e.suspendu) return { porte: "mur", raison: "suspendu" }

  // ── 1. La date d'expiration, avant le statut : c'est elle qui le change ──
  if (statut === "active" && dateDepassee(e.expireLe, maintenant)) return { porte: "expirer" }

  // ── 2. Le statut du QR ──────────────────────────────────────────────────
  if (statut === "paused") return { porte: "mur", raison: "en_pause" }
  if (statut === "archived" || statut === "expired") return { porte: "mur", raison: "expire" }
  if (statut === "draft" && !apercu) return { porte: "mur", raison: "brouillon" }

  // ── 3. La destination forcée par le commerçant ──────────────────────────
  const override = e.override
  if (override) {
    if (override.type === "page") {
      const cible = (override.value ?? "").trim()
      if (cible && e.pageDeLOverride === undefined) return { porte: "relire", pageId: cible, quelle: "override" }
      const v = versLaPage(e.pageDeLOverride, apercu)
      if (v) return v
      // Page visée disparue : on retombe sur la page du QR (porte 4).
    } else {
      const url = resolveOverrideDest(override)
      if (url) return { porte: "lien", url }
    }
  }

  // ── 4. La page du QR ────────────────────────────────────────────────────
  if (e.pageId) {
    const v = versLaPage(e.page, apercu)
    if (v) return v
    // Pas de slug utilisable : la jointure a pu ne pas revenir. Une seule relecture.
    if (!e.pageRelue) return { porte: "relire", pageId: e.pageId, quelle: "page" }
  }

  // ── 5. Un QR sans destination lisible : une panne, pas un code inconnu ──
  return { porte: "mur", raison: "erreur" }
}

/** Le scan aboutit-il quelque part ? (une page, ou une adresse) */
export function leScanAboutit(v: VerdictDuScan): boolean {
  return v.porte === "page" || v.porte === "lien"
}
