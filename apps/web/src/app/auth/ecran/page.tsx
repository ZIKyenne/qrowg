import type { Metadata } from "next"
import { createAdminClient } from "@/lib/supabase/server"
import { dateChezLeCommerce, FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { secretDuStudio } from "@/lib/studio/confirmation"
import { qrDeConfiance } from "@/lib/studio/destination"
import { creationsDeLEcran, lienReconnu, lireLeLien, MINUTES_ENTRE_DEUX_LECTURES, SECONDES_PAR_ANNONCE, secondesDeLEcran } from "@/lib/studio/ecran"
import { isoDuJour } from "@/lib/studio/faits"
import { modele, sceneDuProjet } from "@/lib/studio/modeles"
import { signaler } from "@/lib/studio/socle"
import type { Scene } from "@/lib/studio/scene"
import { BoucleEcran } from "./BoucleEcran"

// L'écran du bar (v540) : les annonces en cours du commerce, en boucle, plein
// écran. Pas de session : une télé n'a pas de compte. L'adresse signée est la
// seule clé, et la page ne montre que ce qui est déjà public (règle :
// lib/studio/ecran.ts). Relue à chaque ouverture, et toutes les dix minutes.

export const metadata: Metadata = { title: "Écran — annonces en cours", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function PageEcran({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const l = lireLeLien(await searchParams)
  if (!l || !lienReconnu(l, secretDuStudio())) return <Message titre="Adresse d'écran invalide" texte="Rouvrez l'adresse depuis les réglages du Studio, dans QRowg." />

  let scenes: Scene[] = []
  let nom = ""
  let panne = false
  let secondes = SECONDES_PAR_ANNONCE
  try {
    const admin = createAdminClient()
    // L11 : la durée réglée par le gérant ; sa lecture ne lève jamais (la durée par défaut).
    const [annonces, duree] = await Promise.all([creationsDeLEcran(admin, l.compte, isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT))), secondesDeLEcran(admin, l.compte)])
    secondes = duree
    if (!annonces) return <Message titre="Cet écran n'est plus disponible" texte="Le Studio n'est plus inclus dans la formule de ce commerce." />
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com"
    for (const p of annonces) {
      const m = modele(p.modele_id, p.usage)
      if (!m) continue
      nom ||= String((p.identite as { nom?: string } | null)?.nom ?? "")
      // L'écran 16:9 quand le style le dessine, sinon le post. Un QR ne s'affiche que s'il mène chez QRowg.
      const format = m.formats.includes("paysage") ? "paysage" : m.formats.includes("post") ? "post" : m.formats[0]
      const faits = p.faits?.qr && !qrDeConfiance(p.faits.qr, appUrl) ? { ...p.faits, qr: "" } : p.faits
      try { scenes.push(sceneDuProjet(m, format, faits, p.identite as never, (p.retouches ?? {}) as never, { aConfirmer: [] })) } catch { /* une annonce illisible ne vide pas l'écran */ }
    }
  } catch (e) {
    await signaler(undefined, "écran du bar", e)
    // La lecture a raté : l'écran garde ce qu'il montrait (BoucleEcran), et relira dans dix minutes.
    scenes = []
    panne = true
  }
  return <Cadre><BoucleEcran scenes={scenes} panne={panne} nom={nom} secondes={secondes} minutes={MINUTES_ENTRE_DEUX_LECTURES} /></Cadre>
}

/** La région principale de la page, une seule : la boucle comme le message s'y posent. */
function Cadre({ children }: { children: React.ReactNode }) {
  return <main style={{ minHeight: "100dvh", background: "#0B0B0B" }}>{children}</main>
}

function Message({ titre, texte }: { titre: string; texte: string }) {
  return (
    <Cadre>
      <div style={{ minHeight: "100dvh", color: "#F8F4EC", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, padding: 24, textAlign: "center" }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>{titre}</h1>
        <p style={{ margin: 0, fontSize: 16, color: "#C9C3B6", maxWidth: 520, lineHeight: 1.5 }}>{texte}</p>
      </div>
    </Cadre>
  )
}
