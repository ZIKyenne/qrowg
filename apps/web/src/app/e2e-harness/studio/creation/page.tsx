// Banc d'essai de l'éditeur d'une création du Studio. GATÉ : 404 en production.
// ?essai=1 : le compte est en essai (v541 — filigrane, fichier d'imprimeur fermé).
// ?instagram=1 | refus | fait : publication directe (v543) — compte relié, refus du serveur, post déjà parti. Aucun appel.
// ?cas=confirmer (défaut) | programme | pret | alcool | perime | conflit | retiree · ?jour=AAAA-MM-JJ (défaut JOUR_DU_BANC)
import { notFound } from "next/navigation"
import { harnessAutorise } from "../../gate"
import EditeurHarness from "./EditeurHarness"
import { JOUR_DU_BANC } from "../fixtures"

export const dynamic = "force-dynamic"

export default async function E2EStudioCreation({ searchParams }: { searchParams?: Promise<{ cas?: string; jour?: string; essai?: string; instagram?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { cas, jour, essai, instagram } = (await searchParams) ?? {}
  return <EditeurHarness cas={cas ?? "confirmer"} jour={jour ?? JOUR_DU_BANC} essai={essai === "1"} instagram={instagram ?? ""} />
}
