import { describe, it, expect } from "vitest"
import { stylesConseilles, secteurLu, teinte, luminance } from "./conseil"
import { THEMES } from "./themes"

const COULEURS = (fond: string, primaire: string) => ({ fond, surface: fond, texte: "#FFFFFF", primaire, accent: primaire, discret: "#999999" })
const page = (nom: string, fond = "#808080", primaire = "#808080", photo = "") => ({ nom, couleurs: COULEURS(fond, primaire), photo })

describe("conseil de styles", () => {
  it("lit le métier dans le nom, accents et majuscules compris, du plus précis au plus général", () => {
    expect(secteurLu(["Le Bar à Cocktails"])?.pour).toBe("les bars à cocktails")
    expect(secteurLu(["Boîte de nuit Le Moulin"])?.pour).toBe("les bars de nuit")
    expect(secteurLu(["Boulangerie Dupont"])?.pour).toBe("les boulangeries et traiteurs")
    // v553 : les métiers des six styles de la suite.
    expect(secteurLu(["Épicerie fine Chez Lulu"])?.pour).toBe("les épiceries et torréfacteurs")
    expect(secteurLu(["Le Bar des Sports"])?.pour).toBe("les bars sportifs")
    expect(secteurLu(["Rhumerie La Case"])?.pour).toBe("les bars à rhum et tiki bars")
    expect(secteurLu(["Librairie du Passage"])?.pour).toBe("les librairies")
    // Un restaurant « du Marché » reste un restaurant : le mot seul ne fait pas une épicerie.
    expect(secteurLu(["Restaurant du Marché"])?.pour).toBe("les restaurants")
    expect(secteurLu(["Pizzeria Da Marco"])?.pour).toBe("les pizzerias et la cuisine italienne")
    expect(secteurLu(["Le Café des Arts"])?.pour).toBe("les cafés")
    expect(secteurLu(["The Red Fish"])).toBeNull()
    expect(secteurLu([""])).toBeNull()
    // « bar » dans un mot ne compte pas.
    expect(secteurLu(["Barbara Coiffure"])?.pour).toBe("les coiffeurs et instituts")
  })

  it("chaque style cité par un métier existe dans la banque", async () => {
    const ids = new Set(THEMES.map(t => t.id))
    for (const nom of ["cocktail", "club", "cave", "rooftop", "concert", "pub", "bistrot", "burger", "pizzeria", "boulangerie", "brunch", "café", "gastronomique", "hôtel", "coiffure", "boutique", "restaurant"]) {
      const s = secteurLu([nom])
      expect(s, nom).not.toBeNull()
      for (const id of s!.styles) expect(ids.has(id), `${nom} → ${id}`).toBe(true)
    }
  })

  it("un métier reconnu passe en tête, avec sa raison", () => {
    const c = stylesConseilles(page("Pizzeria Da Marco", "#FFFFFF", "#1F4E9C"))
    expect(c[0]).toEqual({ id: "riviera", raison: "Pensé pour les pizzerias et la cuisine italienne" })
    expect(c).toHaveLength(3)
    expect(new Set(c.map(x => x.id)).size).toBe(3)
  })

  it("le titre de la page compte aussi, quand le nom ne dit rien", () => {
    expect(stylesConseilles(page("Chez Paulette"), ["Boulangerie artisanale"])[0].id).toBe("fournil")
  })

  it("les styles de métier passent en tête de leur secteur", () => {
    expect(stylesConseilles(page("Cave Saint-Jean"))[0].id).toBe("grand-cru")
    expect(stylesConseilles(page("Smash Burger"))[0].id).toBe("snack")
    expect(stylesConseilles(page("Atelier Coiffure"))[0].id).toBe("salon")
  })

  it("sans métier, la couleur et la clarté du fond départagent", () => {
    // Page sombre, principale rose vif : Néon.
    const c = stylesConseilles(page("Le Moulin", "#0A0A0A", "#FF3FA4"))
    expect(c[0]).toEqual({ id: "neon", raison: "Proche de la couleur de votre page" })
  })

  it("une photo publiée fait conseiller Plein cadre", () => {
    const c = stylesConseilles(page("Chez Paulette", "#808080", "#808080", "https://x.supabase.co/storage/v1/object/public/page-assets/a.jpg"))
    expect(c).toEqual([{ id: "plein-cadre", raison: "Met en valeur la photo de votre page" }])
  })

  it("aucun indice : aucun conseil plutôt qu'un conseil au hasard", () => {
    expect(stylesConseilles(page("Chez Paulette", "#808080", "#808080"))).toEqual([])
    expect(stylesConseilles(page("", "#111111", "#222222"))).toEqual([])
  })

  it("couleurs : teinte nulle pour un gris, luminance des extrêmes", () => {
    expect(teinte("#808080")).toBeNull()
    expect(teinte("#FF0000")).toBe(0)
    expect(Math.round(teinte("#1F4E9C")!)).toBe(217)
    expect(luminance("#000000")).toBe(0)
    expect(luminance("#FFFFFF")).toBeCloseTo(1)
    expect(luminance("pas une couleur")).toBeNull()
  })
})
