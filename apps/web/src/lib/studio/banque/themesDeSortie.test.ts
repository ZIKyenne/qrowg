import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_DE_SORTIE } from "./themesDeSortie"

// SIX STYLES DE SORTIE (v566) : Disco, Jazz, Breizh, Arcade, Barbier, Forain. Leur lisibilité,
// leurs contrastes et leur tenue sur chaque format sont éprouvés par banque.test.ts, qui parcourt toute la banque.
describe("les six styles de sortie (v566)", () => {
  const SORTIE = ["disco", "jazz", "breizh", "arcade", "barbier", "forain"]
  it("ferment la banque : cinquante-six styles, chacun avec sa palette, son public et un nom unique", () => {
    expect(THEMES_DE_SORTIE.map(t => t.id)).toEqual(SORTIE)
    expect(THEMES.map(t => t.id).slice(-6)).toEqual(SORTIE)
    expect(THEMES).toHaveLength(56)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    expect(new Set(THEMES.map(t => t.id)).size).toBe(THEMES.length)
    for (const id of SORTIE) {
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
    expect(premier("Le Disco Palace")).toBe("disco")
    expect(premier("Le Caveau du jazz")).toBe("jazz")
    expect(premier("Jazz club de la gare")).toBe("jazz")
    expect(premier("Crêperie du port")).toBe("breizh")
    expect(premier("Le Bar à jeux")).toBe("arcade")
    expect(premier("Barbier de la rue haute")).toBe("barbier")
    expect(premier("Kermesse de l'école")).toBe("forain")
    // Les voisins gardent leur conseil.
    expect(premier("Le Club")).toBe("neon")
    expect(premier("Salon de coiffure Léa")).toBe("salon")
    expect(premier("Les Huîtres du port")).toBe("mariniere")
    expect(premier("Bar de la place")).toBe("ardoise")
    expect(premier("Disquaire du centre")).toBe("vinyle")
  })
  it("les disques de Jazz laissent leur place à la photo", () => {
    const ids = (photo: boolean) => themeDe("jazz")!.decor!("carre", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(ids(false)).toContain("d_disque")
    expect(ids(true)).toEqual(["d_filet"])
  })
})
