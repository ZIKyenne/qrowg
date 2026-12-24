import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_COMPTOIR_DE_BAR } from "./themesComptoirDeBar"
import { EXEMPLES } from "./exemples"

// LA COLLECTION COMPTOIR DE BAR (v762) : Shaker, Skyline, Sous-bock, Zinc, Planche, Pétanque, Baby-foot, Pressé.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const BAR = ["shaker", "skyline", "sousbock", "zinc", "planche", "petanque", "babyfoot", "presse"]

describe("la collection Comptoir de bar (v762)", () => {
  it("cent quatre-vingt-douze styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_COMPTOIR_DE_BAR.map(t => t.id)).toEqual(BAR)
    expect(THEMES.map(t => t.id).slice(184, 192)).toEqual(BAR)
    expect(THEMES.length).toBeGreaterThanOrEqual(192)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of BAR) {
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
    expect(premier("Le Shaker, mixologie")).toBe("shaker")
    expect(premier("Skybar du Grand Hôtel")).toBe("skyline")
    expect(premier("Bar à bières Le Houblon")).toBe("sousbock")
    expect(premier("Bar-tabac de la Mairie")).toBe("zinc")
    expect(premier("Afterwork du Port")).toBe("planche")
    expect(premier("Club de pétanque des Platanes")).toBe("petanque")
    expect(premier("Tournoi de baby-foot")).toBe("babyfoot")
    expect(premier("Bar à jus Vitamine")).toBe("presse")
    // Les voisins gardent leur conseil.
    expect(premier("Bar à cocktails")).toBe("palace")
    expect(premier("Rooftop 21")).toBe("soleil")
    expect(premier("Le Flipper Club")).toBe("memphis")
    expect(premier("Bar des Sports")).toBe("tribune")
    expect(premier("Bar de la place")).toBe("ardoise")
    expect(premier("Concert au Comptoir")).toBe("billet")
    expect(premier("Le Bar à jeux")).toBe("arcade")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["shaker", "d_et0"], ["skyline", "d_lune"], ["sousbock", "d_bu0"], ["zinc", "d_carotte"], ["planche", "d_pique"], ["petanque", "d_metre"], ["babyfoot", "d_sc0"], ["presse", "d_go0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
