"use client"

import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { ButtonLink } from "@/components/ui/Button"
import Link from "next/link"
import { useInView } from "../homeUi"
import { PLAN_LIST, PLAN_COMPARISON, fmtPrice, PLANS as PLANS_DEF, minPlanFor } from "@/lib/plans"
import { detailMesure } from "@/lib/ceQueMesureLeProduit"
import { fmtEuros, remiseMaxPourcent, moisOffertsMax } from "@/lib/tarifs"
import { lienVersOffre } from "@/lib/intentionDOffre"

const PLAN_LANDING_UI = {
  free:     { cta: "Composer ma page — sans compte",     href: "/creer",                       badge: null,                note: "Compte demandé seulement pour publier" },

  starter:  { cta: `Choisir ${PLANS_DEF.starter.label}`,             href: "/auth/signup",  badge: null,                note: "Sans engagement · Résiliable en ligne à tout moment" },
  pro:      { cta: `Choisir ${PLANS_DEF.pro.label}`,                 href: "/auth/signup",      badge: PLANS_DEF.pro.badge,   note: "Sans engagement · Résiliable en ligne à tout moment" },
  business: { cta: `Choisir ${PLANS_DEF.business.label}`,            href: "/auth/signup", badge: null,                note: "Sans engagement · Résiliable en ligne à tout moment" },
} as Record<string, { cta: string; href: string; badge: string | null; note: string | null }>

// Bénéfices orientés résultat (Pb 12) — on vend ce que ça apporte, pas une liste de specs.
//
// Cette liste est écrite à la main, en prose commerciale : c'est voulu, l'accueil
// ne parle pas comme une fiche technique. Mais elle avait divergé de lib/plans.ts
// sans que rien ne le signale (relevé du 11 septembre : /upgrade vendait la
// génération IA, l'accueil n'en parlait pas). Chaque ligne porte donc désormais
// la même PREUVE que la grille détaillée, et `app/promessesTenues.test.ts`
// vérifie qu'elle se résout sur le plan concerné. La prose reste libre ; ce
// qu'elle affirme, non.
export const LANDING_BENEFITS: Record<string, { text: string; ok: boolean; preuve?: string }[]> = {
  free: [
    { text: "Votre page en ligne en 5 minutes", ok: true, preuve: "limits.pages" },
    { text: "QR vers un lien illimités, dont 1 modifiable après impression", ok: true, preuve: "limits.qr" },
    { text: "Vues illimitées, sans compteur qui s'arrête", ok: true, preuve: "limits.views" },
    { text: "Suivez vos premières visites", ok: true, preuve: "produit:app/dashboard/analytics/AnalyticsClient.tsx" },
    // L'atelier d'impression est gratuit pour tous : il était vendu dans la
    // colonne payante, à un commerçant qui l'avait déjà (lot v130).
    { text: "Concevez vos supports : stickers, chevalets, affiches", ok: true, preuve: "caps.printStudio" },
    { text: "Sans la mention QRowg", ok: false },
    { text: "Votre nom de domaine", ok: false },
  ],
  // Starter vend UNE chose, et la grille doit la dire en premier : la page cesse
  // de porter le nom d'un autre. Le reste du palier est un confort ; c'est cette
  // ligne-là qui fait payer le premier euro.
  starter: [
    { text: "Votre page sans la mention QRowg", ok: true, preuve: "caps.removeBranding" },
    { text: "3 pages · 10 QR dont 5 modifiables", ok: true, preuve: "limits.pages" },
    { text: "Changez la destination d'un QR déjà imprimé", ok: true, preuve: "limits.dyn" },
    { text: "QR Studio complet : couleurs, modules, coins", ok: true, preuve: "caps.qrStudioAdvanced" },
    { text: "Exports PNG transparent et WEBP", ok: true, preuve: "caps.exportFormats" },
    { text: "Statistiques détaillées : jour, appareil, pays", ok: false },
    { text: "Votre propre nom de domaine", ok: false },
  ],
  pro: [
    { text: "Changez la destination d'un QR déjà imprimé", ok: true, preuve: "limits.dyn" },
    // Q20 — « Voyez qui scanne » : le produit ne sait pas qui. Il sait d'où,
    // quand et avec quoi. C'est déjà ce que la capacité recouvre.
    { text: detailMesure(), ok: true, preuve: "caps.dynStatsDetaillees" },
    { text: "Exports PNG transparent, WEBP, SVG et PDF\u00a0HD", ok: true, preuve: "caps.exportFormats" },
    { text: "Votre marque, sans mention QRowg", ok: true, preuve: "caps.removeBranding" },
    { text: "Votre propre nom de domaine", ok: true, preuve: "caps.dynDomaineMarque" },
    { text: "10 pages · 30 QR dont 20 modifiables", ok: true, preuve: "limits.pages" },
  ],
  business: [
    { text: "Plusieurs établissements, une seule facture", ok: true, preuve: "limits.pages" },
    { text: "Tout le plan Établissement inclus", ok: true, preuve: "caps.printStudio" },
    { text: "Création en masse par import CSV", ok: true, preuve: "caps.dynEnMasse" },
    { text: "Travaillez à plusieurs · 5 membres", ok: true, preuve: "limits.team" },
    { text: "Marque blanche", ok: true, preuve: "caps.removeBranding" },
    { text: "Accès API · 10 000 appels / mois", ok: true, preuve: "caps.apiAppelsMois" },
  ],
}


