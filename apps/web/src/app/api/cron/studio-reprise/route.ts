// app/api/cron/studio-reprise/route.ts
//
// Filet du Studio QRowg : reprend les préparations restées en file (instance
// arrêtée pendant `after()`), interrompues ou en échec récupérable. Mince par
// construction : la règle de reprise vit dans `lib/studio/moteur` (`reprendre`,
// joué par son banc), l'ordre et le budget du passage dans
// `lib/studio/passageDuCron` (J7 : le léger d'abord, le lourd dans un budget,
// la trace toujours écrite). Le Studio reprend aussi les tâches d'un compte à
// l'ouverture de son écran — ce cron rattrape celles que personne ne regarde.

import { createAdminClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { gardeCron } from "@/lib/gardeCron"
import { noterPassage } from "@/lib/journalCron"
import { envDeLaPublication, prolongerLesJetons, purgerCopiesDePublication } from "@/lib/studio/publication"
import { envDuServeur, programmesDuCalendrier, purgerAnciensFichiers, recapsGroupes, reprendre, seriesDeLaSemaine, signaler } from "@/lib/studio/moteur"
import { passerLeCron, resumeDuPassage } from "@/lib/studio/passageDuCron"
import { purgerPhotosImportees } from "@/lib/studio/purgeDesPhotos"

const TACHE = "cron/studio-reprise" as const
export const maxDuration = 60

export async function GET(req: NextRequest) {
  const debut = Date.now()
  const refus = await gardeCron(req, TACHE)
  if (refus) return refus
  const admin = createAdminClient()
  try {
    const env = envDuServeur()
    const b = await passerLeCron({
      // v538 : les récapitulatifs retenus la veille, en un message par compte (rien si STUDIO_ENVOI est éteint).
      recaps: () => recapsGroupes(admin, new Date(), env, { max: 10 }),
      // J8 : les fichiers des versions remplacées, puis les photos importées que plus rien ne porte depuis 90 jours
      // (inerte tant que la fonction `studio_photos_utilisees` n'est pas en base).
      // J8 (v748) : et les copies gardées pour Instagram, retirées le lendemain (rien si la table n'existe pas).
      purge: async () => (await purgerAnciensFichiers(admin, new Date())) + (await purgerPhotosImportees(admin, new Date()).then(p => p.retirees, () => 0))
        + (await purgerCopiesDePublication(admin, new Date()).catch(() => 0)),
      // v543 : les connexions Instagram proches de l'échéance (rien si STUDIO_PUBLICATION est éteint).
      jetons: () => prolongerLesJetons(admin, new Date(), envDeLaPublication()),
      // L5 : la suivante d'une annonce en série, le lendemain de sa soirée.
      series: () => seriesDeLaSemaine(admin, new Date(), { max: 30 }),
      // v536 : le programme du mois suivant.
      calendrier: () => programmesDuCalendrier(admin, new Date(), env, { max: 3 }),
      reprise: jusqua => reprendre(admin, new Date(), env, { max: 15, jusqua }),
      signaler: (etape, e) => signaler(admin, `cron, ${etape}`, e),
    }, debut)
    const r = resumeDuPassage(b)
    await noterPassage(admin, TACHE, r.statut, r.detail, Date.now() - debut)
    return NextResponse.json({ ok: !b.pannes.length, reprises: b.reprises }, { status: b.pannes.length ? 500 : 200 })
  } catch (e: unknown) {
    // Chaque étape est déjà isolée (passageDuCron) : ici, ce qui entoure — l'environnement, la trace elle-même.
    await signaler(admin, "cron", e)
    await noterPassage(admin, TACHE, "erreur", e instanceof Error ? e.message.slice(0, 200) : "erreur inconnue", Date.now() - debut)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
