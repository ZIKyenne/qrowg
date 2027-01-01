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

import { dateCourte, jourCourt } from "./dateDuMessage"

describe("dateCourte / jourCourt", () => {
  it("l'année n'apparaît que pour une autre année", () => {
    expect(dateCourte("2027-03-02T10:00:00Z", new Date("2027-05-01T10:00:00Z"))).toBe("2 mars")
    expect(dateCourte("2026-11-02T10:00:00Z", maintenant)).toBe("2 nov. 2026")
  })
  it("aujourd'hui, hier, puis la date", () => {
    expect(jourCourt("2027-01-01T09:00:00Z", maintenant)).toBe("aujourd'hui")
    expect(jourCourt("2026-12-31T09:00:00Z", maintenant)).toBe("hier")
    expect(jourCourt("2026-12-02T09:00:00Z", maintenant)).toBe("2 déc. 2026")
  })
})

import { leJour } from "./dateDuMessage"

describe("leJour", () => {
  it("« aujourd'hui », « hier », sinon « le … »", () => {
    expect(leJour("2027-01-01T09:00:00Z", maintenant)).toBe("aujourd'hui")
    expect(leJour("2026-12-31T09:00:00Z", maintenant)).toBe("hier")
    expect(leJour("2026-12-02T09:00:00Z", maintenant)).toBe("le 2 déc. 2026")
  })
})
