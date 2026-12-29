"use client"
import { encreSur } from "../../../couleurLisible"
import { lineupViewModel } from "../../models/lineup"
import { publicCtx, type PublicAdapterProps } from "../../renderTypes"
import { surTitreLong } from "../../surTitre"

export function PublicLineup({ content, ctx }: PublicAdapterProps) {
  const SURF = publicCtx(ctx)
  const { title, items } = lineupViewModel(content)
  if (items.length === 0) return null
  const { TEXT, MUTED, FONT_B } = ctx
  const A = ctx.G
  return (
    <div style={{ padding: "10px 24px 14px" }}>
      {title && <h2 style={{ color: MUTED, fontSize: 11, textTransform: "uppercase", letterSpacing: 2, margin: "0 0 12px", fontFamily: FONT_B, ...surTitreLong(title) }}>{title}</h2>}
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map((a, i) => (
          <li key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: a.headliner === "yes" ? `${A}1a` : SURF.FILL, border: `1.5px solid ${a.headliner === "yes" ? `${A}66` : SURF.LINE}`, borderRadius: 13, padding: "12px 15px" }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <p style={{ color: a.headliner === "yes" ? A : TEXT, fontSize: a.headliner === "yes" ? 16 : 14, fontWeight: 700, margin: 0, fontFamily: FONT_B }}>{a.name}</p>
                {a.headliner === "yes" && <span style={{ background: A, color: encreSur(A), borderRadius: 10, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>Vedette</span>}
              </div>
              {a.stage && <p style={{ color: MUTED, fontSize: 11, margin: "2px 0 0" }}>{a.stage}</p>}
            </div>
            {a.time && <span style={{ color: a.headliner === "yes" ? A : MUTED, fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{a.time}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}
