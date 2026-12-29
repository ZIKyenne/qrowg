"use client"
import { brandsViewModel } from "../../models/brands"
import { publicCtx, type PublicAdapterProps } from "../../renderTypes"
import { surTitreLong } from "../../surTitre"

export function PublicBrands({ content, ctx }: PublicAdapterProps) {
  const SURF = publicCtx(ctx)
  const { title, items } = brandsViewModel(content)
  if (items.length === 0) return null
  const { TEXT, MUTED, FONT_B } = ctx
  return (
    <div style={{ padding: "10px 24px 14px" }}>
      {title && <h2 style={{ color: MUTED, fontSize: 11, textTransform: "uppercase", letterSpacing: 2, margin: "0 0 10px", fontFamily: FONT_B, ...surTitreLong(title) }}>{title}</h2>}
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexWrap: "wrap", gap: 8 }}>
        {items.map((b, i) => (
          <li key={i} style={{ display: "flex", alignItems: "center", gap: 7, background: SURF.FILL, border: `1px solid ${SURF.LINE}`, borderRadius: 20, padding: "6px 13px" }}>
            {b.icon && <span style={{ fontSize: 16 }}>{b.icon}</span>}
            <span style={{ color: TEXT, fontSize: 12, fontWeight: 600, fontFamily: FONT_B }}>{b.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
