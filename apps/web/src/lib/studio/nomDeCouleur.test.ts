import { describe, it, expect } from "vitest"
import { nomDeCouleur, nomsDesPastilles } from "./nomDeCouleur"

describe("le nom d'une couleur, pour un lecteur d'écran (I6)", () => {
  it("les familles et leurs nuances", () => {
    expect(nomDeCouleur("#C8102E")).toBe("rouge")
    expect(nomDeCouleur("#5a0010")).toBe("rouge foncé")
    expect(nomDeCouleur("#2F5D46")).toBe("vert foncé")
    expect(nomDeCouleur("#3CB371")).toBe("vert")
    expect(nomDeCouleur("#1E3A8A")).toBe("bleu foncé")
    expect(nomDeCouleur("#FFD23F")).toBe("jaune")
    expect(nomDeCouleur("#C9A84C")).toBe("jaune")
    expect(nomDeCouleur("#8a6d1e")).toBe("doré")
    expect(nomDeCouleur("#FF8C00")).toBe("orange")
    expect(nomDeCouleur("#5C3317")).toBe("brun")
    expect(nomDeCouleur("#FFD6D6")).toBe("rouge clair")
    expect(nomDeCouleur("#E75480")).toBe("rose")
    expect(nomDeCouleur("#40E0D0")).toBe("turquoise")
    expect(nomDeCouleur("#6A0DAD")).toBe("violet")
  })

  it("noir, blanc et gris ; trois chiffres ; et jamais le code lu à voix haute", () => {
    expect(nomDeCouleur("#0B0B0B")).toBe("noir")
    expect(nomDeCouleur("#fff")).toBe("blanc")
    expect(nomDeCouleur("#808080")).toBe("gris")
    expect(nomDeCouleur("#333333")).toBe("gris foncé")
    expect(nomDeCouleur("#2a2a2a")).toBe("gris foncé")
    expect(nomDeCouleur("#d9d9d9")).toBe("gris clair")
    expect(nomDeCouleur("rgb(1,2,3)")).toBe("couleur inconnue")
    for (const c of ["#C8102E", "#abc", "#000000"]) expect(nomDeCouleur(c)).not.toMatch(/#|\d/)
  })

  it("deux pastilles du même nom sont numérotées", () => {
    expect(nomsDesPastilles(["#C8102E", "#3CB371", "#D01030"])).toEqual(["rouge 1", "vert", "rouge 2"])
  })
})
