"use client"
// Adapter ÉDITEUR de `pricing`. Reproduit builderPreview case "pricing" : cartes + CTA
// NON navigable (aria-disabled). Consomme le modèle pur partagé (offres + pricingCtaModel).
import { pricingViewModel } from "../../models/pricing"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { editorCtx, type EditorAdapterProps } from "../../renderTypes"
import { euroEspace } from "@/lib/prixAffiche"

export function EditorPricing({ content, ctx }: EditorAdapterProps) {
  const SURF = editorCtx(ctx)
  const vm = pricingViewModel(content)
  const { theme, primary, muted, surfaceStyle } = ctx
  const cta = vm.cta
  // Lot v166 : ce bloc disparaît de la page quand il est vide, et l'éditeur
  // ne le disait pas — le commerçant le croyait publié.
  if (!vm.visible) return <div style={{ padding: "10px 16px", ...surfaceStyle }}><BlockEmptyState icon="💶" label="Ajoutez une offre" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={muted} /></div>
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      {vm.title && <p style={{ color: muted, fontSize: 13, fontWeight: 600, letterSpacing: 0, margin: "0 0 10px" }}>{vm.title}</p>}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {vm.plans.map((pl, i) => (
          <div key={i} style={{ flex: 1, minWidth: 120, position: "relative", background: i === 1 ? primary + "12" : SURF.FILL, border: `1px solid ${i === 1 ? primary + "40" : SURF.LINE}`, borderRadius: 9, padding: "12px 8px", textAlign: "center" }}>
            {pl.disc && <span style={{ position: "absolute", top: -7, right: 6, background: "#EF4444", color: "#fff", borderRadius: 5, padding: "1px 5px", fontSize: 9, fontWeight: 800 }}>{pl.disc.label}</span>}
            <p style={{ color: muted, fontSize: 11, fontWeight: 600, margin: "0 0 3px", letterSpacing: 0 }}>{pl.title}</p>
            <p style={{ color: primary, fontSize: 20, fontWeight: 700, margin: "0 0 3px", fontFamily: theme.fontDisplay, whiteSpace: "nowrap" }}>{euroEspace(pl.price)}</p>
            {pl.oldPrice && <p style={{ color: muted, fontSize: 11, margin: "0 0 3px", textDecoration: "line-through" }}>{pl.oldPrice}</p>}
            <p style={{ color: muted, fontSize: 9, margin: cta.visible ? "0 0 8px" : 0 }}>{pl.desc}</p>
            {cta.visible && <div aria-disabled="true" title="Lien actif uniquement sur la page publiée" style={{ background: primary + "12", border: `1px solid ${primary}25`, color: primary, borderRadius: 7, padding: "6px", fontSize: 10, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cta.label}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}
