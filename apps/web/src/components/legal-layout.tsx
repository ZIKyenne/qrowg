import { typoFr } from "@/lib/typographieFr"
import EnTeteSite from "@/components/EnTeteSite"
import { PiedDeSiteCourt } from "@/components/PiedDeSiteCourt"
import { FilDAriane } from "@/components/FilDAriane"
import React from "react"

// Habillage des trois pages légales (mentions, confidentialité, conditions).
//
// 31 déc. : elles avaient leur propre coquille — le mot « QRowg » en doré à la
// place du logo, un bouton « Retour », une étiquette « QRowg — Legal » (en
// anglais) au-dessus du titre et un pied de page à elles. Elles prennent
// maintenant l'en-tête, le fil d'Ariane et le pied de page de la page Sécurité :
// une seule façon d'habiller une page publique.
export function LegalLayout({ children, title, updated }: {
  children: React.ReactNode
  title: string
  updated: string
}) {
  return (
    <div style={{ background: "var(--bg)", minHeight: "100dvh", color: "var(--ink)", fontFamily: "'DM Sans',system-ui,sans-serif", overflowX: "hidden" }}>
      <style>{`
        .ls { margin-bottom:44px; }
        .ls h2 { font-size:18px; font-weight:700; color:var(--ink); margin:0 0 14px; padding-bottom:12px; border-bottom:1px solid var(--line); }
        .ls h3 { font-size:15px; font-weight:600; color:var(--ink); margin:24px 0 10px; }
        .ls p  { color:var(--texte-discret); font-size:15px; line-height:1.75; margin:0 0 12px; }
        .ls ul { color:var(--texte-discret); font-size:15px; line-height:1.75; padding-left:22px; margin:0 0 12px; }
        .ls ul li { margin-bottom:6px; }
        .ls a  { color:var(--ink); text-decoration:underline; text-decoration-color:var(--line-strong); text-underline-offset:3px; }
        .ls a:hover { text-decoration-color:var(--ink); }
        .ls strong { color:var(--ink); font-weight:600; }
      `}</style>
      <EnTeteSite page="autre" reserve />
      <main id="contenu" tabIndex={-1} style={{ maxWidth: 740, margin: "0 auto", padding: "24px 22px 80px" }}>
        <FilDAriane marge={20} chemin={[{ libelle: "Accueil", href: "/" }, { libelle: title }]} />
        <div style={{ marginBottom: 40, paddingBottom: 28, borderBottom: "1px solid var(--line)" }}>
          <h1 style={{ fontFamily: "var(--police-titre)", fontSize: "clamp(28px,5vw,44px)", fontWeight: 700, color: "var(--ink)", lineHeight: 1.12, letterSpacing: "var(--approche-titre)", margin: "12px 0 10px", textWrap: "balance" }}>{title}</h1>
          <p style={{ color: "var(--texte-discret)", fontSize: 13, margin: 0 }}>{typoFr("Dernière mise à jour : ")}{updated}</p>
        </div>
        {children}
      </main>
      <PiedDeSiteCourt liens={[{ href: "/", libelle: "Accueil" }, { href: "/privacy", libelle: "Confidentialité" }, { href: "/terms", libelle: "Conditions" }, { href: "/legal", libelle: "Mentions légales" }, { href: "/security", libelle: "Sécurité" }]} />
    </div>
  )
}
