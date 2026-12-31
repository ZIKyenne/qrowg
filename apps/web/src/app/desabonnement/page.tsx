import { typoFr } from "@/lib/typographieFr"
import type { Metadata } from "next"
import QrowgLogo from "@/components/QrowgLogo"
import { createAdminClient } from "@/lib/supabase/server"
import { abonnementDuLien, lireLeLienDeDesabonnement, nomDuRapport, type Frequence } from "@/lib/desabonnementDuRapport"
import { confirmerDesabonnement } from "./actions"

// La page qu'ouvre « Se désabonner » dans un rapport par e-mail. L'ouvrir ne
// désabonne PAS (un antivirus de messagerie visite les liens) : il faut appuyer
// sur le bouton. Règle et historique : lib/desabonnementDuRapport.ts.

export const metadata: Metadata = { title: "Se désabonner du rapport", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

const REGLAGES = "/dashboard/analytics"

const ISSUES = (f: Frequence | null): Record<string, { titre: string; texte: string }> => {
  const rapport = f ? `le rapport ${nomDuRapport(f)}` : "ce rapport"
  return {
    fait: { titre: "C'est fait", texte: `Vous ne recevrez plus ${rapport}. Vos pages et vos QR codes ne changent pas. Vous pourrez le réactiver depuis vos statistiques.` },
    deja: { titre: "Déjà désabonné", texte: `Vous ne recevez déjà plus ${rapport}. Il n'y a rien d'autre à faire.` },
    introuvable: { titre: "Lien invalide", texte: "Ce lien ne correspond à aucun rapport actif. Vous pouvez gérer vos rapports depuis vos statistiques, une fois connecté." },
    panne: { titre: "Le désabonnement n'a pas abouti", texte: "Une erreur de notre côté : rien n'a changé. Rouvrez le lien reçu par e-mail dans quelques minutes." },
  }
}

export default async function PageDesabonnement({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const freq: Frequence | null = sp.freq === "weekly" || sp.freq === "monthly" ? sp.freq : null
  const issues = ISSUES(freq)
  const issue = typeof sp.issue === "string" ? issues[sp.issue] ?? issues.introuvable : null
  let corps: React.ReactNode
  let aConfirmer = false

  if (issue) {
    corps = <Message titre={issue.titre} texte={issue.texte} />
  } else {
    const l = lireLeLienDeDesabonnement(sp)
    const v = l ? await abonnementDuLien(createAdminClient(), l).catch(() => null) : { ok: false as const, motif: "introuvable" as const }
    if (!v) corps = <Message titre={issues.panne.titre} texte={issues.panne.texte} />
    else if (!v.ok || !l) corps = <Message titre={issues.introuvable.titre} texte={issues.introuvable.texte} />
    else if (!v.actif) corps = <Message titre={issues.deja.titre} texte={issues.deja.texte} />
    else { aConfirmer = true; corps = (
      <>
        <h1 style={TITRE}>Ne plus recevoir le rapport {nomDuRapport(v.freq)}{typoFr(" ?")}</h1>
        <p style={TEXTE}>Vous ne recevrez plus le résumé {v.freq === "weekly" ? "de la semaine" : "du mois"} (visites, scans, pages les plus vues). Vos pages et vos QR codes continuent de fonctionner.</p>
        <form action={confirmerDesabonnement} style={{ marginTop: 22 }}>
          <input type="hidden" name="user" value={l.user} />
          <input type="hidden" name="freq" value={l.freq} />
          <input type="hidden" name="token" value={l.token} />
          <button type="submit" className="da-btn-primary" style={{ width: "100%", justifyContent: "center", minHeight: 48 }}>Me désabonner</button>
        </form>
        <p style={{ ...TEXTE, fontSize: 14, marginTop: 16 }}>{typoFr("Vous voulez le garder ? Fermez simplement cette page.")}</p>
      </>
    ) }
  }

  return (
    <div style={{ minHeight: "100dvh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: "calc(24px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom))" }}>
      <main style={{ width: "100%", maxWidth: 420, textAlign: "center" }}>
        <a href="/" aria-label="QRowg — accueil" style={{ display: "inline-flex", alignItems: "center", minHeight: 44, textDecoration: "none", marginBottom: 12 }}><QrowgLogo size={26} /></a>
        {corps}
        {!aConfirmer && (
          <p style={{ marginTop: 22 }}>
            <a href={REGLAGES} className="da-btn-link" style={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}>Gérer mes rapports</a>
          </p>
        )}
      </main>
    </div>
  )
}

const TITRE: React.CSSProperties = { color: "var(--ink, #F8F4EC)", fontSize: 24, fontWeight: 700, margin: "0 0 10px", fontFamily: "var(--police-titre)" }
const TEXTE: React.CSSProperties = { color: "var(--muted, #C9C3B6)", fontSize: 15, lineHeight: 1.55, margin: 0 }

function Message({ titre, texte }: { titre: string; texte: string }) {
  return (<><h1 style={TITRE}>{titre}</h1><p style={TEXTE}>{texte}</p></>)
}
