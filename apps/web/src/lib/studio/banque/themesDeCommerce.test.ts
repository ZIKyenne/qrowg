import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_DE_COMMERCE } from "./themesDeCommerce"

// SIX STYLES DE COMMERCE (v572) : Marée, Boucher, Cacao, Cagette, Pétale, Fromager. Leur lisibilité,
// leurs contrastes et leur tenue sur chaque format sont éprouvés par banque.test.ts, qui parcourt toute la banque.
describe("les six styles de commerce (v572)", () => {
  const COMMERCE = ["maree", "boucher", "cacao", "cagette", "petale", "fromager"]
  it("closent les quatre-vingts premiers styles (la collection Signature suit, v698), chacun avec sa palette, son public et un nom unique", () => {
    expect(THEMES_DE_COMMERCE.map(t => t.id)).toEqual(COMMERCE)
    expect(THEMES.map(t => t.id).slice(74, 80)).toEqual(COMMERCE)
    expect(THEMES.length).toBeGreaterThanOrEqual(88)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    expect(new Set(THEMES.map(t => t.id)).size).toBe(THEMES.length)
    for (const id of COMMERCE) {
      const t = themeDe(id)!
      expect(t.palette, id).toBeTruthy()
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(t.description.length, id).toBeGreaterThan(30)
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
    }
  })
  it("chacun est le premier conseil d'au moins un métier, sans déplacer les voisins", () => {
    const COULEURS = { fond: "#FFFFFF", surface: "#F2F2F2", texte: "#111111", primaire: "#777777", accent: "#777777", discret: "#666666" }
    const premier = (nom: string) => stylesConseilles({ nom, couleurs: COULEURS, photo: "" }, [])[0]?.id
    expect(premier("Poissonnerie du Port")).toBe("maree")
    expect(premier("Boucherie Martin")).toBe("boucher")
    expect(premier("Chocolatier Dumas")).toBe("cacao")
    expect(premier("Le Primeur du coin")).toBe("cagette")
    expect(premier("Fleuriste Les Lilas")).toBe("petale")
    expect(premier("Fromagerie des Halles")).toBe("fromager")
    // Les voisins gardent leur conseil.
    expect(premier("Boulangerie Paul")).toBe("fournil")
    expect(premier("Restaurant végétarien")).toBe("jardin")
    expect(premier("Épicerie fine")).toBe("kraft")
    expect(premier("Crêperie du Port")).toBe("breizh")
    expect(premier("Glacier du centre")).toBe("dragee")
  })
  it("les bulles de Marée et la petite fleur de Pétale laissent leur place à la photo", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("carre", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(ids("maree", false)).toContain("d_b0")
    expect(ids("maree", true)).not.toContain("d_b0")
    expect(ids("maree", true)).toContain("d_v0")
    expect(ids("petale", false)).toContain("d_hc")
    expect(ids("petale", true)).not.toContain("d_hc")
    expect(ids("petale", true)).toContain("d_bc")
  })
  it("aucun décor de la banque ne calcule un sinus ou un cosinus : le serveur et le navigateur peuvent différer d'un chiffre", () => {
    const dossier = fileURLToPath(new URL(".", import.meta.url))
    const fichiers = readdirSync(dossier).sort().filter(f => /^themes\w*\.ts$/.test(f) && !f.endsWith(".test.ts"))
    expect(fichiers.length).toBeGreaterThan(8)
    for (const f of fichiers) expect(readFileSync(dossier + f, "utf8"), f).not.toMatch(/Math\.(cos|sin|tan|atan2?|random)\b/)
  })
})
