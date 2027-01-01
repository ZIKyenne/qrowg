import { describe, expect, it } from "vitest"
import { prochaineDate } from "./page-templates"

describe("prochaineDate — les comptes à rebours d'exemple ne sont jamais échus", () => {
  it("garde l'année en cours tant que le jour n'est pas passé", () => {
    expect(prochaineDate("06-12", "15:00", new Date(2027, 0, 1))).toBe("2027-06-12T15:00")
  })
  it("passe à l'an prochain une fois le jour passé", () => {
    expect(prochaineDate("06-12", "15:00", new Date(2027, 6, 1))).toBe("2028-06-12T15:00")
  })
  it("le soir du 31 décembre après l'heure : l'an prochain", () => {
    expect(prochaineDate("12-31", "21:00", new Date(2027, 11, 31, 22))).toBe("2028-12-31T21:00")
  })
})
