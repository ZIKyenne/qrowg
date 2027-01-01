"use client"

import { typoFr } from "@/lib/typographieFr"
import { useState, useEffect } from "react"
import { ButtonLink, Button } from "@/components/ui/Button"
import { createClient } from "@/lib/supabase/client"
import { Check, ArrowLeft, X } from "lucide-react"
import Link from "next/link"
import { PLAN_LIST, PLAN_COMPARISON, PLANS as PLANS_DEF, fmtPrice, type PlanId, nomEnVitrine, DUREE_DE_L_ESSAI } from "@/lib/plans"
import { fmtEuros, economieAnnuelle, remisePourcent, remiseMaxPourcent } from "@/lib/tarifs"
import EnTeteSite from "@/components/EnTeteSite"
import { perksAffichables } from "../promessesTenues"
import { ARGUMENTS_DES_FORMULES } from "@/lib/argumentsDesFormules"
import { GENERATION_IA_ACTIVE } from "@/lib/generationIa"
import { useAccent } from "@/lib/useAccent"
import SubscribeButton from "@/components/SubscribeButton"
import CheckoutErrorBanner from "@/components/CheckoutErrorBanner"
import { urlDeLaCaisse, phraseDeLaCaisse, REPLI_PAIEMENT } from "./caisse"
import GestionAbonnement from "@/components/GestionAbonnement"
import { lireIntention } from "@/lib/intentionDOffre"
import { PLAN_RANK, pageLimit, dynLimit } from "@/lib/plans"
import { pagesQuiSArretent, phrasePagesAvant } from "@/lib/pauseDesPages"
import { qrQuiSArretent, phraseAvantDeRetomber } from "@/lib/pauseDeQuota"
import { DUREE_ESSAI_JOURS } from "@/lib/essaiGratuit"
import { LIEN_DE_CONTACT } from "@/lib/adresseDeContact"

// UI par plan (icône, CTA, mise en avant) ; les DONNÉES viennent de lib/plans.
//
// ── Ce que l'absence d'une entrée a coûté (relevé du 13 novembre) ────────
//
// Le lot v220 a remis le palier « Starter » dans `PLAN_LIST`. La grille de
// l'accueil a été mise à jour ; CETTE table ne l'a pas été. `PLAN_UI.starter`
// valait donc `undefined`, et `...undefined` ne lève pas : la carte se
// construisait sans libellé, sans icône et sans `priceId`.
//
// Le libellé manquant tombait sur la valeur par défaut de `SubscribeButton`,
// qui était « Passer à Business ». **La carte à 4,90 € vendait donc le plan à
// 29,90 €**, et le clic répondait « Plan invalide » parce que la route de
// paiement ignorait `starter` de son côté. Deux jours en production, aucun des
// 6 875 tests ne regardait cet écran.
//
// Le `as Record<string, any>` est ce qui a rendu la chose invisible à
// TypeScript. Il est remplacé par un type qui EXIGE une entrée par plan : un
// palier ajouté sans son habillage ne compile plus.
type HabillageDePlan = {
  cta: string
  ctaDisabled: boolean
  highlight: boolean
  priceId: string | undefined
}

// Les libellés sont DÉRIVÉS de `lib/plans`, jamais écrits en dur — c'est déjà
// ce que fait la grille de l'accueil (`homeSections/Pricing.tsx`).
//
// Deux raisons, et la seconde n'est pas de l'élégance. D'abord, renommer un
// palier dans `lib/plans` renomme son bouton, au lieu de laisser deux noms
// diverger. Ensuite, la garde `tarifsAffiches` interdit d'écrire « Starter » en
// toutes lettres dans les pages publiques : elle date du retrait du palier, et
// son intention de fond — aucun nom ni prix de palier codé en dur dans ce qui
// s'affiche, tout vient de `lib/plans` — reste juste même maintenant que le
// palier est revenu. Dériver la satisfait sans l'affaiblir.
const PLAN_UI: Record<PlanId, HabillageDePlan> = {
  free:     { cta: "Formule gratuite",                         ctaDisabled: true,  highlight: false, priceId: undefined },
  starter:  { cta: `Choisir ${PLANS_DEF.starter.label}`,    ctaDisabled: false, highlight: false, priceId: "starter"  },
  pro:      { cta: `Choisir ${PLANS_DEF.pro.label}`,        ctaDisabled: false, highlight: true,  priceId: "pro"      },
  business: { cta: `Choisir ${PLANS_DEF.business.label}`,   ctaDisabled: false, highlight: false, priceId: "business" },
}


