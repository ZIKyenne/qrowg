import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_OBJETS } from "./themesObjets"

// SIX STYLES PARTIS D'UN OBJET (v561) : Ticket, Cinéma, Jardin, Calepin, Métro, Atelier. Leur lisibilité,
// leurs contrastes et leur tenue sur chaque format sont éprouvés par banque.test.ts, qui parcourt toute la banque.
describe("les six styles partis d'un objet (v561)", () => {
  const OBJETS = ["ticket", "cinema", "jardin", "calepin", "metro", "atelier"]
  it("ferment la banque : quarante-quatre styles, chacun avec sa palette, son public et un nom unique", () => {
    expect(THEMES_OBJETS.map(t => t.id)).toEqual(OBJETS)
    expect(THEMES.map(t => t.id).slice(-6)).toEqual(OBJETS)
    expect(THEMES).toHaveLength(44)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    expect(new Set(THEMES.map(t => t.id)).size).toBe(THEMES.length)
    for (const id of OBJETS) {
      const t = themeDe(id)!
      expect(t.palette, id).toBeTruthy()
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(t.description.length, id).toBeGreaterThan(30)
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
    }
  })
  it("chacun est le premier conseil d'au moins un métier, sans déplacer les voisins", () => {
    const COULEURS = { fond: "#FFFFFF", surface: "#F2F2F2", texte: "#111111", primaire: "#777777", accent: "#777777", discret: "#666666" }
    const premier = (nom: string) => stylesConseilles({ nom, couleurs: COULEURS, photo: "" }, [])[0]?.id
    expect(premier("Ciné-club du Palace")).toBe("cinema")
    expect(premier("La Table végétarienne")).toBe("jardin")
    expect(premier("L'Atelier partagé")).toBe("atelier")
    expect(premier("Friperie du centre")).toBe("ticket")
    expect(premier("La Cantine de Lucie")).toBe("calepin")
    expect(premier("Le Buffet de la gare")).toBe("metro")
    // Les voisins gardent leur conseil.
    expect(premier("Bar de la place")).toBe("ardoise")
    expect(premier("Pizzeria Da Marco")).toBe("trattoria")
    expect(premier("Bar à cocktails")).toBe("palace")
  })
})
