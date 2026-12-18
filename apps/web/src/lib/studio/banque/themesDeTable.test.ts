import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_DE_TABLE } from "./themesDeTable"

// SIX STYLES DE TABLE (v570) : Diner, Curry, Égée, Basque, Bubble, Wax. Leur lisibilité,
// leurs contrastes et leur tenue sur chaque format sont éprouvés par banque.test.ts, qui parcourt toute la banque.
describe("les six styles de table (v570)", () => {
  const TABLE = ["diner", "curry", "egee", "basque", "bubble", "wax"]
  it("ferment la banque : soixante-huit styles, chacun avec sa palette, son public et un nom unique", () => {
    expect(THEMES_DE_TABLE.map(t => t.id)).toEqual(TABLE)
    expect(THEMES.map(t => t.id).slice(-6)).toEqual(TABLE)
    expect(THEMES).toHaveLength(68)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    expect(new Set(THEMES.map(t => t.id)).size).toBe(THEMES.length)
    for (const id of TABLE) {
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
    expect(premier("Mel's Diner")).toBe("diner")
    expect(premier("Le Palais du curry")).toBe("curry")
    expect(premier("Restaurant indien Ganesh")).toBe("curry")
    expect(premier("Taverna Yorgos")).toBe("egee")
    expect(premier("Bar à pintxos")).toBe("basque")
    expect(premier("Bubble tea & mochis")).toBe("bubble")
    expect(premier("Le Maquis d'Abidjan")).toBe("wax")
    // Les voisins gardent leur conseil.
    expect(premier("Burger du coin")).toBe("snack")
    expect(premier("Pizzeria Da Marco")).toBe("trattoria")
    expect(premier("Glacier du centre")).toBe("dragee")
    expect(premier("Sushi Zen")).toBe("zen")
    expect(premier("Le Riad, table marocaine")).toBe("zellige")
  })
  it("les motifs du haut de Wax laissent leur place à la photo", () => {
    const ids = (photo: boolean) => themeDe("wax")!.decor!("carre", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(ids(false)).toContain("d_h1")
    expect(ids(true)).not.toContain("d_h1")
    expect(ids(true)).toContain("d_b1")
  })
})
