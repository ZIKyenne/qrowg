// Banc d'essai de l'écran du bar (v540) : la vraie boucle, des annonces
// fictives (fixtures.ts), aucune base. GATÉ : 404 en production.
// ?vide=1 : aucune annonce en cours. ?secondes=N : le rythme (défaut 12).
import { notFound } from "next/navigation"
import { harnessAutorise } from "../../gate"
import { CREATIONS, CREATIONS_DU_MOIS, IDENTITE } from "../fixtures"
import { modele, sceneDuProjet } from "@/lib/studio/modeles"
import type { Scene } from "@/lib/studio/scene"
import { BoucleEcran } from "@/app/auth/ecran/BoucleEcran"

export const dynamic = "force-dynamic"

export default async function E2EEcran({ searchParams }: { searchParams?: Promise<{ vide?: string; secondes?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { vide, secondes } = (await searchParams) ?? {}
  const scenes: Scene[] = []
  if (vide !== "1") {
    for (const c of [...CREATIONS_DU_MOIS, ...CREATIONS]) {
      const m = modele(c.modeleId, c.usage)
      if (!m) continue
      const format = m.formats.includes("paysage") ? "paysage" : m.formats.includes("post") ? "post" : m.formats[0]
      scenes.push(sceneDuProjet(m, format, c.faits, c.identite ?? IDENTITE, c.retouches ?? {}, { aConfirmer: [] }))
    }
  }
  return <main><BoucleEcran scenes={scenes} nom="Le Comptoir d'essai" secondes={Math.max(1, Number(secondes) || 12)} minutes={10} /></main>
}
