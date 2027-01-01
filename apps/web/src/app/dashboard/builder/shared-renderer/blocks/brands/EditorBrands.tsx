"use client"
import { brandsViewModel } from "../../models/brands"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { editorCtx, type EditorAdapterProps } from "../../renderTypes"
import { IconeTrait } from "../../views/IconeTrait"

export function EditorBrands({ content, ctx }: EditorAdapterProps) {
  const SURF = editorCtx(ctx)
  const { title, items } = brandsViewModel(content)
  // Lot v171 : sans cette branche, l'éditeur dessinait une rangée vide.
  if (items.length === 0) return <div style={{ padding: "10px 16px" }}><BlockEmptyState icon="🏛️" label="Nommez une marque" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={ctx.muted} /></div>
  const { text, muted, surfaceStyle } = ctx
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      {title && <p style={{ color: muted, fontSize: 13, fontWeight: 600, letterSpacing: 0, margin: "0 0 10px" }}>{title}</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
        {items.map((b, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, background: SURF.FILL, border: `1px solid ${SURF.LINE}`, borderRadius: 20, padding: "5px 12px" }}>
            {b.icon && <span style={{ fontSize: 16 }}><IconeTrait emoji={b.icon} taille={16} style={{ verticalAlign: "middle" }} /></span>}
            <span style={{ color: text, fontSize: 11, fontWeight: 600 }}>{b.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
