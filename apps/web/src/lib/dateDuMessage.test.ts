import { describe, expect, it } from "vitest"
import { dateDuMessage } from "./dateDuMessage"

// Midi à Paris, le 1er janvier 2027 : loin de minuit dans tous les fuseaux d'Europe.
const maintenant = new Date("2027-01-01T11:00:00Z")

describe("dateDuMessage — le jour dit comme au comptoir", () => {
  it("aujourd'hui", () => {
    expect(dateDuMessage("2027-01-01T08:05:00Z", { maintenant })).toMatch(/^Aujourd'hui à \d{1,2}\u00a0h\u00a005$/)
  })
  it("hier, même l'an dernier", () => {
    expect(dateDuMessage("2026-12-31T15:00:00Z", { maintenant })).toMatch(/^Hier à /)
  })
  it("plus tôt dans l'année : la date courte sans année", () => {
    expect(dateDuMessage("2027-06-03T10:00:00Z", { maintenant: new Date("2027-06-20T10:00:00Z") })).toMatch(/^3 juin à /)
  })
  it("une autre année : l'année est écrite, sauf sur écran étroit", () => {
    expect(dateDuMessage("2026-12-28T17:00:00Z", { maintenant })).toMatch(/^28 déc\. 2026 à /)
    expect(dateDuMessage("2026-12-28T17:00:00Z", { maintenant, annee: false })).toMatch(/^28 déc\. à /)
  })
})
