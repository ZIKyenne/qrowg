// Côté navigateur : un écran d'erreur signale ce qu'il affiche à /api/erreurs
// (lib/erreursProd). Une fois par erreur, sans attendre ni rien bloquer ; seul le
// chemin part (jamais la requête ni l'ancre).
export function rapporterErreur(error: { name?: string; message?: string } | undefined, genre: string): void {
  try {
    if (typeof window === "undefined" || !error) return
    const corps = JSON.stringify({ message: `${error.name || "Error"}: ${error.message || ""}`.slice(0, 600), lieu: window.location.pathname, genre })
    const blob = new Blob([corps], { type: "application/json" })
    if (navigator.sendBeacon?.("/api/erreurs", blob)) return
    void fetch("/api/erreurs", { method: "POST", body: corps, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {})
  } catch { /* un signalement raté n'empêche rien */ }
}

// ─── Erreurs qui n'atteignent aucun écran d'erreur ─────────────────────────────
// Un clic qui plante dans un gestionnaire, une promesse rejetée sans catch : React
// ne les voit pas, error.tsx non plus. On les écoute sur la fenêtre, mais on ne
// signale que ce qui vient de NOTRE code (fichier servi sous /_next/ de notre
// origine) : extensions, scripts tiers et « Script error. » restent dehors. Au plus
// SIGNALEMENTS_PAR_CHARGEMENT par chargement, chaque message une seule fois.

export const SIGNALEMENTS_PAR_CHARGEMENT = 5

type ErreurVue = { name?: string; message?: string; stack?: string }

/** La pile ou le fichier désigne-t-il notre propre code ? */
export function vientDeNotreCode(origine: string, fichier?: string, pile?: string): boolean {
  const notre = `${origine}/_next/`
  if (fichier) return fichier.startsWith(notre)
  return !!pile && pile.includes(notre)
}

/** Ce qu'un événement d'erreur de la fenêtre doit signaler, ou null. Pur. */
export function erreurASignaler(
  ev: { kind: "error"; message?: string; filename?: string; error?: unknown } | { kind: "rejet"; reason?: unknown },
  origine: string,
): ErreurVue | null {
  if (ev.kind === "error") {
    const err = ev.error as ErreurVue | undefined
    if (!vientDeNotreCode(origine, ev.filename || undefined, err?.stack)) return null
    return { name: err?.name || "Error", message: err?.message || ev.message || "" }
  }
  const r = ev.reason
  if (!r || typeof r !== "object" || typeof (r as ErreurVue).message !== "string") return null
  const err = r as ErreurVue
  if (!vientDeNotreCode(origine, undefined, err.stack)) return null
  return { name: err.name || "Error", message: err.message }
}

/** Branche l'écoute sur la fenêtre ; renvoie de quoi la retirer. */
export function ecouterErreursNonRattrapees(genre: string, envoyer: typeof rapporterErreur = rapporterErreur): () => void {
  if (typeof window === "undefined") return () => {}
  const vus = new Set<string>()
  const traiter = (e: ErreurVue | null) => {
    if (!e || vus.size >= SIGNALEMENTS_PAR_CHARGEMENT) return
    const cle = `${e.name}: ${e.message}`
    if (vus.has(cle)) return
    vus.add(cle)
    envoyer(e, genre)
  }
  const surErreur = (ev: ErrorEvent) => traiter(erreurASignaler({ kind: "error", message: ev.message, filename: ev.filename, error: ev.error }, window.location.origin))
  const surRejet = (ev: PromiseRejectionEvent) => traiter(erreurASignaler({ kind: "rejet", reason: ev.reason }, window.location.origin))
  window.addEventListener("error", surErreur)
  window.addEventListener("unhandledrejection", surRejet)
  return () => { window.removeEventListener("error", surErreur); window.removeEventListener("unhandledrejection", surRejet) }
}
