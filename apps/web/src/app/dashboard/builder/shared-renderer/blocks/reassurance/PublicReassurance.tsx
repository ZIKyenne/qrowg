"use client"
import { IconeTrait } from "../../views/IconeTrait"
import { reassuranceViewModel } from "../../models/reassurance"
import type { PublicAdapterProps } from "../../renderTypes"

export function PublicReassurance({ content, ctx }: PublicAdapterProps) {
  const { items } = reassuranceViewModel(content)
  if (items.length === 0) return null
  const { TEXT, MUTED, FONT_B } = ctx
  const A = ctx.G
  return (
    <div style={{ padding: "10px 24px 14px" }}>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
        {items.map((g, i) => (
          <li key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, background: `${A}0d`, border: `1px solid ${A}1f`, borderRadius: 12, padding: "13px 9px", textAlign: "center" }}>
            {g.icon && <IconeTrait emoji={g.icon} taille={24} couleur={A} />}
            <p style={{ color: TEXT, fontSize: 12, fontWeight: 700, margin: 0, fontFamily: FONT_B }}>{g.label}</p>
            {g.desc && <p style={{ color: MUTED, fontSize: 13, margin: 0 }}>{g.desc}</p>}
          </li>
        ))}
      </ul>
    </div>
  )
}
