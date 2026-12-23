import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_NUANCIER } from "./themesNuancier"
import { EXEMPLES } from "./exemples"

// LA COLLECTION NUANCIER (v707) : Scrapbook, Néo-brut, Plaque, Lauréat, Instantané, Glitch, Bento, Relief.
// Leur lisibilité, leurs contrastes, leurs photos et leur tenue sur chaque format sont éprouvés par banque.test.ts,
// plancherLisible.test.ts et prixDuMenu.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const NUANCIER = ["verre", "enquete", "pellicule", "cassette", "terminal", "aquarelle", "vichy", "indigo"]

describe("la collection Nuancier (v709)", () => {
  it("ferme la banque : cent vingt styles, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_NUANCIER.map(t => t.id)).toEqual(NUANCIER)
    expect(THEMES.map(t => t.id).slice(112, 120)).toEqual(NUANCIER)
    expect(THEMES.length).toBeGreaterThanOrEqual(120)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of NUANCIER) {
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
    expect(premier("Cosmétiques Naturelles")).toBe("verre")
    expect(premier("Murder Party du Manoir")).toBe("enquete")
    expect(premier("Laboratoire argentique Grain")).toBe("pellicule")
    expect(premier("Roller Disco Club")).toBe("cassette")
    expect(premier("École de code Pixel")).toBe("terminal")
    expect(premier("Atelier d'art Couleurs")).toBe("aquarelle")
    expect(premier("Ferme-auberge du Pré")).toBe("vichy")
    expect(premier("Broderie Sakura")).toBe("indigo")
    // Les voisins gardent leur conseil.
    expect(premier("Institut Lys")).toBe("salon")
    expect(premier("Ciné-club du Palace")).toBe("cinema")
    expect(premier("Disquaire Saint-Michel")).toBe("vinyle")
    expect(premier("Mercerie des Arts")).toBe("scrapbook")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const tete = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(tete("enquete", false)).toContain("d_ruban1")
    expect(tete("enquete", true)).not.toContain("d_ruban1")
    expect(tete("aquarelle", true)).not.toContain("d_lavis1")
    expect(tete("indigo", true)).not.toContain("d_cA00")
    expect(tete("indigo", true)).not.toContain("d_fH0")
  })

  it("Cassette et Vichy gardent leur décor hors de la zone du texte", () => {
    const ctx = { photo: false, zone: { x: 0.14, y: 0.15, w: 0.72, h: 0.6 }, haut: 0.05, bas: 0.95 }
    const zoneBas = ctx.zone.y + ctx.zone.h
    for (const e of themeDe("cassette")!.decor!("post", ctx)) expect(e.y, e.id).toBeGreaterThanOrEqual(zoneBas - 0.02)
    for (const e of themeDe("vichy")!.decor!("post", ctx)) {
      const dedans = e.y < zoneBas && e.y + e.h > ctx.zone.y
      expect(dedans, e.id).toBe(false)
    }
  })
})
