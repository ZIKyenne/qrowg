"use client"
import { encreSur } from "../../../couleurLisible"
import { merchViewModel } from "../../models/merch"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { EditorCtaShell } from "../../primitives/BlockCtaLink"
import type { EditorAdapterProps } from "../../renderTypes"
import SmartImage from "@/components/SmartImage"
import { Shirt } from "lucide-react"
import { prixAffiche } from "@/lib/prixAffiche"

export function EditorMerch({ content, ctx }: EditorAdapterProps) {
  const { visible, title, description, items, ctaLabel } = merchViewModel(content)
  const { text, muted, surfaceStyle } = ctx
  const A = ctx.primary
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      {title && <p style={{ color: muted, fontSize: 13, fontWeight: 600, letterSpacing: 0, margin: "0 0 12px" }}>{title}</p>}
      {description && <p style={{ color: muted, fontSize: 12.5, margin: "0 0 12px" }}>{description}</p>}
      {!visible ? <BlockEmptyState icon="🛍️" label="Ajoutez un produit" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={muted} /> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 12 }}>
          {items.map((p, i) => (
            <div key={i} style={{ background: `${A}0f`, border: `1px solid ${A}26`, borderRadius: 10, overflow: "hidden" }}>
              {p.img
                ? <SmartImage src={p.img} alt="" width={120} height={120} sizes="120px" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", display: "block" }} />
                : <div style={{ aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}><Shirt aria-hidden size={19} strokeWidth={1.6} /></div>}
              <div style={{ padding: "6px 8px" }}>
                <p style={{ color: text, fontSize: 10, fontWeight: 700, margin: "0 0 1px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</p>
                <p style={{ color: A, fontSize: 11, fontWeight: 700, margin: 0 }}>{prixAffiche(p.price)}</p>
              </div>
            </div>
          ))}
        </div>)}
      {ctaLabel && <EditorCtaShell style={{ background: A, borderRadius: 9, padding: "11px", textAlign: "center", fontSize: 13, fontWeight: 700, color: encreSur(A) }}>{ctaLabel}</EditorCtaShell>}
    </div>
  )
}
