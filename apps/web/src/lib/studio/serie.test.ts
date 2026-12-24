import { describe, it, expect } from "vitest"
import { enSerie, faitsDeLaSuivante, faitsEnSerie, jourDeLaSemaine, phraseDeLaSerie, prochaineDeLaSerie, refusDeSerie } from "./serie"
import { faitsDeLaCopie, faitsDeLaVersion } from "./gestion"

describe("L5 — une série", () => {
  it("la suivante se prépare le lendemain de la soirée, au même jour de la semaine, jamais dans le passé", () => {
    expect(prochaineDeLaSerie("2026-12-17", "2026-12-16")).toBeNull()
    expect(prochaineDeLaSerie("2026-12-17", "2026-12-17")).toBeNull()
    expect(prochaineDeLaSerie("2026-12-17", "2026-12-18")).toBe("2026-12-24")
    // Trois semaines sans passage : le prochain jeudi à venir.
    expect(prochaineDeLaSerie("2026-12-17", "2027-01-08")).toBe("2027-01-14")
    expect(prochaineDeLaSerie("2026-12-31", "2027-01-01")).toBe("2027-01-07")
    expect(prochaineDeLaSerie("", "2026-12-18")).toBeNull()
    expect(prochaineDeLaSerie("2026-02-30", "2026-12-18")).toBeNull()
  })

  it("le drapeau se pose, se retire, et ne suit ni une copie ni un retour de version", () => {
    const f = { titre: "Quiz", date: "2026-12-17" }
    expect(enSerie(faitsEnSerie(f, true))).toBe(true)
    expect(faitsEnSerie(faitsEnSerie(f, true), false)).toEqual(f)
    expect(enSerie(faitsDeLaCopie("soiree", faitsEnSerie(f, true))!)).toBe(false)
    expect(enSerie(faitsDeLaCopie("soiree", faitsEnSerie(f, true), "2027-01-07")!)).toBe(false)
    expect(enSerie(faitsDeLaVersion("soiree", "encadree-soiree", faitsEnSerie(f, true)))).toBe(false)
  })

  it("la suivante garde les textes et le nom, perd l'annulation ou le report de l'ancienne", () => {
    const f = { titre: "Quiz", date: "2026-12-17", statut: "reportee", date_initiale: "2026-12-10", date_source: "jeudi 17", intitule: "Quiz du jeudi", serie: "hebdo" }
    expect(faitsDeLaSuivante("soiree", f, "2026-12-24")).toEqual({ titre: "Quiz", date: "2026-12-24", intitule: "Quiz du jeudi", serie: "hebdo" })
    expect(faitsDeLaSuivante("fermeture", f, "2026-12-24")).toBeNull()
  })

  it("les phrases disent le jour ; une annonce sans date est refusée en le disant", () => {
    expect(jourDeLaSemaine("2026-12-17")).toBe("jeudi")
    expect(jourDeLaSemaine("2026-12-20")).toBe("dimanche")
    expect(phraseDeLaSerie("2026-12-17", false)).toMatch(/chaque jeudi/)
    expect(phraseDeLaSerie("", true)).toMatch(/chaque semaine/)
    expect(refusDeSerie("fermeture", {})).toMatch(/datée/)
    expect(refusDeSerie("soiree", { date: "" })).toMatch(/Choisissez d'abord la date/)
    expect(refusDeSerie("soiree", { date: "2026-12-17" })).toBeNull()
  })
})
