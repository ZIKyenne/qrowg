import { typoFr } from "@/lib/typographieFr"
import type { Metadata } from "next"
import FormulaireDeSignalement from "./FormulaireDeSignalement"
import QrowgLogo from "@/components/QrowgLogo"
import { ADRESSE_DE_CONTACT, LIEN_DE_CONTACT } from "@/lib/adresseDeContact"

// « Signaler ce contenu » (vague 2, point 6). On arrive ici depuis le pied d'une
// page publique (?page=<slug>) ou d'un écran de QR (?qr=<code>). Hors index :
// cette page n'a rien à dire à un moteur de recherche.

export const metadata: Metadata = {
  title: "Signaler un contenu — QRowg",
  robots: { index: false, follow: false },
}

const REFERENCE = /^[a-z0-9][a-z0-9_-]{0,119}$/i

export default async function SignalerPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = await searchParams
  const un = (v: string | string[] | undefined) => (typeof v === "string" && REFERENCE.test(v) ? v : null)
  const page = un(p.page), qr = un(p.qr)
  const cible = page ? { cible: "page" as const, reference: page } : qr ? { cible: "qr" as const, reference: qr } : null
  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--ink)", fontFamily: "'DM Sans',system-ui,sans-serif", display: "flex", justifyContent: "center", padding: "48px 20px" }}>
      <div style={{ maxWidth: 520, width: "100%" }}>
        <a href="/" aria-label="QRowg — accueil" style={{ display: "inline-flex", alignItems: "center", minHeight: 44, textDecoration: "none", marginBottom: 16 }}><QrowgLogo size={26} /></a>
        <h1 style={{ fontFamily: "var(--police-titre)", fontSize: 26, fontWeight: 700, margin: "0 0 10px" }}>Signaler un contenu</h1>
        <p style={{ fontSize: 15, lineHeight: 1.65, color: "var(--muted)", margin: "0 0 28px" }}>
          {typoFr("Une page ou un QR code hébergé sur QRowg vous semble frauduleux, dangereux ou illicite ? Dites-le-nous : chaque signalement est examiné, et un contenu dangereux est suspendu.")}
        </p>
        {cible
          ? <FormulaireDeSignalement cible={cible.cible} reference={cible.reference} />
          : <>
              <p role="status" style={{ fontSize: 15, lineHeight: 1.65, color: "var(--ink)", margin: "0 0 20px" }}>
                {typoFr("Ce lien ne désigne aucun contenu. Utilisez le lien « Signaler » en bas de la page ou de l'écran concerné, ou écrivez à ")}<a href={LIEN_DE_CONTACT} style={{ color: "var(--ink)", textUnderlineOffset: 3 }}>{ADRESSE_DE_CONTACT}</a> en indiquant son adresse.
              </p>
              <a href="/" style={{ fontSize: 14, color: "var(--muted)", textDecoration: "underline", textUnderlineOffset: 3 }}>Revenir à l&apos;accueil de QRowg</a>
            </>}
      </div>
    </main>
  )
}
