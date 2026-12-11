import { describe, it, expect } from "vitest"
import { isoDuJour, jourDepuisIso, jourDecale } from "./jours"

describe("jours du Studio : des clés de calendrier, jamais un instant", () => {
  it("refuse ce qui n'est pas un jour, 30 février et mois 13 compris", () => {
    expect(jourDepuisIso("2026-02-30")).toBeNull()
    expect(jourDepuisIso("2026-13-01")).toBeNull()
    expect(jourDepuisIso("12/12/2026")).toBeNull()
    expect(isoDuJour(jourDepuisIso("2028-02-29")!)).toBe("2028-02-29")
  })
  it("décale à travers les mois et les années", () => {
    expect(jourDecale("2027-01-02", -3)).toBe("2026-12-30")
    expect(jourDecale("2026-02-27", 2)).toBe("2026-03-01")
    expect(jourDecale("pas-un-jour", 1)).toBeNull()
  })
})
