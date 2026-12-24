import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_SORTIES } from "./themesSorties"
import { EXEMPLES } from "./exemples"

// LA COLLECTION SORTIES (v766) : Chapiteau, Aquarium, Prises, Trampoline, Canopée, Basse-cour, Pagaie, Dés.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const SORTIES = ["chapiteau", "aquarium", "prises", "trampoline", "canopee", "bassecour", "pagaie", "des"]

describe("la collection Sorties (v766)", () => {
  it("deux cent huit styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_SORTIES.map(t => t.id)).toEqual(SORTIES)
    expect(THEMES.map(t => t.id).slice(200, 208)).toEqual(SORTIES)
    expect(THEMES.length).toBeGreaterThanOrEqual(208)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of SORTIES) {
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
    expect(premier("Cirque Pinder sous chapiteau")).toBe("chapiteau")
    expect(premier("Aquarium de la Côte")).toBe("aquarium")
    expect(premier("Salle d'escalade Vertige")).toBe("prises")
    expect(premier("Jump Park Trampolines")).toBe("trampoline")
    expect(premier("Parc accrobranche des Chênes")).toBe("canopee")
    expect(premier("Ferme pédagogique des Ânes")).toBe("bassecour")
    expect(premier("Base canoë-kayak de la Marne")).toBe("pagaie")
    expect(premier("Ludothèque municipale")).toBe("des")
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
    expect(premier("Ferme-auberge du Pré")).toBe("vichy")
    expect(premier("Fêtes d'enfants Arc-en-ciel")).toBe("ballons")
    expect(premier("Golf des Étangs")).toBe("green")
    expect(premier("Club de pêche La Gaule")).toBe("flotteur")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["chapiteau", "d_et0"], ["aquarium", "d_bu0"], ["prises", "d_mq"], ["trampoline", "d_mv0"], ["canopee", "d_tyro"], ["bassecour", "d_soleil"], ["pagaie", "d_va0"], ["des", "d_tp0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
