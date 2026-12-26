"use client"

import { useInView } from "../homeUi"
import { ButtonLink } from "@/components/ui/Button"
import { Icone } from "@/components/ui/Icone"

const ANALYTICS_DEMO = {
  stats: [
    { label: "Scans ce mois", value: "847",  delta: "+12%", color: "var(--success)",  icon: "scans" },
    { label: "Vues de page",  value: "2 341", delta: "+8%",  color: "var(--action)",  icon: "vues" },
    { label: "Taux de clic",  value: "36%",   delta: "+4 pts", color: "#C9A84C",  icon: "cible" },
    { label: "QR actifs",     value: "5",     delta: "",      color: "#A78BFA",  icon: "actif" },
  ],
  chart: [
    { day: "L",  scans: 38,  views: 102 },
    { day: "M",  scans: 52,  views: 141 },
    { day: "M",  scans: 41,  views: 118 },
    { day: "J",  scans: 67,  views: 184 },
    { day: "V",  scans: 84,  views: 231 },
    { day: "S",  scans: 121, views: 312 },
    { day: "D",  scans: 93,  views: 248 },
  ],
  pages: [
    { name: "Ma carte pro",    scans: 312, bar: 100, color: "#C9A84C" },
    { name: "Menu restaurant", scans: 198, bar: 63,  color: "var(--action)" },
    { name: "Portfolio",       scans: 142, bar: 45,  color: "#A78BFA" },
  ],
  devices: [
    { label: "Mobile", pct: 72, color: "#C9A84C"  },
    { label: "Tablette",pct: 18, color: "var(--action)" },
    { label: "Ordinateur", pct: 10, color: "#A78BFA" },
  ],
  sources: [
    { label: "Direct QR", pct: 58, color: "#C9A84C" },
    { label: "Réseaux",   pct: 24, color: "#F97316" },
    { label: "E-mail",     pct: 18, color: "var(--action)" },
  ],
}

const ANALYTICS_BENEFITS = [
  { icon: "lieu", text: "Savoir quels QR codes fonctionnent vraiment" },
  { icon: "scans", text: "Comprendre les appareils de vos visiteurs" },
  { icon: "cible", text: "Optimiser vos boutons d'action et vos pages" },
  { icon: "croissance", text: "Suivre votre croissance semaine après semaine" },
]

