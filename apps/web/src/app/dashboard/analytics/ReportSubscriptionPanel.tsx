"use client"
import { PLANS, minPlanFor, canDynStats } from "@/lib/plans"
import { urlDOffre } from "@/lib/intentionDOffre"
import { propsInterrupteur } from "@/components/ui/interrupteur"

import { useState, useEffect } from "react"
import { Mail, Calendar, Bell, BellOff, CheckCircle, Clock, Loader, ChevronRight, BarChart2 } from "lucide-react"
import { dateLisible } from "@/lib/jourDuCommerce"
import { effetDe, serveurAFait, refusDuServeur } from "@/lib/effetConfirme"
import { lireDe, listeDe } from "@/lib/lectureQuiSeSait"
import { LectureRatee } from "@/components/ui/LectureRatee"

type Subscription = {
  id:           string
  frequency:    "weekly" | "monthly"
  enabled:      boolean
  email:        string
  last_sent_at: string | null
}

interface Props {
  userEmail: string
  plan:      string
}

// Audit E : même droit que l'export (statistiques détaillées), lu dans lib/plans,
// et désormais vérifié aussi par /api/reports/subscribe.
const PALIER_RAPPORTS = minPlanFor("dynStatsDetaillees")

const FREQ_CONFIG = {
  weekly: {
    label:   "Hebdomadaire",
    desc:    "Chaque lundi — résumé de la semaine passée",
    icon:    <Calendar size={16} />,
    detail:  "Visites, scans et liens de la semaine, comparés à la précédente",
    color:   "var(--accent)",
  },
  monthly: {
    label:   "Mensuel",
    desc:    "Le 1er de chaque mois — bilan du mois",
    icon:    <BarChart2 size={16} />,
    detail:  "Évolution du mois, pages et liens les plus consultés",
    color:   "var(--success)",
  },
} as const

const MUTED = "var(--muted)"