// Les deux chiffres que la grille annonçait à la main — « -20 % » sur la page
// d'abonnement, « jusqu'à 2 mois offerts » sur l'accueil — sont maintenant
// calculés sur les montants réellement facturés (Q06). Ils valaient 35 % et
// 17 % selon le plan, et plus de quatre mois pour l'Établissement.
const REMISE_MAX = remiseMaxPourcent(PLAN_LIST)
const MOIS_OFFERTS = moisOffertsMax(PLAN_LIST)

const PLANS = PLAN_LIST.map(p => ({
  id: p.id,
  name: p.label,
  tagline: p.description,
  isFree: p.priceMonthly === 0,
  priceMonthly: fmtPrice(p.priceMonthly),
  priceAnnual: fmtPrice(p.priceAnnual),
  rawMonthly: p.priceMonthly,
  rawAnnual: p.priceAnnual,
  // Le total annuel est LU, jamais reconstruit : le multiplier donnait 149,04 €
  // pour une facture de 149 € (Q06).
  totalAnnuel: p.priceAnnualTotal,
  highlight: p.id === "pro",
  badge: PLAN_LANDING_UI[p.id].badge,
  color: p.color,
  cta: PLAN_LANDING_UI[p.id].cta,
  ctaHref: PLAN_LANDING_UI[p.id].href,
  features: LANDING_BENEFITS[p.id] ?? p.perks.slice(0, 6).map(k => ({ text: k.text, ok: k.included })),
  note: PLAN_LANDING_UI[p.id].note,
}))

