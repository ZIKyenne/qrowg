"use client"
import { emailButtonViewModel } from "../../models/emailButton"
import { PublicCtaLink } from "../../primitives/BlockCtaLink"
import { IconLabelCta } from "../../views/IconLabelCta"
import type { PublicAdapterProps } from "../../renderTypes"

export function PublicEmailButton({ content, ctx }: PublicAdapterProps) {
  const A = ctx.G
  const { label, link } = emailButtonViewModel(content)
  if (!link.visible) return null
  return (
    <div style={{ padding: "6px 24px 10px" }}>
      <PublicCtaLink href={link.href} external={link.external} trackTarget={link.trackTarget} trackClick={ctx.trackClick} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 9, background: `${A}1a`, border: `1.5px solid ${A}4c`, borderRadius: 13, padding: "15px 18px", textDecoration: "none" }}>
        <IconLabelCta icon="✉️" label={label} color={A} iconSize={17} labelSize={15} fontBody={ctx.FONT_B} />
      </PublicCtaLink>
    </div>
  )
}
