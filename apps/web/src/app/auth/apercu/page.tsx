import type { Metadata } from "next"
import { createAdminClient } from "@/lib/supabase/server"
import { secretDuStudio } from "@/lib/studio/confirmation"
import { qrDeConfiance } from "@/lib/studio/destination"
import { annonceARelire, etatDuLien, lireLeLienDApercu } from "@/lib/studio/apercuPartage"
import { modele, sceneDuProjet, jourEcrit } from "@/lib/studio/modeles"
import { formatsDansLOrdre } from "@/lib/studio/parcours"
import { jourDuCommerce } from "@/lib/jourDuCommerce"
import { FORMATS } from "@/lib/studio/scene"
import { titreDuProjet } from "@/lib/studio/titres"
import { signaler } from "@/lib/studio/socle"
import type { Usage } from "@/lib/studio/changements"
import { ApercuARelire } from "./ApercuARelire"

// L10 — l'aperçu envoyé à relire (règles : lib/studio/apercuPartage.ts). Pas de session : le lien signé
// est la seule clé, pour une annonce, sept jours. La version courante, à chaque ouverture.

export const metadata: Metadata = { title: "Aperçu à relire", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function PageApercu({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const l = lireLeLienDApercu(await searchParams)
  const maintenant = Date.now()
  const etat = l ? etatDuLien(l, secretDuStudio(), maintenant) : "invalide"
  if (!l || etat === "invalide") return <Message titre="Lien d'aperçu invalide" texte="Demandez un nouveau lien à la personne qui vous l'a envoyé." />
  if (etat === "perime") return <Message titre="Ce lien a expiré" texte="Un lien d'aperçu vaut sept jours. Demandez-en un nouveau à la personne qui vous l'a envoyé." />
  try {
    const a = await annonceARelire(createAdminClient(), l.projet)
    if (!a) return <Message titre="Cet aperçu n'est plus disponible" texte="L'annonce a été supprimée, ou le Studio n'est plus inclus dans la formule de ce commerce." />
    const m = modele(a.modele_id, a.usage as Usage)
    if (!m) return <Message titre="Cet aperçu n'est plus disponible" texte="Le style de cette annonce n'existe plus." />
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"
    // Un QR ne s'affiche que s'il mène chez QRowg (comme sur l'écran de la salle).
    const faits = a.faits?.qr && !qrDeConfiance(a.faits.qr, appUrl) ? { ...a.faits, qr: "" } : a.faits
    const visuels = formatsDansLOrdre(m.formats).flatMap(f => {
      try { return [{ nom: FORMATS[f].libelle, scene: sceneDuProjet(m, f, faits, a.identite as never, (a.retouches ?? {}) as never, { aConfirmer: a.a_confirmer ?? [] }) }] } catch { return [] }
    })
    // Le jour d'expiration chez le commerçant (Europe/Paris), pas sur l'horloge UTC.
    const fin = jourDuCommerce(l.expire * 1000)
    const nom = String((a.identite as { nom?: string } | null)?.nom ?? "")
    return (
      <Cadre>
        <div style={{ maxWidth: 1140, margin: "0 auto", padding: "24px 16px 48px", display: "flex", flexDirection: "column", gap: 20 }}>
          <header style={{ display: "flex", flexDirection: "column", gap: 6, textAlign: "center" }}>
            <p style={{ margin: 0, fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase", color: "#C9A84C" }}>Aperçu à relire{nom ? ` · ${nom}` : ""}</p>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>{titreDuProjet({ usage: a.usage as Usage, faits: a.faits })}</h1>
            <p style={{ margin: 0, fontSize: 15, color: "#C9C3B6", lineHeight: 1.5 }}>Pas encore publié. Dites ce que vous en pensez à la personne qui vous l&apos;a envoyé. Ce lien est valable jusqu&apos;au {jourEcrit(fin)}.</p>
          </header>
          <ApercuARelire visuels={visuels} />
        </div>
      </Cadre>
    )
  } catch (e) {
    await signaler(undefined, "aperçu à relire", e)
    return <Message titre="L'aperçu n'a pas pu s'ouvrir" texte="Réessayez dans un instant." />
  }
}

function Cadre({ children }: { children: React.ReactNode }) {
  return <main style={{ minHeight: "100dvh", background: "#0B0B0B", color: "#F8F4EC" }}>{children}</main>
}

function Message({ titre, texte }: { titre: string; texte: string }) {
  return (
    <Cadre>
      <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, padding: 24, textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>{titre}</h1>
        <p style={{ margin: 0, fontSize: 16, color: "#C9C3B6", maxWidth: 520, lineHeight: 1.5 }}>{texte}</p>
      </div>
    </Cadre>
  )
}
