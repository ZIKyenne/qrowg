import type { Metadata } from "next"
import { typoFr } from "@/lib/typographieFr"
import EnTeteSite from "@/components/EnTeteSite"
import { ButtonLink } from "@/components/ui/Button"
import { ArrowRight } from "lucide-react"
import { PiedDeSiteCourt } from "@/components/PiedDeSiteCourt"
import Link from "next/link"
import QrowgLogo from "@/components/QrowgLogo"
import { serializeJsonLd } from "@/lib/jsonLd"
import { VERTICALS, VERTICAL_ORDER } from "./verticals"
import { creerUrl } from "../creer/entry"
import { ogFor } from "@/lib/seoMeta"
import { Icone } from "@/components/ui/Icone"

const APP = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"
const G = "#C9A84C", INK = "#F5F0E8", MUT = "var(--texte-discret)", BG = "#080808", BOR = "var(--line-strong)"

export const metadata: Metadata = {
  title: "QR codes par usage : restaurant, menu, avis Google…",
  description: "Créez le QR code adapté à votre besoin : restaurant, menu numérique, avis Google, Wi-Fi, événement, carte de visite. Dynamique, modifiable, prêt à imprimer.",
  alternates: { canonical: `${APP}/qr-code` },
  ...ogFor({ url: `${APP}/qr-code`, title: "QR codes par usage : restaurant, menu, avis Google… | QRowg", description: "Le QR code adapté à chaque besoin : restaurant, menu, avis Google, Wi-Fi, événement, carte de visite." }),
}

/**
 * Les familles, dans l'ordre où les données les présentent. Elles ne sont pas
 * écrites ici : un usage ajouté demain apporte la sienne, et s'il n'en déclare
 * aucune, il n'apparaît dans aucun groupe — ce qui se voit.
 */
const FAMILLES = [...new Set(Object.values(VERTICALS).map(v => v.famille))]

export default function QrCodeHub() {
  const items = VERTICAL_ORDER.map(s => VERTICALS[s]).filter(Boolean)
  const listLd = {
    "@context": "https://schema.org", "@type": "CollectionPage",
    name: "QR codes par usage", url: `${APP}/qr-code`,
    hasPart: items.map(v => ({ "@type": "WebPage", name: v.eyebrow, url: `${APP}/qr-code/${v.slug}` })),
  }

  return (
    <div style={{ position: "relative", minHeight: "100dvh", background: BG, color: INK, fontFamily: "'DM Sans',system-ui,sans-serif", overflowX: "hidden" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(listLd) }} />

      <EnTeteSite page="autre" reserve />

      <main id="contenu" tabIndex={-1} style={{ position: "relative", zIndex: 1, maxWidth: 1000, margin: "0 auto", padding: "24px 22px 80px" }}>
        <section style={{ textAlign: "center", maxWidth: 700, margin: "10px auto 40px" }}>
          <h1 style={{ fontFamily: "var(--police-titre)", color: INK, fontSize: "clamp(30px,6vw,50px)", fontWeight: 700, letterSpacing: "var(--approche-titre)", lineHeight: 1.1, margin: "12px 0 16px", textWrap: "balance" }}>Le bon QR code pour chaque besoin</h1>
          <p style={{ color: MUT, fontSize: "clamp(15px,2.4vw,18px)", lineHeight: 1.6, margin: "0 auto", maxWidth: 600 }}>Quel que soit votre métier ou votre besoin, choisissez votre usage et créez un QR code dynamique, modifiable et prêt à imprimer.</p>
        </section>

        {/* Vingt-six cartes rigoureusement identiques, en une seule grille à
            plat : personne n'en lit vingt-six. On en parcourt trois et on s'en
            va. Regroupées par famille, elles deviennent un annuaire — on saute
            à la sienne. Les familles viennent des données (`verticals.ts`), pas
            d'une liste écrite ici : un usage ajouté demain trouve sa place tout
            seul, et s'il n'en a pas, il se voit. */}
        {FAMILLES.map(famille => (
          <section key={famille} style={{ marginBottom: 40 }}>
            <h2 style={{ fontFamily: "var(--police-titre)", color: INK, fontSize: 20, fontWeight: 700, margin: "0 0 14px",
              letterSpacing: "var(--approche-titre)",
            }}>{famille}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 14 }}>
              {items.filter(v => v.famille === famille).map(v => (
                <Link key={v.slug} href={`/qr-code/${v.slug}`} style={{ textDecoration: "none", display: "flex", flexDirection: "column", background: "rgba(255,255,255,0.025)", border: `1px solid ${BOR}`, borderRadius: 18, padding: "20px 18px" }}>
                  <div style={{ marginBottom: 10, color: "var(--muted)" }}><Icone nom={v.emoji} taille={26} /></div>
                  <p style={{ color: INK, fontSize: 17, fontWeight: 700, margin: "0 0 6px" }}>{v.eyebrow}</p>
                  {/* La troncature à 110 caractères coupait les vingt-six intros en
                      plein mot — elles font 138 à 207 caractères. Certaines
                      finissaient déjà par « … », d'où le « .... » visible en capture.
                      C'est la carte qui s'adapte, pas la phrase qui se casse. */}
                  <p style={{ color: MUT, fontSize: 14, margin: 0, lineHeight: 1.55 }}>{typoFr(v.intro)}</p>
                  <p style={{ color: G, fontSize: 14, fontWeight: 700, margin: "auto 0 0", paddingTop: 12, display: "inline-flex", alignItems: "center", gap: 5 }}>Créer ce QR code <ArrowRight size={15} aria-hidden /></p>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <section style={{ textAlign: "center", marginTop: 44 }}>
          <ButtonLink href={creerUrl()} className="cta-souple">Composer ma page</ButtonLink>
          <p style={{ color: MUT, fontSize: 13, margin: "10px 0 0" }}>Sans carte bancaire · Modifiable à tout moment</p>
          <p style={{ margin: "14px 0 0" }}><Link href="/generateur-qr-code" style={{ color: G, textDecoration: "none", fontSize: 14, fontWeight: 600, display: "inline-flex", alignItems: "center", minHeight: "var(--cible-pouce)" }}>Ou générez un QR code statique gratuit, sans compte</Link></p>
          <p style={{ margin: "8px 0 0" }}><Link href="/guides" style={{ color: G, textDecoration: "none", fontSize: 14, fontWeight: 600, display: "inline-flex", alignItems: "center", minHeight: "var(--cible-pouce)" }}>{typoFr("Nos guides : créer, imprimer et suivre un QR code")}</Link></p>
        </section>
      </main>

      <PiedDeSiteCourt liens={[{ href: "/", libelle: "Accueil" }, { href: "/features", libelle: "Fonctionnalités" }, { href: "/guides", libelle: "Guides" }, { href: "/examples", libelle: "Modèles" }, { href: "/upgrade", libelle: "Tarifs" }]} />
    </div>
  )
}
