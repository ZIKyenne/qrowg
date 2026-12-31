"use client"

import { Target, Lightbulb } from "lucide-react"
import type { FunnelStep } from "./analyticsAgg"

const GOLD = "var(--accent)"
const MUTED = "var(--muted)"

type Props = { steps: FunnelStep[]; conversionRate: number; hasEngagementData: boolean }

// Tunnel de conversion : Vues -> Engagés (défilement) -> Actions (clics).
// Montre où les visiteurs décrochent, pour savoir quoi améliorer (accroche, longueur, CTA).
export default function ConversionFunnelPanel({ steps, conversionRate, hasEngagementData }: Props) {
  const views = steps[0]?.count || 0

  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--surface-2)", borderRadius: 16, padding: "20px 22px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 4 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <Target size={16} color="var(--muted)" />
          <h3 style={{ color: "var(--ink)", fontSize: 15, fontWeight: 700, margin: 0 }}>De la vue à l&apos;action</h3>
        </div>
        {views > 0 && (
          <div style={{ textAlign: "right" }}>
            <span style={{ color: "var(--ink)", fontSize: 20, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{conversionRate}&nbsp;%</span>
            <span style={{ color: MUTED, fontSize: 11, marginLeft: 6 }}>des vues mènent à une action</span>
          </div>
        )}
      </div>
      <p style={{ color: MUTED, fontSize: 13, margin: "0 0 16px" }}>À chaque étape, combien de visiteurs continuent.</p>

      {views === 0 ? (
        <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "18px 0" }}>Pas encore assez de visites pour ce calcul.</p>
      ) : (
        /* v1403 : la forme des listes classées (ListeClassee) — barre fine d'une seule couleur
           sous le libellé ; trois barres pleines or / bleu / vert portaient le texte avec une ombre. */
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {steps.map((s, i) => (
            <div key={s.label}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
                <span style={{ color: "var(--ink)", fontSize: 14, fontWeight: 600, flex: 1, minWidth: 0 }}>{s.label}</span>
                <span style={{ color: "var(--ink)", fontSize: 14, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{s.count.toLocaleString("fr-FR")}</span>
                <span style={{ color: MUTED, fontSize: 13, fontVariantNumeric: "tabular-nums", minWidth: 44, textAlign: "right" }}>{s.pctOfTop}&nbsp;%</span>
              </div>
              <div aria-hidden="true" style={{ height: 6, borderRadius: 3, background: "var(--surface-2)", overflow: "hidden" }}>
                <div style={{ width: `${Math.max(s.pctOfTop, 1)}%`, height: "100%", borderRadius: 3, background: GOLD }} />
              </div>
              {i > 0 && s.dropFromPrev > 0 && (
                <p style={{ color: MUTED, fontSize: 12, margin: "4px 0 0" }}>{s.dropFromPrev}&nbsp;% n&apos;arrivent pas jusqu&apos;ici</p>
              )}
            </div>
          ))}
          {!hasEngagementData && (
            <p style={{ color: MUTED, fontSize: 11, margin: "6px 0 0", lineHeight: 1.5 }}>
              <Lightbulb size={12} style={{ verticalAlign: "-1px", marginRight: 4 }} />L&apos;étape « engagés » se base sur le défilement : elle se remplit dès vos prochaines visites.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
