import { describe, it, expect } from "vitest"
import { SAISONS, styleDeSaison, styleDeSaisonLe } from "./saison"
import { themeDe } from "./index"
import { THEMES_DE_SAISON } from "./themesDeSaison"

describe("le style de saison (v565)", () => {
  it("chaque période nomme un style qui existe, et chaque style de saison a sa période", () => {
    for (const s of SAISONS) expect(themeDe(s.id), s.id).toBeTruthy()
    expect([...new Set(SAISONS.map(s => s.id))].sort()).toEqual(THEMES_DE_SAISON.map(t => t.id).sort())
    for (const s of SAISONS) expect(s.raison.startsWith("De saison"), s.id).toBe(true)
  })
  it("les périodes se suivent dans l'année sans se chevaucher", () => {
    const r = ([m, j]: readonly [number, number]) => m * 100 + j
    for (const s of SAISONS) expect(r(s.du), s.id).toBeLessThanOrEqual(r(s.au))
    for (let i = 1; i < SAISONS.length; i++) expect(r(SAISONS[i].du), SAISONS[i].id).toBeGreaterThan(r(SAISONS[i - 1].au))
  })
  it("le bon style, le bon jour — bornes comprises", () => {
    expect(styleDeSaison(12, 1)?.id).toBe("noel")
    expect(styleDeSaison(12, 25)?.id).toBe("noel")
    expect(styleDeSaison(12, 26)?.id).toBe("reveillon")
    expect(styleDeSaison(1, 1)?.id).toBe("reveillon")
    expect(styleDeSaison(2, 14)?.id).toBe("billetdoux")
    expect(styleDeSaison(3, 17)?.id).toBe("trefle")
    expect(styleDeSaison(7, 14)?.id).toBe("plage")
    expect(styleDeSaison(10, 31)?.id).toBe("frisson")
  })
  it("hors période, rien : la galerie garde son ordre", () => {
    for (const [m, j] of [[1, 2], [2, 15], [3, 18], [5, 1], [6, 20], [9, 1], [11, 30]] as const) expect(styleDeSaison(m, j), `${j}/${m}`).toBeNull()
  })
  it("lu sur un instant : le jour civil du commerce, pas celui de la machine", () => {
    // 25 décembre, 23 h 30 à Paris (22 h 30 UTC) : encore Noël. Une demi-heure plus tard : le réveillon.
    expect(styleDeSaisonLe(Date.UTC(2026, 11, 25, 22, 30))?.id).toBe("noel")
    expect(styleDeSaisonLe(Date.UTC(2026, 11, 25, 23, 0))?.id).toBe("reveillon")
    // Le même instant, vu d'un commerce à Montréal : encore le 25.
    expect(styleDeSaisonLe(Date.UTC(2026, 11, 25, 23, 0), "America/Toronto")?.id).toBe("noel")
    expect(styleDeSaisonLe(Date.UTC(2027, 3, 10, 12, 0))).toBeNull()
  })
})
