import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_TERRAINS } from "./themesTerrains"
import { EXEMPLES } from "./exemples"

// LA COLLECTION TERRAINS (v750) : Paddock, Plan, Reçu, Braise, Green, Terre battue, Casino, Piscine.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const TERRAINS = ["paddock", "plan", "recu", "braise", "green", "terre-battue", "casino", "piscine"]

describe("la collection Terrains (v750)", () => {
  it("cent quarante-quatre styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_TERRAINS.map(t => t.id)).toEqual(TERRAINS)
    expect(THEMES.map(t => t.id).slice(136, 144)).toEqual(TERRAINS)
    expect(THEMES.length).toBeGreaterThanOrEqual(144)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of TERRAINS) {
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
    expect(premier("Karting de la Vallée")).toBe("paddock")
    expect(premier("Cabinet d'architectes Morel")).toBe("plan")
    expect(premier("Supérette du Marché")).toBe("recu")
    expect(premier("Smokehouse BBQ")).toBe("braise")
    expect(premier("Golf des Étangs")).toBe("green")
    expect(premier("Tennis Club Municipal")).toBe("terre-battue")
    expect(premier("Club de poker Le Flop")).toBe("casino")
    expect(premier("Piscine des Hauts")).toBe("piscine")
    // Les voisins gardent leur conseil.
    expect(premier("Magasin de peinture Couleurs")).toBe("echantillon")
    expect(premier("Boucherie Martin")).toBe("boucher")
    expect(premier("Bar à fléchettes Le 180")).toBe("flechettes")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["paddock", "d_dH_0_0"], ["plan", "d_coteH"], ["recu", "d_tH0"], ["braise", "d_gH0"], ["green", "d_tH0"], ["terre-battue", "d_marqueH"], ["casino", "d_j3_a"], ["piscine", "d_lH0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
