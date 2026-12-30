import { describe, it, expect } from "vitest"
import { partsArrondies } from "./partsArrondies"

describe("partsArrondies", () => {
  it("133 et 67 vues sur 200 font 67 % et 33 %, pas 67 % et 34 %", () => {
    expect(partsArrondies([133, 67])).toEqual([67, 33])
  })

  it("des lignes qui couvrent tout le total font toujours 100", () => {
    for (const cas of [[1, 1, 1], [2, 2, 2, 1], [5, 3, 1, 1, 1, 1], [999, 1], [7, 0, 0]]) {
      expect(partsArrondies(cas).reduce((t, p) => t + p, 0), cas.join(",")).toBe(100)
    }
  })

  it("un tiers chacun : le premier classé prend le point restant", () => {
    expect(partsArrondies([1, 1, 1])).toEqual([34, 33, 33])
  })

  it("un extrait du total fait l'arrondi de sa propre somme", () => {
    // 50 et 30 sur 200 : 25 % et 15 %, rien à redistribuer.
    expect(partsArrondies([50, 30], 200)).toEqual([25, 15])
    expect(partsArrondies([133, 33], 200)).toEqual([67, 16])
  })

  it("un total nul ne divise pas par zéro", () => {
    expect(partsArrondies([0, 0])).toEqual([0, 0])
    expect(partsArrondies([])).toEqual([])
  })
})
