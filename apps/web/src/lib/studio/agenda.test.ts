import { describe, it, expect } from "vitest"
import { echapperIcs, rappelIcs, replier } from "./agenda"

const base = { uid: "projet-1", titre: "Cocktails hivernaux", jour: "2026-12-11", maintenant: new Date("2026-12-09T20:15:30.123Z") }

describe("rappel d'agenda (.ics)", () => {
  it("programme l'alarme à l'heure locale du jour J, sans fuseau", () => {
    const ics = rappelIcs(base)!
    expect(ics).toContain("DTSTART:20261211T110000\r\n")
    expect(ics).not.toMatch(/DTSTART[^\r]*Z/)
    expect(ics).toContain("DTSTAMP:20261209T201530Z\r\n")
    expect(ics).toContain("BEGIN:VALARM\r\nACTION:DISPLAY\r\nTRIGGER:PT0M")
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true)
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true)
    expect(rappelIcs({ ...base, heure: "18:30" })).toContain("DTSTART:20261211T183000")
  })
  it("refuse un jour ou une heure illisible plutôt que de sonner au mauvais moment", () => {
    expect(rappelIcs({ ...base, jour: "vendredi" })).toBeNull()
    expect(rappelIcs({ ...base, jour: "" })).toBeNull()
    expect(rappelIcs({ ...base, heure: "25:00" })).toBeNull()
  })
  it("échappe le texte : un titre ne casse pas le fichier", () => {
    expect(echapperIcs("Soirée; jazz, blues\\\nrock")).toBe("Soirée\\; jazz\\, blues\\\\\\nrock")
    const ics = rappelIcs({ ...base, titre: "A;B\nEND:VCALENDAR" })!
    expect(ics.match(/^END:VCALENDAR/gm)).toHaveLength(1)
  })
  it("replie à 75 octets sans couper un caractère accentué", () => {
    const longue = "DESCRIPTION:" + "é".repeat(100)
    const pli = replier(longue)
    for (const l of pli.split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75)
    expect(pli.split("\r\n").map((l, i) => (i ? l.slice(1) : l)).join("")).toBe(longue)
    expect(replier("COURT")).toBe("COURT")
  })
  it("porte le lien de la création quand il est donné", () => {
    const ics = rappelIcs({ ...base, lien: "https://qrowg.com/dashboard/studio/projet-1" })!
    expect(ics).toContain("URL:https://qrowg.com/dashboard/studio/projet-1\r\n")
  })
})

describe("P2 — rappel de la story d'annonce", () => {
  it("son texte dit d'annoncer, pas « jour J »", () => {
    const ics = rappelIcs({ uid: "p-annonce-2026-12-16", titre: "Quiz", jour: "2026-12-16", annonce: true, maintenant: new Date("2026-12-11T10:00:00Z") })!
    expect(ics).toContain("Annoncez la soirée")
    expect(ics).not.toContain("jour J")
    expect(ics).toContain("DTSTART:20261216T110000")
  })
})
