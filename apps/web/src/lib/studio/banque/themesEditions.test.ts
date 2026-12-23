import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_EDITIONS } from "./themesEditions"
import { EXEMPLES } from "./exemples"

// LA COLLECTION ÉDITIONS (v703) : Carte postale, Memphis, Marbre, Faïence, Vitrail, Origami, Contraste, Halo.
// Leur lisibilité, leurs contrastes, leurs photos et leur tenue sur chaque format sont éprouvés par banque.test.ts,
// plancherLisible.test.ts et prixDuMenu.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const EDITIONS = ["carte-postale", "memphis", "marbre", "faience", "vitrail", "origami", "contraste", "halo"]

describe("la collection Éditions (v703)", () => {
  it("ferme la banque : cent quatre styles, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_EDITIONS.map(t => t.id)).toEqual(EDITIONS)
    expect(THEMES.map(t => t.id).slice(96, 104)).toEqual(EDITIONS)
    expect(THEMES.length).toBeGreaterThanOrEqual(104)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of EDITIONS) {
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
    expect(premier("Maison d'hôtes Les Tilleuls")).toBe("carte-postale")
    expect(premier("Le Flipper Club")).toBe("memphis")
    expect(premier("Bijouterie Lambert")).toBe("marbre")
    expect(premier("Le Petit Portugais")).toBe("faience")
    expect(premier("L'Abbaye")).toBe("vitrail")
    expect(premier("Papeterie du Canal")).toBe("origami")
    expect(premier("Food truck Le Rugissant")).toBe("contraste")
    expect(premier("Gaming Lounge")).toBe("halo")
    // Les voisins gardent leur conseil.
    expect(premier("Gala des Lumières")).toBe("monogramme")
    expect(premier("Ramen Kaito")).toBe("sceau")
    expect(premier("Gelateria Bella")).toBe("terrazzo")
    expect(premier("Fromagerie des Halles")).toBe("fromager")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const tete = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(tete("carte-postale", false)).toContain("d_timbre")
    expect(tete("carte-postale", true)).not.toContain("d_timbre")
    expect(tete("memphis", true)).not.toContain("d_vague2")
    expect(tete("marbre", true)).not.toContain("d_v4")
    expect(tete("origami", true)).not.toContain("d_p4")
    expect(tete("contraste", true)).not.toContain("d_etoile")
    expect(tete("halo", true)).not.toContain("d_halo2")
    expect(tete("faience", true).length).toBeLessThan(tete("faience", false).length)
  })
})
