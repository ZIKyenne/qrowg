import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesTrouves } from "./recherche"
import { THEMES_DE_SAISON } from "./themesDeSaison"

// SIX STYLES DE SAISON (v564) : Noël, Réveillon, Billet doux, Trèfle, Frisson, Plage. Leur lisibilité,
// leurs contrastes et leur tenue sur chaque format sont éprouvés par banque.test.ts, qui parcourt toute la banque.
describe("les six styles de saison (v564)", () => {
  const SAISON = ["noel", "reveillon", "billetdoux", "trefle", "frisson", "plage"]
  it("ferment la banque : cinquante styles, chacun avec sa palette, son public et un nom unique", () => {
    expect(THEMES_DE_SAISON.map(t => t.id)).toEqual(SAISON)
    expect(THEMES.map(t => t.id).slice(-6)).toEqual(SAISON)
    expect(THEMES).toHaveLength(50)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    expect(new Set(THEMES.map(t => t.id)).size).toBe(THEMES.length)
    for (const id of SAISON) {
      const t = themeDe(id)!
      expect(t.palette, id).toBeTruthy()
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(t.description.length, id).toBeGreaterThan(30)
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
    }
  })
  it("se trouvent par le nom de la fête, tel qu'on le tape", () => {
    const premier = (mot: string) => stylesTrouves(mot, THEMES).map(t => t.id)
    expect(premier("noël")).toContain("noel")
    expect(premier("nouvel an")).toContain("reveillon")
    expect(premier("saint-valentin")).toContain("billetdoux")
    expect(premier("saint-patrick")).toContain("trefle")
    expect(premier("halloween")).toContain("frisson")
    expect(premier("été")).toContain("plage")
  })
  it("la lune de Frisson et le soleil de Plage laissent leur place à la photo", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("carre", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(ids("frisson", false)).toContain("d_lune")
    expect(ids("frisson", true)).not.toContain("d_lune")
    expect(ids("frisson", true)).toContain("d_f1")
    expect(ids("plage", false)).toContain("d_soleil")
    expect(ids("plage", true)).not.toContain("d_soleil")
    expect(ids("plage", true)).toContain("d_v1")
  })
})
