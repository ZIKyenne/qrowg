import { typoFr } from "@/lib/typographieFr"
import type { Metadata } from "next"
import QrowgLogo from "@/components/QrowgLogo"
import { createAdminClient } from "@/lib/supabase/server"
import { adresseMasquee, secretDuStudio } from "@/lib/studio/confirmation"
import { adresseDuLien, lireLeLien } from "@/lib/studio/desabonnement"
import { confirmerLArret } from "./actions"

// La page qu'ouvre « Ne plus recevoir ces e-mails » dans un récapitulatif du
// Studio. L'ouvrir ne désabonne PAS (un antivirus de messagerie visite les
// liens) : il faut appuyer sur le bouton. Règle : lib/studio/desabonnement.ts.

export const metadata: Metadata = { title: "Ne plus recevoir les récapitulatifs", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const ISSUES: Record<string, { titre: string; texte: string }> = {
  fait: { titre: "C'est fait", texte: "Cette adresse ne recevra plus les récapitulatifs de ce commerce. Ses visuels restent disponibles dans son Studio. Pour les recevoir à nouveau, le commerce doit ressaisir l'adresse dans ses réglages." },
  introuvable: { titre: "Rien à arrêter", texte: "Ce lien ne correspond à aucune adresse enregistrée : elle a déjà été retirée, ou le commerce l'a changée. Vous ne recevrez rien de plus par ce lien." },
  panne: { titre: "L'arrêt n'a pas abouti", texte: "Une erreur de notre côté : rien n'a changé. Rouvrez le lien reçu par e-mail dans quelques minutes." },
}

export default async function PageArret({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const issue = typeof sp.issue === "string" ? ISSUES[sp.issue] ?? ISSUES.introuvable : null
  let corps: React.ReactNode

  if (issue) {
    corps = <Message titre={issue.titre} texte={issue.texte} />
  } else {
    const l = lireLeLien(sp)
    const e = l ? await adresseDuLien(createAdminClient(), l, secretDuStudio()).catch(() => null) : { ok: false as const }
    if (!e) corps = <Message titre={ISSUES.panne.titre} texte={ISSUES.panne.texte} />
    else if (!e.ok || !l) corps = <Message titre={ISSUES.introuvable.titre} texte={ISSUES.introuvable.texte} />
    else corps = (
      <>
        <h1 style={TITRE}>{typoFr("Ne plus recevoir ces e-mails ?")}</h1>
        <p style={TEXTE}><strong style={{ color: "var(--ink, #F8F4EC)" }}>{adresseMasquee(e.adresse)}</strong> ne recevra plus les récapitulatifs que QRowg Studio envoie pour ce commerce (visuels prêts, légendes, échéances).</p>
        <form action={confirmerLArret} style={{ marginTop: 22 }}>
          <input type="hidden" name="u" value={l.compte} />
          <input type="hidden" name="j" value={l.jeton} />
          <button type="submit" className="da-btn-primary" style={{ width: "100%", justifyContent: "center", minHeight: 48 }}>Ne plus les recevoir</button>
        </form>
        <p style={{ ...TEXTE, fontSize: 14, marginTop: 16 }}>{typoFr("Vous voulez les garder ? Fermez simplement cette page.")}</p>
      </>
    )
  }

  return (
    <div style={{ minHeight: "100dvh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: "calc(24px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))" }}>
      <main style={{ width: "100%", maxWidth: 420, textAlign: "center" }}>
        <a href="/" aria-label="QRowg — accueil" style={{ display: "inline-flex", alignItems: "center", minHeight: 44, textDecoration: "none", marginBottom: 12 }}><QrowgLogo size={26} /></a>
        {corps}
      </main>
    </div>
  )
}

const TITRE: React.CSSProperties = { color: "var(--ink, #F8F4EC)", fontSize: 24, fontWeight: 700, margin: "0 0 10px", fontFamily: "var(--police-titre)" }
const TEXTE: React.CSSProperties = { color: "var(--muted, #C9C3B6)", fontSize: 15, lineHeight: 1.55, margin: 0 }

function Message({ titre, texte }: { titre: string; texte: string }) {
  return (<><h1 style={TITRE}>{titre}</h1><p style={TEXTE}>{texte}</p></>)
}
