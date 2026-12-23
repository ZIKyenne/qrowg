import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_SIGNATURE } from "./themesSignature"
import { EXEMPLES } from "./exemples"

// LA COLLECTION SIGNATURE (v698) : Monogramme, Bauhaus, Riso, Velours, Béton, Aurore, Terrazzo, Ligne claire.
// Leur lisibilité, leurs contrastes, leurs photos et leur tenue sur chaque format sont éprouvés par banque.test.ts,
// plancherLisible.test.ts et prixDuMenu.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const SIGNATURE = ["monogramme", "bauhaus", "riso", "velours", "beton", "aurore", "terrazzo", "ligne-claire"]

describe("la collection Signature (v698)", () => {
  it("suit le commerce : huit styles, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_SIGNATURE.map(t => t.id)).toEqual(SIGNATURE)
    expect(THEMES.map(t => t.id).slice(80, 88)).toEqual(SIGNATURE)
    expect(THEMES.length).toBeGreaterThanOrEqual(88)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of SIGNATURE) {
      const t = themeDe(id)!
      expect(t.palette, id).toBeTruthy()
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(t.description.length, id).toBeGreaterThan(30)
      expect(EXEMPLES[id], id).toBeTruthy()
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
      // Un décor qui sait s'étendre à l'écran 16:9 entier.
      expect(t.decorEcran, id).toBe(true)
    }
  })

  it("chacun est le premier conseil d'au moins un métier, sans déplacer les voisins", () => {
    const COULEURS = { fond: "#FFFFFF", surface: "#F2F2F2", texte: "#111111", primaire: "#777777", accent: "#777777", discret: "#666666" }
    const premier = (nom: string) => stylesConseilles({ nom, couleurs: COULEURS, photo: "" }, [])[0]?.id
    expect(premier("Gala des Lumières")).toBe("monogramme")
    expect(premier("Galerie Nord")).toBe("bauhaus")
    expect(premier("Festival du Grain")).toBe("riso")
    expect(premier("Le Romantique")).toBe("velours")
    expect(premier("Skate Café")).toBe("beton")
    expect(premier("Espace bien-être Lumen")).toBe("aurore")
    expect(premier("Gelateria Bella")).toBe("terrazzo")
    expect(premier("Agence Contour")).toBe("ligne-claire")
    // Les voisins gardent leur conseil.
    expect(premier("Le Disco Palace")).toBe("disco")
    expect(premier("Studio de yoga")).toBe("tonus")
    expect(premier("Fromagerie des Halles")).toBe("fromager")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const tete = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(tete("monogramme", false)).toContain("d_mono")
    expect(tete("monogramme", true)).not.toContain("d_mono")
    expect(tete("bauhaus", true)).not.toContain("d_demi")
    expect(tete("riso", true)).not.toContain("d_trame3")
    expect(tete("beton", true)).not.toContain("d_tete")
    expect(tete("ligne-claire", true)).not.toContain("d_tete")
    expect(tete("terrazzo", true).length).toBeLessThan(tete("terrazzo", false).length)
  })
})
