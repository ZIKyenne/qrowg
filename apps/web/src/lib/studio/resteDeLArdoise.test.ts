import { describe, it, expect } from "vitest"
import { faitsDArdoise, resteDeLArdoise } from "./projets"
import { LIGNES_DE_MENU } from "./champs"

// M6 (décision du 23 déc.) : une ardoise plus longue que l'affiche garde ses premiers plats, et l'affiche
// dit ce qui reste à lire sur la carte, au lieu de couper en silence.
const ID = { nom: "Le Comptoir", adresse: "", instagram: "", logo: "" } as never
const plats = (n: number) => Array.from({ length: n }, (_, i) => ({ nom: `Plat ${i + 1}`, prix: `${10 + i} €` }))

describe("M6 — le reste de l'ardoise", () => {
  it("rien à dire tant que l'affiche porte tout", () => {
    expect(LIGNES_DE_MENU).toBe(6)
    expect(resteDeLArdoise(0)).toBe("")
    expect(resteDeLArdoise(6)).toBe("")
    expect(faitsDArdoise({ date: "", titre: "Ardoise", permanente: true, plats: plats(6) }, ID).message).toBe("")
  })

  it("au-delà, les six premiers plats, puis la phrase — au singulier comme au pluriel", () => {
    expect(resteDeLArdoise(7)).toBe("… et un autre plat sur la carte.")
    const f = faitsDArdoise({ date: "", titre: "Ardoise", permanente: true, plats: plats(9) }, ID)
    expect(f.p6_nom).toBe("Plat 6")
    expect(f.p7_nom).toBeUndefined()
    expect(f.message).toBe("… et 3 autres plats sur la carte.")
  })

  it("une ligne vide ne compte pas comme un plat", () => {
    const f = faitsDArdoise({ date: "", titre: "Ardoise", permanente: true, plats: [...plats(6), { nom: " ", prix: "" }] }, ID)
    expect(f.message).toBe("")
  })
})
