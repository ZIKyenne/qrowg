"use client"
import { orderOnlineViewModel } from "../../models/orderOnline"
import { PublicCtaLink } from "../../primitives/BlockCtaLink"
import { IconLabelCta } from "../../views/IconLabelCta"
import type { PublicAdapterProps } from "../../renderTypes"

export function PublicOrderOnline({ content, ctx }: PublicAdapterProps) {
  const A = ctx.G
  const { visible, label, platform, link } = orderOnlineViewModel(content)
  // Sans adresse, il ne restait que le cadre. (Vague 25.)
  if (!visible) return null
  return (
    <div style={{ padding: "6px 24px 10px" }}>
      <PublicCtaLink href={link.href} external={link.external} trackTarget={link.trackTarget} trackClick={ctx.trackClick} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 9, background: `${A}1f`, border: `1.5px solid ${A}4c`, borderRadius: 13, padding: "15px 18px", textDecoration: "none" }}>
        <IconLabelCta icon="🛒" label={label} color={A} iconSize={17} labelSize={15} fontBody={ctx.FONT_B} />
      </PublicCtaLink>
      {platform && <p style={{ color: ctx.MUTED, fontSize: 11, margin: "5px 0 0", textAlign: "center" }}>via {platform}</p>}
    </div>
  )
}
