"use client"

import { useEffect, useRef, useState } from "react"
import { Check } from "lucide-react"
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
  // 28 décembre — le visuel du héros était un QR lumineux, incliné en 3D, qui
  // pulsait, traversé d'un faisceau de scan et entouré de quatre pastilles de
  // métiers flottantes. Tout ce qui fait dire « page générée ». Il montre
  // maintenant l'objet réel : un chevalet de table imprimé, posé, immobile.
  return (
    <div className="qr-deco" aria-hidden="true"
      style={{ position: "relative", width: "100%", maxWidth: 520, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{
        width: "min(340px, 82vw)", background: "#F4EFE4", color: "#16130E", borderRadius: 14,
        padding: "30px 30px 26px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center",
        boxShadow: "0 1px 0 rgba(255,255,255,0.4) inset, 0 30px 60px rgba(0,0,0,0.45)",
      }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#6B6152" }}>Le Bistrot</p>
        <p style={{ margin: "4px 0 20px", fontFamily: "var(--police-titre)", fontSize: 26, fontWeight: 700, letterSpacing: "-0.01em" }}>Notre carte</p>
        <QRMiniSvg fg="#16130E" bg="transparent" accent="#16130E" size={180} />
        <p style={{ margin: "20px 0 0", fontSize: 14, fontWeight: 600 }}>Scannez pour voir le menu</p>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#6B6152" }}>Mis à jour chaque jour</p>
      </div>
    </div>
  )
}

// ── Section wrapper avec fade-in ──────────────────────────────────────────────
// ── Features section ──────────────────────────────────────────────────────────
import { creerUrl } from "./creer/entry"
import { useInView, QRFinder, Eyebrow, QRMiniSvg } from "./homeUi"

// Sections sous la ligne de flottaison : chargées à part, pas dans le JavaScript de
// premier affichage. L'accueil était un seul composant de 3 976 lignes — tout le
// contenu de la page, jusqu'à la FAQ, était téléchargé et analysé avant que le
// héros ne s'anime. Chacune reste rendue côté serveur : le texte est dans le HTML,
// donc lisible par les moteurs de recherche, seul son JavaScript arrive plus tard.
import { FAQ_ITEMS } from "./homeSections/faqData"
const FeaturesSection = dynamic(() => import("./homeSections/Features").then(m => m.FeaturesSection))
const TemplatesSection = dynamic(() => import("./homeSections/Templates").then(m => m.TemplatesSection))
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
        <span style={{ color: "#C9A84C", fontSize: 13, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.25s" }}>▾</span>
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
      setShowSticky(y > 620 && !nearBottom)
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
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
        @keyframes floatCard { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes qrReveal { from{opacity:0;transform:scale(0.25)} to{opacity:var(--o,1);transform:scale(1)} }
        @keyframes revealUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes sweepLight { 0%{transform:translateX(-140%) skewX(-18deg);opacity:0} 12%{opacity:0.9} 30%{opacity:0} 100%{transform:translateX(140%) skewX(-18deg);opacity:0} }
        @keyframes gradientShift { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @keyframes glowPulse { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes heroAura { 0%,100%{opacity:0.82;transform:translateX(-50%) scale(1)} 50%{opacity:1;transform:translateX(-50%) scale(1.06)} }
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
          nav { padding: 16px 24px !important; }
          .nav-links { gap: 20px !important; }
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
                  phrase qu'aucun générateur de QR ne peut écrire. */}
              Changez ce que montre votre QR&nbsp;code.
              <span style={{ display: "block", color: "var(--accent)" }}>Sans le réimprimer.</span>
            </h1>

            {/* Sous-titre — benefice d'abord, phrases courtes, tres lisible */}
            <p style={{
              color: "rgba(226,220,206,0.92)", fontSize: 17, lineHeight: 1.58,
              margin: "0 0 26px", maxWidth: "var(--mesure-texte)", fontWeight: 400,
            }}>
              Votre menu, vos horaires et vos liens sur une page. Imprimez son QR&nbsp;code une fois, modifiez la page quand vous voulez. Essayez sans compte : un compte gratuit suffit pour la mettre en ligne avec son QR.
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
              <ButtonLink href="/creer" size="lg" className="cta-souple" rightIcon={<span aria-hidden="true" className="da-ic da-ic-arrow">→</span>}>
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
                { t: "Gratuit pour commencer", href: undefined as string | undefined },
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
              Votre page en ligne en quelques minutes.
            </h2>

            <p style={{
              color:"var(--texte-discret)", fontSize:17,
              lineHeight:1.7, margin:"0 0 32px", maxWidth:"var(--mesure-texte)",
              marginLeft:"auto", marginRight:"auto",
            }}>
              Partez d'un modèle de votre métier, ajoutez votre carte et vos horaires, imprimez le QR.
            </p>

            <ButtonLink href="/creer" size="lg" className="cta-souple" rightIcon={<span aria-hidden="true" className="da-ic da-ic-arrow">→</span>}>Composer ma page</ButtonLink>

            <p style={{
              color:"var(--texte-discret)", fontSize:13,
              margin:"20px 0 0",
            }}>
              Gratuit pour commencer, sans carte bancaire
            </p>
          </div>
        </div>
      </section>

      </main>
      {/* FOOTER */}
      <footer style={{ borderTop:"1px solid rgba(201,168,76,0.1)", position:"relative", zIndex:2 }} aria-label="Pied de page">
        <style>{`
          .fg { display:grid; grid-template-columns:1.6fr 1fr 1fr 1fr 1fr; gap:36px; padding:44px 48px 40px; }
          .fc-title { color:#C9A84C; font-size:13px; font-weight:600; margin-bottom:18px; }
          .fl { display:flex; align-items:center; min-height:var(--cible-pouce); color:var(--muted); text-decoration:none; font-size:14px; line-height:1.4; transition:color 0.2s; }
          .fl:hover { color:#F5F0E8; }
          .fl:focus-visible { outline:2px solid rgba(201,168,76,0.5); outline-offset:3px; border-radius:4px; }
          .fb { padding:16px 48px 24px; border-top:1px solid rgba(255,255,255,0.05); display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
          .fsoc { display:flex; align-items:center; gap:8px; margin-top:20px; }
          .fsoc a { display:flex; align-items:center; justify-content:center; width:32px; height:32px; border-radius:9px; border:1px solid rgba(255,255,255,0.1); color:var(--texte-discret); text-decoration:none; font-size:14px; transition:all 0.2s; }
          .fsoc a:hover { border-color:rgba(201,168,76,0.4); color:#C9A84C; background:rgba(201,168,76,0.07); }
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
            {/* /dashboard/* est bloqué aux robots : un lien de pied de page vers
                l'éditeur envoyait Google dans un cul-de-sac, et un visiteur sans
                compte sur un écran de connexion. /creer est la même porte, ouverte. */}
            <Link href="/creer"             className="fl">Composer ma page</Link>
            <Link href="/#analytics"        className="fl">Statistiques</Link>
            <Link href="/#features"         className="fl">QR Codes</Link>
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
            <div style={{ display:"flex",gap:14 }}>
              {([["Confidentialité","/privacy"],["Conditions","/terms"]] as const).map(([lbl,href])=>(
                <Link key={href} href={href} style={{ color:"var(--texte-discret)",fontSize:12,textDecoration:"none",transition:"color 0.2s",display:"inline-flex",alignItems:"center",minHeight: "var(--cible-pouce)",margin:"-13px 0" }}
                  onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.color="#C9A84C"}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.color="var(--texte-discret)"}}>
                  {lbl}
                </Link>
              ))}
            </div>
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
        <ButtonLink href="/creer" fullWidth rightIcon={<span aria-hidden="true" className="da-ic da-ic-arrow">→</span>}>Composer ma page</ButtonLink>
      </div>
    </div>
  )
}