// Voir Q06 : ce pourcentage était écrit « -20 % » à la main, pour deux plans
// dont les remises réelles valent 34 % et 16 %.
const REMISE_MAX = remiseMaxPourcent(PLAN_LIST)

const PLANS = PLAN_LIST.map(p => ({
  id: p.id,
  name: nomEnVitrine(p),
  price: { monthly: fmtPrice(p.priceMonthly), annual: fmtPrice(p.priceAnnual) },
  rawMonthly: p.priceMonthly,
  rawAnnual: p.priceAnnual,
  totalAnnuel: p.priceAnnualTotal,   // le montant facturé, pas une reconstruction (Q06)
  color: p.color,
  description: p.description,
  badge: p.badge,
  // La génération IA n'existe que si la clé serveur est configurée : sans elle,
  // l'éditeur masque la fonction. La grille ne la vend donc plus non plus
  // (relevé du 11 septembre — voir app/promessesTenues.ts).
  perks: perksAffichables(p.id, { iaActive: GENERATION_IA_ACTIVE }),
  ...PLAN_UI[p.id],
}))

// La ligne « Génération de page par IA » ne se vend que si la fonction est allumée
// (même règle que les cartes, app/promessesTenues).
const COMPARISON = PLAN_COMPARISON.filter(l => GENERATION_IA_ACTIVE || l.feature !== "Génération de page par IA")

