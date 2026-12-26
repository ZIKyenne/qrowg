import type { Metadata } from "next"
import { ButtonLink } from "@/components/ui/Button"
import { PiedDeSiteCourt } from "@/components/PiedDeSiteCourt"
import Link from "next/link"
import QrowgLogo from "@/components/QrowgLogo"
import { serializeJsonLd } from "@/lib/jsonLd"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { VERTICAL_ORDER, VERTICALS } from "../qr-code/verticals"
import GeneratorClient from "./GeneratorClient"
import { creerUrl } from "../creer/entry"
import { ogFor } from "@/lib/seoMeta"
import { FilDAriane } from "@/components/FilDAriane"
import { Icone } from "@/components/ui/Icone"
import { PLANS } from "@/lib/plans"

const APP = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"
const G = "#C9A84C", INK = "#F5F0E8", MUT = "var(--texte-discret)", BG = "#080808", BOR = "rgba(201,168,76,0.18)"
const URL = `${APP}/generateur-qr-code`

export const metadata: Metadata = {
  title: "Générateur de QR code gratuit et illimité",
  description: "Créez un QR code en ligne : lien, texte, Wi-Fi, e-mail, téléphone. Couleurs, logo, export PNG et SVG haute résolution. Gratuit, illimité, sans compte.",
  alternates: { canonical: URL },
  ...ogFor({ url: URL, title: "Générateur de QR code gratuit | QRowg", description: "Créez autant de QR codes que vous voulez (lien, Wi-Fi, texte…), avec couleurs et logo. Téléchargement PNG/SVG, sans compte." }),
}

const FAQ = [
  { q: "Le générateur de QR code est-il gratuit ?", a: "Oui. Sans compte, vous créez et téléchargez vos QR codes sans filigrane, en haute résolution. Le compte permet de gérer vos codes et d'en faire des QR dynamiques." },
  // Le nombre vient de plans.ts : la gratuité illimitée (lot v283) porte sur le
  // QR STATIQUE ; le modifiable reste compté, et on le dit.
  { q: "Y a-t-il une limite au nombre de QR codes ?", a: `Non. Créez-en autant que vous voulez, sans compte et sans payer. Le compte, facultatif et gratuit lui aussi, range vos QR codes au même endroit — toujours sans limite — et ajoute ${PLANS.free.limits.dyn} QR modifiable après impression, avec le suivi des scans.` },
  { q: "Le QR code expire-t-il un jour ?", a: "Non. Un QR code statique encode directement son contenu : il fonctionne pour toujours, même sans connexion." },
  { q: "Puis-je modifier le QR code après l'avoir créé ?", a: "Un QR code statique est figé. Pour changer la destination sans réimprimer et suivre les scans, créez un compte et générez un QR code dynamique." },
  { q: "Quels formats puis-je télécharger ?", a: "PNG en haute résolution (1024 px) et SVG vectoriel — parfaits pour l'impression sur cartes, flyers, menus ou affiches." },
  { q: "Puis-je ajouter mon logo et mes couleurs ?", a: "Oui, gratuitement. Choisissez les couleurs, le style des modules, le niveau de correction et ajoutez votre logo au centre." },
]
const STEPS = [
  "Choisissez le type (lien, texte, Wi-Fi, e-mail ou téléphone) et saisissez votre contenu.",
  "Personnalisez les couleurs, le style et, si vous voulez, ajoutez votre logo.",
  "Vérifiez que le QR est bien scannable (indicateur en direct).",
  "Téléchargez-le en PNG ou SVG haute résolution, prêt à imprimer.",
]

