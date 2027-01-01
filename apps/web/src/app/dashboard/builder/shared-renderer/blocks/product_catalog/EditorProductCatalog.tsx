"use client"
import { encreSur } from "../../../couleurLisible"
import { productCatalogViewModel } from "../../models/productCatalog"
import { EditorSharedImage } from "../../primitives/EditorImage"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { editorCtx, type EditorAdapterProps } from "../../renderTypes"
import { ShoppingBag } from "lucide-react"
import { prixAffiche } from "@/lib/prixAffiche"

export function EditorProductCatalog({ content, ctx }: EditorAdapterProps) {
  const SURF = editorCtx(ctx)
  const { visible, title, items, ctaLabel } = productCatalogViewModel(content)
  const { text, muted, primary, surfaceStyle } = ctx
  // Lot v166 : ce bloc disparaît de la page quand il est vide, et l'éditeur
  // ne le disait pas — le commerçant le croyait publié.
  if (!visible) return <div style={{ padding: "10px 16px", ...surfaceStyle }}><BlockEmptyState icon="🛒" label="Ajoutez un produit" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={muted} /></div>
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      {title && <p style={{ color: muted, fontSize: 13, fontWeight: 600, letterSpacing: 0, margin: "0 0 12px" }}>{title}</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.length === 0
          ? <div style={{ textAlign: "center", padding: "20px", color: muted, fontSize: 11 }}>Ajoutez vos produits</div>
          : items.map((p, i) => (
            <div key={i} style={{ display: "flex", gap: 10, background: SURF.FILL, border: `1px solid ${SURF.LINE}`, borderRadius: 12, overflow: "hidden" }}>
              {p.img.src
                ? <EditorSharedImage model={p.img} width={70} height={70} sizes="70px" style={{ width: 70, height: 70, objectFit: "cover", flexShrink: 0 }} />
                : <div style={{ width: 70, height: 70, background: `${primary}14`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}><ShoppingBag aria-hidden size={19} strokeWidth={1.6} /></div>}
              <div style={{ flex: 1, padding: "8px 10px 8px 0" }}>
                <p style={{ color: text, fontSize: 12, fontWeight: 700, margin: "0 0 2px" }}>{p.name}</p>
                {p.desc && <p style={{ color: muted, fontSize: 12.5, margin: "0 0 4px" }}>{p.desc}</p>}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ color: primary, fontSize: 14, fontWeight: 700 }}>{prixAffiche(p.price)}</span>
                  {ctaLabel && <span style={{ background: primary, color: encreSur(primary), borderRadius: 6, padding: "3px 9px", fontSize: 10, fontWeight: 700 }}>{ctaLabel}</span>}
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}
