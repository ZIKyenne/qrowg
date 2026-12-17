import { describe, it, expect } from "vitest"
import { accesAuStudio, studioPermis, essaiOuvert } from "./acces"
import { canStudio } from "@/lib/plans"

// v541 — étape 6 : qui a droit à quoi. Sans drapeau, RIEN ne change.
const PLANS = [null, undefined, "", "free", "starter", "pro", "business", "inconnu"]

describe("Studio — l'accès : complet, essai, aucun", () => {
  it("sans le drapeau, l'accès vaut exactement la formule (comme avant)", () => {
    for (const drapeau of [undefined, "", "0", "true", "oui"]) {
      for (const p of PLANS) {
        expect(studioPermis(p, drapeau), `${p}/${drapeau}`).toBe(canStudio(p))
        expect(accesAuStudio(p, drapeau)).toBe(canStudio(p) ? "complet" : "aucun")
      }
    }
  })

  it("avec le drapeau, toute autre formule est en essai ; Multi-sites reste complet", () => {
    for (const p of PLANS) {
      expect(accesAuStudio(p, "1")).toBe(canStudio(p) ? "complet" : "essai")
      expect(studioPermis(p, "1")).toBe(true)
    }
    expect(accesAuStudio("business", "1")).toBe("complet")
    expect(accesAuStudio("free", "1")).toBe("essai")
  })

  it("le drapeau ne s'allume que par « 1 »", () => {
    expect(essaiOuvert("1")).toBe(true)
    for (const v of [undefined, "", "0", " 1", "true"]) expect(essaiOuvert(v)).toBe(false)
  })
})
