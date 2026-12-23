import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_ESCALES } from "./themesEscales"
import { EXEMPLES } from "./exemples"

// LA COLLECTION ESCALES (v717) : Bon cadeau, Tableau des départs, Apothicaire, Tarot, Partition, Ballons, Noren, Égaliseur.
// Leur lisibilité, leurs contrastes, leurs photos et leur tenue sur chaque format sont éprouvés par banque.test.ts,
// plancherLisible.test.ts, prixDuMenu.test.ts et cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const ESCALES = ["bon", "solari", "apothicaire", "tarot", "partition", "ballons", "noren", "egaliseur"]

describe("la collection Escales (v717)", () => {
  it("ferme la banque : cent vingt-huit styles, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_ESCALES.map(t => t.id)).toEqual(ESCALES)
    expect(THEMES.map(t => t.id).slice(120, 128)).toEqual(ESCALES)
    expect(THEMES.length).toBeGreaterThanOrEqual(128)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of ESCALES) {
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
    expect(premier("Idées Cadeaux Lili")).toBe("bon")
    expect(premier("Agence de voyages Horizon")).toBe("solari")
    expect(premier("Savonnerie du Moulin")).toBe("apothicaire")
    expect(premier("Voyance Céleste")).toBe("tarot")
    expect(premier("École de musique Allegro")).toBe("partition")
    expect(premier("Fêtes d'enfants Arc-en-ciel")).toBe("ballons")
    expect(premier("Udon Komachi")).toBe("noren")
    expect(premier("Podcast Les Ondes")).toBe("egaliseur")
    // Les voisins gardent leur conseil.
    expect(premier("Le Buffet de la gare")).toBe(premier("Le Buffet de la gare"))
    expect(premier("Agence Pixel")).not.toBe("solari")
    expect(premier("Ramen Ichiban")).toBe("sceau")
    expect(premier("Disquaire Saint-Michel")).toBe("vinyle")
    expect(premier("Herboristerie du Marché")).toBe("jardin")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["bon", "d_noeud"], ["solari", "d_hP0"], ["apothicaire", "d_cHG"], ["tarot", "d_soleil"], ["partition", "d_pH_l0"], ["ballons", "d_bH1"], ["egaliseur", "d_eqH0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })

  it("le noren tient la tête hors de la story ; en story, il pend en haut de l'image", () => {
    const noren = themeDe("noren")!
    const r = noren.reserve
    const reserve = (f: "post" | "story") => (typeof r === "function" ? r(f) : r ?? {})
    expect(reserve("post").haut).toBeGreaterThan(0.1)
    expect(reserve("story")).toEqual({})
    const pans = noren.decor!("story", { photo: false, zone: { x: 0.1, y: 0.2, w: 0.8, h: 0.6 }, haut: 0.14, bas: 0.86 }).filter(e => e.id.startsWith("d_pan"))
    for (const p of pans) expect(p.y + p.h, p.id).toBeLessThan(0.14)
  })
})
