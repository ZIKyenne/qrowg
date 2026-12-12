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