export default async function GeneratorPage() {
  // Ouvert à tous : un visiteur anonyme peut générer ET télécharger un QR STATIQUE
  // (le rendu se fait à 100% dans le navigateur). Le compte n'est requis que pour le
  // QR dynamique, la sauvegarde dans le compte et le suivi des scans.
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  const authed = !!user

  const appLd = {
    "@context": "https://schema.org", "@type": "WebApplication", "@id": `${URL}/#tool`,
    name: "Générateur de QR code gratuit QRowg", url: URL,
    applicationCategory: "UtilitiesApplication", operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    description: "Générateur de QR code gratuit en ligne (lien, Wi-Fi, texte, e-mail, téléphone) avec couleurs, logo et export PNG/SVG.",
  }
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }
  const crumbLd = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: APP },
      { "@type": "ListItem", position: 2, name: "Générateur de QR code gratuit", item: URL },
    ],
  }
  const usages = VERTICAL_ORDER.map(s => VERTICALS[s]).filter(Boolean).slice(0, 6)
  const h2: React.CSSProperties = { fontFamily: "var(--police-titre)", color: INK, fontSize: "clamp(22px,3.2vw,30px)", fontWeight: 700, letterSpacing: "var(--approche-titre)", margin: 0, textAlign: "center" }
  const cardCss: React.CSSProperties = { background: "rgba(255,255,255,0.025)", border: `1px solid ${BOR}`, borderRadius: 18, padding: 20 }

  return (
    <div style={{ position: "relative", minHeight: "100dvh", background: BG, color: INK, fontFamily: "'DM Sans',system-ui,sans-serif", overflowX: "hidden" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(appLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(crumbLd) }} />

      <header className="qf-entete" style={{ position: "relative", zIndex: 1, maxWidth: 1080, margin: "0 auto", padding: "18px clamp(13px,4vw,22px)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <Link href="/" aria-label="QRowg — accueil" style={{ textDecoration: "none" }}><QrowgLogo size={22} /></Link>
        <div style={{ display: "flex", alignItems: "center", gap: "clamp(11px,2.6vw,14px)" }}>
          <Link href="/auth/login" style={{ color: MUT, textDecoration: "none", fontSize: "clamp(12px,3.2vw,13px)", fontWeight: 600, whiteSpace: "nowrap" }}>Connexion</Link>
          <ButtonLink href={creerUrl()} variant="secondary" size="sm">Composer ma page</ButtonLink>
        </div>
      </header>

      <main id="contenu" tabIndex={-1} style={{ position: "relative", zIndex: 1, maxWidth: 980, margin: "0 auto", padding: "18px 22px 80px" }}>
        <FilDAriane marge={18} chemin={[{ libelle: "Accueil", href: "/" }, { libelle: "Générateur de QR code gratuit" }]} />

        {/* Hero */}
        <section style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 30px" }}>
          <p style={{ color: G, fontSize: 12, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}>Gratuit · illimité · sans compte</p>
          <h1 style={{ fontFamily: "var(--police-titre)", color: INK, fontSize: "clamp(30px,6vw,50px)", fontWeight: 700, letterSpacing: "var(--approche-titre)", lineHeight: 1.1, margin: "12px 0 16px", textWrap: "balance" }}>Générateur de QR code gratuit</h1>
          <p style={{ color: MUT, fontSize: "clamp(15px,2.4vw,18px)", lineHeight: 1.6, margin: "0 auto", maxWidth: 620 }}>Créez votre QR code en ligne — lien, texte, Wi-Fi, e-mail ou téléphone. Couleurs, logo, aperçu en direct, téléchargement PNG et SVG. Gratuit et illimité, sans compte, sans filigrane.</p>
        </section>

        {/* L'outil (îlot client) */}
        <section aria-label="Générateur de QR code" style={{ marginBottom: 52 }}>
          <GeneratorClient authed={authed} />
        </section>

        {/* Comment ça marche */}
        <section style={{ marginBottom: 48 }}>
          <h2 style={{ ...h2, marginBottom: 22 }}>Comment créer un QR code gratuit</h2>
          <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12, maxWidth: 640, marginInline: "auto" }}>
            {STEPS.map((s, i) => (
              <li key={i} style={{ display: "flex", gap: 14, alignItems: "center", ...cardCss, padding: "14px 18px" }}>
                <span style={{ flexShrink: 0, width: 30, height: 30, borderRadius: 9, background: "rgba(201,168,76,0.12)", border: `1px solid ${BOR}`, color: G, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", fontVariantNumeric: "tabular-nums" }}>{i + 1}</span>
                <span style={{ color: INK, fontSize: 15 }}>{s}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Statique vs dynamique */}
        <section style={{ ...cardCss, marginBottom: 48, padding: "28px 22px", background: "radial-gradient(120% 90% at 50% 0%, rgba(201,168,76,0.1), transparent 60%), rgba(255,255,255,0.02)", border: `1px solid ${BOR}` }}>
          <h2 style={{ ...h2, marginBottom: 14 }}>QR code statique ou dynamique ?</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 14, marginTop: 18 }}>
            <div>
              <p style={{ color: INK, fontSize: 15, fontWeight: 800, margin: "0 0 8px" }}>Statique (cet outil)</p>
              <p style={{ color: MUT, fontSize: 14, margin: 0, lineHeight: 1.6 }}>Le contenu est encodé directement dans le QR. Gratuit, illimité, permanent, fonctionne hors ligne — mais la destination ne peut plus changer une fois imprimé.</p>
            </div>
            <div>
              <p style={{ color: G, fontSize: 15, fontWeight: 800, margin: "0 0 8px" }}>Dynamique (avec un compte)</p>
              <p style={{ color: MUT, fontSize: 14, margin: 0, lineHeight: 1.6 }}>Le QR pointe vers une adresse que vous pouvez <strong style={{ color: INK }}>modifier à tout moment sans réimprimer</strong>, avec le <strong style={{ color: INK }}>suivi des scans</strong>. Idéal pour un usage professionnel. Ouvrir un compte ne coûte rien, et en inclut {PLANS.free.limits.dyn}.</p>
            </div>
          </div>
          {/* Connecté : le QR modifiable est à un clic. Anonyme : PAS de lien vers le
              formulaire d'inscription (publicFunnel.test.ts — 18 arrivées, 0 compte) ;
              le parcours sans compte reste celui de la page, compte à la publication. */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginTop: 22 }}>
            {authed && <ButtonLink href="/dashboard/qr-link">Créer un QR modifiable →</ButtonLink>}
            <ButtonLink href={creerUrl()} variant={authed ? "secondary" : undefined} className="cta-souple">Composer ma page — sans compte →</ButtonLink>
          </div>
        </section>

        {/* FAQ */}
        <section style={{ marginBottom: 48 }}>
          <h2 style={{ ...h2, marginBottom: 22 }}>Questions fréquentes</h2>
          <div style={{ display: "grid", gap: 10, maxWidth: 720, marginInline: "auto" }}>
            {FAQ.map((f, i) => (
              <details key={i} style={{ ...cardCss, padding: "16px 18px" }}>
                <summary style={{ color: INK, fontSize: 15, fontWeight: 700, cursor: "pointer", listStyle: "none" }}>{f.q}</summary>
                <p style={{ color: MUT, fontSize: 14, lineHeight: 1.6, margin: "10px 0 0" }}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Maillage : usages */}
        <section>
          <p style={{ color: G, fontSize: 12, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", textAlign: "center", marginBottom: 14 }}>QR codes par usage</p>
          <p style={{ textAlign: "center", margin: "0 0 14px" }}><ButtonLink href="/generateur-qr-code-wifi" variant="secondary" size="sm" className="cta-souple" leftIcon={<Icone nom="wifi" taille={15} />}>Besoin d'un QR code Wi-Fi ? Utilisez le générateur Wi-Fi dédié →</ButtonLink></p>
          <p style={{ textAlign: "center", margin: "0 0 14px" }}><ButtonLink href="/outils/testeur-qr-code" variant="secondary" size="sm" className="cta-souple" leftIcon={<Icone nom="recherche" taille={15} />}>Avant d&apos;imprimer : testez votre QR code (contraste, marge, définition) →</ButtonLink></p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
            {usages.map(v => (
              <ButtonLink key={v.slug} href={`/qr-code/${v.slug}`} variant="ghost" size="sm"><Icone nom={v.emoji} taille={16} couleur="var(--accent)" /> {v.eyebrow}</ButtonLink>
            ))}
            <ButtonLink href="/qr-code" variant="secondary" size="sm">Tous les usages →</ButtonLink>
          </div>
        </section>
      </main>

      <PiedDeSiteCourt liens={[{ href: "/", libelle: "Accueil" }, { href: "/qr-code", libelle: "QR codes par usage" }, { href: "/guides", libelle: "Guides" }, { href: "/outils", libelle: "Outils gratuits" }, { href: "/features", libelle: "Fonctionnalités" }, { href: "/upgrade", libelle: "Tarifs" }]} />
    </div>
  )
}
