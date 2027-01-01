import { typoFr } from "@/lib/typographieFr"
import { Check } from "lucide-react"
import type { Metadata } from "next"
import EnTeteSite from "@/components/EnTeteSite"
import { PiedDeSiteCourt } from "@/components/PiedDeSiteCourt"
import { phraseHebergement } from "@/lib/editeur"
import Link from "next/link"
import QrowgLogo from "@/components/QrowgLogo"
import { serializeJsonLd } from "@/lib/jsonLd"

const APP = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"
import { ogFor } from "@/lib/seoMeta"
import { REVISIONS, enFrancais } from "@/lib/datesContenu"
import { FilDAriane } from "@/components/FilDAriane"
import { Icone } from "@/components/ui/Icone"
import { ADRESSE_DE_CONTACT, LIEN_DE_CONTACT } from "@/lib/adresseDeContact"

const G = "#C9A84C", INK = "#F5F0E8", MUT = "var(--texte-discret)", BG = "#080808", BOR = "var(--line-strong)"
const URL = `${APP}/security`
const UPDATED = REVISIONS.security

// Q13 — cette description promettait « hébergement en Europe » à quelqu’un qui
// lirait, trois paragraphes plus bas sur la même page, que l’application est
// servie depuis Washington. Elle est bornée à ce que l’inventaire vérifie : les
// DONNÉES. Écrite en toutes lettres, parce que la garde SEO mesure sa longueur
// dans le fichier ; une garde voisine vérifie qu’elle dit la même chose que
// `reassuranceHebergement()` (confianceQuiSeVerifie.test.ts).
const DESC = "Comment QRowg protège vos données : connexions chiffrées, chaque compte isolé, paiements par Stripe, données hébergées dans l'UE, export et suppression."

export const metadata: Metadata = {
  title: "Sécurité et confidentialité",
  description: DESC,
  alternates: { canonical: URL },
  ...ogFor({ url: URL, title: "Sécurité et confidentialité | QRowg", description: DESC }),
}

// Contenu 100% factuel, vérifiable dans le code/l'infra. Aucune certification revendiquée.
const SECTIONS: { icon: string; h: string; points: string[] }[] = [
  { icon: "securite", h: "Connexions chiffrées", points: [
    "Tout ce qui circule entre votre téléphone ou votre ordinateur et QRowg est chiffré (HTTPS), sur toutes les pages.",
    "Les navigateurs sont tenus de toujours utiliser la connexion chiffrée, et nos pages ne peuvent pas être intégrées dans un autre site à votre insu.",
    "Les données enregistrées sont elles aussi chiffrées sur nos serveurs.",
  ] },
  { icon: "cloison", h: "Chaque compte voit seulement ses données", points: [
    "Un compte ne peut lire ni modifier que ses propres pages, QR codes et statistiques.",
    "Cette règle est appliquée par la base de données elle-même (Row Level Security) : elle tient même si l'application se trompe.",
    "Les opérations sensibles (quotas, compteurs, domaines) ne peuvent pas être déclenchées directement depuis un navigateur.",
  ] },
  { icon: "cle", h: "Mots de passe et clés", points: [
    "Vos mots de passe ne sont jamais enregistrés en clair : nous n'en gardons qu'une empreinte, impossible à relire.",
    "Il en va de même pour les mots de passe qui protègent un lien QR et pour les clés d'API.",
  ] },
  { icon: "paiement", h: "Paiements", points: [
    "Les paiements passent par Stripe, certifié PCI-DSS.",
    "QRowg ne voit et ne garde jamais votre numéro de carte bancaire.",
    "Chaque information de facturation reçue de Stripe est vérifiée avant d'être prise en compte.",
  ] },
  { icon: "base", h: "Vos données vous appartiennent", points: [
    "Vous pouvez exporter vos données et supprimer votre compte depuis votre espace.",
    phraseHebergement(),
    "Les statistiques de visite sont effacées automatiquement après la durée indiquée dans la politique de confidentialité.",
  ] },
  { icon: "securite", h: "Protection contre les abus", points: [
    "Les actions sensibles sont limitées en nombre pour empêcher les essais en rafale.",
    "Un QR ne peut mener qu'à une adresse web classique (http ou https), jamais vers un service interne.",
    "Vous pouvez protéger un lien QR par mot de passe, le mettre en pause ou lui donner une date de fin à tout moment.",
  ] },
]

