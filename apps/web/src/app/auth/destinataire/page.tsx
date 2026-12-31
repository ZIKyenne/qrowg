import { typoFr } from "@/lib/typographieFr"
import type { Metadata } from "next"
import QrowgLogo from "@/components/QrowgLogo"
import { createAdminClient } from "@/lib/supabase/server"
import { adresseMasquee, destinataireEnregistre, lireLeLien, secretDuStudio, verdictDuLien } from "@/lib/studio/confirmation"
import { confirmerDestinataire } from "./actions"

// La page qu'ouvre le lien de confirmation d'une adresse de récapitulatif.
// Ouvrir la page ne confirme RIEN (un antivirus de messagerie visite les
// liens) : il faut appuyer sur le bouton, qui poste vers l'action serveur.

export const metadata: Metadata = { title: "Confirmer votre adresse", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const ISSUES: Record<string, { titre: string; texte: string }> = {
  ok: { titre: "Adresse confirmée", texte: "Vous recevrez les visuels préparés par QRowg Studio quand ce commerce publiera une fermeture, des horaires ou une soirée (s'il a choisi l'envoi automatique). Chaque message porte un lien pour ne plus les recevoir." },
  deja: { titre: "Adresse déjà confirmée", texte: "Il n'y a rien d'autre à faire : les prochains visuels vous parviendront à cette adresse." },
  expire: { titre: "Lien expiré", texte: "Ce lien était valable sept jours. Demandez au commerce de renvoyer le lien depuis les réglages de son Studio." },
  invalide: { titre: "Lien invalide", texte: "Ce lien ne correspond plus à l'adresse enregistrée (elle a peut-être changé depuis). Demandez au commerce de renvoyer le lien." },
  panne: { titre: "La confirmation n'a pas abouti", texte: "Une erreur de notre côté. Rouvrez le lien reçu par e-mail dans quelques minutes." },
}

export default async function PageDestinataire({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const issue = typeof sp.issue === "string" ? ISSUES[sp.issue] ?? ISSUES.invalide : null
  const lien = issue ? null : lireLeLien(sp)
  let corps: React.ReactNode

  if (issue) {
    corps = <Message titre={issue.titre} texte={issue.texte} />
  } else if (!lien) {
    corps = <Message titre={ISSUES.invalide.titre} texte={ISSUES.invalide.texte} />
  } else {
    const admin = createAdminClient()
    const d = await destinataireEnregistre(admin, lien.compte).catch(() => ({ adresse: null, confirmee: false }))
    const v = verdictDuLien(lien, d, new Date(), secretDuStudio())
    if (v !== "ok") corps = <Message titre={ISSUES[v].titre} texte={ISSUES[v].texte} />
    else {
      const { data: page } = await admin.from("pages").select("title").eq("user_id", lien.compte).eq("status", "published").order("created_at", { ascending: true }).limit(1).maybeSingle()
      const commerce = String(page?.title ?? "").trim() || "Un commerce"
      corps = (
        <>
          <h1 style={TITRE}>Confirmer votre adresse</h1>
          <p style={TEXTE}><strong style={{ color: "var(--ink, #F8F4EC)" }}>{commerce}</strong> souhaite envoyer à <strong style={{ color: "var(--ink, #F8F4EC)" }}>{adresseMasquee(d.adresse ?? "")}</strong> les visuels que QRowg Studio prépare pour ses annonces (fermetures, horaires, soirées).</p>
          <form action={confirmerDestinataire} style={{ marginTop: 22 }}>
            <input type="hidden" name="u" value={lien.compte} />
            <input type="hidden" name="x" value={String(lien.echeance)} />
            <input type="hidden" name="j" value={lien.jeton} />
            <button type="submit" className="da-btn-primary" style={{ width: "100%", justifyContent: "center", minHeight: 48 }}>Confirmer mon adresse</button>
          </form>
          <p style={{ ...TEXTE, fontSize: 14, marginTop: 16 }}>{typoFr("Vous ne connaissez pas ce commerce ? Fermez cette page : sans confirmation, vous ne recevrez rien.")}</p>
        </>
      )
    }
  }

  return (
    <div style={{ minHeight: "100dvh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: "calc(24px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))" }}>
      <main style={{ width: "100%", maxWidth: 420, textAlign: "center" }}>
        <a href="/" aria-label="QRowg — accueil" style={{ display: "inline-flex", textDecoration: "none", marginBottom: 18 }}><QrowgLogo size={26} /></a>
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
