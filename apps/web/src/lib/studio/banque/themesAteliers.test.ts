import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_ATELIERS } from "./themesAteliers"
import { EXEMPLES } from "./exemples"

// LA COLLECTION ATELIERS (v707) : Scrapbook, Néo-brut, Plaque, Lauréat, Instantané, Glitch, Bento, Relief.
// Leur lisibilité, leurs contrastes, leurs photos et leur tenue sur chaque format sont éprouvés par banque.test.ts,
// plancherLisible.test.ts et prixDuMenu.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const ATELIERS = ["scrapbook", "neobrut", "plaque", "laureat", "instantane", "glitch", "bento", "relief"]

describe("la collection Ateliers (v707)", () => {
  it("ferme la banque : cent douze styles, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_ATELIERS.map(t => t.id)).toEqual(ATELIERS)
    expect(THEMES.map(t => t.id).slice(104, 112)).toEqual(ATELIERS)
    expect(THEMES.length).toBeGreaterThanOrEqual(112)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of ATELIERS) {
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
    expect(premier("Mercerie des Arts")).toBe("scrapbook")
    expect(premier("Concept Store Rive Gauche")).toBe("neobrut")
    expect(premier("Le Bouquiniste")).toBe("plaque")
    expect(premier("Palmarès du Lycée")).toBe("laureat")
    expect(premier("Studio photo Lumière")).toBe("instantane")
    expect(premier("Rave Club 404")).toBe("glitch")
    expect(premier("Opticien Martin")).toBe("bento")
    expect(premier("Randonnée du Vercors")).toBe("relief")
    // Les voisins gardent leur conseil.
    expect(premier("Gaming Lounge")).toBe("halo")
    expect(premier("Food truck Le Rugissant")).toBe("contraste")
    expect(premier("Maison d'hôtes Les Tilleuls")).toBe("carte-postale")
    expect(premier("Fromagerie des Halles")).toBe("fromager")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const tete = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(tete("neobrut", false)).toContain("d_etincelle")
    expect(tete("neobrut", true)).not.toContain("d_etincelle")
    expect(tete("laureat", true)).not.toContain("d_medaille")
    expect(tete("instantane", true)).not.toContain("d_t2")
    expect(tete("relief", true)).not.toContain("d_ch0")
    expect(tete("glitch", true).length).toBeLessThan(tete("glitch", false).length)
  })

  it("Bento pose ses trois petites tuiles sous la grande, hors de la zone du texte", () => {
    const els = themeDe("bento")!.decor!("post", { photo: false, zone: { x: 0.14, y: 0.08, w: 0.72, h: 0.72 }, haut: 0, bas: 1 })
    const grande = els.find(e => e.id === "d_tuile")!
    for (const id of ["d_t1", "d_t2", "d_t3"]) {
      const t = els.find(e => e.id === id)!
      expect(t.y, id).toBeGreaterThan(grande.y + grande.h)
      expect(t.y + t.h, id).toBeLessThanOrEqual(1)
    }
  })
})
