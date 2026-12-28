"use client"

import { useEffect } from "react"
import { AlertTriangle, RefreshCw } from "lucide-react"
import { ButtonLink, Button } from "@/components/ui/Button"
import { ecrire, lire } from "@/lib/memoireDuNavigateur"
import { rapporterErreur } from "@/lib/rapporterErreur"

// Frontiere d'erreur applicative (sous le layout racine) : toute erreur non geree dans
// une route affiche cette page de marque au lieu de l'ecran d'erreur brut de Next.
export function isChunkError(error?: Error): boolean {
  const s = `${error?.name || ""} ${error?.message || ""}`
  return /ChunkLoadError|Loading chunk|Failed to load chunk|dynamically imported module|Importing a module script failed|error loading dynamically/i.test(s)
}

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const chunk = isChunkError(error)
  // Prévenir les admins (lib/erreursProd) ; une erreur de chunk est un redéploiement, pas un défaut.
  useEffect(() => { if (!chunk) rapporterErreur(error, "page") }, [error, chunk])
  useEffect(() => {
    // Erreur de chunk (redeploiement) : on recharge UNE fois (garde-fou anti-boucle 12 s).
    if (chunk && typeof window !== "undefined") {
      try {
        const KEY = "qf_chunk_reload_at"
        const last = Number(lire(KEY, "onglet") || 0)
        if (Date.now() - last > 12000) { ecrire(KEY, String(Date.now()), "onglet"); window.location.reload() }
      } catch { /* noop */ }
    }
  }, [chunk])
  const retry = () => { if (chunk && typeof window !== "undefined") window.location.reload(); else reset() }
  return (
    <main style={{ minHeight: "100dvh", background: "var(--bg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "DM Sans, sans-serif", padding: 24, textAlign: "center" }}>
      {chunk ? <RefreshCw size={32} color="var(--muted)" strokeWidth={1.75} style={{ marginBottom: 16 }} aria-hidden /> : <AlertTriangle size={32} color="var(--muted)" strokeWidth={1.75} style={{ marginBottom: 16 }} aria-hidden />}
      <p style={{ fontSize: 26, color: "var(--ink)", fontWeight: 600, letterSpacing: "-.01em", margin: "0 0 8px", lineHeight: 1 }}>{chunk ? "Mise à jour de l'application" : "Une erreur est survenue"}</p>
      <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 28px", maxWidth: 360, lineHeight: 1.6 }}>
        {chunk
          ? "Une nouvelle version vient d'être publiée. Rechargement en cours… Si rien ne se passe, touchez Recharger."
          : "Quelque chose s'est mal passé de notre côté. Vous pouvez réessayer ou revenir à l'accueil."}
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <Button onClick={retry}>{chunk ? "Recharger" : "Réessayer"}</Button>
        <ButtonLink href="/" variant="secondary">Retour à l&apos;accueil</ButtonLink>
      </div>
    </main>
  )
}
