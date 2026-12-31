import type { Metadata } from "next"
import { typoFr } from "@/lib/typographieFr"
import EnTeteSite from "@/components/EnTeteSite"
import { PiedDeSiteCourt } from "@/components/PiedDeSiteCourt"
import Link from "next/link"
import QrowgLogo from "@/components/QrowgLogo"
import { serializeJsonLd } from "@/lib/jsonLd"
import { GUIDES, GUIDE_ORDER } from "./guides"
import { ogFor } from "@/lib/seoMeta"
import { Icone } from "@/components/ui/Icone"
import { ArrowRight } from "lucide-react"
import { FilDAriane } from "@/components/FilDAriane"

const APP = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"
const G = "#C9A84C", INK = "#F5F0E8", MUT = "var(--texte-discret)", BG = "#080808", BOR = "var(--line-strong)"

export const metadata: Metadata = {
  title: "Guides QR code : créer, imprimer, suivre les scans",
  description: "Guides pratiques sur les QR codes : dynamique vs statique, comment en créer un, quelle taille pour l'impression, le rendre scannable et suivre les scans.",
  alternates: { canonical: `${APP}/guides` },
  ...ogFor({ url: `${APP}/guides`, title: "Guides QR code : créer, imprimer, suivre les scans | QRowg", description: "Guides pratiques : dynamique vs statique, création, taille d'impression, scannabilité, statistiques." }),
}

// Résumé d'une carte : la première phrase du guide, ENTIÈRE (v1164 : couper à
// 150 caractères laissait « vérifiez qu'il est… » — une phrase sans fin).
function resume(t: string): string {
  const m = t.match(/^.+?[.!?](?=\s|$)/)
  return (m ? m[0] : t).trim()
}

export default function GuidesHub() {
  const items = GUIDE_ORDER.map(s => GUIDES[s]).filter(Boolean)
  const listLd = {
    "@context": "https://schema.org", "@type": "CollectionPage",
    name: "Guides QR code", url: `${APP}/guides`,
    hasPart: items.map(g => ({ "@type": "Article", headline: g.h1, url: `${APP}/guides/${g.slug}` })),
  }

  return (
    <div style={{ position: "relative", minHeight: "100dvh", background: BG, color: INK, fontFamily: "'DM Sans',system-ui,sans-serif", overflowX: "hidden" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(listLd) }} />

      <EnTeteSite page="autre" reserve />

      <main id="contenu" tabIndex={-1} style={{ position: "relative", zIndex: 1, maxWidth: 900, margin: "0 auto", padding: "18px 22px 80px" }}>
        <FilDAriane marge={18} chemin={[{ libelle: "Accueil", href: "/" }, { libelle: "Guides" }]} />

        <section style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 40px" }}>
          <h1 style={{ fontFamily: "var(--police-titre)", color: INK, fontSize: "clamp(30px,6vw,48px)", fontWeight: 700, letterSpacing: "var(--approche-titre)", lineHeight: 1.1, margin: "12px 0 16px", textWrap: "balance" }}>Tout comprendre sur les QR codes</h1>
          <p style={{ color: MUT, fontSize: "clamp(15px,2.4vw,18px)", lineHeight: 1.6, margin: "0 auto", maxWidth: 600 }}>{typoFr("Créer, imprimer et suivre un QR code : les réponses aux questions qu’on se pose vraiment.")}</p>
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>
          {items.map(g => (
            <Link key={g.slug} href={`/guides/${g.slug}`} style={{ textDecoration: "none", display: "flex", flexDirection: "column", background: "rgba(255,255,255,0.025)", border: `1px solid ${BOR}`, borderRadius: 18, padding: 22 }}>
              <p style={{ color: "var(--muted)", fontSize: 13, fontWeight: 600, margin: "0 0 10px", display: "inline-flex", alignSelf: "flex-start", alignItems: "center", gap: 6 }}><Icone nom={g.emoji} taille={13} couleur="var(--muted)" />{g.category}</p>
              <p style={{ color: INK, fontSize: 17, fontWeight: 700, margin: "0 0 8px", lineHeight: 1.25 }}>{typoFr(g.h1)}</p>
              <p style={{ color: MUT, fontSize: 14, margin: 0, lineHeight: 1.55 }}>{typoFr(resume(g.tldr))}</p>
              <p style={{ color: G, fontSize: 14, fontWeight: 700, margin: "auto 0 0", paddingTop: 12, display: "inline-flex", alignSelf: "flex-start", alignItems: "center", gap: 5 }}>Lire le guide <ArrowRight size={15} aria-hidden /></p>
            </Link>
          ))}
        </section>
      </main>

      <PiedDeSiteCourt liens={[{ href: "/", libelle: "Accueil" }, { href: "/qr-code", libelle: "QR codes par usage" }, { href: "/generateur-qr-code", libelle: "Générateur gratuit" }, { href: "/upgrade", libelle: "Tarifs" }]} />
    </div>
  )
}
