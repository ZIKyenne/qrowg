"use client"

import { Fragment, useState } from "react"
import { Button } from "@/components/ui/Button"
import { ButtonLink } from "@/components/ui/Button"
import Link from "next/link"
import { Check, ChevronDown, X } from "lucide-react"
import { useInView } from "../homeUi"
import { PLAN_LIST, PLAN_COMPARISON, fmtPrice, PLANS as PLANS_DEF, minPlanFor, nomEnVitrine, DUREE_DE_L_ESSAI } from "@/lib/plans"
import { fmtEuros, remiseMaxPourcent, moisOffertsMax } from "@/lib/tarifs"
import { lienVersOffre } from "@/lib/intentionDOffre"
import { GENERATION_IA_ACTIVE } from "@/lib/generationIa"

const PLAN_LANDING_UI = {
  free:     { cta: "Composer ma page",     href: "/creer",                       badge: null,                note: "Compte demandé seulement pour publier" },

  starter:  { cta: `Choisir ${PLANS_DEF.starter.label}`,             href: "/auth/signup",  badge: null,                note: null },
  pro:      { cta: `Choisir ${PLANS_DEF.pro.label}`,                 href: "/auth/signup",      badge: PLANS_DEF.pro.badge,   note: null },
  business: { cta: `Choisir ${PLANS_DEF.business.label}`,            href: "/auth/signup", badge: null,                note: null },
} as Record<string, { cta: string; href: string; badge: string | null; note: string | null }>

// Les arguments des cartes vivent dans lib/argumentsDesFormules : l'accueil et
// /upgrade montrent la MÊME liste courte (30 déc.), le détail est dans le comparatif.
export { ARGUMENTS_DES_FORMULES as LANDING_BENEFITS } from "@/lib/argumentsDesFormules"
import { ARGUMENTS_DES_FORMULES as LANDING_BENEFITS } from "@/lib/argumentsDesFormules"


// Les deux chiffres que la grille annonçait à la main — « -20 % » sur la page
// d'abonnement, « jusqu'à 2 mois offerts » sur l'accueil — sont maintenant
// calculés sur les montants réellement facturés (Q06). Ils valaient 35 % et
// 17 % selon le plan, et plus de quatre mois pour l'Établissement.
const REMISE_MAX = remiseMaxPourcent(PLAN_LIST)
const MOIS_OFFERTS = moisOffertsMax(PLAN_LIST)

