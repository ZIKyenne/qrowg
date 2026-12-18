import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesTrouves } from "./recherche"
import { THEMES_DU_CALENDRIER } from "./themesDuCalendrier"

// SIX STYLES DU CALENDRIER (v567) : Carnaval, Pâques, Fanfare, Tricolore, Bavière, Primeur. Leur lisibilité,
// leurs contrastes et leur tenue sur chaque format sont éprouvés par banque.test.ts, qui parcourt toute la banque.
describe("les six styles du calendrier (v567)", () => {
  const CALENDRIER = ["carnaval", "paques", "fanfare", "tricolore", "baviere", "primeur"]
  it("ferment la banque : soixante-deux styles, chacun avec sa palette, son public et un nom unique", () => {
    expect(THEMES_DU_CALENDRIER.map(t => t.id)).toEqual(CALENDRIER)
    expect(THEMES.map(t => t.id).slice(-6)).toEqual(CALENDRIER)
    expect(THEMES).toHaveLength(62)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    expect(new Set(THEMES.map(t => t.id)).size).toBe(THEMES.length)
    for (const id of CALENDRIER) {
      const t = themeDe(id)!
      expect(t.palette, id).toBeTruthy()
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(t.description.length, id).toBeGreaterThan(30)
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
    }
  })
  it("se trouvent par le nom du rendez-vous, tel qu'on le tape", () => {
    const trouves = (mot: string) => stylesTrouves(mot, THEMES).map(t => t.id)
    expect(trouves("mardi gras")).toContain("carnaval")
    expect(trouves("pâques")).toContain("paques")
    expect(trouves("fête de la musique")).toContain("fanfare")
    expect(trouves("14 juillet")).toContain("tricolore")
    expect(trouves("oktoberfest")).toContain("baviere")
    expect(trouves("beaujolais")).toContain("primeur")
  })
  it("les bouquets du haut de Tricolore laissent leur place à la photo, les bandes restent", () => {
    const ids = (photo: boolean) => themeDe("tricolore")!.decor!("carre", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(ids(false)).toEqual(["d_bleu", "d_rouge", "d_f1", "d_f2", "d_f3", "d_f4"])
    expect(ids(true)).toEqual(["d_bleu", "d_rouge", "d_f3", "d_f4"])
  })
})
