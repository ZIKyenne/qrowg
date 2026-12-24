import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_COMPTOIRS } from "./themesComptoirs"
import { EXEMPLES } from "./exemples"

// LA COLLECTION COMPTOIRS (v760) : Bouillon, Poke, Four à bois, Brochette, Plateau, Infusion, Bocal, Gaufre.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const COMPTOIRS = ["bouillon", "poke", "four", "brochette", "plateau", "infusion", "bocal", "gaufre"]

describe("la collection Comptoirs (v760)", () => {
  it("cent quatre-vingt-quatre styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_COMPTOIRS.map(t => t.id)).toEqual(COMPTOIRS)
    expect(THEMES.map(t => t.id).slice(176, 184)).toEqual(COMPTOIRS)
    expect(THEMES.length).toBeGreaterThanOrEqual(184)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of COMPTOIRS) {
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
    expect(premier("Bar à nouilles Kaze")).toBe("bouillon")
    expect(premier("Poke Bowl Aloha")).toBe("poke")
    expect(premier("Pizzeria Napolitaine Da Gino")).toBe("four")
    expect(premier("Brochettes Le Cèdre")).toBe("brochette")
    expect(premier("Cantine scolaire du collège")).toBe("plateau")
    expect(premier("Tisanerie des Simples")).toBe("infusion")
    expect(premier("Épicerie vrac La Graine")).toBe("bocal")
    expect(premier("Gaufrerie du Port")).toBe("gaufre")
    // Les voisins gardent leur conseil.
    expect(premier("Épicerie fine")).toBe("kraft")
    expect(premier("Bowling du Parc")).toBe("bowling")
    expect(premier("Pizzeria Da Marco")).toBe("trattoria")
    expect(premier("Sushi Bar Hana")).toBe("zen")
    expect(premier("Smash Burger")).toBe("snack")
    expect(premier("Boucherie Martin")).toBe("boucher")
    expect(premier("Crêperie Ty Breizh")).toBe("breizh")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["bouillon", "d_vap0"], ["poke", "d_riz0"], ["four", "d_et0"], ["brochette", "d_fl0"], ["plateau", "d_j0"], ["infusion", "d_t0"], ["bocal", "d_gr0"], ["gaufre", "d_su0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
