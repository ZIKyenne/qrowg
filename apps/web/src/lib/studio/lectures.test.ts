import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { uneLectureARate, PHRASE_LECTURE_RATEE } from "./lectures"

// UNE LECTURE RATÉE N'EST PAS UNE LISTE VIDE (v591). L'accueil du Studio écrivait `projets.data ?? []` sans regarder
// `error` : une panne passagère de la base ouvrait l'écran de premier usage à quelqu'un qui avait vingt annonces.

describe("une lecture ratée n'est pas une liste vide (v591)", () => {
  it("une seule lecture en erreur suffit ; des lectures vides mais réussies n'en sont pas", () => {
    expect(uneLectureARate({ data: [], error: null }, { data: null, error: null })).toBe(false)
    expect(uneLectureARate({ data: null, error: { message: "timeout" } })).toBe(true)
    expect(uneLectureARate({ data: [], error: null }, { data: null, error: { code: "57014" } }, { data: [], error: null })).toBe(true)
    expect(uneLectureARate()).toBe(false)
    expect(uneLectureARate(null, undefined)).toBe(false)
  })

  it("la phrase dit d'abord que rien n'est perdu, et quoi faire", () => {
    expect(PHRASE_LECTURE_RATEE).toMatch(/pas perdues/)
    expect(PHRASE_LECTURE_RATEE).toMatch(/réessayez/i)
  })

  it("l'accueil du Studio regarde l'erreur AVANT de lire la moindre liste, pour les annonces, leurs états et les réglages", () => {
    const s = readFileSync(join(process.cwd(), "apps/web/src/app/dashboard/studio/page.tsx"), "utf8")
    const garde = s.indexOf("if (uneLectureARate(projets, supports, prefs)) return <LectureDuStudioRatee />")
    expect(garde).toBeGreaterThan(0)
    for (const lecture of ["supports.data ??", "projets.data ??", "preferencesLues(prefs.data)"]) expect(s.indexOf(lecture), lecture).toBeGreaterThan(garde)
  })

  it("J5 : l'accueil lit en DEUX vagues, et seulement les fichiers des annonces montrées", () => {
    const s = readFileSync(join(process.cwd(), "apps/web/src/app/dashboard/studio/page.tsx"), "utf8")
    // Aucune lecture attendue seule : tout passe par les deux Promise.all (le filet `after` mis à part).
    expect(s.match(/await e\.(supabase|admin)\b/g) ?? []).toEqual([])
    expect(s.match(/await Promise\.all\(/g)).toHaveLength(2)
    expect(s).toMatch(/from\("studio_exports"\)[^\n]*\.in\("projet_id", idsMontres\)/)
  })
})

import { readdirSync, statSync } from "node:fs"
import { PHRASE_SANS_REPONSE } from "./lectures"

describe("une panne de réseau se dit d'une seule voix (v603)", () => {
  it("plus aucun « Réessayez. » tout seul dans le Studio : la phrase dit ce qui s'est passé", () => {
    expect(PHRASE_SANS_REPONSE).toMatch(/connexion/)
    const racine = join(process.cwd(), "apps/web/src/app/dashboard/studio")
    const fichiers = (d: string): string[] => readdirSync(d).sort().flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? fichiers(p) : /\.tsx?$/.test(n) && !/\.test\./.test(n) ? [p] : [] })
    const vus = fichiers(racine)
    expect(vus.length, "le balayage voit bien des fichiers").toBeGreaterThan(20)
    expect(vus.filter(f => readFileSync(f, "utf8").includes('"Réessayez."'))).toEqual([])
  })
})

describe("une durée déclarée partout où l'on rend des fichiers (v608)", () => {
  it("l'accueil du Studio, la page d'une annonce et la reprise planifiée déclarent leur durée", () => {
    for (const f of ["app/dashboard/studio/page.tsx", "app/dashboard/studio/[id]/page.tsx", "app/api/cron/studio-reprise/route.ts"]) {
      expect(readFileSync(join(process.cwd(), "apps/web/src", f), "utf8"), f).toMatch(/^export const maxDuration = 60$/m)
    }
  })
})
