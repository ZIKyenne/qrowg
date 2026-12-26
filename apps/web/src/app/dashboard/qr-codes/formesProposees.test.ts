import { describe, it, expect } from "vitest"
import { FORMES_DE_POINT_PROPOSEES, FORMES_DE_COIN_PROPOSEES, DOT_STYLES, CORNER_STYLE_LIST } from "./styleQr"
import { mapDotType, mapCornerSquareType, mapCornerDotType } from "./qrRender"

// v931 — Le sélecteur du QR Studio ne propose que des formes qui DESSINENT autre chose.
describe("formes proposées dans le QR Studio", () => {
  it("chaque forme de point proposée a un rendu à elle", () => {
    const rendus = FORMES_DE_POINT_PROPOSEES.map(id => mapDotType(id))
    expect(new Set(rendus).size).toBe(rendus.length)
  })
  it("chaque repère proposé a un rendu à lui (cadre + centre)", () => {
    const rendus = FORMES_DE_COIN_PROPOSEES.map(id => `${mapCornerSquareType(id)}|${mapCornerDotType(id)}`)
    expect(new Set(rendus).size).toBe(rendus.length)
  })
  it("une forme distincte du moteur n'est jamais cachée", () => {
    const distinctsPoints = new Set(DOT_STYLES.map(d => mapDotType(d.id ?? "square")))
    expect(new Set(FORMES_DE_POINT_PROPOSEES.map(id => mapDotType(id)))).toEqual(distinctsPoints)
    const distinctsCoins = new Set(CORNER_STYLE_LIST.map(c => `${mapCornerSquareType(c.id ?? "square")}|${mapCornerDotType(c.id ?? "square")}`))
    expect(new Set(FORMES_DE_COIN_PROPOSEES.map(id => `${mapCornerSquareType(id)}|${mapCornerDotType(id)}`))).toEqual(distinctsCoins)
  })
  it("les formes retirées du choix restent connues (un QR déjà réglé garde son nom)", () => {
    for (const id of ["pixel", "minimal"]) expect(DOT_STYLES.some(d => d.id === id)).toBe(true)
    for (const id of ["diamond", "minimal"]) expect(CORNER_STYLE_LIST.some(c => c.id === id)).toBe(true)
  })
})