export default function UpgradePage() {
  // null = pas encore lu. Valait "free" par défaut : un abonné voyait un
  // instant « ACTUEL » sur le plan gratuit, puis sur le sien (audit A2).
  const [currentPlan, setCurrentPlan] = useState<string | null>(null)
  // Abonné : ce qu'une formule INFÉRIEURE mettrait en pause, dit sur sa carte avant
  // le clic. Le webhook le fait aussitôt la baisse confirmée ; l'avertissement ne
  // parlait que du retour au gratuit (revue du 17 nov.).
  const [baisse, setBaisse] = useState<Record<string, string>>({})
  // Le plan choisi sur l'accueil, gardé à travers l'inscription (lib/intentionDOffre).
  const [planVise, setPlanVise] = useState<string | null>(null)
  // null = pas encore su ; false = visiteur sans compte (navigation publique, pas de « retour au tableau de bord »)
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [annual, setAnnual] = useState(false)
  const [showComparison, setShowComparison] = useState(false)
  const [payErr, setPayErr] = useState<string | null>(null)
  // Retour d'un paiement abandonné (cancel_url) : on le dit, et que rien n'a été prélevé.
  const [abandon, setAbandon] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      setSignedIn(!!user)
      if (!user) return
      supabase.from("profiles").select("plan").eq("id", user.id).single().then(({ data }) => {
        const plan = (data as any)?.plan ?? "free"
        setCurrentPlan(plan)
        if (plan === "free") return
        Promise.all([
          supabase.from("qr_codes").select("id, status, paused_reason").eq("user_id", user.id).order("created_at", { ascending: true }),
          supabase.from("instant_qrs").select("id, status, expires_at, paused_reason, label").eq("user_id", user.id).eq("dynamic", true).order("created_at", { ascending: true }),
        ]).then(([{ data: qrs }, { data: liens }]) => {
          const out: Record<string, string> = {}
          for (const p of PLAN_LIST) {
            if (p.id === "free" || (PLAN_RANK[p.id] ?? 0) >= (PLAN_RANK[plan] ?? 0)) continue
            const phrase = [phrasePagesAvant(pagesQuiSArretent((qrs as any) || [], pageLimit(p.id))), phraseAvantDeRetomber(qrQuiSArretent((liens as any) || [], dynLimit(p.id)).length)].filter(Boolean).join(" ")
            if (phrase) out[p.id] = phrase
          }
          setBaisse(out)
        }, () => {})
      })
    })
    // Plan et périodicité choisis sur l'accueil : l'annuel reste l'annuel, et la
    // carte visée est mise en avant — sans lancer le paiement à la place du client.
    const params = new URLSearchParams(window.location.search)
    const intention = lireIntention(params)
    if (params.get("canceled") === "true") {
      setAbandon(true)
      // Le message ne revient pas à chaque actualisation.
      params.delete("canceled")
      try { window.history.replaceState(window.history.state, "", window.location.pathname + (params.toString() ? `?${params}` : "")) } catch {}
    }
    if (intention.annuel) setAnnual(true)
    if (intention.plan) {
      setPlanVise(intention.plan)
      requestAnimationFrame(() => document.getElementById(`offre-${intention.plan}`)?.scrollIntoView({ block: "center" }))
    }
  }, [])

  // Ce que le serveur a refusé, dit à l'écran (lot v109).
  const [refus, setRefus] = useState("")

  async function handleUpgrade(plan: typeof PLANS[0]) {
    if (plan.ctaDisabled || currentPlan === plan.id) return
    setLoading(plan.id); setRefus("")
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = "/auth/login"; return }
    // Le refus finissait sur `setLoading(null)`, sans un mot : le bouton
    // tournait, s'arrêtait, et il ne se passait rien. Sur l'écran qui encaisse
    // l'argent, le commerçant recliquait (lot v109). Un abonné est renvoyé au
    // portail (le serveur refuse une seconde caisse) : voir ./caisse.
    try { window.location.href = await urlDeLaCaisse({ plan: plan.id, annual, userId: user.id }) }
    catch (e) { setRefus(phraseDeLaCaisse(e, REPLI_PAIEMENT)); setLoading(null) }
  }

  // Renvoie l'URL de paiement (ou du portail) ; le SubscribeButton redirige
  // lui-même en fin d'animation. Une erreur levée réinitialise le bouton.
  async function checkoutUrl(plan: typeof PLANS[0]): Promise<string | void> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = "/auth/login"; return }
    return urlDeLaCaisse({ plan: plan.id, annual, userId: user.id })
  }


  const G = useAccent(); const MUTED = "var(--muted)"

  // Cette page est hors du layout dashboard : on applique l'accent au document
  // (et on prévient les particules) pour qu'elles prennent la couleur de l'utilisateur.
  useEffect(() => {
    if (!G) return
    document.documentElement.style.setProperty("--accent", G)
    window.dispatchEvent(new CustomEvent("qrfolio-accent", { detail: G }))
  }, [G])

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "DM Sans, sans-serif", padding: "0 24px 80px", position: "relative", isolation: "isolate" }}>
      <CheckoutErrorBanner error={payErr} onClose={() => setPayErr(null)} />
      {abandon && (
        <div role="status" style={{ maxWidth: 1100, margin: "16px auto 0", background: "var(--surface)", border: "1px solid var(--line-strong)", color: "var(--ink)", borderRadius: 12, padding: "12px 15px", fontSize: 14, lineHeight: 1.45, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ flex: 1 }}>{typoFr("Paiement non finalisé : rien n'a été prélevé. Vous pouvez reprendre quand vous voulez.")}</span>
          <button type="button" onClick={() => setAbandon(false)} aria-label="Fermer ce message" style={{ minWidth: 44, minHeight: 44, background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: 18 }}><X size={18} aria-hidden="true" style={{ display: "block", margin: "auto" }} /></button>
        </div>
      )}
      {refus && (
        <div role="alert" style={{ maxWidth: 1100, margin: "16px auto 0", background: "var(--danger-bg)", border: "1px solid var(--danger-border)", color: "var(--danger)", borderRadius: 12, padding: "12px 15px", fontSize: 14, lineHeight: 1.45 }}>{refus}</div>
      )}

      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Revue du 9 septembre : un visiteur sans compte arrive ici depuis le site — il reçoit la
            navigation publique, pas « Retour au tableau de bord ». Le connecté garde son retour. */}
        {signedIn === false ? (
          <div style={{ marginBottom: 36 }}><EnTeteSite page="autre" reserve /></div>
        ) : (
          <div style={{ paddingTop: 32, marginBottom: 40 }}>
            {/* 17 px de haut mesurés : le seul chemin de retour de la page, et il
                fallait viser juste. Épaissi sans décaler la mise en page. */}
            <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: MUTED, textDecoration: "none", fontSize: 14, minHeight: 44, padding: "0 6px", marginLeft: -6, visibility: signedIn === null ? "hidden" : undefined }}>
              <ArrowLeft size={16} /> Retour au tableau de bord
            </Link>
          </div>
        )}

        {/* Le contenu de la page : tout ce qui suit l'en-tête ou le retour. La charpente de la page publiée, posée au lot
            v156, étendue ici aux pages qu'un inconnu atteint (lot v158). */}
        <main id="contenu" tabIndex={-1}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <h1 style={{ fontFamily: "var(--police-titre)", fontSize: "clamp(24px,3.2vw,32px)", color: "var(--ink)", fontWeight: 600, margin: "0 0 10px", lineHeight: 1.15, letterSpacing: "var(--approche-titre)" }}>
              Choisissez votre formule
            </h1>
            <p style={{ color: "var(--muted)", fontSize: 15, maxWidth: 540, margin: "0 auto 18px", lineHeight: 1.6 }}>
              Créez vos pages, personnalisez vos QR codes et suivez vos scans.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap", marginBottom: 26 }}>
              {[`Page offerte ${DUREE_ESSAI_JOURS} jours, sans carte bancaire`, "Vues illimitées avec toutes les formules", "Résiliable en ligne à tout moment", "Prix TTC"].map((r, i) => (
                <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: MUTED, fontSize: 13 }}>
                  <Check size={13} color="#C9A84C" /> {r}
                </span>
              ))}
            </div>

            {/* Toggle annuel */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 30, padding: "8px 16px" }}>
              <span style={{ color: !annual ? "var(--ink)" : MUTED, fontSize: 14, fontWeight: !annual ? 600 : 400 }}>Mensuel</span>
              {/* L'interrupteur mesurait 44 x 24 : sous le seuil du pouce. Le dessin ne
                  change pas — c'est le BOUTON qui passe a 44 x 44, avec une marge
                  negative pour que la pastille garde exactement sa hauteur visuelle. */}
              <button onClick={() => setAnnual(a => !a)} role="switch" aria-checked={annual} aria-label="Facturation annuelle"
                style={{ width: 44, height: 44, margin: "-10px 0", padding: 0, background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ display: "block", width: 44, height: 24, borderRadius: 12, background: annual ? G : "rgba(255,255,255,0.1)", position: "relative", transition: "background 0.2s" }}>
                  <span style={{ position: "absolute", top: 3, left: annual ? 23 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.2s" }} />
                </span>
              </button>
              <span style={{ color: annual ? "var(--ink)" : MUTED, fontSize: 14, fontWeight: annual ? 600 : 400 }}>Annuel</span>
              {annual && <span style={{ color: "var(--muted)", fontSize: 12, fontWeight: 600 }}>jusqu'à −{REMISE_MAX} %</span>}
            </div>
          </div>

          {/* Audit A1 : le plan en cours n'était qu'un bouton désactivé « Plan actuel ».
              L'abonné trouve ici ses factures, sa carte et la résiliation. */}
          {signedIn === true && currentPlan && currentPlan !== "free" && (
            <section aria-label="Mon abonnement" style={{ maxWidth: 720, margin: "0 auto 28px", background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 14, padding: "18px 20px" }}>
              <GestionAbonnement retour="/upgrade" compact />
            </section>
          )}

          {/* Plans grid — un seul abonnement, une seule grille */}
          <div style={{ position: "relative", margin: "8px 0 40px" }}>
          {/* v1397 : la bande de l'étiquette « Recommandé » est réservée sur TOUTES les cartes tant
              qu'elles sont côte à côte — sinon le titre et le prix de la carte conseillée descendaient
              de 20 px par rapport à ses voisines. En une colonne, seule la carte étiquetée la garde. */}
          <style>{`.up-carte { padding: 46px 22px 26px; display: flex; flex-direction: column; } .up-carte > ul { flex: 1 0 auto; } .up-sous { min-height: 4.35em; } @media (max-width: 560px) { .up-carte:not(.up-carte--badge) { padding-top: 26px; } .up-sous { min-height: 0; } }`}</style>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: 16, alignItems: "stretch" }}>
            {PLANS.map(plan => {
              // « Actuel » n'a de sens que pour un compte : un visiteur n'a pas de plan.
              const isCurrentPlan = signedIn === true && currentPlan === plan.id
              // Connecté mais plan pas encore lu : aucun bouton d'achat, aucun « Actuel ».
              const planInconnu = signedIn === null || (signedIn === true && currentPlan === null)
              const vise = planVise === plan.id && !isCurrentPlan
              const price = annual ? plan.price.annual : plan.price.monthly

              return (
                <div key={plan.id} id={`offre-${plan.id}`} className={plan.badge ? "up-carte up-carte--badge" : "up-carte"}
                  style={{ outline: vise ? "2px solid color-mix(in srgb, var(--ink) 45%, transparent)" : undefined, outlineOffset: 3, background: "var(--surface)", border: "1px solid " + (plan.highlight ? "color-mix(in srgb, var(--ink) 30%, transparent)" : isCurrentPlan ? "color-mix(in srgb, var(--success) 40%, transparent)" : "var(--line-strong)"), borderRadius: 14, position: "relative", overflow: "hidden" }}>

                  {plan.badge && (
                    <div style={{ position: "absolute", top: 14, left: "50%", transform: "translateX(-50%)", background: "var(--surface-2)", border: "1px solid var(--line-strong)", borderRadius: 999, padding: "4px 12px", fontSize: 12, fontWeight: 600, color: "var(--ink)", whiteSpace: "nowrap", zIndex: 3 }}>{plan.badge}</div>
                  )}
                  {isCurrentPlan && (
                    <div style={{ position: "absolute", top: 16, right: 16, background: "var(--surface-2)", border: "1px solid var(--line-strong)", borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 600, color: "var(--ink)" }}>Votre formule</div>
                  )}

                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <div>
                      <p style={{ color: "var(--ink)", fontSize: 17, fontWeight: 700, margin: 0 }}>{plan.name}</p>
                      <p className="up-sous" style={{ color: MUTED, fontSize: 13, margin: 0, lineHeight: 1.45 }}>{plan.description}</p>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "baseline", gap: 4, margin: "18px 0 20px" }}>
                    <span style={{ color: "var(--ink)", fontSize: 36, fontWeight: 600, letterSpacing: "-.02em", fontVariantNumeric: "tabular-nums" }}>{/* v903 : « Gratuit » répétait le nom de la formule juste au-dessus. */}{price + " €"}</span>
                    <span style={{ color: MUTED, fontSize: 13 }}>{price === "0" ? DUREE_DE_L_ESSAI : "/mois"}</span>
                  </div>

                  {/* Le total annuel est écrit tel qu'il sera facturé (revue du 9 septembre). */}
                  {annual && price !== "0" && (
                    <p style={{ color: MUTED, fontSize: 13, margin: "-14px 0 16px", fontWeight: 500, lineHeight: 1.5 }}>
                      <span style={{ color: "var(--ink)", fontWeight: 600 }}>{price} €/mois, facturé {fmtEuros(plan.totalAnnuel)} €/an</span>
                      {" · "}<span style={{ color: "var(--ink)", fontWeight: 600 }}>vous économisez {fmtEuros(economieAnnuelle(plan.rawMonthly, plan.totalAnnuel))} € ({remisePourcent(plan.rawMonthly, plan.totalAnnuel)} %)</span>
                    </p>
                  )}

                  {/* Les mêmes arguments courts que l'accueil (lib/argumentsDesFormules, 30 déc.) :
                      seize lignes par carte faisaient 3 700 px sur téléphone, et les deux grilles
                      ne disaient pas la même chose. Le détail complet est dans le comparatif. */}
                  <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px", display: "flex", flexDirection: "column", gap: 9 }}>
                    {(ARGUMENTS_DES_FORMULES[plan.id] ?? []).map((arg, i) => (
                      <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                        {/* Une ligne non incluse se dit par l'icône (croix au lieu de coche, comme la grille de l'accueil — v1432) et la couleur du
                            texte ; jamais par une opacité qui la rendait illisible (1,98:1). */}
                        <span aria-hidden="true" style={{ width: 16, height: 16, marginTop: 2, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          {arg.ok ? <Check size={13} color="#C9A84C" /> : <X size={13} strokeWidth={2} color={MUTED} />}
                        </span>
                        <span style={{ color: arg.ok ? "var(--ink)" : MUTED, fontSize: 14, lineHeight: 1.45 }}>{arg.ok ? null : <span className="sr-only">{typoFr("Non inclus : ")}</span>}{arg.text}</span>
                      </li>
                    ))}
                  </ul>

                  {baisse[plan.id] && (
                    <p role="note" style={{ color: "var(--warning, #FBBF24)", fontSize: 12, lineHeight: 1.5, margin: "0 0 10px" }}>
                      En passant à {plan.id === "free" ? "la formule gratuite" : plan.name}{typoFr(" : ")}{baisse[plan.id]}
                    </p>
                  )}
                  {planInconnu ? (
                    <Button disabled fullWidth aria-busy aria-label="Lecture de votre formule en cours">…</Button>
                  ) : !isCurrentPlan && !plan.ctaDisabled ? (
                    // Plans Stripe actionnables (Établissement / Multi-sites) : CTA animé « scan QR »
                    // qui récupère l'URL de paiement et redirige en fin d'animation. Un seul
                    // accent (l'or) : la couleur de carte ne colore plus le bouton.
                    // Un abonné ne « choisit » pas : il CHANGE de formule, dans le portail Stripe.
                    <SubscribeButton
                      label={currentPlan && currentPlan !== "free" ? `Passer à ${plan.name}` : plan.cta}
                      accent="#D4AF45"
                      successLabel={currentPlan && currentPlan !== "free" ? "Ouverture du changement de formule" : "Redirection vers le paiement"}
                      height={48}
                      variant={plan.highlight ? "primary" : "secondary"}
                      onSubscribe={() => checkoutUrl(plan)}
                      onError={(e) => { setLoading(null); setPayErr(phraseDeLaCaisse(e, REPLI_PAIEMENT)) }}
                    />
                  ) : (
                    plan.id === "free" && signedIn === false
                      ? <ButtonLink href="/creer" variant="secondary" fullWidth>Composer ma page</ButtonLink>
                      : <Button onClick={() => handleUpgrade(plan)} disabled={loading === plan.id || isCurrentPlan || plan.ctaDisabled} variant="secondary" fullWidth>{loading === plan.id ? "Chargement…" : isCurrentPlan ? "Votre formule actuelle" : plan.cta}</Button>
                  )}
                </div>
              )
            })}
          </div>
          </div>

          {/* ── Les QR modifiables sont INCLUS dans les plans ────────────────────── */}
          {/* v1139 : l'encadré « Des QR modifiables après impression » répétait, chiffre pour chiffre,
              ce que disent déjà les quatre cartes (ligne « QR modifiables après impression »). */}

          {/* Tableau comparatif */}
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <Button onClick={() => setShowComparison(s => !s)} variant="secondary" size="sm">{showComparison ? "Masquer le comparatif" : "Comparer les formules"}</Button>
          </div>

          {showComparison && <p className="cmp-glisser" style={{ display: "none", textAlign: "center", color: MUTED, fontSize: 13, margin: "0 0 8px" }}>Faites glisser le tableau pour voir les {PLAN_LIST.length} formules.</p>}
          {showComparison && (
            <div className="cmp-table" style={{ background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 16, overflow: "hidden", marginBottom: 40 }}>
              {/* Quatre plans, lus dans PLAN_LIST : le tableau en écrivait trois à la main
                  et oubliait Starter (revue du 17 nov.). */}
              <div className="cmp-row" style={{ display: "grid", gridTemplateColumns: `2fr repeat(${PLAN_LIST.length}, 1fr)`, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ padding: "14px 20px" }}><span style={{ color: MUTED, fontSize: 13, fontWeight: 700 }}>Fonctionnalité</span></div>
                {PLAN_LIST.map((pl, i) => (
                  <div key={pl.id} style={{ padding: "14px 6px", textAlign: "center" }}>
                    <span style={{ color: "var(--ink)", fontSize: 12, fontWeight: 700 }}>{pl.label}</span>
                  </div>
                ))}
              </div>
              {COMPARISON.map((row, i) => (
                <div key={i} className="cmp-row" style={{ display: "grid", gridTemplateColumns: `2fr repeat(${PLAN_LIST.length}, 1fr)`, borderBottom: i < COMPARISON.length - 1 ? "1px solid rgba(255,255,255,0.03)" : "none", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.01)" }}>
                  <div style={{ padding: "11px 20px" }}><span style={{ color: "var(--ink)", fontSize: 13 }}>{row.feature}</span></div>
                  {PLAN_LIST.map(pl => row[pl.id]).map((val, j) => (
                    <div key={j} style={{ padding: "11px 6px", textAlign: "center" }}>
                      {val === "✓" || val === "Oui"
                        ? <Check size={15} strokeWidth={2.4} role="img" aria-label="Oui" style={{ color: "#C9A84C", verticalAlign: "middle" }} />
                        : <span style={{ color: val === "—" ? "rgba(255,255,255,0.15)" : "var(--ink)", fontSize: 12 }}>{val}</span>}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          <div style={{ textAlign: "center" }}>
            <p style={{ color: MUTED, fontSize: 13, margin: "0 0 6px" }}>
              {typoFr("Des questions ? ")}<a href={LIEN_DE_CONTACT} style={{ color: "var(--ink)", textDecoration: "none", display: "inline-flex", alignItems: "center", minHeight: 40, margin: "-12px 0" }}>Contactez-nous</a>
            </p>
            {/* « Remboursement 14 jours » a été retiré : les CGU disent l'inverse
                (« Aucun remboursement prorata ») et aucune logique de remboursement
                n'existe. Un client qui l'aurait demandé n'avait aucun moyen de
                l'obtenir. Les trois arguments restants sont, eux, tenus par le code :
                Stripe encaisse, la résiliation est en un clic dans Paramètres › Compte, et
                l'abonnement n'a pas de durée minimale. */}
            <p style={{ color: "var(--muted)", fontSize: 13, margin: 0 }}>
              Paiement sécurisé par Stripe
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
