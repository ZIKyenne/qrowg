"use client"

import { useEffect, useRef, useState } from "react"
import { Check, ArrowRight, ChevronDown } from "lucide-react"
import { Icone } from "@/components/ui/Icone"
import Link from "next/link"
import dynamic from "next/dynamic"
import { PLAN_LIST, PLAN_COMPARISON, PLANS as PLANS_DEF, fmtPrice } from "@/lib/plans"
import { reassuranceHebergement } from "@/lib/editeur"
import { useIsMobile } from "@/lib/useIsMobile"
import QrowgLogo from "@/components/QrowgLogo"
import EnTeteSite from "@/components/EnTeteSite"
import { ButtonLink } from "@/components/ui/Button"
import { serializeJsonLd } from "@/lib/jsonLd"
import { landingJsonLd } from "@/lib/landingJsonLd"

// ── Helpers ──────────────────────────────────────────────────────────────────

// ── Fond ─────────────────────────────────────────────────────────────────────
// 9 septembre : plus de particules — le fond est un aplat --bg (voir globals.css).

// ── Animated QR mockup ────────────────────────────────────────────────────────
function QRMockup() {
  // 30 déc. 2026 — la promesse s'élargit (la page, les écrans, les réseaux) : le visuel la
  // MONTRE. Une même soirée sur trois supports — l'écran TV du bar, la page sur le téléphone,
  // le visuel Instagram — c'est « tenu à jour en un geste ». Dessin pur, immobile, sans image.
  // Toutes les mesures suivent la largeur de la scène (unités cqw) : même dessin à 390 et à 1280 px.
  // (Avant : un chevalet crème au QR dessiné, qui ne montrait ni la page ni le reste.)
  const u = (px: number) => `${(px / 5.4).toFixed(2)}cqw`   // 540 px de scène = 100 cqw
  const or = "#D4AF45", ivoire = "#F4EFE4", nuit = "#14110D", gris = "#8F877A"
  const ligne = (nom: string, prix: string) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: u(6), fontSize: u(9.5), padding: `${u(5)} 0`, borderTop: "1px solid rgba(244,239,228,0.08)", whiteSpace: "nowrap" }}>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{nom}</span><span style={{ fontVariantNumeric: "tabular-nums", color: gris }}>{prix}</span>
    </div>
  )
  const annonce = (taille: number) => (
    <>
      <span style={{ fontSize: u(taille * 0.42), fontWeight: 600, color: or }}>Vendredi · 21 h</span>
      <span style={{ fontFamily: "var(--police-titre)", fontSize: u(taille), fontWeight: 700, lineHeight: 1.05, color: ivoire, whiteSpace: "nowrap" }}>Soirée jazz</span>
      <span style={{ fontSize: u(taille * 0.38), color: gris, whiteSpace: "nowrap" }}>Le Bistrot · entrée libre</span>
    </>
  )
  return (
    <div className="qr-deco" aria-hidden="true"
      style={{ position: "relative", width: "100%", maxWidth: 520, margin: "0 auto", aspectRatio: "540 / 420", containerType: "inline-size" }}>
      {/* L'écran TV du bar, au fond, et son pied */}
      <span style={{ position: "absolute", left: "48%", top: `calc(4% + ${u(249)})`, width: "14%", height: u(14), background: "#24201A", borderRadius: `0 0 ${u(4)} ${u(4)}` }} />
      <div style={{ position: "absolute", left: "14%", top: "4%", width: "82%", aspectRatio: "16 / 9", background: "#0B0A08", border: `${u(6)} solid #24201A`, borderRadius: u(10), boxShadow: "0 24px 50px rgba(0,0,0,0.5)", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: "8%", overflow: "hidden" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: u(6), alignItems: "flex-start", width: "50%" }}>{annonce(30)}</div>
      </div>
      {/* La page, sur le téléphone */}
      <div style={{ position: "absolute", left: 0, bottom: 0, width: "34%", aspectRatio: "9 / 18.5", background: nuit, border: `${u(5)} solid #2A251E`, borderRadius: u(22), boxShadow: "0 30px 60px rgba(0,0,0,0.6)", boxSizing: "border-box", overflow: "hidden", color: ivoire, padding: `${u(16)} ${u(10)} ${u(10)}`, display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: "var(--police-titre)", fontSize: u(15), fontWeight: 700 }}>Le Bistrot</span>
        <span style={{ fontSize: u(8.5), color: "var(--success)", margin: `${u(3)} 0 ${u(10)}`, whiteSpace: "nowrap" }}>● Ouvert · ferme à 23 h</span>
        <span style={{ fontSize: u(9), fontWeight: 600, color: or, marginBottom: u(8), whiteSpace: "nowrap" }}>Ce soir · Soirée jazz</span>
        <span style={{ fontSize: u(9.5), fontWeight: 700, marginBottom: u(2) }}>La carte</span>
        {ligne("Planche mixte", "14 €")}
        {ligne("Bavette, frites", "19 €")}
        {ligne("Tarte du jour", "7 €")}
        {ligne("Saint-Joseph", "7 €")}
        {ligne("Café gourmand", "8 €")}
        <span style={{ marginTop: "auto", display: "block", textAlign: "center", background: or, color: "#1A1408", fontSize: u(9.5), fontWeight: 700, borderRadius: u(7), padding: `${u(7)} 0` }}>Réserver</span>
      </div>
      {/* Le visuel Instagram */}
      <div style={{ position: "absolute", right: 0, bottom: "2%", width: "30%", aspectRatio: "4 / 5", background: nuit, borderRadius: u(10), border: "1px solid rgba(244,239,228,0.12)", boxShadow: "0 24px 50px rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: u(4), padding: u(12), boxSizing: "border-box", overflow: "hidden" }}>
        <span style={{ position: "absolute", top: u(10), left: u(10), display: "flex", alignItems: "center", gap: u(5), fontSize: u(8), color: ivoire, fontWeight: 600 }}>
          <span style={{ width: u(14), height: u(14), borderRadius: "50%", background: or }} />lebistrot
        </span>
        {annonce(19)}
      </div>
    </div>
  )
}

// ── Section wrapper avec fade-in ──────────────────────────────────────────────
// ── Features section ──────────────────────────────────────────────────────────
import { creerUrl } from "./creer/entry"
import { useInView, QRFinder, Eyebrow } from "./homeUi"

// Sections sous la ligne de flottaison : chargées à part, pas dans le JavaScript de
// premier affichage. L'accueil était un seul composant de 3 976 lignes — tout le
// contenu de la page, jusqu'à la FAQ, était téléchargé et analysé avant que le
// héros ne s'anime. Chacune reste rendue côté serveur : le texte est dans le HTML,
// donc lisible par les moteurs de recherche, seul son JavaScript arrive plus tard.
import { FAQ_ITEMS } from "./homeSections/faqData"
const FeaturesSection = dynamic(() => import("./homeSections/Features").then(m => m.FeaturesSection))
const AnalyticsSection = dynamic(() => import("./homeSections/Analytics").then(m => m.AnalyticsSection))
const UseCasesSection = dynamic(() => import("./homeSections/UseCases").then(m => m.UseCasesSection))
const PricingSection = dynamic(() => import("./homeSections/Pricing").then(m => m.PricingSection))
const FAQSection = dynamic(() => import("./homeSections/Faq").then(m => m.FAQSection))
// La démo interactive dessine un vrai QR dans un canvas : rien à indexer, et rien à
// afficher tant que le visiteur ne l'a pas atteinte.
const QRStudioLive = dynamic(() => import("./homeSections/QRStudioLive").then(m => m.QRStudioLive), {
  ssr: false,
  loading: () => <div style={{ minHeight: 520 }} aria-hidden="true" />,
})

// ── Couture entre sections ────────────────────────────────────────────────────

// ── Mockup narratif : le parcours animé Création → Scan → Analytics ───────────
// ── Colonne de footer : accordéon repliable sur mobile, normale sur desktop ───
function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  const isMobile = useIsMobile(700)
  const [open, setOpen] = useState(false)
  if (!isMobile) {
    return (
      <nav aria-label={"Navigation " + title}>
        <p className="fc-title">{title}</p>
        {children}
      </nav>
    )
  }
  return (
    <nav aria-label={"Navigation " + title} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
        style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", background: "none", border: "none", padding: "9px 0", cursor: "pointer", fontFamily: "inherit", lineHeight: 1 }}>
        <span className="fc-title" style={{ marginBottom: 0 }}>{title}</span>
        <ChevronDown size={16} aria-hidden style={{ color: "var(--texte-discret)", flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.25s" }} />
      </button>
      <div style={{ overflow: "hidden", maxHeight: open ? 400 : 0, opacity: open ? 1 : 0, transition: "max-height 0.32s ease, opacity 0.25s ease", paddingBottom: open ? 8 : 0 }}>
        {children}
      </div>
    </nav>
  )
}

// ── Eyebrow de section : motif finder QR + label (signature récurrente) ───────

// ── Comparaison Qrowg vs Linktree vs carte papier ────────────────────────────
// Contenu factuel et defendable : Linktree recoit du credit la ou il le merite
// (editable, analytics/domaine en payant = "partiel"). On ne surclaime pas.
export default function HomeClient() {
  // Barre CTA mobile : apparaît une fois le hero dépassé, MAIS se masque pres du
  // bas de page pour ne pas doublonner le CTA final (#01).
  const [showSticky, setShowSticky] = useState(false)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const nearBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 260
      // 29 déc. : la barre doublait le bouton du héros encore visible (seuil fixe
      // de 620 px) et couvrait la carte. Elle attend que ce bouton ait quitté l'écran.
      const ctas = document.querySelector(".hero-ctas")
      const herosPasse = ctas ? ctas.getBoundingClientRect().bottom < 0 : y > 620
      setShowSticky(herosPasse && !nearBottom)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll) }
  }, [])



  return (
    <div className="accueil" style={{ background: "transparent", minHeight: "100vh", fontFamily: "DM Sans, sans-serif" }}>
      {/* Données structurées (SEO) — Organization/WebSite/SoftwareApplication+offres/
          HowTo/FAQPage/BreadcrumbList, construites depuis le vrai contenu. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(landingJsonLd(FAQ_ITEMS)) }} />
      <style>{`
        html { scroll-padding-top: 80px; }
        @keyframes heroShimmer { 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }
        @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;}}
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
        @media (max-width: 768px) {
          /* Le héros passait TOUT au centre sur téléphone : titre, paragraphe de
             cinq lignes, boutons, puces. Un paragraphe centré sur cinq lignes est
             déchiqueté des deux côtés — l'œil ne retrouve pas le début de la ligne
             suivante. Le titre s'annonce, donc il reste centré ; le texte se lit,
             donc il s'aligne à gauche. */
          .hero-grid { grid-template-columns: 1fr !important; }
          /* Les deux boutons avaient des largeurs différentes — le doré pleine
             largeur, le second à la taille de son texte. Deux bords qui ne
             s'alignent pas sur un écran de 390 px se voient tout de suite. */
          .hero-ctas { flex-direction: column !important; align-items: stretch !important; gap: 12px !important; }
          .hero-ctas > a { width: 100% !important; }
          /* « Sans engagement » restait seule sur une deuxième ligne. Une grille
             de deux colonnes range les quatre mentions deux par deux, sans
             orpheline. */
          .hero-reassurance { display: grid !important; grid-template-columns: 1fr; gap: 10px !important; }
          .hero-qr { margin-top: 48px !important; }
          .hero-qr > div { margin: 0 auto !important; }
          /* v1429 : la barre du haut seulement. Écrit « nav », la règle décalait
             aussi les rubriques du pied de page de 24 px par rapport au logo. */
          nav.qf-entete { padding: 16px 24px !important; }
        }
        @media (max-width: 760px) { .hero-finder { display: none !important; } }
        /* La bande verticale réservée aux pastilles : 56 px en haut et en bas,
           pour qu'elles se posent AU-DESSUS et EN DESSOUS de la carte plutôt que
           derrière. Sous 900 px les pastilles disparaissent — la bande aussi,
           sinon elle laisse 112 px de vide entre les puces et le QR. */
        .qr-deco { padding: 56px 0; }
        @media (max-width: 900px) { .eco-card { display: none !important; } .qr-deco { padding: 0 !important; } }
        * { box-sizing: border-box; }
      `}</style>

      {/* NAV */}
      <EnTeteSite />

      {/* HERO */}
      {/* Lot v156 : le contenu de l'accueil est une région principale. Le pied
          de page l'était déjà (`<footer aria-label="Pied de page">`) — c'est le
          reste qui n'avait pas de nom. */}
      <main id="contenu" tabIndex={-1}>
      <section style={{
        // Le héros faisait la hauteur de l'écran (`min(100vh, 740px)`). Il
        // poussait donc TOUT le reste de la page hors du premier regard : ce
        // qu'un visiteur voyait en arrivant, c'était un slogan et deux boutons,
        // jamais un début de preuve. Il fait maintenant la hauteur de ce qu'il
        // contient, et la section suivante commence à être visible.
        display: "flex", alignItems: "center",
        // En haut, la place de l'en-tête FIXE (68 px mesurés à 390 px) en plus du
        // rythme : sans elle, le titre commençait SOUS l'en-tête sur téléphone
        // (« Changez ce que » coupé — relevé du 16 nov.).
        padding: "calc(var(--rythme-section) + 68px) var(--gouttiere) var(--rythme-section)", position: "relative", zIndex: 1, overflow: "hidden"
      }}>
        {/* Ambiance cinématographique — halo doré lumineux + profondeur + vignette */}
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(125% 80% at 50% 2%, transparent 52%, rgba(0,0,0,0.55) 100%)" }} />
        </div>
        <div className="hero-grid" style={{
          maxWidth: "var(--largeur-page)", width: "100%", margin: "0 auto", position: "relative", zIndex: 1,
          display: "grid", gridTemplateColumns: "1.1fr 0.9fr",
          gap: 52, alignItems: "center"
        }}>
          {/* Left: texte */}
          <div>
            {/* Le badge « RELIEZ LE MONDE PHYSIQUE AU DIGITAL » a été retiré.
                Une pastille en majuscules espacées, posée au-dessus du titre, est
                le premier signe auquel on reconnaît une page fabriquée en série —
                et celle-ci ne disait rien : c'était un slogan, pas une information.
                Ce que le visiteur a besoin de savoir en arrivant est dans le titre,
                et ce qui le rassure est plus bas, sur la ligne de mentions. */}
            {/* Titre — hiérarchie forte, rendu immédiatement (revue du 9 septembre :
                le contenu essentiel n'attend aucune animation d'entrée, JavaScript ou non).
                Les 2 premières lignes posent le produit, la 3e (or) porte le différenciateur. */}
            <h1 style={{
              fontFamily: "var(--police-titre)",
              fontSize: "clamp(30px, 3.4vw, 52px)",
              color: "#F5F0E8", fontWeight: 700, lineHeight: 1.06,
              margin: "0 0 18px", letterSpacing: "var(--approche-titre)",
            }}>
              {/* Trois lignes empilées dont celle du milieu était en or : l'autre
                  signature des pages générées. Et le titre décrivait le produit
                  (« votre page pro et son QR code dynamique ») au lieu de dire ce
                  qu'il fait de différent. Il dit maintenant le mécanisme — la seule
                  phrase qu'aucun générateur de QR ne peut écrire.
                  v1133 : la 2e ligne n'est plus dorée non plus — un titre, une couleur. */}
              {/* 1er janv. 2027 (décision du propriétaire, plan d'affaires 2027) : six mois
                  pour les bars et les restaurants seulement. La promesse parle leur langue —
                  la carte, les soirées, les réseaux — au lieu de décrire « un commerce ». */}
              Votre carte, vos soirées et vos réseaux,
              <span style={{ display: "block" }}>toujours à jour.</span>
            </h1>

            {/* Sous-titre — benefice d'abord, phrases courtes, tres lisible */}
            <p style={{
              color: "rgba(226,220,206,0.92)", fontSize: 17, lineHeight: 1.58,
              margin: "0 0 26px", maxWidth: "var(--mesure-texte)", fontWeight: 400,
            }}>
              Pour les bars et les restaurants : la carte que montre le QR&nbsp;code de vos tables, vos visuels pour Instagram et votre écran TV. Vous changez un prix une fois, tout suit, sans rien réimprimer.
            </p>

            {/* CTAs */}
            <div className="hero-ctas" style={{
              display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center",
            }}>
              {/* Ces deux boutons portaient chacun leur propre fond, leur propre
                  rayon et leur propre survol écrit à la main — dont une animation
                  qui faisait respirer le bouton principal en permanence. Un bouton
                  qui pulse attire l'œil sans rien dire ; il signale qu'on cherche
                  le clic, pas qu'on a quelque chose à montrer. Les deux prennent
                  maintenant la primitive du produit (lot v181). */}
              <ButtonLink href="/creer" size="lg" className="cta-souple" rightIcon={<ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" className="da-ic da-ic-arrow" />}>
                Composer ma page
              </ButtonLink>
              <ButtonLink href="/examples" variant="secondary" size="lg" className="cta-souple">
                Voir des exemples
              </ButtonLink>
            </div>

            {/* Micro-réassurance */}
            <div className="hero-reassurance" style={{
              display: "flex", gap: 20, marginTop: 26, flexWrap: "wrap",
            }}>
              {[
                { t: "Page offerte 30 jours, sans carte bancaire", href: undefined as string | undefined },
                { t: reassuranceHebergement(), href: "/security" },
              ].map(({ t, href }) => {
                // Mesure au navigateur : 15 px de haut pour deux liens vers la page
                // Securite. `minHeight` sur les deux, marge negative pour que la ligne
                // garde exactement la meme allure ; les deux mentions non cliquables
                // gardent leur hauteur naturelle.
                const st: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 8, color: "#BCB6A6", fontSize: 13, textDecoration: "none" }
                const stLien: React.CSSProperties = { ...st, minHeight: 44, margin: "-14px 0" }
                const inner = <><Check size={14} aria-hidden="true" style={{ color: "var(--accent)", flexShrink: 0 }} />{t}</>
                return href
                  ? <Link key={t} href={href} style={stLien} title="En savoir plus sur la sécurité">{inner}</Link>
                  : <span key={t} style={st}>{inner}</span>
              })}
            </div>
          </div>

          {/* Right: QR */}
          <div className="hero-qr" style={{
            
            zIndex: 1, display: "flex", justifyContent: "center"
          }}>
            <QRMockup />
          </div>
        </div>
      </section>

      {/* (Bande de réassurance retirée : redondante avec les puces du hero.) */}

      {/* LE SYSTÈME QROWG — les 6 étapes en sommaire, puis les 6 fonctionnalités
          (une seule section depuis la revue interne du 9 septembre). */}
      <FeaturesSection />

      {/* TEMPLATES retirée (lot v190). Elle racontait la même chose que la section
          « Fait pour votre métier », deux écrans plus bas : les mêmes six métiers,
          la même promesse. Et elle les montrait en FAUSSES pages — des barres
          grises imitant une mise en page, ce qui se lit comme « on n'avait pas de
          vraies captures ».

          Le lien « Modèles » de la navigation pointe désormais vers /examples, qui
          est une vraie page de modèles avec, pour chacun, une page de démonstration
          réelle. Le composant est conservé, non rendu, comme les autres sections
          mises de côté. L'accueil perd ~1 950 px sur téléphone. */}

      {/* BuilderSection retiree (declutter accueil) — composant conserve, non rendu. */}

      {/* StoryFlow retiree (declutter accueil) — composant conserve, non rendu. */}

      {/* QR STUDIO LIVE — démo interactive (vrai QR généré en local, aperçu en direct) */}
      <QRStudioLive />

      {/* QR DYNAMIQUE — fusionné : concept déjà couvert (hero, key-points, fonctionnalités, FAQ).
          Section retirée pour réduire la redondance (Pb 10). Le composant est conservé
          dans homeSectionsRetirees.tsx, sous le nom QRDynamicSection. */}

      {/* ANALYTICS */}
      <AnalyticsSection />

      {/* PrintStudioSection retiree (declutter accueil) — composant conserve, non rendu. */}

      {/* USE CASES */}
      <UseCasesSection />

      {/* BrandProSection retiree (declutter accueil) — le "Sans branding" reste dans les tarifs. */}

      {/* ComparisonSection retiree (declutter accueil) — composant conserve, non rendu. */}

      {/* PRICING */}
      <PricingSection />

      {/* FAQ */}
      <FAQSection />

      {/* CTA FINAL */}
      <section className="cta-final-section" style={{ padding:"var(--rythme-section) var(--gouttiere)", position:"relative", zIndex:1, overflow:"hidden" }}>
        <div style={{
          maxWidth:"var(--largeur-etroite)", margin:"0 auto", textAlign:"center",
          position:"relative", zIndex:1,
        }}>

          {/* Card */}
          <div style={{
            background:"var(--surface)",
            border:"1px solid var(--line-strong)",
            borderRadius:20, padding:"36px 36px",
            position:"relative", overflow:"hidden",
          }}>
            <h2 style={{
              fontFamily: "var(--police-titre)",
              fontSize:"clamp(28px,3.4vw,44px)",
              color:"#F5F0E8", fontWeight:700,
              margin:"0 0 16px", lineHeight:1.12,
              letterSpacing: "var(--approche-titre)",
            }}>
              Mettez votre page en ligne
            </h2>

            <p style={{
              color:"var(--texte-discret)", fontSize:17,
              lineHeight:1.7, margin:"0 0 32px", maxWidth:"var(--mesure-texte)",
              marginLeft:"auto", marginRight:"auto",
            }}>
              Partez d'un modèle de votre métier, ajoutez votre carte et vos horaires, imprimez le QR.
            </p>

            <ButtonLink href="/creer" size="lg" className="cta-souple" rightIcon={<ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" className="da-ic da-ic-arrow" />}>Composer ma page</ButtonLink>

            <p style={{
              color:"var(--texte-discret)", fontSize:13,
              margin:"20px 0 0",
            }}>
              Page offerte 30 jours, sans carte bancaire
            </p>
          </div>
        </div>
      </section>

      </main>
      {/* FOOTER */}
      <footer style={{ borderTop:"1px solid var(--line)", position:"relative", zIndex:2 }} aria-label="Pied de page">
        <style>{`
          .fg { display:grid; grid-template-columns:1.6fr 1fr 1fr 1fr 1fr; gap:36px; padding:44px 48px 40px; }
          .fc-title { color:#F5F0E8; font-size:13px; font-weight:600; margin-bottom:18px; }
          .fl { display:flex; align-items:center; min-height:var(--cible-pouce); color:var(--muted); text-decoration:none; font-size:14px; line-height:1.4; transition:color 0.2s; }
          .fl:hover { color:#F5F0E8; }
          .fl:focus-visible { outline:2px solid rgba(201,168,76,0.5); outline-offset:3px; border-radius:4px; }
          .fb { padding:16px 48px 24px; border-top:1px solid rgba(255,255,255,0.05); display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
          .fsoc { display:flex; align-items:center; gap:8px; margin-top:20px; }
          .fsoc a { display:flex; align-items:center; justify-content:center; width:32px; height:32px; border-radius:9px; border:1px solid rgba(255,255,255,0.1); color:var(--texte-discret); text-decoration:none; font-size:14px; transition:all 0.2s; }
          .fsoc a:hover { border-color:rgba(255,255,255,0.3); color:#F5F0E8; background:rgba(255,255,255,0.05); }
          .fsoc a:focus-visible { outline:2px solid rgba(201,168,76,0.5); outline-offset:3px; }
          @media(max-width:1100px){ .fg{ grid-template-columns:1fr 1fr 1fr!important; gap:32px!important; } }
          @media(max-width:700px){
            /* Footer ultra compact sur mobile : 1 colonne, accordéons repliés, méta masquée */
            .fg{ grid-template-columns:1fr!important; gap:0!important; padding:16px 22px 8px!important; }
            .f-brand-desc{ display:none!important; }
            .f-brand-link{ margin-bottom:6px!important; }
            .f-brand-link span{ font-size:20px!important; }
            .fl{ font-size:13px!important; }
            .fsoc{ margin-top:8px!important; margin-bottom:4px!important; gap:6px!important; }
            .fsoc a{ width:26px!important; height:26px!important; }
            .fb{ padding:10px 22px 14px!important; flex-direction:column!important; align-items:flex-start!important; gap:6px!important; }
          }
        `}</style>

        {/* Grille 5 colonnes (marque + 4 colonnes de liens) */}
        <div className="fg">

          {/* Col 1: Brand */}
          <div>
            <Link href="/" aria-label="QRowg — Accueil" className="f-brand-link" style={{ textDecoration:"none", display:"inline-flex", alignItems:"center", minHeight: "var(--cible-pouce)", marginBottom:12 }}>
              <QrowgLogo size={24} />
            </Link>
            <p className="f-brand-desc" style={{ color:"var(--texte-discret)", fontSize:13, lineHeight:1.7, maxWidth:220, margin:0 }}>
              Des pages et des QR codes modifiables pour les commerces.
            </p>
            {/* Réseaux sociaux — retirés jusqu'à l'ouverture des comptes officiels
                (règle anti-faux : pas de liens vers des comptes inexistants). */}
          </div>

          {/* Col 2: Produit */}
          <FooterCol title="Produit">
            <Link href="/features"          className="fl">Fonctionnalités</Link>
            <Link href="/examples"          className="fl">Modèles</Link>
            <Link href="/#analytics"        className="fl">Statistiques</Link>
            <Link href="/#pricing"          className="fl">Tarifs</Link>
          </FooterCol>

          {/* Col 3: Ressources */}
          <FooterCol title="Ressources">
            <Link href="/guides"   className="fl">Guides</Link>
            <Link href="/#faq"     className="fl">FAQ</Link>
            {/* « Exemples » menait à /examples, déjà proposé plus haut sous « Modèles ». */}
            <Link href="/contact"  className="fl">Contact</Link>
          </FooterCol>

          {/* Col: QR codes par usage (maillage interne SEO) */}
          <FooterCol title="QR codes">
            <Link href="/generateur-qr-code"   className="fl">Générateur gratuit</Link>
            <Link href="/qr-code"              className="fl">Tous les usages</Link>
            <Link href="/qr-code/restaurant"   className="fl">QR code restaurant</Link>
            <Link href="/qr-code/menu"         className="fl">QR code menu</Link>
            <Link href="/qr-code/avis-google"  className="fl">QR code avis Google</Link>
            <Link href="/qr-code/wifi"         className="fl">QR code Wi-Fi</Link>
          </FooterCol>

          {/* Col 4: Légal */}
          <FooterCol title="Légal">
            <Link href="/security" className="fl">Sécurité</Link>
            <Link href="/privacy" className="fl">Confidentialité</Link>
            <Link href="/terms"   className="fl">Conditions</Link>
            <Link href="/legal"   className="fl">Mentions légales</Link>
          </FooterCol>

          {/* « Entreprise » (À propos, Roadmap, Changelog) et « Blog » étaient
              quatre « (bientôt) » : des promesses de pages qui n'existent pas,
              au même rang que les vraies. Retirés (audit UX v2, 22 nov.) ; ils
              reviendront avec leur page. */}

        </div>

        {/* Barre bas */}
        <div className="fb" role="contentinfo">
          <div style={{ display:"flex",alignItems:"center",gap:20,flexWrap:"wrap" }}>
            <p style={{ color:"var(--texte-discret)",fontSize:12,margin:0 }}>
              © {new Date().getFullYear()} QRowg. Tous droits réservés.
            </p>
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:16,flexWrap:"wrap" }}>
            {/* Un feu vert « tout fonctionne » était écrit en dur :
                vert même en panne, relié à aucune supervision. Retiré, comme le
                « v1.0.0 » qui ne correspondait à aucune version. */}
            {/* v982 : Confidentialité et Conditions sont déjà dans la colonne « Légal ». */}
          </div>
        </div>
      </footer>

      {/* Reserve d'espace en bas quand la barre CTA collante est visible (mobile) -> ne masque plus le contenu */}
      <div aria-hidden className={`m-sticky-cta-spacer${showSticky ? " show" : ""}`} />
      {/* CTA mobile collant — apparaît après le hero, masqué sur desktop (CSS .m-sticky-cta) */}
      {/* Lot v199 — la barre repliée portait `aria-hidden` mais restait dans le
          parcours du clavier : on pouvait tabuler sur un bouton invisible, que
          le lecteur d'écran n'annonce pas. `inert` fait les deux d'un coup —
          hors du parcours ET hors de l'arbre d'accessibilité — et c'est
          exactement ce qu'il veut dire : ce sous-arbre n'est pas actif. */}
      <div className={`m-sticky-cta${showSticky ? " show" : ""}`} aria-hidden={!showSticky} inert={!showSticky}>
        <ButtonLink href="/creer" fullWidth rightIcon={<ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" className="da-ic da-ic-arrow" />}>Composer ma page</ButtonLink>
      </div>
    </div>
  )
}
