import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_AVANT_GARDE } from "./themesAvantGarde"
import { EXEMPLES } from "./exemples"

// LA COLLECTION AVANT-GARDE (v700) : Art déco, Sceau, Chrome, Botanique, Lino, Constellation, Sorbet, Manifeste.
// Leur lisibilité, leurs contrastes, leurs photos et leur tenue sur chaque format sont éprouvés par banque.test.ts,
// plancherLisible.test.ts et prixDuMenu.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const AVANT_GARDE = ["art-deco", "sceau", "chrome", "botanique", "lino", "constellation", "sorbet", "manifeste"]

describe("la collection Avant-garde (v700)", () => {
  it("suit Signature : huit styles, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_AVANT_GARDE.map(t => t.id)).toEqual(AVANT_GARDE)
    expect(THEMES.map(t => t.id).slice(88, 96)).toEqual(AVANT_GARDE)
    expect(THEMES.length).toBeGreaterThanOrEqual(96)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of AVANT_GARDE) {
      const t = themeDe(id)!
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(t.description.length, id).toBeGreaterThan(30)
      expect(EXEMPLES[id], id).toBeTruthy()
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
      expect(t.decorEcran, id).toBe(true)
    }
  })

  it("chacun est le premier conseil d'au moins un métier, sans déplacer les voisins", () => {
    const COULEURS = { fond: "#FFFFFF", surface: "#F2F2F2", texte: "#111111", primaire: "#777777", accent: "#777777", discret: "#666666" }
    const premier = (nom: string) => stylesConseilles({ nom, couleurs: COULEURS, photo: "" }, [])[0]?.id
    expect(premier("Le Charleston")).toBe("art-deco")
    expect(premier("Ramen Kaito")).toBe("sceau")
    expect(premier("Onglerie Chrome")).toBe("chrome")
    expect(premier("La Serre")).toBe("botanique")
    expect(premier("Torréfacteur du Marché")).toBe("lino")
    expect(premier("Les Étoiles du Toit")).toBe("constellation")
    expect(premier("Le Bar à Sorbets")).toBe("sorbet")
    expect(premier("Association Le Quartier")).toBe("manifeste")
    // Les voisins gardent leur conseil.
    expect(premier("Gala des Lumières")).toBe("monogramme")
    expect(premier("Gelateria Bella")).toBe("terrazzo")
    expect(premier("Fromagerie des Halles")).toBe("fromager")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const tete = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(tete("art-deco", false)).toContain("d_eventail")
    expect(tete("art-deco", true)).not.toContain("d_eventail")
    expect(tete("sceau", true)).not.toContain("d_enso")
    expect(tete("chrome", true)).not.toContain("d_etinc3")
    expect(tete("botanique", true)).not.toContain("d_feuille3")
    expect(tete("sorbet", true)).not.toContain("d_bulle3")
    expect(tete("manifeste", true)).not.toContain("d_disque")
    expect(tete("constellation", true).length).toBeLessThan(tete("constellation", false).length)
  })
})
