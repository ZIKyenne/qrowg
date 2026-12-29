"use client"
import { encreSur } from "../../../couleurLisible"
import { giftCardViewModel } from "../../models/giftCard"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { EditorCtaShell } from "../../primitives/BlockCtaLink"
import { editorCtx, type EditorAdapterProps } from "../../renderTypes"
import { Gift } from "lucide-react"

// Legacy sans gate éditeur : carte toujours rendue (titre par défaut affiché).
export function EditorGiftCard({ content, ctx }: EditorAdapterProps) {
  const SURF = editorCtx(ctx)
  const { visible, title, description, amounts, ctaLabel } = giftCardViewModel(content)
  const { text, muted, surfaceStyle } = ctx
  const A = ctx.primary
  // Lot v152 : sans garde, l’aperçu écrivait « Aj » à la
  // place du commerçant, pour un bloc que la page ne publie pas.
  if (!visible) return <div style={{ padding: "10px 16px", ...ctx.surfaceStyle }}><BlockEmptyState icon="🎁" label="Ajoutez un montant ou un titre" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={ctx.muted} /></div>
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      <div style={{ background: `${A}12`, border: `1.5px solid ${A}4d`, borderRadius: 14, padding: "16px" }}>
        <div style={{ textAlign: "center", marginBottom: 12 }}>
          <span style={{ fontSize: 32 }}><Gift aria-hidden size={26} strokeWidth={1.6} /></span>
          <p style={{ color: text, fontSize: 15, fontWeight: 700, margin: "6px 0 3px" }}>{title || "Offrez une expérience"}</p>
          {description && <p style={{ color: muted, fontSize: 12.5, margin: 0 }}>{description}</p>}
        </div>
        <div style={{ display: "flex", gap: 7, justifyContent: "center", marginBottom: 12 }}>
          {amounts.map((amount, i) => (
            <div key={i} style={{ background: i === 1 ? `${A}33` : SURF.FILL, border: `1.5px solid ${i === 1 ? `${A}66` : SURF.LINE}`, borderRadius: 10, padding: "10px 14px", textAlign: "center" }}>
              <p style={{ color: i === 1 ? A : text, fontSize: 16, fontWeight: 700, margin: 0 }}>{amount}</p>
            </div>
          ))}
        </div>
        {ctaLabel && <EditorCtaShell style={{ background: A, borderRadius: 10, padding: "11px", textAlign: "center", fontSize: 13, fontWeight: 700, color: encreSur(A) }}>{ctaLabel}</EditorCtaShell>}
      </div>
    </div>
  )
}
