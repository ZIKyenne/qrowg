import { describe, expect, it } from "vitest"
import { espacesInsecables } from "./espacesInsecables"

describe("espacesInsecables", () => {
  it("colle « ? ! : ; » au mot qui précède", () => {
    expect(espacesInsecables("Est-ce que je vois les statistiques de scans ?")).toBe("Est-ce que je vois les statistiques de scans\u00a0?")
    expect(espacesInsecables("Oui ! Voici : un ; deux")).toBe("Oui\u00a0! Voici\u00a0: un\u00a0; deux")
  })
  it("ne touche ni aux adresses ni au reste", () => {
    expect(espacesInsecables("https://qrowg.com/tarifs?x=1")).toBe("https://qrowg.com/tarifs?x=1")
    expect(espacesInsecables("Sans ponctuation")).toBe("Sans ponctuation")
  })
  it("est idempotent", () => {
    const une = espacesInsecables("Puis-je ?")
    expect(espacesInsecables(une)).toBe(une)
  })
})
