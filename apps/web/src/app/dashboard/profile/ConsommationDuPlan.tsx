// ConsommationDuPlan.tsx — ce que le compte utilise de sa formule (carte « Consommation »).
//
// Une seule chose est comptée contre un plafond : les QR de page ACTIFS. On peut
// créer plus de pages que de places, et les vues sont illimitées. La carte disait
// l'inverse (v507) : « Limite atteinte » d'après toutes les pages, « Vues ce mois »
// sur le total depuis toujours, et un « 1 » écrit en dur pour les membres d'équipe.
import { Activity, Eye, FileText, QrCode, Users } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { PLAN_ORDER, fmtPrice, getPlan } from "@/lib/plans"
import { jauge, nombreFr } from "@/lib/chiffresLisibles"

function Ligne({ icon: Icon, nom, valeur, part }: { icon: LucideIcon; nom: string; valeur: string; part?: number }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 7, color: "var(--ink)", fontSize: 12.5, fontWeight: 600 }}><Icon size={13} color="var(--muted)" aria-hidden /> {nom}</span>
        <span style={{ color: "var(--muted)", fontSize: 12, fontWeight: 600, fontVariantNumeric: "tabular-nums", textAlign: "right" }}>{valeur}</span>
      </div>
      {part !== undefined && (
        <div aria-hidden style={{ height: 6, background: "var(--surface-2)", borderRadius: 3, overflow: "hidden", marginTop: 6 }}>
          <div style={{ height: "100%", width: `${part}%`, background: "var(--accent)", borderRadius: 3 }} />
        </div>
      )}
    </div>
  )
}

export function ConsommationDuPlan({ plan, qrActifs, pages, vues }: { plan: string; qrActifs: number; pages: number; vues: number }) {
  const { limits } = getPlan(plan)
  const places = limits.pages
  const j = places === null ? null : jauge(qrActifs, places)
  const rang = PLAN_ORDER.findIndex(p => p === getPlan(plan).id)
  const suivant = rang >= 0 && rang < PLAN_ORDER.length - 1 ? getPlan(PLAN_ORDER[rang + 1]) : null

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <Ligne icon={QrCode} nom="QR de page actifs" part={j?.largeur}
        valeur={places === null ? `${nombreFr(qrActifs)} · illimités` : `${nombreFr(qrActifs)} sur ${nombreFr(places)}`} />
      <Ligne icon={FileText} nom="Pages créées" valeur={nombreFr(pages)} />
      <Ligne icon={Eye} nom="Vues depuis le début" valeur={`${nombreFr(vues)} · illimitées`} />
      {limits.team !== null && limits.team > 0 && (
        <Ligne icon={Users} nom="Équipe" valeur={`jusqu'à ${nombreFr(limits.team)} membres`} />
      )}
      {j?.pleine && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", padding: "12px 14px", background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 10 }}>
          <p style={{ color: "var(--ink)", fontSize: 12.5, lineHeight: 1.5, margin: 0, flex: "1 1 200px" }}>
            Toutes vos places sont prises. Pour activer un autre QR, mettez-en un en pause{suivant ? ` ou passez à ${suivant.label} (${fmtPrice(suivant.priceMonthly)} € / mois)` : ""}.
          </p>
          {suivant && <a href="/upgrade" className="da-btn-ghost da-btn-ghost--sm" style={{ flexShrink: 0 }}><Activity size={12} aria-hidden /> <span>Voir les formules</span></a>}
        </div>
      )}
    </div>
  )
}
