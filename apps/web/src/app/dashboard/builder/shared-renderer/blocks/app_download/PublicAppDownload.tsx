"use client"
import { appDownloadViewModel } from "../../models/appDownload"
import { publicCtx, type PublicAdapterProps } from "../../renderTypes"
import { Smartphone } from "lucide-react"

export function PublicAppDownload({ content, ctx }: PublicAdapterProps) {
  const SURF = publicCtx(ctx)
  const { visible, label, ios, android } = appDownloadViewModel(content)
  if (!visible) return null
  const { TEXT, MUTED, FONT_B, trackClick } = ctx
  return (
    <div style={{ padding: "6px 24px 12px" }}>
      {label && <p style={{ color: ctx.TEXT, fontSize: 14, fontWeight: 700, margin: "0 0 8px", fontFamily: ctx.FONT_B }}>{label}</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {ios?.href && <a href={ios.href} target="_blank" rel="noopener noreferrer" onClick={() => { try { trackClick(ios.trackTarget) } catch {} }} style={{ display: "flex", alignItems: "center", gap: 11, background: "rgba(0,0,0,0.25)", border: `1.5px solid ${SURF.LINE}`, borderRadius: 12, padding: "11px 15px", textDecoration: "none" }}><Smartphone aria-hidden size={20} strokeWidth={1.6} color={MUTED} /><div><p style={{ color: MUTED, fontSize: 12, margin: 0 }}>Disponible sur</p><p style={{ color: TEXT, fontSize: 14, fontWeight: 700, margin: 0, fontFamily: FONT_B }}>App Store</p></div></a>}
        {android?.href && <a href={android.href} target="_blank" rel="noopener noreferrer" onClick={() => { try { trackClick(android.trackTarget) } catch {} }} style={{ display: "flex", alignItems: "center", gap: 11, background: "rgba(0,0,0,0.25)", border: `1.5px solid ${SURF.LINE}`, borderRadius: 12, padding: "11px 15px", textDecoration: "none" }}><Smartphone aria-hidden size={20} strokeWidth={1.6} color={MUTED} /><div><p style={{ color: MUTED, fontSize: 12, margin: 0 }}>Disponible sur</p><p style={{ color: TEXT, fontSize: 14, fontWeight: 700, margin: 0, fontFamily: FONT_B }}>Google Play</p></div></a>}
      </div>
    </div>
  )
}
