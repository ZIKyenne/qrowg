import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_DE_LOISIR } from "./themesDeLoisir"

// SIX STYLES DE LOISIR (v571) : Billard, Bowling, Brunch, Karaoké, Tonus, Quiz. Leur lisibilité,
// leurs contrastes et leur tenue sur chaque format sont éprouvés par banque.test.ts, qui parcourt toute la banque.
describe("les six styles de loisir (v571)", () => {
  const LOISIR = ["billard", "bowling", "brunch", "karaoke", "tonus", "quiz"]
  it("ferment la banque : soixante-quatorze styles, chacun avec sa palette, son public et un nom unique", () => {
    expect(THEMES_DE_LOISIR.map(t => t.id)).toEqual(LOISIR)
    expect(THEMES.map(t => t.id).slice(-6)).toEqual(LOISIR)
    expect(THEMES).toHaveLength(74)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    expect(new Set(THEMES.map(t => t.id)).size).toBe(THEMES.length)
    for (const id of LOISIR) {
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
    expect(premier("Académie de billard")).toBe("billard")
    expect(premier("Bowling du Parc")).toBe("bowling")
    expect(premier("Le Dimanche, brunch maison")).toBe("brunch")
    expect(premier("Karaoké Le Micro")).toBe("karaoke")
    expect(premier("Studio de yoga")).toBe("tonus")
    expect(premier("Soirée quiz du jeudi")).toBe("quiz")
    // Les voisins gardent leur conseil.
    expect(premier("Bar des Sports")).toBe("tribune")
    expect(premier("Le Club, boîte de nuit")).toBe("neon")
    expect(premier("Concert live")).toBe("billet")
    expect(premier("Glacier du centre")).toBe("dragee")
  })
  it("le petit œuf de Brunch et la trame de Tonus laissent leur place à la photo", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("carre", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    expect(ids("brunch", false)).toContain("d_hj")
    expect(ids("brunch", true)).not.toContain("d_hj")
    expect(ids("brunch", true)).toContain("d_bj")
    expect(ids("tonus", false)).toContain("d_trame")
    expect(ids("tonus", true)).not.toContain("d_trame")
  })
})
