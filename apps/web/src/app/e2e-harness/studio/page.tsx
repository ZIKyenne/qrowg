// Banc d'essai de l'accueil du Studio : l'écran réel, des données fictives
// (fixtures.ts), aucune base. GATÉ : 404 en production. ?vide=1 : aucune création.
// ?jour=AAAA-MM-JJ : le jour du commerce (défaut : JOUR_DU_BANC, fixe — jamais l'horloge).
import { notFound } from "next/navigation"
import { harnessAutorise } from "../gate"
import StudioHarness from "./StudioHarness"
import { JOUR_DU_BANC } from "./fixtures"

export const dynamic = "force-dynamic"

export default async function E2EStudio({ searchParams }: { searchParams?: Promise<{ vide?: string; jour?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { vide, jour } = (await searchParams) ?? {}
  return <StudioHarness vide={vide === "1"} jour={jour ?? JOUR_DU_BANC} />
}
