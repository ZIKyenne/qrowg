"use client"
import { encreSur } from "../../../couleurLisible"
import { eventInfoViewModel } from "../../models/eventInfo"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { EditorCtaShell } from "../../primitives/BlockCtaLink"
import type { EditorAdapterProps } from "../../renderTypes"

// Legacy sans gate : carte toujours rendue. Dates = texte statique (aucune logique temporelle).
export function EditorEventInfo({ content, ctx }: EditorAdapterProps) {
  const { visible, name, rows, ctaLabel } = eventInfoViewModel(content)
  const { theme, text, muted, surfaceStyle } = ctx
  const A = ctx.primary
  // La page ne publie plus le décor d'un bloc vide ; l'aperçu le dit, plutôt que
  // de laisser un cadre muet dans le canvas. (Vague 25.)
  if (!visible) return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      <BlockEmptyState icon="🎉" label="Ajoutez le nom, la date ou le lieu" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={muted} />
    </div>
  )
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      <div style={{ background: `${A}14`, border: `1px solid ${A}33`, borderRadius: 12, padding: "14px" }}>
        <h2 style={{ color: text, fontSize: 16, fontWeight: 700, margin: "0 0 10px", fontFamily: theme.fontDisplay }}>{name}</h2>
        {rows.map((r) => (
          <p key={r.icon} style={{ color: muted, fontSize: 12, margin: "0 0 4px" }}>{r.val}</p>
        ))}
        {ctaLabel && <EditorCtaShell style={{ background: A, color: encreSur(A), textAlign: "center", padding: "9px", borderRadius: 7, fontSize: 12, fontWeight: 700, marginTop: 10 }}>{ctaLabel}</EditorCtaShell>}
      </div>
    </div>
  )
}
