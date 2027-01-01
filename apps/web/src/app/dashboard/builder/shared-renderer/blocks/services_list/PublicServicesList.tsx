"use client"
import { servicesListViewModel } from "../../models/servicesList"
import type { PublicAdapterProps } from "../../renderTypes"
import { IconeTrait } from "../../views/IconeTrait"

export function PublicServicesList({ content, ctx }: PublicAdapterProps) {
  const A = ctx.G
  const { visible, title, items } = servicesListViewModel(content)
  if (!visible) return null
  const { TEXT, MUTED, FONT_B } = ctx
  return (
    <div style={{ padding: "6px 24px 16px", display: "flex", flexDirection: "column", gap: 9 }}>
      {title && <h2 style={{ color: MUTED, fontSize: 14, fontWeight: 600, letterSpacing: 0, margin: "0 0 4px", fontFamily: FONT_B }}>{title}</h2>}
      {items.map((it, i) => (
        <div key={i} style={{ display: "flex", gap: 13, background: `${A}0f`, border: `1px solid ${A}1f`, borderRadius: 13, padding: "13px 15px", transition: "transform 0.15s" }}
          onMouseEnter={e => (e.currentTarget.style.transform = "translateX(4px)")}
          onMouseLeave={e => (e.currentTarget.style.transform = "translateX(0)")}>
          {it.icon && <span style={{ fontSize: 24, flexShrink: 0 }}><IconeTrait emoji={it.icon} taille={24} style={{ verticalAlign: "middle" }} /></span>}
          <div>
            <p style={{ color: TEXT, fontSize: 14, fontWeight: 700, margin: 0, fontFamily: FONT_B }}>{it.name}</p>
            {it.desc && <p style={{ color: MUTED, fontSize: 13.5, margin: 0, lineHeight: 1.5, fontFamily: FONT_B }}>{it.desc}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}
