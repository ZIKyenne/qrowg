"use client"
import { IconeTrait } from "../../views/IconeTrait"
import { reassuranceViewModel } from "../../models/reassurance"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import type { EditorAdapterProps } from "../../renderTypes"

// Legacy sans état vide éditeur : grille (éventuellement vide) rendue telle quelle.
export function EditorReassurance({ content, ctx }: EditorAdapterProps) {
  const { items } = reassuranceViewModel(content)
  // Lot v171 : sans cette branche, l'éditeur dessinait une grille vide.
  if (items.length === 0) return <div style={{ padding: "10px 16px" }}><BlockEmptyState icon="🛡️" label="Écrivez une garantie" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={ctx.muted} /></div>
  const { text, muted, surfaceStyle } = ctx
  const A = ctx.primary
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {items.map((g, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, background: `${A}0d`, border: `1px solid ${A}1f`, borderRadius: 11, padding: "12px 8px", textAlign: "center" }}>
            {g.icon && <IconeTrait emoji={g.icon} taille={22} couleur={A} />}
            <p style={{ color: text, fontSize: 11, fontWeight: 700, margin: 0 }}>{g.label}</p>
            {g.desc && <p style={{ color: muted, fontSize: 9, margin: 0 }}>{g.desc}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}
