"use client"
import { servicesListViewModel } from "../../models/servicesList"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import type { EditorAdapterProps } from "../../renderTypes"
import { IconeTrait } from "../../views/IconeTrait"

// Legacy sans état vide éditeur : liste (éventuellement vide) rendue telle quelle.
export function EditorServicesList({ content, ctx }: EditorAdapterProps) {
  const A = ctx.primary
  const { visible, title, items } = servicesListViewModel(content)
  const { text, muted, surfaceStyle } = ctx
  // Lot v166 : ce bloc disparaît de la page quand il est vide, et l'éditeur
  // ne le disait pas — le commerçant le croyait publié.
  if (!visible) return <div style={{ padding: "10px 16px", ...surfaceStyle }}><BlockEmptyState icon="🧾" label="Ajoutez une prestation" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={muted} /></div>
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      {title && <p style={{ color: muted, fontSize: 13, fontWeight: 600, letterSpacing: 0, margin: "0 0 10px" }}>{title}</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {items.map((it, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", background: `${A}0f`, border: `1px solid ${A}1f`, borderRadius: 9 }}>
            {it.icon && <span style={{ fontSize: 20 }}><IconeTrait emoji={it.icon} taille={20} style={{ verticalAlign: "middle" }} /></span>}
            <div><p style={{ color: text, fontSize: 12.5, fontWeight: 700, margin: 0 }}>{it.name}</p>{it.desc && <p style={{ color: muted, fontSize: 10, margin: 0 }}>{it.desc}</p>}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
