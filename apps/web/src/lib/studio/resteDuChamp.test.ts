import { describe, expect, it } from "vitest"
import { libelleDuChamp, resteDuChamp } from "./champs"

describe("C7 — un champ dit s'il est facultatif et combien il reste", () => {
  it("rien tant qu'il reste de la place ; puis le compte, au singulier comme au pluriel ; puis la limite", () => {
    expect(resteDuChamp("Soirée", 60)).toBeNull()
    expect(resteDuChamp("x".repeat(47), 60)).toBeNull()
    expect(resteDuChamp("x".repeat(48), 60)).toBe("Encore 12 signes.")
    expect(resteDuChamp("x".repeat(50), 60)).toBe("Encore 10 signes.")
    expect(resteDuChamp("x".repeat(59), 60)).toBe("Encore 1 signe.")
    expect(resteDuChamp("x".repeat(60), 60)).toBe("Limite atteinte : 60 signes.")
    expect(resteDuChamp("x".repeat(11), 12)).toBe("Encore 1 signe.")
    expect(resteDuChamp("abc", undefined)).toBeNull()
  })
  it("un emoji ou une lettre accentuée compte pour un signe", () => {
    expect(resteDuChamp("é".repeat(55), 60)).toBe("Encore 5 signes.")
  })
  it("le libellé dit « facultatif » quand il l'est", () => {
    expect(libelleDuChamp({ libelle: "Prix", facultatif: true }), "v850 : dit une fois en tête").toBe("Prix")
    expect(libelleDuChamp({ libelle: "Titre" })).toBe("Titre")
  })
})