export function PricingSection() {
  const { ref, visible } = useInView(0.06)
  const [showCmp, setShowCmp] = useState(false)
  const [annual, setAnnual] = useState(false)

  return (
    <section id="pricing" ref={ref} aria-labelledby="pricing-title"
      style={{
        padding: "var(--rythme-section) var(--gouttiere)", position: "relative", zIndex: 1,
        background: "rgba(255,255,255,0.015)",
        borderTop: "1px solid rgba(201,168,76,0.13)",
        borderBottom: "1px solid rgba(201,168,76,0.13)",
      }}>
      <style>{`
        /* Le nombre de colonnes était écrit « 3 ». Il se compte maintenant :
           ajouter un palier remplissait la grille d'une carte que la mise en
           page ignorait. */
        .plans-grid { display:grid; grid-template-columns:repeat(${PLAN_LIST.length},1fr); gap:18px; align-items:stretch; }
        /* Lot v196 — les trois cartes n'étaient alignées sur rien.
           Seule la carte en vedette recevait un rembourrage haut de 50 px pour
           loger son badge : son prix, sa liste et son bouton descendaient de 26 px
           par rapport aux deux autres. Et comme les listes n'ont pas le même
           nombre de lignes, les trois boutons finissaient à trois hauteurs
           différentes — sur une grille de tarifs, c'est le premier endroit où
           l'œil cherche une comparaison.
           La bande du badge est maintenant réservée sur les TROIS cartes, et la
           carte est une colonne dont le bas est poussé par margin-top:auto. */
        .plan-card  { border-radius:18px; padding:50px 20px 24px; position:relative; overflow:hidden;
                      display:flex; flex-direction:column;
                      transition:transform 0.3s var(--mo-ease-spring), box-shadow 0.3s, border-color 0.25s; }
        .plan-pied  { margin-top:auto; }
        .plan-card:hover { transform:translateY(-6px); }
        .plan-card.highlight { transform:translateY(-10px); box-shadow:0 22px 50px rgba(0,0,0,0.45); }
        .plan-card.highlight:hover { transform:translateY(-16px); }
        @media(max-width:1024px){ .plans-grid{ grid-template-columns:repeat(2,1fr)!important; max-width:680px!important; margin:0 auto!important; } .plan-card.highlight{ transform:none!important; } .plan-card.highlight:hover{ transform:translateY(-6px)!important; } }
        /* En une seule colonne, il n'y a plus rien à aligner : la bande du badge
           deviendrait 50 px de vide en tête de chaque carte. Seule celle qui
           porte vraiment un badge la garde. */
        @media(max-width:560px){ .plan-card{ padding-top:24px; } .plan-card.highlight{ padding-top:50px; }
          .plans-grid{ grid-template-columns:1fr!important; max-width:420px!important; } }
      `}</style>

      {/* Header */}
      <div style={{
        maxWidth: "var(--largeur-page)", margin: "0 auto 40px", textAlign: "center",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.6s ease, transform 0.6s ease",
      }}>
        <h2 id="pricing-title" style={{
          fontFamily: "var(--police-titre)",
          fontSize:"clamp(28px,3.4vw,44px)",
          color:"#F5F0E8", fontWeight:700,
          margin:"0 auto 16px", lineHeight:1.1,
          maxWidth:"var(--mesure-titre)", letterSpacing: "var(--approche-titre)",
        }}>
          Simple, transparent,{" "}
          sans surprise.
        </h2>
        <p style={{ color:"var(--texte-discret)", fontSize:16,
          maxWidth:"var(--mesure-texte)", margin:"0 auto", lineHeight:1.65 }}>
          Commencez gratuitement. Passez au plan {PLANS_DEF.pro.label} quand vous êtes prêt.
        </p>

        {/* Toggle mensuel / annuel */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:14, marginTop:28, flexWrap:"wrap" }}>
          <span style={{ color: !annual ? "#F5F0E8" : "var(--texte-discret)", fontSize:14, fontWeight: !annual ? 600 : 400, transition:"color 0.2s" }}>Mensuel</span>
          <button type="button" onClick={() => setAnnual(a => !a)} role="switch" aria-checked={annual}
            aria-label="Basculer facturation annuelle"
            // La cible fait 44 px de haut (plancher tactile) ; la piste dessinée
            // garde ses 32 px, centrée dedans.
            style={{ width:54, height:44, padding:0, background:"transparent",
              border:"none", cursor:"pointer", position:"relative", flexShrink:0, display:"flex", alignItems:"center" }}>
            <span aria-hidden="true" style={{ position:"relative", display:"block", width:54, height:32, borderRadius:16, background: annual ? "var(--accent)" : "rgba(255,255,255,0.12)", transition:"background 0.25s" }}>
              <span style={{ position:"absolute", top:4, left: annual ? 30 : 4, width:24, height:24, borderRadius:"50%",
                background:"#fff", transition:"left 0.25s var(--mo-ease-spring)", boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }}/>
            </span>
          </button>
          <span style={{ color: annual ? "#F5F0E8" : "var(--texte-discret)", fontSize:14, fontWeight: annual ? 600 : 400, transition:"color 0.2s" }}>Annuel</span>
          <span style={{ display:"inline-flex", alignItems:"center", gap:5, background:"rgba(57,255,143,0.12)", border:"1px solid rgba(57,255,143,0.3)",
            color:"var(--success)", fontSize:12, fontWeight:700, padding:"3px 10px", borderRadius:20, letterSpacing:0.2 }}>
            {MOIS_OFFERTS > 0 ? `Jusqu'à ${MOIS_OFFERTS} mois offerts` : `Jusqu'à −${REMISE_MAX} %`}
          </span>
        </div>
        <p style={{ color:"var(--texte-discret)", fontSize:12, marginTop:12 }}>Prix TTC · Sans engagement · Annulable à tout moment</p>
      </div>

      {/* Cards */}
      <div style={{ maxWidth:"var(--largeur-page)", margin:"0 auto" }}>
        <div className="plans-grid">
          {PLANS.map((plan, i) => (
            <div
              key={plan.id}
              className={"plan-card" + (plan.highlight ? " highlight" : "")}
              style={{
                background: plan.highlight
                  ? "rgba(201,168,76,0.07)"
                  : "rgba(255,255,255,0.02)",
                border: "1px solid " + (plan.highlight
                  ? "rgba(201,168,76,0.55)"
                  : "rgba(255,255,255,0.08)"),
                boxShadow: "none",
                opacity: visible ? 1 : 0,
                transform: visible
                  ? (plan.highlight ? "scale(1.04)" : "translateY(0)")
                  : "translateY(28px)",
                transition: `opacity 0.5s ease ${i * 0.12}s, transform 0.5s ease ${i * 0.12}s, border-color 0.25s, box-shadow 0.3s`,
              }}
            >
              {/* Accent top */}
              <div style={{
                position:"absolute", top:0, left:0, right:0, height:2,
                background: plan.highlight
                  ? "var(--accent)"
                  : "transparent",
                borderRadius:"22px 22px 0 0",
              }}/>

              {/* Badge */}
              {plan.badge && (
                <div style={{
                  position:"absolute", top:14, left:"50%", transform:"translateX(-50%)",
                  background:"var(--accent)",
                  borderRadius:20, padding:"4px 14px",
                  fontSize:11, fontWeight:800, color:"var(--ink-on-accent)",
                  letterSpacing:0.5, whiteSpace:"nowrap", zIndex:3,
                }}>{plan.badge}</div>
              )}

              {/* Plan name */}
              <p style={{
                color: plan.color, fontSize:11, fontWeight:700,
                letterSpacing:2.5, textTransform:"uppercase",
                margin:"0 0 4px",
              }}>{plan.name}</p>
              <p style={{ color:"var(--texte-discret)", fontSize:12,
                margin:"0 0 20px", lineHeight:1.4 }}>{plan.tagline}</p>

              {/* Prix */}
              <div style={{ marginBottom:24 }}>
                <div style={{ display:"flex", alignItems:"baseline", gap:4 }}>
                  <span style={{
                    fontFamily: "var(--police-titre)",
                    color:"#F5F0E8", fontSize:48, fontWeight:700, lineHeight:1,
                  }}>{annual ? plan.priceAnnual : plan.priceMonthly}</span>
                  <span style={{ color:"rgba(201,168,76,0.7)", fontSize:15, fontWeight:600 }}>€</span>
                  {!plan.isFree && (
                    <span style={{ color:"var(--texte-discret)", fontSize:13, marginLeft:2 }}>/ mois</span>
                  )}
                </div>
                {/* Sous-ligne : facturation annuelle / prix barre */}
                <div style={{ minHeight:18, marginTop:6 }}>
                  {!plan.isFree && annual && (
                    <span style={{ color:"var(--texte-discret)", fontSize:12 }}>
                      soit {fmtEuros(plan.totalAnnuel)} € / an
                    </span>
                  )}
                  {!plan.isFree && !annual && (
                    <span style={{ color:"var(--texte-discret)", fontSize:12 }}>ou {plan.priceAnnual} € / mois en annuel</span>
                  )}
                </div>
              </div>

              {/* Séparateur */}
              <div style={{
                height:1, marginBottom:24,
                background: plan.highlight
                  ? "rgba(201,168,76,0.3)"
                  : "rgba(255,255,255,0.06)",
              }}/>

              {/* Features */}
              <div style={{ display:"flex", flexDirection:"column", gap:9, marginBottom:22 }}>
                {plan.features.map((f, j) => (
                  <div key={j} style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <span style={{
                      width:16, height:16, borderRadius:"50%", flexShrink:0,
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:11,
                      background: f.ok
                        ? "rgba(57,255,143,0.15)"
                        : "rgba(188,182,166,0.08)",
                      color: f.ok ? "var(--success)" : "rgba(188,182,166,0.4)",
                    }}>{f.ok ? "✓" : "✕"}</span>
                    <span style={{
                      color: f.ok ? "rgba(245,240,232,0.85)" : "var(--texte-discret)",
                      fontSize:14,
                      textDecoration: f.ok ? "none" : "none",
                    }}>{f.text}</span>
                  </div>
                ))}
              </div>

              {/* Pied de carte : poussé en bas, donc aligné d'une carte à l'autre. */}
              <div className="plan-pied">
                {/* Audit A2 : le lien perdait le plan (l'inscription ne lit pas `plan`)
                    et la périodicité. Il passe désormais par la destination que
                    l'inscription conserve : /upgrade?plan=…&cycle=…. */}
                <ButtonLink href={plan.isFree ? plan.ctaHref : lienVersOffre(plan.id, annual)} variant={plan.highlight ? "primary" : "secondary"} fullWidth>
                  {plan.cta}
                </ButtonLink>
                {plan.note && (
                  <p style={{
                    color:"var(--texte-discret)", fontSize:11,
                    textAlign:"center", margin:"12px 0 0", lineHeight:1.5,
                  }}>{plan.note}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Comparaison détaillée des plans (Pb 13) */}
        <div style={{ marginTop: 56, opacity: visible ? 1 : 0, transition: "opacity 0.6s ease 0.4s" }}>
          <div style={{ textAlign: "center" }}>
            <Button type="button" onClick={() => setShowCmp(v => !v)} aria-expanded={showCmp} variant="secondary"
              rightIcon={<span style={{ fontSize: 12, transform: showCmp ? "rotate(180deg)" : "none", transition: "transform 0.25s" }}>▾</span>}>
              {showCmp ? "Masquer le comparatif" : "Comparer les plans en détail"}
            </Button>
          </div>
          {showCmp && (
          <>
          <p style={{ color: "rgba(200,194,178,0.88)", fontSize: 15, textAlign: "center", margin: "22px 0 26px", lineHeight: 1.6 }}>
            Survolez le <span style={{ color: "#C9A84C" }}>?</span> de chaque ligne pour plus d'explications.
          </p>
          {(() => {
            const INFO: Record<string, string> = {
              "Pages": "Nombre de pages publiables en même temps.",
              "Vues / mois": "Nombre de visites comptabilisées chaque mois sur vos pages.",
              "QR codes": "Nombre de QR codes que vous pouvez générer.",
              "QR Studio": "Personnalisation avancée du QR : couleurs, formes des modules et des coins.",
              "Atelier d'impression": "Éditeur d'imprimables (affiches, flyers, cartes, stickers) façon Canva.",
              "IA": "Génération de design et recommandations automatiques.",
              "Formats d'export": "Les formats que l'atelier propose vraiment pour ce plan.",
              "Templates": "Bibliothèque de modèles prêts à l'emploi.",
              "Mention QRowg sur la page": `Mention QRowg en bas de page (retirée dès le plan ${PLANS_DEF[minPlanFor("removeBranding")].label}).`,
              "Domaine perso": "Utiliser votre propre nom de domaine.",
              "Analytics": "Niveau de détail des statistiques.",
              "Equipe": "Nombre de membres pouvant collaborer sur le compte.",
              "API": "Accès programmatique pour automatiser vos QR codes.",
              "Marque blanche": "Aucune trace de QRowg : votre marque uniquement.",
              "Support": "Niveau et rapidité de l'assistance.",
            }
            const cell = (v: string, hl: boolean) => {
              const ok = v === "✓" || v === "Oui"
              const no = v === "❌" || v === "—" || v === "Non"
              return (
                <td style={{ padding: "12px 14px", textAlign: "center", fontSize: 13, fontWeight: hl ? 700 : 500, color: ok ? "var(--success)" : no ? "var(--texte-discret)" : hl ? "#C9A84C" : "#E8E6E0", borderBottom: "1px solid rgba(255,255,255,0.05)", background: hl ? "rgba(201,168,76,0.05)" : "transparent" }}>
                  {ok ? "✓" : no ? "—" : v}
                </td>
              )
            }
            return (
              <div style={{ overflowX: "auto", maxWidth: "var(--largeur-page)", margin: "0 auto", border: "1px solid rgba(201,168,76,0.14)", borderRadius: 16, background: "rgba(255,255,255,0.02)" }}>
                <table style={{ width: "100%", minWidth: 620, borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ padding: "16px 14px", textAlign: "left", fontSize: 11, color: "var(--texte-discret)", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Fonctionnalité</th>
                      {PLAN_LIST.map(p => (
                        <th key={p.id} style={{ padding: "16px 14px", textAlign: "center", fontSize: 13, fontWeight: 800, color: p.id === "pro" ? "#C9A84C" : "#F5F0E8", background: p.id === "pro" ? "rgba(201,168,76,0.06)" : "transparent" }}>
                          {p.label}{p.badge && <div style={{ fontSize: 12, color: "#C9A84C", fontWeight: 700, letterSpacing: 0.5 }}>{p.badge}</div>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PLAN_COMPARISON.map(row => (
                      <tr key={row.feature}>
                        <td style={{ padding: "12px 14px", textAlign: "left", fontSize: 13, color: "#E8E6E0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                          {row.feature}
                          {INFO[row.feature] && <span title={INFO[row.feature]} style={{ marginLeft: 6, display: "inline-flex", alignItems: "center", justifyContent: "center", width: 14, height: 14, borderRadius: "50%", background: "rgba(201,168,76,0.15)", color: "#C9A84C", fontSize: 11, fontWeight: 800, cursor: "help" }}>?</span>}
                        </td>
                        {cell(row.free, false)}
                        {cell(row.pro, true)}
                        {cell(row.business, false)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          })()}
          </>
          )}
        </div>
      </div>
    </section>
  )
}


// ── Proof strip ───────────────────────────────────────────────────────────────
