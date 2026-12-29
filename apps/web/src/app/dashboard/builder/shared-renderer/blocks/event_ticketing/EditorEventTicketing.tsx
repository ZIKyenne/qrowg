"use client"
import { encreSur } from "../../../couleurLisible"
import { eventTicketingViewModel } from "../../models/eventTicketing"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { EditorCtaShell } from "../../primitives/BlockCtaLink"
import type { EditorAdapterProps } from "../../renderTypes"
import { Ticket } from "lucide-react"

// Legacy sans gate : carte toujours rendue, CTA toujours présent (neutralisé en éditeur).
export function EditorEventTicketing({ content, ctx }: EditorAdapterProps) {
  const { visible, eventName, date, location, price, ctaText } = eventTicketingViewModel(content)
  const { text, muted, surfaceStyle } = ctx
  const A = ctx.primary
  // Lot v152 : sans garde, l’aperçu écrivait « Nommez l’événement » à la
  // place du commerçant, pour un bloc que la page ne publie pas.
  if (!visible) return <div style={{ padding: "10px 16px", ...ctx.surfaceStyle }}><BlockEmptyState icon="🎟️" label="Nommez l’événement ou donnez le lien de billetterie" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={ctx.muted} /></div>
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      <div style={{ background: `${A}14`, border: `1.5px solid ${A}4d`, borderRadius: 14, padding: "16px" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 14 }}>
          <span style={{ fontSize: 32, flexShrink: 0 }}><Ticket aria-hidden size={26} strokeWidth={1.6} /></span>
          <div style={{ flex: 1 }}>
            <p style={{ color: text, fontSize: 14, fontWeight: 700, margin: "0 0 3px" }}>{eventName || "Mon événement"}</p>
            {date && <p style={{ color: muted, fontSize: 11, margin: "0 0 2px" }}>{date}</p>}
            {location && <p style={{ color: muted, fontSize: 11, margin: "0 0 2px" }}>{location}</p>}
            {price && <p style={{ color: A, fontSize: 12, fontWeight: 700, margin: 0 }}>{price}</p>}
          </div>
        </div>
        <EditorCtaShell style={{ background: A, borderRadius: 10, padding: "12px", textAlign: "center", fontSize: 13, fontWeight: 700, color: encreSur(A) }}>{ctaText}</EditorCtaShell>
      </div>
    </div>
  )
}
