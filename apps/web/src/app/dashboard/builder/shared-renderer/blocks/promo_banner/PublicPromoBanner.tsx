"use client"
import { encreSur } from "../../../couleurLisible"
import { promoBannerViewModel } from "../../models/promoBanner"
import { PublicCtaLink } from "../../primitives/BlockCtaLink"
import type { PublicAdapterProps } from "../../renderTypes"
import { IconeTrait } from "../../views/IconeTrait"

// Legacy : conteneur toujours rendu. CTA legacy sans target/rel (external=false).
export function PublicPromoBanner({ content, ctx }: PublicAdapterProps) {
  const { visible, emoji, text, subtext, ctaLabel, link } = promoBannerViewModel(content)
  // Rien à annoncer : pas de bannière. (Vague 25.)
  if (!visible) return null
  const { TEXT, MUTED, FONT_D, FONT_B, trackClick } = ctx
  const A = ctx.G
  return (
    <div style={{ padding: "6px 24px 16px" }}>
      <div style={{ background: `${A}1f`, border: `1px solid ${A}40`, borderRadius: 14, padding: "18px 18px", textAlign: "center" }}>
        {emoji && <span style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}><IconeTrait emoji={emoji} taille={28} couleur={TEXT} /></span>}
        <p style={{ color: TEXT, fontSize: 17, fontWeight: 700, margin: "0 0 4px", fontFamily: FONT_D }}>{text}</p>
        {subtext && <p style={{ color: MUTED, fontSize: 13, margin: "0 0 12px", fontFamily: FONT_B }}>{subtext}</p>}
        {link.visible && <PublicCtaLink href={link.href} external={link.external} trackTarget={link.trackTarget} trackClick={trackClick} style={{ display: "inline-block", background: A, color: encreSur(A), padding: "10px 22px", borderRadius: 9, textDecoration: "none", fontSize: 14, fontWeight: 700, fontFamily: FONT_B }}>{ctaLabel}</PublicCtaLink>}
      </div>
    </div>
  )
}
