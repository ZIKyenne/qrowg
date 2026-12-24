import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_QUARTIER } from "./themesQuartier"
import { EXEMPLES } from "./exemples"

// LA COLLECTION QUARTIER (v752) : Officine, Garage, Hublot, Route, Patte, Rideau, Bivouac, Guidon.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const QUARTIER = ["officine", "garage", "hublot", "route", "patte", "rideau", "bivouac", "guidon"]

describe("la collection Quartier (v752)", () => {
  it("cent cinquante-deux styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_QUARTIER.map(t => t.id)).toEqual(QUARTIER)
    expect(THEMES.map(t => t.id).slice(144, 152)).toEqual(QUARTIER)
    expect(THEMES.length).toBeGreaterThanOrEqual(152)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of QUARTIER) {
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
    expect(premier("Pharmacie du Centre")).toBe("officine")
    expect(premier("Garage Dupuis")).toBe("garage")
    expect(premier("Laverie des Lilas")).toBe("hublot")
    expect(premier("Auto-école Martin")).toBe("route")
    expect(premier("Clinique vétérinaire des Tilleuls")).toBe("patte")
    expect(premier("Théâtre de la Gaîté")).toBe("rideau")
    expect(premier("Camping Les Pins")).toBe("bivouac")
    expect(premier("Atelier Vélo Station")).toBe("guidon")
    // Les voisins gardent leur conseil.
    expect(premier("Magasin de peinture Couleurs")).toBe("echantillon")
    expect(premier("Boucherie Martin")).toBe("boucher")
    expect(premier("Bar à fléchettes Le 180")).toBe("flechettes")
    expect(premier("Karting de la Vallée")).toBe("paddock")
    expect(premier("Concert au Comptoir")).toBe("billet")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["officine", "d_croix_h"], ["garage", "d_pH_r"], ["hublot", "d_bH"], ["route", "d_pan"], ["patte", "d_eH1_c"], ["rideau", "d_lam"], ["bivouac", "d_lune"], ["guidon", "d_filetH"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
