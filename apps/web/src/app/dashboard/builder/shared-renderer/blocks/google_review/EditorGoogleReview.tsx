"use client"
import { ExternalLink } from "lucide-react"
import { googleReviewViewModel } from "../../models/googleReview"
import { texteUtile } from "../../models/repeaterExtract"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { EditorCtaShell } from "../../primitives/BlockCtaLink"
import type { EditorAdapterProps } from "../../renderTypes"

export function EditorGoogleReview({ content, ctx }: EditorAdapterProps) {
  // Lot v72 : sans url, la page publiée ne rend RIEN. L'éditeur le dit
  // au lieu de dessiner un bouton que le visiteur n'aura jamais.
  if (!texteUtile((content as any)?.url)) {
    return <div style={{ padding: "10px 16px", ...ctx.surfaceStyle }}><BlockEmptyState icon="⭐" label="Ajoutez le lien de votre fiche Google" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={ctx.muted} /></div>
  }
  const { stars, label } = googleReviewViewModel(content)
  const { text, muted, surfaceStyle } = ctx
  return (
    <div style={{ padding: "4px 16px 10px", ...surfaceStyle }}>
      <EditorCtaShell style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(251,191,36,0.08)", border: "1.5px solid rgba(251,191,36,0.25)", borderRadius: 12, padding: "11px 14px" }}>
        <div style={{ display: "flex", gap: 1 }}>{Array.from({ length: stars }).map((_, i) => <span key={i} style={{ color: "#FBBF24", fontSize: 12 }}>★</span>)}</div>
        <div style={{ flex: 1 }}><p style={{ color: text, fontSize: 12, fontWeight: 700, margin: 0 }}>{label}</p><p style={{ color: muted, fontSize: 9, margin: 0 }}>Avis Google</p></div>
        <ExternalLink aria-hidden size={15} color={muted} />
      </EditorCtaShell>
    </div>
  )
}
