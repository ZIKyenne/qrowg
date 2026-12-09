// Banc d'essai de l'éditeur d'une création du Studio. GATÉ : 404 en production.
// ?cas=confirmer (défaut) | programme | pret
import { notFound } from "next/navigation"
import { harnessAutorise } from "../../gate"
import EditeurHarness from "./EditeurHarness"

export const dynamic = "force-dynamic"

export default async function E2EStudioCreation({ searchParams }: { searchParams?: Promise<{ cas?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { cas } = (await searchParams) ?? {}
  return <EditeurHarness cas={cas ?? "confirmer"} />
}
