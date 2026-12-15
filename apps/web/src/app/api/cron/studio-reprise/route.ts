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
import { envDuServeur, purgerAnciensFichiers, reprendre } from "@/lib/studio/moteur"

const TACHE = "cron/studio-reprise" as const
export const maxDuration = 60

export async function GET(req: NextRequest) {
  const debut = Date.now()
  const refus = await gardeCron(req, TACHE)
  if (refus) return refus
  const admin = createAdminClient()
  try {
    const n = await reprendre(admin, new Date(), envDuServeur(), { max: 15 })
    const purges = await purgerAnciensFichiers(admin, new Date()).catch(() => 0)
    await noterPassage(admin, TACHE, n > 0 || purges > 0 ? "ok" : "rien", `${n} préparation(s) reprise(s), ${purges} ancien(s) fichier(s) retiré(s)`, Date.now() - debut)
    return NextResponse.json({ ok: true, reprises: n })
  } catch (e: unknown) {
    await noterPassage(admin, TACHE, "erreur", e instanceof Error ? e.message.slice(0, 200) : "erreur inconnue", Date.now() - debut)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
