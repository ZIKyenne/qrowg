"use client"
import { ChevronRight } from "lucide-react"
// card_link — Une grande carte entièrement cliquable : image, titre, description, flèche.
// Là où un bouton n'offre qu'un libellé, cette carte porte un visuel et un contexte —
// c'est la brique des pages « sommaire » qui renvoient vers plusieurs destinations.
import { destinationUtile } from "../../../types"
import { safeImageUrl, alignOf, safeColor } from "../../models/layoutStyle"
import { LayoutSurface, SmartCta } from "../../primitives/LayoutSurface"
import { editorCtx, publicCtx, type UnifiedCtx, type EditorAdapterProps, type PublicAdapterProps } from "../../renderTypes"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { porteQuelqueChose } from "../../models/misesEnPage"
import SmartImage from "@/components/SmartImage"
import { IconeTrait } from "../../views/IconeTrait"

function View({ content: c, u }: { content: Record<string, any>; u: UnifiedCtx }) {
  const img = safeImageUrl(c.image)
  const href = destinationUtile(String(c.url || ""))
  const align = alignOf(c.align, "left")
  const accent = safeColor(c.accent_color, u.G)
  const cover = String(c.layout || "Vignette") === "Couverture"
  const inner = (
    <>
      {cover && img && <SmartImage src={img} alt="" width={640} height={140} sizes="(max-width: 640px) 100vw, 640px" onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none" }} style={{ width: "100%", height: Math.round(140 * u.scale), objectFit: "cover", display: "block" }} />}
      <div style={{ display: "flex", alignItems: "center", gap: Math.round(12 * u.scale), padding: `${Math.round(14 * u.scale)}px ${Math.round(14 * u.scale)}px`, textAlign: align }}>
        {!cover && img && <SmartImage src={img} alt="" width={56} height={56} sizes="56px" onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none" }} style={{ width: Math.round(56 * u.scale), height: Math.round(56 * u.scale), borderRadius: 11, objectFit: "cover", flexShrink: 0 }} />}
        {!cover && !img && c.emoji && <span style={{ fontSize: Math.round(28 * u.scale), flexShrink: 0 }}><IconeTrait emoji={c.emoji} taille={Math.round(28 * u.scale)} style={{ verticalAlign: "middle" }} /></span>}
        <div style={{ flex: 1, minWidth: 0 }}>
          {c.eyebrow && <p style={{ color: accent, fontSize: Math.round(13 * u.scale), fontWeight: 700, letterSpacing: 0, margin: `0 0 ${Math.round(3 * u.scale)}px`, fontFamily: u.FONT_B }}>{c.eyebrow}</p>}
          {c.title && <h2 style={{ color: u.TEXT, fontSize: Math.round(15 * u.scale), fontWeight: 700, margin: 0, fontFamily: u.FONT_D }}>{c.title}</h2>}
          {c.text && <p style={{ color: u.MUTED, fontSize: Math.round(12.5 * u.scale), margin: `${Math.round(3 * u.scale)}px 0 0`, lineHeight: 1.5, fontFamily: u.FONT_B }}>{c.text}</p>}
        </div>
        {/* Lot v168 : la flèche est une PROMESSE de destination. Sans lien, la
            page publiait une carte encadrée, fléchée, colorée — et inerte. Le
            commentaire en tête de ce fichier dit « entièrement cliquable » : la
            flèche n'apparaît donc que quand la carte l'est vraiment. Le titre et
            le texte, eux, restent publiés : rien n'est retiré. */}
        {href && <span aria-hidden style={{ color: accent, fontSize: Math.round(19 * u.scale), fontWeight: 700, flexShrink: 0, display: "inline-flex" }}><ChevronRight size={Math.round(19 * u.scale)} /></span>}
      </div>
    </>
  )
  const box = {
    display: "block", textDecoration: "none", overflow: "hidden", borderRadius: 13,
    background: u.FILL, border: `1px solid ${accent}33`,
  } as const
  return (
    <LayoutSurface content={c} u={u} defaultPad="compact">
      {href ? <SmartCta u={u} href={href} label={inner} style={box} /> : <div style={box}>{inner}</div>}
    </LayoutSurface>
  )
}

export function EditorCardLink({ content, ctx }: EditorAdapterProps) {
  const u = editorCtx(ctx)
  // Lot v170 : sans cette branche, l'éditeur rendait la vue d'un bloc vide —
  // c'est-à-dire rien du tout, un trou muet dans le canvas.
  if (!porteQuelqueChose("card_link", content)) return <div style={{ padding: "10px 16px" }}><BlockEmptyState icon="🔗" label="Ajoutez le titre ou le texte de la carte" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={u.MUTED} /></div>
  return <View content={content} u={u} />
}
export function PublicCardLink({ content, ctx }: PublicAdapterProps) {
  const c = content || {}
  if (!porteQuelqueChose("card_link", c)) return null
  return <View content={c} u={publicCtx(ctx)} />
}
