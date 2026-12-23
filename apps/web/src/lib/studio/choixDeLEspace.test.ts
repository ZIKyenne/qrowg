import { describe, it, expect } from "vitest"
import { proprietaireDuStudio } from "./choixDeLEspace"
import type { Acces } from "./acces"

const M = (o: Record<string, Acces>) => new Map(Object.entries(o))

describe("J11 — le Studio ouvert pour un membre de plusieurs équipes : son espace d'abord", () => {
  it("son propre Studio complet passe avant celui de ses équipes", () => {
    expect(proprietaireDuStudio("moi", ["moi", "b", "a"], M({ moi: "complet", a: "complet", b: "complet" }))).toBe("moi")
  })

  it("sans Studio complet à lui, celui d'une équipe — toujours le même, quel que soit l'ordre rendu par la base", () => {
    const acces = M({ moi: "essai", a: "complet", b: "complet", c: "aucun" })
    expect(proprietaireDuStudio("moi", ["moi", "b", "a", "c"], acces)).toBe("a")
    expect(proprietaireDuStudio("moi", ["moi", "a", "c", "b"], acces)).toBe("a")
    expect(proprietaireDuStudio("moi", ["c", "b", "moi", "a"], acces)).toBe("a")
  })

  it("aucun Studio complet nulle part : le sien, essai ou rien", () => {
    expect(proprietaireDuStudio("moi", ["moi", "a"], M({ moi: "essai", a: "aucun" }))).toBe("moi")
    expect(proprietaireDuStudio("moi", ["moi"], M({ moi: "aucun" }))).toBe("moi")
  })

  it("un espace demandé n'est suivi que s'il fait partie des siens", () => {
    const acces = M({ moi: "complet", a: "complet" })
    expect(proprietaireDuStudio("moi", ["moi", "a"], acces, "a")).toBe("a")
    expect(proprietaireDuStudio("moi", ["moi", "a"], acces, "intrus")).toBe("moi")
    expect(proprietaireDuStudio("moi", ["moi", "a"], acces, null)).toBe("moi")
  })
})
