"use client"
import { encreSur } from "../../../couleurLisible"
import { promoBannerViewModel } from "../../models/promoBanner"
import { EditorCtaShell } from "../../primitives/BlockCtaLink"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import type { EditorAdapterProps } from "../../renderTypes"
import { IconeTrait } from "../../views/IconeTrait"

export function EditorPromoBanner({ content, ctx }: EditorAdapterProps) {
  const { visible, emoji, text, subtext, ctaLabel } = promoBannerViewModel(content)
  const { text: textColor, muted, surfaceStyle } = ctx
  const A = ctx.primary
  // La page ne publie plus le cadre d'un bloc vide ; l'aperçu le dit. (Vague 25.)
  if (!visible) return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      <BlockEmptyState icon="🔥" label="Ajoutez le texte de la promo" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={muted} />
    </div>
  )
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      <div style={{ background: `${A}26`, border: `1px solid ${A}4c`, borderRadius: 10, padding: "12px 14px", textAlign: "center" }}>
        {emoji && <IconeTrait emoji={emoji} taille={22} />}
        <p style={{ color: textColor, fontSize: 14, fontWeight: 700, margin: "5px 0 2px" }}>{text}</p>
        {subtext && <p style={{ color: muted, fontSize: 11, margin: "0 0 8px" }}>{subtext}</p>}
        {ctaLabel && <EditorCtaShell style={{ display: "inline-block", background: A, color: encreSur(A), padding: "6px 16px", borderRadius: 7, fontSize: 12, fontWeight: 700 }}>{ctaLabel}</EditorCtaShell>}
      </div>
    </div>
  )
}
