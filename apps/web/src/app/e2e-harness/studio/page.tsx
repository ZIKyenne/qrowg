// Banc d'essai de l'accueil du Studio : l'écran réel, des données fictives
// (fixtures.ts), aucune base. GATÉ : 404 en production. ?vide=1 : aucune création.
// ?instagram=aucun | relie | expire : la carte Instagram des réglages (v543 ; ouvrir avec &onglet=identite). ?essai=1 : le compte est en essai (v541). ?demo=1 : la démonstration (formule sans Studio). ?taches=1 : des préparations après publication.
// ?pages=2 : deux commerces publiés (&page=<id> : le lien posé après une publication, cette page en tête). ?calendrier=1 : un mois aux quatre états (v535). ?jour=AAAA-MM-JJ : le jour du commerce (défaut : JOUR_DU_BANC, fixe — jamais l'horloge).
import { notFound } from "next/navigation"
import { harnessAutorise } from "../gate"
import StudioHarness from "./StudioHarness"
import { JOUR_DU_BANC } from "./fixtures"

export const dynamic = "force-dynamic"

export default async function E2EStudio({ searchParams }: { searchParams?: Promise<{ vide?: string; jour?: string; demo?: string; taches?: string; pages?: string; page?: string; calendrier?: string; essai?: string; instagram?: string }> }) {
  if (!harnessAutorise()) notFound()
  const { vide, jour, demo, taches, pages, page, calendrier, essai, instagram } = (await searchParams) ?? {}
  return <StudioHarness vide={vide === "1"} jour={jour ?? JOUR_DU_BANC} demo={demo === "1"} taches={taches === "1"} deuxPages={pages === "2"} pageSuivie={page ?? null} calendrier={calendrier === "1"} essai={essai === "1"} instagram={instagram ?? ""} />
}
