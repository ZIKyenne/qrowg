// Banc d'essai de l'accueil du Studio : l'écran réel, des données fictives
// (fixtures.ts), aucune base. GATÉ : 404 en production. ?vide=1 : aucune création.
import { notFound } from "next/navigation"
import { harnessAutorise } from "../gate"
import StudioHarness from "./StudioHarness"

export const dynamic = "force-dynamic"

export default async function E2EStudio({ searchParams }: { searchParams?: Promise<{ vide?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { vide } = (await searchParams) ?? {}
  return <StudioHarness vide={vide === "1"} />
}
