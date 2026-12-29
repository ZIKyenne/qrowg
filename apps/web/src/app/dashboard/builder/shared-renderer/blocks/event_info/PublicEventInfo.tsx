"use client"
import { encreSur } from "../../../couleurLisible"
import { eventInfoViewModel } from "../../models/eventInfo"
import { PublicCtaLink } from "../../primitives/BlockCtaLink"
import type { PublicAdapterProps } from "../../renderTypes"

// Legacy : conteneur toujours rendu. CTA legacy sans target/rel (external=false).
export function PublicEventInfo({ content, ctx }: PublicAdapterProps) {
  const { visible, name, rows, ctaLabel, link } = eventInfoViewModel(content)
  // Rien à publier : pas de cadre non plus. (Vague 25.)
  if (!visible) return null
  const { TEXT, MUTED, FONT_D, FONT_B, trackClick } = ctx
  const A = ctx.G
  return (
    <div style={{ padding: "6px 24px 16px" }}>
      <div style={{ background: `${A}12`, border: `1px solid ${A}2e`, borderRadius: 15, padding: "18px 18px" }}>
        <h2 style={{ color: TEXT, fontSize: 19, fontWeight: 700, margin: "0 0 12px", fontFamily: FONT_D }}>{name}</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: ctaLabel ? "14px" : "0" }}>
          {rows.map((r) => (
            <p key={r.icon} style={{ color: MUTED, fontSize: 13, margin: 0, fontFamily: FONT_B }}>{r.val}</p>
          ))}
        </div>
        {link.visible && <PublicCtaLink href={link.href} external={link.external} trackTarget={link.trackTarget} trackClick={trackClick} style={{ display: "block", background: A, color: encreSur(A), textAlign: "center", padding: "12px", borderRadius: 9, textDecoration: "none", fontSize: 14, fontWeight: 700, fontFamily: FONT_B }}>{ctaLabel}</PublicCtaLink>}
      </div>
    </div>
  )
}
