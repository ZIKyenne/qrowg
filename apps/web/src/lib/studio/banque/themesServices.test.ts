import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_SERVICES } from "./themesServices"
import { EXEMPLES } from "./exemples"

// LA COLLECTION SERVICES (v754) : Comptine, Haras, Swell, Auvent, Ring, Étude, Pixel, Patinoire.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const SERVICES = ["comptine", "haras", "swell", "auvent", "ring", "etude", "pixel", "patinoire"]

describe("la collection Services (v754)", () => {
  it("cent soixante styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_SERVICES.map(t => t.id)).toEqual(SERVICES)
    expect(THEMES.map(t => t.id).slice(152, 160)).toEqual(SERVICES)
    expect(THEMES.length).toBeGreaterThanOrEqual(160)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of SERVICES) {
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
    expect(premier("Micro-crèche Les Lutins")).toBe("comptine")
    expect(premier("Centre équestre du Val")).toBe("haras")
    expect(premier("École de surf Océane")).toBe("swell")
    expect(premier("Marché couvert du Boulingrin")).toBe("auvent")
    expect(premier("Boxing Club Rémois")).toBe("ring")
    expect(premier("Étude de Maître Durand, notaire")).toBe("etude")
    expect(premier("Boutique de jeux vidéo Level Up")).toBe("pixel")
    expect(premier("Gaming Lounge")).toBe("halo")
    expect(premier("Patinoire municipale")).toBe("patinoire")
    // Les voisins gardent leur conseil.
    expect(premier("Magasin de peinture Couleurs")).toBe("echantillon")
    expect(premier("Boucherie Martin")).toBe("boucher")
    expect(premier("Bar à fléchettes Le 180")).toBe("flechettes")
    expect(premier("Karting de la Vallée")).toBe("paddock")
    expect(premier("Concert au Comptoir")).toBe("billet")
    expect(premier("Pharmacie du Centre")).toBe("officine")
    expect(premier("Supérette du Marché")).toBe("recu")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["comptine", "d_p0"], ["haras", "d_ros"], ["swell", "d_v1"], ["auvent", "d_a0"], ["ring", "d_cH0"], ["etude", "d_en0"], ["pixel", "d_v0_0_1"], ["patinoire", "d_cr0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
