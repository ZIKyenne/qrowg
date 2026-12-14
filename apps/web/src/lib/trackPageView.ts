// trackPageView.ts — tracker une vue avec source de trafic détectée
// Appelé côté client sur les pages publiques
import { detectTrafficSource } from "./detectTrafficSource"
import { qrSource } from "./qrSource"
import { ecrire, lire } from "@/lib/memoireDuNavigateur"

// Déduplication par pageId (et non par contexte JS) : une vue comptée une seule fois par
// page, tout en supportant la navigation client-side entre plusieurs pages publiques et
// en absorbant le double-appel de React StrictMode.
const trackedPages = new Set<string>()

/** Le passage d'un client : recharger la page pendant ce temps n'est pas une nouvelle visite. */
export const DUREE_DE_VISITE_MS = 30 * 60_000

/**
 * Cet onglet a-t-il déjà compté une visite de cette page ? Un client qui rechargeait
 * (ou dont le téléphone rouvrait l'onglet) devenait un visiteur de plus, marqué « par
 * QR » puisque l'adresse garde `?s=` — pour un seul scan (parcours du 14 déc.).
 */
function dejaVenu(pageId: string, maintenant: number): boolean {
  const cle = `qrf_vue_${pageId}`
  const avant = Number(lire(cle, "onglet"))
  const passe = maintenant - avant
  if (avant > 0 && passe >= 0 && passe < DUREE_DE_VISITE_MS) return true
  ecrire(cle, String(maintenant), "onglet")
  return false
}

export async function trackPageView(pageId: string) {
  if (typeof window === "undefined" || !pageId || trackedPages.has(pageId)) return
  trackedPages.add(pageId)
  if (dejaVenu(pageId, Date.now())) return

  try {
    const { source, referrer } = detectTrafficSource()

    // Session pseudo-anonyme (localStorage, jamais de cookie tiers)
    let sessionId = lire("qrf_sid", "onglet")
    if (!sessionId) {
      sessionId = Math.random().toString(36).slice(2) + Date.now().toString(36)
      ecrire("qrf_sid", sessionId, "onglet")
    }

    // Device
    const ua = navigator.userAgent
    const device = /Mobi|Android/i.test(ua) ? "mobile" : /Tablet|iPad/i.test(ua) ? "tablet" : "desktop"

    // Passe par l'endpoint serveur (service role) : plus d'insert anonyme direct.
    await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ type: "view", pageId, source, referrer, device, session_id: sessionId, qrSource: qrSource() }),
    })
  } catch {
    // Silencieux — le tracking ne doit jamais casser la page
  }
}
