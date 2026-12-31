"use client"
import { downloadFileViewModel } from "../../models/downloadFile"
import { FileDown, Download } from "lucide-react"
import { PublicCtaLink } from "../../primitives/BlockCtaLink"
import type { PublicAdapterProps } from "../../renderTypes"

export function PublicDownloadFile({ content, ctx }: PublicAdapterProps) {
  const { icon, label, typeDoc, link } = downloadFileViewModel(content)
  if (!link.visible) return null
  const { TEXT, MUTED, FONT_B, G } = ctx
  return (
    <div style={{ padding: "6px 24px 10px" }}>
      <PublicCtaLink href={link.href} external={link.external} trackTarget={link.trackTarget} trackClick={ctx.trackClick} style={{ display: "flex", alignItems: "center", gap: 12, background: `color-mix(in srgb, ${G} 8%, transparent)`, border: `1.5px solid color-mix(in srgb, ${G} 28%, transparent)`, borderRadius: 13, padding: "13px 16px", textDecoration: "none" }}>
        <div style={{ width: 42, height: 42, background: `color-mix(in srgb, ${G} 15%, transparent)`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{icon || <FileDown size={20} color={G} aria-hidden />}</div>
        <div style={{ flex: 1, minWidth: 0 }}><p style={{ color: TEXT, fontSize: 14, fontWeight: 700, margin: 0, fontFamily: FONT_B }}>{label}</p>{typeDoc && <p style={{ color: MUTED, fontSize: 11, margin: 0 }}>{typeDoc}</p>}</div>
        <Download aria-hidden size={20} color={G} style={{ flexShrink: 0 }} />
      </PublicCtaLink>
    </div>
  )
}