export default function ReportSubscriptionPanel({ userEmail, plan }: Props) {
  const [subs,    setSubs]    = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState<"weekly" | "monthly" | null>(null)
  const email = userEmail
  const [saved,   setSaved]   = useState<"weekly" | "monthly" | null>(null)
  const [refus,   setRefus]   = useState("")
  const [refusLecture, setRefusLecture] = useState<string | null>(null)

  const isPaid = canDynStats(plan)

  // Le plus cher des treize : sur un refus, les deux interrupteurs revenaient à
  // zéro. Le commerçant rallumait — et se retrouvait avec deux abonnements au
  // même rapport (lot v129).
  const chargerAbonnements = async () => {
    setLoading(true); setRefusLecture(null)
    const { valeur, refus: refusLu } = await lireDe("/api/reports/subscribe", "Vos rapports programmés n'ont pas pu être chargés.")
    if (refusLu) setRefusLecture(refusLu)
    else setSubs(listeDe<Subscription>(valeur, "subscriptions"))
    setLoading(false)
  }
  useEffect(() => { void chargerAbonnements() }, [])

  function getSub(freq: "weekly" | "monthly"): Subscription | undefined {
    return subs.find(s => s.frequency === freq)
  }

  async function toggle(freq: "weekly" | "monthly") {
    if (!isPaid) return
    const current = getSub(freq)
    const enabled = !(current?.enabled ?? false)
    setSaving(freq)

    // Un refus laissait l'interrupteur revenir tout seul à sa position, sans un
    // mot : le commerçant croyait avoir activé son rapport (lot v109).
    setRefus("")
    const r = await effetDe("/api/reports/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ frequency: freq, enabled }),
    })
    const data = (r.corps ?? {}) as { ok?: boolean; subscription?: Subscription }
    if (serveurAFait(r) && data.ok && data.subscription) {
      setSubs(prev => [...prev.filter(s => s.frequency !== freq), data.subscription!])
      setSaved(freq)
      setTimeout(() => setSaved(null), 2500)
    } else {
      setRefus(refusDuServeur(r, "Ce réglage n'a pas pu être enregistré.") ?? "Ce réglage n'a pas pu être enregistré.")
    }
    setSaving(null)
  }

  function formatLastSent(iso: string | null): string {
    if (!iso) return "Jamais envoyé"
    return "Dernier envoi : " + dateLisible(iso, { day: "numeric", month: "long" })
  }

  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 16, padding: 24, fontFamily: "inherit" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 20 }}>
        <Mail size={16} color="var(--muted)" style={{ marginTop: 2, flexShrink: 0 }} />
        <div>
          <h3 style={{ color: "var(--ink)", fontSize: 15, fontWeight: 700, margin: "0 0 3px" }}>
            Rapports automatiques
          </h3>
          <p style={{ color: MUTED, fontSize: 12, margin: 0 }}>
            Recevez vos statistiques par e-mail, sans vous connecter.
          </p>
        </div>
      </div>

      {refus && (
        <div role="alert" style={{ background: "var(--danger-bg)", border: "1px solid var(--danger-border)", color: "var(--danger)", borderRadius: 11, padding: "11px 14px", fontSize: 13, marginBottom: 16, lineHeight: 1.45 }}>{refus}</div>
      )}

      {!isPaid ? (
        /* Paywall */
        <div style={{ textAlign: "center", padding: "32px 20px", background: "rgba(255,255,255,0.02)", borderRadius: 12, border: "1px dashed rgba(255,255,255,0.1)" }}>
          <div style={{ marginBottom: 12, color: "var(--faint)" }}><Mail size={30} /></div>
          <p style={{ color: "var(--ink)", fontSize: 14, fontWeight: 600, margin: "0 0 6px" }}>
            Rapports disponibles dès la formule {PLANS[PALIER_RAPPORTS].label}
          </p>
          <p style={{ color: MUTED, fontSize: 12, margin: "0 0 20px", lineHeight: 1.6 }}>
            Visites, scans, top liens et croissance<br />directement dans votre boîte mail
          </p>
          <a href={urlDOffre(PALIER_RAPPORTS, false)} className="da-btn-primary da-btn-primary--sm"><span>Passer à la formule {PLANS[PALIER_RAPPORTS].label}</span></a>
        </div>
      ) : (
        <div>
          {/* Email de destination */}
          <div style={{ marginBottom: 20, padding: "14px 16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Mail size={13} color={MUTED} />
                <span style={{ color: MUTED, fontSize: 11, fontWeight: 600 }}>Envoyé à</span>
              </div>
              {/* L'adresse est celle du compte : le serveur n'en accepte aucune
                  autre (un rapport signé QRowg ne part qu'au titulaire). */}
              <span style={{ color: "var(--ink)", fontSize: 12, overflowWrap: "anywhere" }}>{email}</span>
            </div>
          </div>

          {/* Cards fréquence */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "32px", color: MUTED }}>
              <Loader size={20} color={MUTED} style={{ animation: "mo-spin 0.8s linear infinite" }} />
            </div>
          ) : refusLecture ? (
            <LectureRatee message={refusLecture} reessayer={() => { void chargerAbonnements() }} />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(["weekly", "monthly"] as const).map(freq => {
                const cfg  = FREQ_CONFIG[freq]
                const sub  = getSub(freq)
                const on   = sub?.enabled ?? false
                const busy = saving === freq
                const ok   = saved === freq

                return (
                  <div key={freq} style={{ padding: "16px 18px", background: on ? `color-mix(in srgb, ${cfg.color} 3%, transparent)` : "rgba(255,255,255,0.02)", border: on ? `1px solid color-mix(in srgb, ${cfg.color} 19%, transparent)` : "1px solid rgba(255,255,255,0.07)", borderRadius: 12, transition: "all 0.2s" }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>

                      <div style={{ display: "flex", gap: 12, flex: 1 }}>
                        <div style={{ width: 40, height: 40, background: on ? `color-mix(in srgb, ${cfg.color} 8%, transparent)` : "rgba(255,255,255,0.04)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>
                          {cfg.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                            <p style={{ color: "var(--ink)", fontSize: 13, fontWeight: 700, margin: 0 }}>{cfg.label}</p>
                            {on && (
                              <span style={{ background: `color-mix(in srgb, ${cfg.color} 13%, transparent)`, border: `1px solid color-mix(in srgb, ${cfg.color} 25%, transparent)`, borderRadius: 5, padding: "1px 6px", fontSize: 11.5, color: cfg.color, fontWeight: 700 }}>
                                ACTIF
                              </span>
                            )}
                          </div>
                          <p style={{ color: MUTED, fontSize: 12, margin: "0 0 4px" }}>{cfg.desc}</p>
                          <p style={{ color: MUTED, fontSize: 11.5, margin: 0, opacity: 0.7 }}>{cfg.detail}</p>
                          {sub?.last_sent_at && (
                            <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 6 }}>
                              <Clock size={10} color={MUTED} />
                              <span style={{ color: MUTED, fontSize: 11.5 }}>{formatLastSent(sub.last_sent_at)}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <button {...propsInterrupteur(`Rapport ${cfg.label.toLowerCase()}`, on, busy)} onClick={() => toggle(freq)} disabled={busy}
                        style={{ width: 44, height: 24, borderRadius: 12, border: "none", background: on ? cfg.color : "rgba(255,255,255,0.1)", cursor: busy ? "wait" : "pointer", position: "relative", transition: "all 0.2s", flexShrink: 0, opacity: busy ? 0.7 : 1 }}>
                        {busy ? (
                          <Loader size={12} color={on ? "var(--bg)" : MUTED} style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", animation: "mo-spin 0.8s linear infinite" }} />
                        ) : ok ? (
                          <CheckCircle size={14} color={on ? "var(--bg)" : "var(--success)"} style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />
                        ) : (
                          <div style={{ width: 16, height: 16, borderRadius: "50%", background: on ? "var(--bg)" : "rgba(255,255,255,0.3)", position: "absolute", top: "50%", transform: "translateY(-50%)", transition: "left 0.2s", left: on ? "calc(100% - 20px)" : 4 }} />
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Info envoi */}
          <div style={{ marginTop: 16, padding: "12px 14px", background: "rgba(255,255,255,0.02)", borderRadius: 9, display: "flex", alignItems: "center", gap: 8 }}>
            <Calendar size={12} color={MUTED} style={{ flexShrink: 0 }} />
            <p style={{ color: MUTED, fontSize: 11, margin: 0, lineHeight: 1.5 }}>
              Les rapports sont générés automatiquement et envoyés selon la fréquence choisie. Vous pouvez vous désabonner à tout moment depuis le lien dans l'email.
            </p>
          </div>
        </div>
      )}

      <style>{``}</style>
    </div>
  )
}
