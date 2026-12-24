import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_FABRIQUE } from "./themesFabrique"
import { EXEMPLES } from "./exemples"

// LA COLLECTION FABRIQUE (v719) : Rose des vents, Échantillon, Fléchettes, Mètre ruban, Université, Chantier, Patchwork, Régence.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const FABRIQUE = ["boussole", "echantillon", "flechettes", "metre", "varsity", "chantier", "patchwork", "regence"]

describe("la collection Fabrique (v719)", () => {
  it("ferme la banque : cent trente-six styles, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_FABRIQUE.map(t => t.id)).toEqual(FABRIQUE)
    expect(THEMES.map(t => t.id).slice(128, 136)).toEqual(FABRIQUE)
    expect(THEMES.length).toBeGreaterThanOrEqual(136)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of FABRIQUE) {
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
    expect(premier("École de voile des Glénan")).toBe("boussole")
    expect(premier("Magasin de peinture Couleurs")).toBe("echantillon")
    expect(premier("Bar à fléchettes Le 180")).toBe("flechettes")
    expect(premier("Retoucherie Fil d'Or")).toBe("metre")
    expect(premier("BDE Sciences")).toBe("varsity")
    expect(premier("Maçonnerie Durand")).toBe("chantier")
    expect(premier("Club de patchwork")).toBe("patchwork")
    expect(premier("Antiquaire du Faubourg")).toBe("regence")
    // Les voisins gardent leur conseil.
    expect(premier("Billard Club")).toBe("billard")
    expect(premier("Mercerie des Arts")).toBe("scrapbook")
    expect(premier("Atelier d'art Couleurs")).toBe("aquarelle")
    expect(premier("Institut Lys")).toBe("salon")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["boussole", "d_croix1"], ["flechettes", "d_fl1"], ["varsity", "d_cH0"], ["chantier", "d_bH"], ["patchwork", "d_qH0"], ["echantillon", "d_nuance0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