export default function SecurityPage() {
  const orgLd = {
    "@context": "https://schema.org", "@type": "WebPage",
    name: "Sécurité et confidentialité — QRowg", url: URL,
    dateModified: UPDATED,
    publisher: { "@type": "Organization", name: "QRowg", url: APP },
    inLanguage: "fr",
  }
  const h2: React.CSSProperties = { color: INK, fontSize: 17, fontWeight: 700, margin: 0, display: "flex", alignItems: "flex-start", lineHeight: "20px", gap: 10 }
  const cardCss: React.CSSProperties = { background: "rgba(255,255,255,0.025)", border: `1px solid ${BOR}`, borderRadius: 18, padding: "22px 24px" }

  return (
    <div style={{ position: "relative", minHeight: "100dvh", background: BG, color: INK, fontFamily: "'DM Sans',system-ui,sans-serif", overflowX: "hidden" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(orgLd) }} />

      <EnTeteSite page="autre" reserve />

      <main id="contenu" tabIndex={-1} style={{ position: "relative", zIndex: 1, maxWidth: 820, margin: "0 auto", padding: "24px 22px 80px" }}>
        <FilDAriane marge={20} chemin={[{ libelle: "Accueil", href: "/" }, { libelle: "Sécurité" }]} />

        <section style={{ maxWidth: 680, marginBottom: 36 }}>
          <h1 style={{ fontFamily: "var(--police-titre)", color: INK, fontSize: "clamp(28px,5vw,44px)", fontWeight: 700, letterSpacing: "var(--approche-titre)", lineHeight: 1.12, margin: "12px 0 14px", textWrap: "balance" }}>Vos données, protégées et sous votre contrôle</h1>
          <p style={{ color: MUT, fontSize: "clamp(15px,2.2vw,17px)", lineHeight: 1.6, margin: 0 }}>Vous nous confiez votre image, vos liens, parfois vos paiements. Voici concrètement comment nous protégeons vos données, et celles des visiteurs de vos pages.</p>
        </section>

        <section style={{ display: "grid", gap: 14 }}>
          {SECTIONS.map((s, i) => (
            <div key={i} style={cardCss}>
              <h2 style={h2}><Icone nom={s.icon} taille={20} couleur="var(--muted)" /> {s.h}</h2>
              <ul style={{ margin: "14px 0 0", padding: 0, listStyle: "none", display: "grid", gap: 9 }}>
                {s.points.map((p, j) => (
                  <li key={j} style={{ color: "#D8D2C6", fontSize: 15, lineHeight: 1.55, paddingLeft: 22, position: "relative" }}>
                    <Check size={14} aria-hidden="true" color={G} style={{ position: "absolute", left: 0, top: 3 }} />{typoFr(p)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* Données visiteurs vs utilisateur */}
        <section style={{ ...cardCss, marginTop: 14, background: "rgba(255,255,255,0.02)" }}>
          <h2 style={h2}><Icone nom="conformite" taille={20} couleur="var(--muted)" /> RGPD et données des visiteurs</h2>
          <p style={{ color: "#D8D2C6", fontSize: 15, lineHeight: 1.6, margin: "12px 0 0" }}>
            Nous distinguons vos <strong style={{ color: INK }}>données de compte</strong> (e-mail, contenu de vos pages) des <strong style={{ color: INK }}>données des visiteurs</strong> de vos pages publiques. Les statistiques de scan reposent sur des données <strong style={{ color: INK }}>agrégées</strong> (compteurs, type d'appareil, pays), pas sur l'identité des personnes. Si vous collectez des données via un formulaire, vous en êtes responsable et devez informer vos visiteurs conformément au RGPD.
          </p>
          <p style={{ color: MUT, fontSize: 13, margin: "12px 0 0" }}>Voir aussi notre <Link href="/privacy" style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}>politique de confidentialité</Link> et nos <Link href="/terms" style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}>conditions d'utilisation</Link>.</p>
        </section>

        {/* Divulgation responsable */}
        <section style={{ ...cardCss, marginTop: 14 }}>
          <h2 style={h2}><Icone nom="annonce" taille={20} couleur="var(--muted)" /> Signaler une vulnérabilité</h2>
          <p style={{ color: "#D8D2C6", fontSize: 15, lineHeight: 1.6, margin: "12px 0 0" }}>
            {typoFr("Vous avez identifié un problème de sécurité ? Écrivez-nous à ")}<a href={LIEN_DE_CONTACT} style={{ color: INK, textDecoration: "none", fontWeight: 700 }}>{ADRESSE_DE_CONTACT}</a>. Merci de nous laisser un délai raisonnable pour corriger avant toute divulgation publique. Nous étudions chaque signalement.
          </p>
        </section>

        <p style={{ color: "var(--texte-discret)", fontSize: 12, textAlign: "center", margin: "28px 0 0" }}>{typoFr("Dernière mise à jour : ")}{enFrancais(UPDATED)}</p>
      </main>

      <PiedDeSiteCourt liens={[{ href: "/", libelle: "Accueil" }, { href: "/privacy", libelle: "Confidentialité" }, { href: "/terms", libelle: "Conditions" }, { href: "/legal", libelle: "Mentions légales" }]} />
    </div>
  )
}