const PLANS = PLAN_LIST.map(p => ({
  id: p.id,
  name: nomEnVitrine(p),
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
        borderTop: "1px solid var(--line)",
        borderBottom: "1px solid var(--line)",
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
        /* Téléphone (30 déc.) : les quatre cartes empilées faisaient 2 600 px. Elles forment une
           rangée qu'on fait glisser ; la carte suivante dépasse au bord : on voit qu'il y en a d'autres. */
        @media(max-width:560px){ .plan-card{ padding-top:24px; } .plan-card.highlight{ padding-top:50px; }
          .plans-grid{ display:flex!important; max-width:none!important; overflow-x:auto; scroll-snap-type:x mandatory; gap:12px!important;
            margin:0 calc(-1 * var(--gouttiere))!important; padding:12px var(--gouttiere) 10px; scrollbar-width:none; overscroll-behavior-x:contain; }
          .plans-grid::-webkit-scrollbar{ display:none; }
          .plans-grid > .plan-card{ flex:0 0 84%; scroll-snap-align:center; } }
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
          Tarifs
        </h2>
        <p style={{ color:"var(--texte-discret)", fontSize:16,
          maxWidth:"var(--mesure-texte)", margin:"0 auto", lineHeight:1.65 }}>
          Commencez gratuitement. Passez à la formule {PLANS_DEF.pro.label} quand vous êtes prêt.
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
          <span style={{ color:"var(--texte-discret)", fontSize:13, fontWeight:600 }}>
            {MOIS_OFFERTS > 0 ? `Jusqu'à ${MOIS_OFFERTS} mois offerts` : `Jusqu'à −${REMISE_MAX} %`}
          </span>
        </div>
        <p style={{ color:"var(--texte-discret)", fontSize:12, marginTop:12 }}>Prix TTC · Sans engagement · Résiliable en ligne</p>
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
                  fontSize:11, fontWeight: 700, color:"var(--ink-on-accent)",
                  letterSpacing:0.5, whiteSpace:"nowrap", zIndex:3,
                }}>{plan.badge}</div>
              )}

              {/* Plan name */}
              <p style={{
                color: "#F5F0E8", fontSize: 15, fontWeight:700,
                margin:"0 0 4px",
              }}>{plan.name}</p>
              <p style={{ color:"var(--texte-discret)", fontSize:12,
                margin:"0 0 20px", lineHeight:1.4, minHeight:"2.8em" }}>{plan.tagline}</p>

              {/* Prix */}
              <div style={{ marginBottom:24 }}>
                <div style={{ display:"flex", alignItems:"baseline", gap:4 }}>
                  {/* v993 : même écriture que la page Tarifs — « 12,90 € » d'un bloc, sans
                      empattement ni petit « € » doré à part. */}
                  <span style={{
                    color:"#F5F0E8", fontSize:40, fontWeight:700, lineHeight:1, letterSpacing:"-.02em",
                  }}>{annual ? plan.priceAnnual : plan.priceMonthly} €</span>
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
                  {plan.isFree && (
                    <span style={{ color:"var(--texte-discret)", fontSize:12 }}>{DUREE_DE_L_ESSAI}</span>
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
                      background: "transparent",
                      color: f.ok ? "#C9A84C" : "rgba(188,182,166,0.4)",
                    }} role="img" aria-label={f.ok ? "Inclus" : "Non inclus"}>{f.ok ? <Check size={14} strokeWidth={2.4} aria-hidden /> : <X size={13} strokeWidth={2} aria-hidden />}</span>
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
              rightIcon={<ChevronDown size={16} aria-hidden style={{ transform: showCmp ? "rotate(180deg)" : "none", transition: "transform 0.25s" }} />}>
              {showCmp ? "Masquer le comparatif" : "Comparer les formules"}
            </Button>
          </div>
          {showCmp && (
          <>
          <div style={{ height: 24 }} />
          {(() => {
            const INFO: Record<string, string> = {
              "QR de page actifs": "Nombre de pages en ligne en même temps, chacune avec son QR code.",
              "QR vers un lien": "QR codes qui mènent à un lien, un Wi-Fi, un contact ou un numéro.",
              "…dont modifiables après impression": "QR dont vous pouvez changer la destination une fois imprimés.",
              "QR Studio": "Couleurs, formes des points et des repères, logo au centre.",
              "Atelier d'impression": "Affiches, flyers, cartes et autocollants prêts à imprimer.",
              "Génération de page par IA": "Une première version de votre page rédigée à partir de quelques informations.",
              "Formats d'export": "Les fichiers que vous pouvez télécharger avec cette formule.",
              "Modèles": "Pages prêtes à remplir, classées par métier.",
              "Mention QRowg sur la page": `Mention QRowg en bas de page (retirée dès la formule ${PLANS_DEF[minPlanFor("removeBranding")].label}).`,
              "Domaine personnalisé": "Vos pages à votre propre adresse, par exemple carte.monrestaurant.fr.",
              "Équipe": "Nombre de personnes qui peuvent travailler sur le compte.",
              "API": "Pour relier QRowg à vos propres outils (développeurs).",
              "Support": "Une question ? Écrivez-nous, nous répondons par e-mail.",
            }
            const cell = (v: string, hl: boolean) => {
              const ok = v === "✓" || v === "Oui"
              const no = v === "❌" || v === "—" || v === "Non"
              return (
                <td style={{ padding: "12px 14px", textAlign: "center", fontSize: 13, fontWeight: hl ? 700 : 500, color: ok ? "#C9A84C" : no ? "var(--texte-discret)" : hl ? "#F5F0E8" : "#E8E6E0", borderBottom: "1px solid rgba(255,255,255,0.05)", background: hl ? "rgba(201,168,76,0.05)" : "transparent" }}>
                  {ok ? <Check size={15} strokeWidth={2.4} role="img" aria-label="Oui" style={{ verticalAlign: "middle" }} /> : no ? "—" : v}
                </td>
              )
            }
            return (
              <div style={{ overflowX: "auto", maxWidth: "var(--largeur-page)", margin: "0 auto", border: "1px solid var(--line)", borderRadius: 16, background: "rgba(255,255,255,0.02)" }}>
                <table style={{ width: "100%", minWidth: 620, borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ padding: "16px 14px", textAlign: "left", fontSize: 13, color: "var(--texte-discret)", fontWeight: 600 }}>Fonctionnalité</th>
                      {PLAN_LIST.map(p => (
                        <th key={p.id} style={{ padding: "16px 14px", textAlign: "center", fontSize: 13, fontWeight: 700, color: p.id === "pro" ? "#C9A84C" : "#F5F0E8", background: p.id === "pro" ? "rgba(201,168,76,0.06)" : "transparent" }}>
                          {nomEnVitrine(p)}{p.badge && <div style={{ fontSize: 12, color: "#C9A84C", fontWeight: 700, letterSpacing: 0.5 }}>{p.badge}</div>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PLAN_COMPARISON.filter(l => GENERATION_IA_ACTIVE || l.feature !== "Génération de page par IA").map(row => (
                      <tr key={row.feature}>
                        <td style={{ padding: "12px 14px", textAlign: "left", fontSize: 13, color: "#E8E6E0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                          {row.feature}
                          {INFO[row.feature] && <div style={{ marginTop: 3, fontSize: 12, lineHeight: 1.45, color: "var(--texte-discret)", fontWeight: 400 }}>{INFO[row.feature]}</div>}
                        </td>
                        {PLAN_LIST.map(p => <Fragment key={p.id}>{cell((row as Record<string, string>)[p.id], p.id === "pro")}</Fragment>)}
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