function AnalyticsMockup() {
  const maxScans = Math.max(...ANALYTICS_DEMO.chart.map(d => d.scans))
  const maxViews = Math.max(...ANALYTICS_DEMO.chart.map(d => d.views))
  const chartH = 80

  return (
    <div style={{
      background: "var(--surface)",
      border: "1px solid rgba(201,168,76,0.18)",
      borderRadius: 20, overflow: "hidden",
      boxShadow: "0 24px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(201,168,76,0.08)",
    }}>
      {/* Top bar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 20px",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        background: "rgba(255,255,255,0.02)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {["var(--danger)","#F97316","var(--success)"].map((c,i) => (
            <div key={i} style={{ width:8, height:8, borderRadius:"50%", background:c, opacity:0.6 }}/>
          ))}
          <span style={{ color:"rgba(201,168,76,0.85)", fontSize:11, letterSpacing:1.5, marginLeft:4 }}>STATISTIQUES</span>
        </div>
        <div style={{
          background: "rgba(201,168,76,0.1)", border: "1px solid rgba(201,168,76,0.28)",
          borderRadius: 6, padding: "3px 10px",
          display: "flex", alignItems: "center", gap: 5,
        }} title="Données de démonstration — pas vos chiffres réels">
          <span style={{ color:"#C9A84C", fontSize:11, fontWeight:700, letterSpacing:1 }}>EXEMPLE</span>
        </div>
      </div>

      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* 4 KPI */}
        <div className="an-kpis" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
          {ANALYTICS_DEMO.stats.map((s) => (
            <div key={s.label} style={{
              background: "rgba(255,255,255,0.025)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 9, padding: "10px 10px",
              display: "flex", flexDirection: "column", gap: 4,
            }}>
              <Icone nom={s.icon} taille={15} />
              <p style={{ color: s.color, fontSize: 16, fontWeight: 800, margin: 0, lineHeight: 1 }}>{s.value}</p>
              <p style={{ color: "var(--muted)", fontSize: 11, margin: 0, lineHeight: 1.3 }}>{s.label}</p>
              {s.delta && (
                <span style={{ color: "var(--success)", fontSize: 11, fontWeight: 700 }}>{s.delta}</span>
              )}
            </div>
          ))}
        </div>

        {/* Graphique barres — scans 7 jours */}
        <div style={{
          background: "rgba(255,255,255,0.015)",
          border: "1px solid rgba(255,255,255,0.05)",
          borderRadius: 12, padding: "12px 14px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <p style={{ color: "#F5F0E8", fontSize: 12, fontWeight: 600, margin: 0 }}>Scans · 7 jours</p>
            <div style={{ display: "flex", gap: 10 }}>
              {[["#C9A84C","Scans"],["var(--action)","Vues"]].map(([c,l]) => (
                <div key={l as string} style={{ display:"flex", alignItems:"center", gap:4 }}>
                  <div style={{ width:6, height:6, borderRadius:2, background:c as string }}/>
                  <span style={{ color:"var(--muted)", fontSize:11 }}>{l}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: chartH + 20 }}>
            {ANALYTICS_DEMO.chart.map((d, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, height: "100%" }}>
                {/* deux barres groupées : Vues (bleu) + Scans (or), contenues */}
                <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 3 }}>
                  <div title={d.views + " vues"} style={{
                    width: "40%", maxWidth: 14, borderRadius: "3px 3px 0 0",
                    background: "rgba(56,189,248,0.45)",
                    height: Math.max(3, Math.round((d.views / maxViews) * chartH)) + "px",
                    transition: "height 0.4s ease",
                  }}/>
                  <div title={d.scans + " scans"} style={{
                    width: "40%", maxWidth: 14, borderRadius: "3px 3px 0 0",
                    background: "var(--accent)",
                    height: Math.max(3, Math.round((d.scans / maxScans) * chartH)) + "px",
                    transition: "height 0.4s ease",
                  }}/>
                </div>
                <span style={{ color: "var(--muted)", fontSize: 11 }}>{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ligne du bas: top pages + appareils + sources */}
        <div className="an-bas" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gap: 10 }}>

          {/* Top pages */}
          <div style={{
            background: "rgba(255,255,255,0.015)",
            border: "1px solid rgba(255,255,255,0.05)",
            borderRadius: 12, padding: "12px",
          }}>
            <p style={{ color: "#F5F0E8", fontSize: 12, fontWeight: 600, margin: "0 0 10px" }}>Pages les plus vues</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {ANALYTICS_DEMO.pages.map((p) => (
                <div key={p.name}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ color: "rgba(245,240,232,0.75)", fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "68%" }}>{p.name}</span>
                    <span style={{ color: p.color, fontSize: 11, fontWeight: 700, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>{p.scans}</span>
                  </div>
                  <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2 }}>
                    <div style={{ height: "100%", width: p.bar + "%", background: p.color, borderRadius: 2, opacity: 0.7 }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Appareils */}
          <div style={{
            background: "rgba(255,255,255,0.015)",
            border: "1px solid rgba(255,255,255,0.05)",
            borderRadius: 12, padding: "12px",
          }}>
            <p style={{ color: "#F5F0E8", fontSize: 12, fontWeight: 600, margin: "0 0 10px" }}>Appareils</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {ANALYTICS_DEMO.devices.map((d) => (
                <div key={d.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ color: "rgba(245,240,232,0.75)", fontSize: 11 }}>{d.label}</span>
                    <span style={{ color: d.color, fontSize: 11, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{d.pct}%</span>
                  </div>
                  <div style={{ height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 2 }}>
                    <div style={{ height: "100%", width: d.pct + "%", background: d.color, borderRadius: 2, opacity: 0.8 }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sources */}
          <div style={{
            background: "rgba(255,255,255,0.015)",
            border: "1px solid rgba(255,255,255,0.05)",
            borderRadius: 12, padding: "12px",
          }}>
            <p style={{ color: "#F5F0E8", fontSize: 12, fontWeight: 600, margin: "0 0 10px" }}>Sources</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {ANALYTICS_DEMO.sources.map((s) => (
                <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: s.color, flexShrink: 0 }}/>
                  <span style={{ color: "rgba(245,240,232,0.75)", fontSize: 11, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.label}</span>
                  <span style={{ color: s.color, fontSize: 11, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{s.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export function AnalyticsSection() {
  const { ref, visible } = useInView(0.06)
  return (
    <section id="analytics" ref={ref} aria-labelledby="analytics-title"
      style={{ padding: "var(--rythme-section) var(--gouttiere)", position: "relative", zIndex: 1, overflow: "hidden" }}>
      <style>{`
        .analytics-layout { display:grid; grid-template-columns:1fr 1.5fr; gap:72px; align-items:center; }
        /* La maquette se réorganise au lieu de rapetisser : rien n'y descend sous 11 px. */
        @media(max-width:720px){ .an-kpis{ grid-template-columns:repeat(2,1fr)!important; } .an-bas{ grid-template-columns:1fr!important; } }
        @media(max-width:1024px){ .analytics-layout{ grid-template-columns:1fr!important; gap:48px!important; } }
      `}</style>

      <div style={{ maxWidth: "var(--largeur-page)", margin: "0 auto", position: "relative", zIndex: 1 }}>
        <div className="analytics-layout">

          {/* Left: texte + bénéfices */}
          <div style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.6s ease, transform 0.6s ease",
          }}>
            <h2 id="analytics-title" style={{
              fontFamily: "var(--police-titre)",
              fontSize: "clamp(26px, 3.4vw, 44px)",
              color: "#F5F0E8", fontWeight: 700,
              margin: "0 0 20px", lineHeight: 1.12,
              letterSpacing: "var(--approche-titre)",
            }}>
              Comprenez ce qui se passe{" "}
              après chaque scan.
            </h2>
            <p style={{ color: "var(--texte-discret)", fontSize: 15,
              lineHeight: 1.75, marginBottom: 36, maxWidth: "var(--mesure-texte)" }}>
              Suivi des vues, scans, appareils, sources et pages les plus performantes.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 40 }}>
              {ANALYTICS_BENEFITS.map((b, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  opacity: visible ? 1 : 0,
                  transform: visible ? "translateX(0)" : "translateX(-16px)",
                  transition: `opacity 0.5s ease ${0.15 + i * 0.1}s, transform 0.5s ease ${0.15 + i * 0.1}s`,
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 9, flexShrink: 0,
                    background: "rgba(201,168,76,0.08)",
                    border: "1px solid rgba(201,168,76,0.18)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 15,
                  }}><Icone nom={b.icon} taille={18} /></div>
                  <span style={{ color: "rgba(245,240,232,0.8)", fontSize: 14, lineHeight: 1.4 }}>{b.text}</span>
                </div>
              ))}
            </div>

            {/* Carte insight — l'analytics devient un conseiller */}
            <div style={{
              display: "flex", gap: 12, alignItems: "flex-start",
              padding: "14px 16px", borderRadius: 14, marginBottom: 32,
              background: "rgba(201,168,76,0.06)",
              border: "1px solid var(--line-strong)",
              opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)",
              transition: "opacity 0.55s ease 0.5s, transform 0.55s ease 0.5s",
            }}>
              <span style={{ flexShrink: 0, lineHeight: 1.2, color: "var(--accent)" }}><Icone nom="idee" taille={18} /></span>
              <div>
                <p style={{ color: "#C9A84C", fontSize: 11, fontWeight: 800, letterSpacing: 1.5, textTransform: "uppercase", margin: "0 0 4px" }}>Recommandation · exemple</p>
                <p style={{ color: "#E8E6E0", fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                  Votre QR <strong style={{ color: "#F5F0E8" }}>Restaurant</strong> fonctionne mieux entre <strong style={{ color: "#F5F0E8" }}>18h et 21h</strong>. Partagez-le juste avant le service.
                </p>
              </div>
            </div>

            <ButtonLink href="/creer" variant="secondary" className="cta-souple" rightIcon={<span aria-hidden="true" className="da-ic da-ic-arrow">→</span>}>
              Composer ma page — sans compte
            </ButtonLink>
          </div>

          {/* Right: mockup */}
          <div style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(32px)",
            transition: "opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s",
          }}>
            <AnalyticsMockup />
          </div>

        </div>
      </div>
    </section>
  )
}

// ── Use cases section ─────────────────────────────────────────────────────────
