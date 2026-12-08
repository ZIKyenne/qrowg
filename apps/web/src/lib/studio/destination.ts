// destination.ts — où mène le QR d'une création du Studio (et le lien à copier).
//
// Le QR QRowg de la page (`/q/<code>`, les scans sont comptés) si l'un d'eux
// mène AUJOURD'HUI à cette page selon le juge du scan (`ouMeneLeScan`) —
// sinon l'adresse publique de la page. Jamais une adresse fournie par le
// navigateur : le serveur la calcule et l'écrit dans les faits du projet.
// Module PUR.

import { leScanAboutit, ouMeneLeScan } from "@/lib/ouMeneLeScan"
import type { OverrideDest } from "@/app/q/[code]/qrResolve"

export type QrDeLaPage = { short_code: string | null; status?: string | null; expires_at?: string | null; dest_override?: OverrideDest | null; page_id?: string | null }
export type Destination = {
  /** Ce que le QR encode. */
  qr: string
  /** L'adresse de la page, à copier pour Instagram. */
  lien: string
  /** Le QR passe par QRowg (scans comptés) ou mène directement à la page. */
  suivi: boolean
}

/**
 * La destination d'un QR de création, pour une page PUBLIÉE (sinon null : un
 * QR imprimé vers une page invisible mène à un mur). Préfère un QR QRowg qui
 * mène aujourd'hui à cette page.
 */
export function destinationDuStudio(appUrl: string, page: { id: string; slug: string | null; status: string | null }, qrs: readonly QrDeLaPage[], maintenant = new Date()): Destination | null {
  if (!page.slug || page.status !== "published") return null
  const base = appUrl.replace(/\/+$/, "")
  const lien = `${base}/${encodeURIComponent(page.slug)}`
  for (const q of qrs) {
    if (!q.short_code || !/^[A-Za-z0-9_-]{3,40}$/.test(q.short_code)) continue
    if (q.page_id && q.page_id !== page.id) continue
    // Un QR redirigé vers une AUTRE page y mène (ou y mènera) : pas celui-ci.
    if (q.dest_override?.type === "page" && q.dest_override.value !== page.id) continue
    const ici = { slug: page.slug, status: page.status }
    const v = ouMeneLeScan({
      statut: q.status, expireLe: q.expires_at, override: q.dest_override ?? undefined,
      pageId: page.id, page: ici, pageRelue: true,
      pageDeLOverride: q.dest_override?.type === "page" ? ici : undefined,
    }, { maintenant })
    if (leScanAboutit(v) && v.porte === "page" && v.slug === page.slug) return { qr: `${base}/q/${q.short_code}`, lien, suivi: true }
  }
  return { qr: lien, lien, suivi: false }
}

/** Le QR posé sur une création est-il bien celui que le serveur a calculé ? */
/**
 * Au RENDU : un QR ne s'imprime que s'il mène chez QRowg (même origine que
 * l'application). Quelle que soit la ligne en base, une affiche ne porte jamais
 * le QR d'un site tiers.
 */
export function qrDeConfiance(valeur: unknown, appUrl: string): boolean {
  if (typeof valeur !== "string" || !valeur) return false
  try {
    const u = new URL(valeur), app = new URL(appUrl)
    return u.origin === app.origin && !u.username && !u.password
  } catch { return false }
}

export const qrAutorise = (valeur: unknown, d: Destination | null): boolean => typeof valeur === "string" && !!d && (valeur === d.qr || valeur === d.lien)
