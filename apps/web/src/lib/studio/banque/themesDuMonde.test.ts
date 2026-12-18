import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_DU_MONDE } from "./themesDuMonde"

// SIX STYLES DE PLUS (v555) : Trattoria, Zen, Pub, Moka, Guinguette, Zellige. Leur lisibilité, leurs
// contrastes et leur tenue sur chaque format sont éprouvés par banque.test.ts, qui parcourt toute la banque.
describe("les six styles du monde (v555)", () => {
  const MONDE = ["trattoria", "zen", "pub", "moka", "guinguette", "zellige"]
  it("ferment la banque : trente-huit styles, chacun avec sa palette, son public et un nom unique", () => {
    expect(THEMES_DU_MONDE.map(t => t.id)).toEqual(MONDE)
    expect(THEMES.map(t => t.id).slice(-6)).toEqual(MONDE)
    expect(THEMES).toHaveLength(38)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    expect(new Set(THEMES.map(t => t.id)).size).toBe(THEMES.length)
    for (const id of MONDE) {
      const t = themeDe(id)!
      expect(t.palette, id).toBeTruthy()
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(t.description.length, id).toBeGreaterThan(30)
      // Une direction nouvelle : aucun autre style n'a ce fond.
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
    }
  })
  it("chacun est le premier conseil de son métier", () => {
    const COULEURS = { fond: "#FFFFFF", surface: "#F2F2F2", texte: "#111111", primaire: "#777777", accent: "#777777", discret: "#666666" }
    const premier = (nom: string) => stylesConseilles({ nom, couleurs: COULEURS, photo: "" }, [])[0]?.id
    expect(premier("Pizzeria Da Marco")).toBe("trattoria")
    expect(premier("Sushi Kyo")).toBe("zen")
    expect(premier("The Irish Pub")).toBe("pub")
    expect(premier("Coffee shop du canal")).toBe("moka")
    expect(premier("La Guinguette du lac")).toBe("guinguette")
    expect(premier("Restaurant libanais Byblos")).toBe("zellige")
  })
  // v558 : une voix sert AUSSI hors de son aplat (les jours des horaires, les dates d'un programme, le prix d'un plat).
  // Écrite dans la couleur du fond, elle n'y tient que par un gris de rattrapage : c'est `cle.texte` qui colore l'aplat.
  it("aucune voix d'aucun style n'est écrite dans la couleur du fond", () => {
    for (const t of THEMES) for (const [role, st] of Object.entries(t.textes)) {
      if (role === "etiquette" && t.etiquette.forme === "pastille") continue // l'étiquette en pastille vit toujours sur son aplat
      expect(st.couleur, `${t.id} ${role}`).not.toBe("fond")
    }
  })
  it("un métier voisin garde son conseil d'avant", () => {
    const COULEURS = { fond: "#FFFFFF", surface: "#F2F2F2", texte: "#111111", primaire: "#777777", accent: "#777777", discret: "#666666" }
    const premier = (nom: string) => stylesConseilles({ nom, couleurs: COULEURS, photo: "" }, [])[0]?.id
    expect(premier("Bar de la gare")).toBe("ardoise")
    expect(premier("Café de la place")).toBe("editorial")
    expect(premier("Rooftop 21")).toBe("soleil")
  })
})
