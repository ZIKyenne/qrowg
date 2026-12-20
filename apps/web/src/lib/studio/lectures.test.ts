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
})
