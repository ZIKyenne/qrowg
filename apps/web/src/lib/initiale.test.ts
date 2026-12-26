import { describe, it, expect } from "vitest"
import { initialeDuNom } from "./initiale"

describe("initialeDuNom — la lettre du vrai nom, pas de l'article", () => {
  it("saute les articles et les élisions", () => {
    expect(initialeDuNom("Le Bistrot Parisien")).toBe("B")
    expect(initialeDuNom("La Cave")).toBe("C")
    expect(initialeDuNom("L'Escale")).toBe("E")
    expect(initialeDuNom("The Red Fish")).toBe("R")
    expect(initialeDuNom("Café Lune")).toBe("C")
  })
  it("un nom fait d'un seul article reste lui-même ; vide = repli", () => {
    expect(initialeDuNom("Le")).toBe("L")
    expect(initialeDuNom("")).toBe("?")
    expect(initialeDuNom("   ", "Q")).toBe("Q")
    expect(initialeDuNom("« Chez Marco »")).toBe("C")
    expect(initialeDuNom("été")).toBe("É")
  })
})
