import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_REGIONS } from "./themesRegions"
import { EXEMPLES } from "./exemples"

// LA COLLECTION RÉGIONS (v764) : Lavande, Colombage, Pommier, Volcan, Maquis, Camargue, Beffroi, Calanque.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const REGIONS = ["lavande", "colombage", "pommier", "volcan", "maquis", "camargue", "beffroi", "calanque"]

describe("la collection Régions (v764)", () => {
  it("deux cents styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_REGIONS.map(t => t.id)).toEqual(REGIONS)
    expect(THEMES.map(t => t.id).slice(192, 200)).toEqual(REGIONS)
    expect(THEMES.length).toBeGreaterThanOrEqual(200)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of REGIONS) {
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
    expect(premier("Le Mas de Provence")).toBe("lavande")
    expect(premier("Winstub du Muensterhof, Alsace")).toBe("colombage")
    expect(premier("Ferme normande du Pays d'Auge")).toBe("pommier")
    expect(premier("Buron de l'Aubrac, truffade")).toBe("volcan")
    expect(premier("Table corse U Maquis")).toBe("maquis")
    expect(premier("Manade des Saintes-Maries")).toBe("camargue")
    expect(premier("Estaminet du Beffroi")).toBe("beffroi")
    expect(premier("Cabanon des Calanques")).toBe("calanque")
    // Les voisins gardent leur conseil.
    expect(premier("Bar à cocktails")).toBe("palace")
    expect(premier("Rooftop 21")).toBe("soleil")
    expect(premier("Le Flipper Club")).toBe("memphis")
    expect(premier("Bar des Sports")).toBe("tribune")
    expect(premier("Bar de la place")).toBe("ardoise")
    expect(premier("Concert au Comptoir")).toBe("billet")
    expect(premier("Le Bar à jeux")).toBe("arcade")
    expect(premier("Galerie Nord")).toBe("bauhaus")
    expect(premier("Crêperie Ty Breizh")).toBe("breizh")
    expect(premier("Le Shaker, mixologie")).toBe("shaker")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["lavande", "d_soleil"], ["colombage", "d_fr0"], ["pommier", "d_fl0"], ["volcan", "d_nu0"], ["maquis", "d_im0"], ["camargue", "d_soleil"], ["beffroi", "d_bq0_0"], ["calanque", "d_soleil"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
