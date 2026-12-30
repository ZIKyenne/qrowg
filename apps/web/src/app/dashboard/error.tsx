"use client"

import { useEffect } from "react"
import { ButtonLink, Button } from "@/components/ui/Button"
import { AlertTriangle, RotateCw, ArrowLeft } from "lucide-react"
import { ecrire, lire } from "@/lib/memoireDuNavigateur"
import { rapporterErreur } from "@/lib/rapporterErreur"

// Erreur de chargement de chunk (fréquente après un redéploiement : la page en cache
// référence des chunks JS dont le hash a changé). Détection large.
function isChunkError(error?: Error): boolean {
  const s = `${error?.name || ""} ${error?.message || ""}`
  return /ChunkLoadError|Loading chunk|Failed to load chunk|dynamically imported module|Importing a module script failed|error loading dynamically/i.test(s)
}

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const chunk = isChunkError(error)
  // Prévenir les admins (lib/erreursProd) ; une erreur de chunk est un redéploiement, pas un défaut.
  useEffect(() => { if (!chunk) rapporterErreur(error, "tableau-de-bord") }, [error, chunk])

  useEffect(() => {
    console.error("Dashboard error:", error)
    // Auto-récupération : sur une erreur de chunk, on recharge UNE fois (récupère la version fraîche).
    // Garde-fou sessionStorage (≤ 1 rechargement / 12 s) pour ne jamais boucler si le chunk manque vraiment.
    if (chunk && typeof window !== "undefined") {
      try {
        const KEY = "qf_chunk_reload_at"
        const last = Number(lire(KEY, "onglet") || 0)
        if (Date.now() - last > 12000) {
          ecrire(KEY, String(Date.now()), "onglet")
          window.location.reload()
        }
      } catch { /* sessionStorage indisponible -> on laisse l'écran d'erreur */ }
    }
  }, [error, chunk])

  const retry = () => { if (chunk && typeof window !== "undefined") window.location.reload(); else reset() }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "inherit" }}>
      <div style={{ maxWidth: 460, width: "100%", textAlign: "center", background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 14, padding: "36px 28px" }}>
        <div style={{ width: 52, height: 52, borderRadius: "50%", background: "color-mix(in srgb, var(--danger) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--danger) 30%, transparent)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <AlertTriangle size={24} color="var(--danger)" />
        </div>
        <h1 style={{ color: "var(--ink)", fontSize: 22, fontWeight: 700, margin: "0 0 8px" }}>{chunk ? "Mise à jour de l'application" : "Un problème est survenu"}</h1>
        <p style={{ color: "var(--muted)", fontSize: 13.5, margin: "0 0 20px", lineHeight: 1.6 }}>
          {chunk
            ? "Une nouvelle version vient d'être publiée. Rechargement en cours… Si rien ne se passe, appuyez sur Recharger."
            : "Cette page n'a pas pu s'afficher. Réessayez — si le problème persiste, rechargez complètement ou contactez le support."}
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <Button type="button" onClick={retry} size="sm"><RotateCw size={15} /> {chunk ? "Recharger" : "Réessayer"}</Button>
          <ButtonLink href="/dashboard" variant="secondary" size="sm"><ArrowLeft size={15} /> Tableau de bord</ButtonLink>
        </div>
        {error?.digest && (
          <p style={{ color: "var(--faint)", fontSize: 11, margin: "18px 0 0", fontFamily: "monospace", wordBreak: "break-word" }}>
            réf. {error.digest}
          </p>
        )}
      </div>
    </div>
  )
}
