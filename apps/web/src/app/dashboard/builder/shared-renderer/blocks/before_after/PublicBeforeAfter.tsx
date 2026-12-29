"use client"
import { beforeAfterViewModel } from "../../models/beforeAfter"
import type { PublicAdapterProps } from "../../renderTypes"
import SmartImage from "@/components/SmartImage"

// Public : grille avant/après statique (aucun slider, aucune lib). null si aucune image.
export function PublicBeforeAfter({ content, ctx }: PublicAdapterProps) {
  const { visible, title, description, beforeImg, afterImg, beforeLabel, afterLabel } = beforeAfterViewModel(content)
  if (!visible) return null
  const { TEXT, MUTED, FONT_B } = ctx
  return (
    <div style={{ padding: "10px 24px 14px" }}>
      {title && <h2 style={{ color: TEXT, fontSize: 14, fontWeight: 700, margin: "0 0 11px", textAlign: "center", fontFamily: FONT_B }}>{title}</h2>}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
        <div style={{ borderRadius: 11, overflow: "hidden" }}>
          {beforeImg ? <SmartImage onError={e => { e.currentTarget.style.display = 'none' }} src={beforeImg} alt="Avant" width={320} height={150} sizes="(max-width: 640px) 50vw, 320px" style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }} /> : <div style={{ height: 150, background: "rgba(239,68,68,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}><svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.35 }}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" /></svg></div>}
          <div style={{ background: "rgba(239,68,68,0.15)", padding: "7px", textAlign: "center" }}><p style={{ color: "#EF4444", fontSize: 12, fontWeight: 700, margin: 0 }}>{beforeLabel}</p></div>
        </div>
        <div style={{ borderRadius: 11, overflow: "hidden" }}>
          {afterImg ? <SmartImage onError={e => { e.currentTarget.style.display = 'none' }} src={afterImg} alt="Après" width={320} height={150} sizes="(max-width: 640px) 50vw, 320px" style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }} /> : <div style={{ height: 150, background: "rgba(57,255,143,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}><svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.35 }}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" /></svg></div>}
          <div style={{ background: "rgba(57,255,143,0.15)", padding: "7px", textAlign: "center" }}><p style={{ color: "var(--success)", fontSize: 12, fontWeight: 700, margin: 0 }}>{afterLabel}</p></div>
        </div>
      </div>
      {description && <p style={{ color: MUTED, fontSize: 13.5, textAlign: "center", margin: "9px 0 0" }}>{description}</p>}
    </div>
  )
}
