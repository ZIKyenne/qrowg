"use client"
import { businessStatsViewModel } from "../../models/businessStats"
import type { PublicAdapterProps } from "../../renderTypes"
import { IconeTrait } from "../../views/IconeTrait"

export function PublicBusinessStats({ content, ctx }: PublicAdapterProps) {
  const { items } = businessStatsViewModel(content)
  if (items.length === 0) return null
  const { G, MUTED, FONT_D, FONT_B } = ctx
  return (
    <div style={{ padding: "10px 24px 14px" }}>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: items.length <= 2 ? "1fr 1fr" : items.length === 3 ? "1fr 1fr 1fr" : "1fr 1fr", gap: 9 }}>
        {items.map((st, i) => (
          <li key={i} style={{ background: `${G}08`, border: `1px solid ${G}15`, borderRadius: 13, padding: "16px 10px", textAlign: "center" }}>
            {st.icon && <span style={{ fontSize: 22, display: "block", marginBottom: 6 }}><IconeTrait emoji={st.icon} taille={22} style={{ verticalAlign: "middle" }} /></span>}
            <p style={{ color: G, fontSize: 24, fontWeight: 700, margin: "0 0 3px", fontFamily: FONT_D, lineHeight: 1 }}>{st.value}</p>
            <p style={{ color: MUTED, fontSize: 11, margin: 0, fontFamily: FONT_B }}>{st.label}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
