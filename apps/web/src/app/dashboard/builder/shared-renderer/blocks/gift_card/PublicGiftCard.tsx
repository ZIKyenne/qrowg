"use client"
import { encreSur } from "../../../couleurLisible"
import { giftCardViewModel } from "../../models/giftCard"
import { PublicCtaLink } from "../../primitives/BlockCtaLink"
import { publicCtx, type PublicAdapterProps } from "../../renderTypes"
import { Gift } from "lucide-react"

export function PublicGiftCard({ content, ctx }: PublicAdapterProps) {
  const SURF = publicCtx(ctx)
  const { visible, title, description, amounts, ctaLabel, link } = giftCardViewModel(content)
  if (!visible) return null
  const { TEXT, MUTED, FONT_B, trackClick } = ctx
  const A = ctx.G
  return (
    <div style={{ padding: "10px 24px 14px" }}>
      <div style={{ background: `${A}12`, border: `1.5px solid ${A}4d`, borderRadius: 15, padding: "17px" }}>
        <div style={{ textAlign: "center", marginBottom: 13 }}>
          <span style={{ fontSize: 34 }}><Gift aria-hidden size={27} strokeWidth={1.6} /></span>
          <h2 style={{ color: TEXT, fontSize: 16, fontWeight: 700, margin: "6px 0 3px", fontFamily: FONT_B }}>{title || "Offrez une expérience"}</h2>
          {description && <p style={{ color: MUTED, fontSize: 13.5, margin: 0 }}>{description}</p>}
        </div>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", gap: 8, justifyContent: "center", marginBottom: ctaLabel ? 13 : 0 }}>
          {amounts.map((amount, i) => (
            <li key={i} style={{ background: i === 1 ? `${A}33` : SURF.FILL, border: `1.5px solid ${i === 1 ? `${A}66` : SURF.LINE}`, borderRadius: 11, padding: "11px 16px", textAlign: "center" }}>
              <p style={{ color: i === 1 ? A : TEXT, fontSize: 17, fontWeight: 700, margin: 0 }}>{amount}</p>
            </li>
          ))}
        </ul>
        {link.visible && <PublicCtaLink href={link.href} external={link.external} trackTarget={link.trackTarget} trackClick={trackClick} style={{ display: "block", background: A, borderRadius: 11, padding: "12px", textAlign: "center", fontSize: 14, fontWeight: 700, color: encreSur(A), textDecoration: "none", fontFamily: FONT_B }}>{ctaLabel}</PublicCtaLink>}
      </div>
    </div>
  )
}
