// v848 — « Description » et « Message » se ressemblaient (soirée, plat du jour) : un seul « Texte sous le titre ».
// L'ancien message n'est plus proposé à la saisie, mais reste lisible s'il porte déjà un texte (rien ne devient invisible).
import { describe, expect, it } from "vitest"
import { CHAMPS_DE } from "./champs"

describe("v848 — un seul texte sous le titre", () => {
  for (const u of ["soiree", "plat"] as const) {
    it(`${u} : « Texte sous le titre », et le message n'est plus qu'un ancien champ`, () => {
      const champs = CHAMPS_DE[u]
      expect(champs.find(c => c.id === "description")?.libelle).toBe("Texte sous le titre")
      const message = champs.find(c => c.id === "message")
      expect(message?.ancien, "gardé pour la lecture et l'enregistrement d'un texte déjà là").toBe(true)
      expect(champs.filter(c => !c.ancien).map(c => c.libelle)).not.toContain("Message")
    })
  }
  it("ailleurs, la description a son propre rôle : le message reste un champ normal", () => {
    expect(CHAMPS_DE.cocktail.find(c => c.id === "message")?.ancien).toBeUndefined()
    expect(CHAMPS_DE.cocktail.find(c => c.id === "description")?.libelle).toBe("Ce qu'il y a dedans")
  })
})
