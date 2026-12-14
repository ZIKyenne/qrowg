import { describe, it, expect } from "vitest"
import { gestesApresAbonnement, phraseAbonnementActif, formuleActivee } from "./apresAbonnement"

describe("juste après le paiement : le nom de la formule, et quoi faire", () => {
  it("la phrase nomme la formule vendue, jamais l'identifiant interne", () => {
    expect(phraseAbonnementActif("pro")).toBe("Votre formule Établissement est active.")
    expect(phraseAbonnementActif("business")).toContain("Multi-sites")
  })
  it("les gestes suivent ce que la formule ouvre VRAIMENT", () => {
    const multi = gestesApresAbonnement("business").map(g => g.href)
    expect(multi).toContain("/dashboard/team")
    expect(gestesApresAbonnement("pro").map(g => g.href)).not.toContain("/dashboard/team")
    expect(gestesApresAbonnement("free").map(g => g.href)).not.toContain("/dashboard/domains")
  })
  it("jamais plus de trois gestes", () => {
    for (const p of ["free", "starter", "pro", "business"]) expect(gestesApresAbonnement(p).length).toBeLessThanOrEqual(3)
  })
})

describe("on attend la formule achetée, pas n'importe laquelle (v511)", () => {
  it("un abonné Starter qui passe à Établissement n'est pas « actif » tant que Starter est en base", () => {
    expect(formuleActivee("starter", "pro")).toBe(false)
    expect(formuleActivee("pro", "pro")).toBe(true)
  })
  it("sans formule visée (ou inventée), toute formule payante convient ; le gratuit jamais", () => {
    expect(formuleActivee("starter", null)).toBe(true)
    expect(formuleActivee("starter", "constructor")).toBe(true)
    expect(formuleActivee("free", null)).toBe(false)
    expect(formuleActivee("free", "free")).toBe(false)
    expect(formuleActivee(null, "pro")).toBe(false)
  })
})
