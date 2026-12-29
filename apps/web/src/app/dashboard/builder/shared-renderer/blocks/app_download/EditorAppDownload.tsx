"use client"
import { appDownloadViewModel } from "../../models/appDownload"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import type { EditorAdapterProps } from "../../renderTypes"
import { Smartphone } from "lucide-react"

// Éditeur : badges non navigables, placeholder textuel si aucun lien (aucune fausse image).
export function EditorAppDownload({ content, ctx }: EditorAdapterProps) {
  const { visible, label, ios, android } = appDownloadViewModel(content)
  const { text, muted, surfaceStyle } = ctx
  // Lot v166 : ce bloc disparaît de la page quand il est vide, et l'éditeur
  // ne le disait pas — le commerçant le croyait publié.
  if (!visible) return <div style={{ padding: "10px 16px", ...surfaceStyle }}><BlockEmptyState icon="📱" label="Collez un lien de téléchargement" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={muted} /></div>
  return (
    <div style={{ padding: "4px 16px 10px", ...surfaceStyle }}>
      {label && <p style={{ color: text, fontSize: 13, fontWeight: 700, margin: "0 0 7px" }}>{label}</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {ios && <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(0,0,0,0.25)", border: "1.5px solid rgba(255,255,255,0.12)", borderRadius: 11, padding: "10px 14px" }}><Smartphone aria-hidden size={19} strokeWidth={1.6} color={muted} /><div><p style={{ color: muted, fontSize: 10, margin: 0 }}>Disponible sur</p><p style={{ color: text, fontSize: 13, fontWeight: 700, margin: 0 }}>App Store</p></div></div>}
        {android && <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(0,0,0,0.25)", border: "1.5px solid rgba(255,255,255,0.12)", borderRadius: 11, padding: "10px 14px" }}><Smartphone aria-hidden size={19} strokeWidth={1.6} color={muted} /><div><p style={{ color: muted, fontSize: 10, margin: 0 }}>Disponible sur</p><p style={{ color: text, fontSize: 13, fontWeight: 700, margin: 0 }}>Google Play</p></div></div>}
        {!ios && !android && <div style={{ textAlign: "center", padding: "14px", color: muted, fontSize: 11 }}>Ajoutez vos liens App Store / Play Store</div>}
      </div>
    </div>
  )
}
