// app/api/cron/studio-reprise/route.ts
//
// Filet du Studio QRowg : reprend les préparations restées en file (instance
// arrêtée pendant `after()`), interrompues ou en échec récupérable. Mince par
// construction : la règle de reprise vit dans `lib/studio/moteur` (`reprendre`,
// joué par son banc). Le Studio reprend aussi les tâches d'un compte à
// l'ouverture de son écran — ce cron rattrape celles que personne ne regarde.

import { createAdminClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"
import { gardeCron } from "@/lib/gardeCron"
import { noterPassage } from "@/lib/journalCron"
import { envDeLaPublication, prolongerLesJetons } from "@/lib/studio/publication"
import { envDuServeur, programmesDuCalendrier, purgerAnciensFichiers, recapsGroupes, reprendre } from "@/lib/studio/moteur"

const TACHE = "cron/studio-reprise" as const
export const maxDuration = 60

export async function GET(req: NextRequest) {
  const debut = Date.now()
  const refus = await gardeCron(req, TACHE)
  if (refus) return refus
  const admin = createAdminClient()
  try {
    // v536 : le calendrier d'abord (le programme du mois suivant), puis le filet. Une panne du premier n'empêche pas le second.
    const cal = await programmesDuCalendrier(admin, new Date(), envDuServeur(), { max: 3 }).catch(() => ({ proposes: 0, prepares: 0 }))
    const n = await reprendre(admin, new Date(), envDuServeur(), { max: 15 })
    // v538 : les récapitulatifs retenus la veille partent en un message par compte (rien si STUDIO_ENVOI est éteint).
    const groupes = await recapsGroupes(admin, new Date(), envDuServeur(), { max: 10 }).catch(() => ({ envoyes: 0, remis: 0 }))
    const purges = await purgerAnciensFichiers(admin, new Date()).catch(() => 0)
    // v543 : les connexions Instagram qui approchent de leur échéance sont prolongées (rien si STUDIO_PUBLICATION est éteint).
    await prolongerLesJetons(admin, new Date(), envDeLaPublication()).catch(() => null)
    await noterPassage(admin, TACHE, n > 0 || purges > 0 || cal.proposes + cal.prepares > 0 || groupes.envoyes > 0 ? "ok" : "rien", `${n} préparation(s) reprise(s), ${purges} ancien(s) fichier(s) retiré(s), ${cal.proposes + cal.prepares} programme(s) du mois suivant, ${groupes.envoyes} récapitulatif(s) groupé(s)`, Date.now() - debut)
    return NextResponse.json({ ok: true, reprises: n })
  } catch (e: unknown) {
    await noterPassage(admin, TACHE, "erreur", e instanceof Error ? e.message.slice(0, 200) : "erreur inconnue", Date.now() - debut)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
