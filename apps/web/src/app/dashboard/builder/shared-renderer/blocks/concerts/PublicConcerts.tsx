"use client"
import { encreSur } from "../../../couleurLisible"
import { concertsViewModel } from "../../models/concerts"
import type { PublicAdapterProps } from "../../renderTypes"
import { avecCibleTactile } from "../../primitives/BlockCtaLink"
import { surTitreLong } from "../../surTitre"

export function PublicConcerts({ content, ctx }: PublicAdapterProps) {
  const { title, items } = concertsViewModel(content)
  if (items.length === 0) return null
  const { TEXT, MUTED, FONT_B, trackClick } = ctx
  const A = ctx.G
  return (
    <div style={{ padding: "10px 24px 14px" }}>
      {title && <h2 style={{ color: MUTED, fontSize: 11, textTransform: "uppercase", letterSpacing: 2, margin: "0 0 12px", fontFamily: FONT_B, ...surTitreLong(title) }}>{title}</h2>}
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map((sh, i) => (
          <li key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: `${A}0f`, border: `1px solid ${A}33`, borderRadius: 13, padding: "12px 15px" }}>
            <div style={{ textAlign: "center", flexShrink: 0, minWidth: 48 }}><p style={{ color: A, fontSize: 13, fontWeight: 700, margin: 0, lineHeight: 1.2 }}>{sh.date}</p></div>
            <div style={{ flex: 1 }}><p style={{ color: TEXT, fontSize: 14, fontWeight: 700, margin: "0 0 2px", fontFamily: FONT_B }}>{sh.city}</p>{sh.venue && <p style={{ color: MUTED, fontSize: 12, margin: 0 }}>{sh.venue}</p>}</div>
            {sh.link.visible && sh.link.href && <a href={sh.link.href} target="_blank" rel="noopener noreferrer" onClick={() => { try { trackClick(sh.link.trackTarget) } catch {} }} style={avecCibleTactile({ background: A, borderRadius: 8, padding: "7px 13px", fontSize: 12, fontWeight: 700, color: encreSur(A), flexShrink: 0, textDecoration: "none" })}>Billets</a>}
          </li>
        ))}
      </ul>
    </div>
  )
}
