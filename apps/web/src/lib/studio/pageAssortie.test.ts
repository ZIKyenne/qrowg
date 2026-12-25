import { describe, it, expect } from "vitest"
import { PRESET_THEMES } from "@/app/dashboard/builder/editorPresets"
import { THEMES } from "./banque"
import { STYLES_ASSORTIS, phraseDeLaPageAssortie, themeDePageAssorti } from "./pageAssortie"

// v706 : chaque style des trois collections a son thème de page, sous le même nom, dans la catégorie
// « Signature QRowg » de l'éditeur, avec la même couleur de fond (à un cran près) : la phrase de la fiche ne promet rien qui n'existe.
describe("la page assortie à un style d'affiche (v706)", () => {
  it("deux cent quatre-vingt-seize paires : même nom, même fond (à un cran près), même catégorie", () => {
    expect(STYLES_ASSORTIS).toHaveLength(296)
    for (const id of STYLES_ASSORTIS) {
      const style = THEMES.find(t => t.id === id)!
      const page = (PRESET_THEMES as Record<string, { name: string; category: string; bg: string }>)[themeDePageAssorti(id)!]
      expect(style, id).toBeTruthy()
      expect(page, id).toBeTruthy()
      expect(page.name, id).toBe(style.nom)
      expect(page.category, id).toBe("QRowg Signature")
      // Le même fond, à un cran près : la page de Manifeste est un rouge un peu plus sombre (son texte secondaire y tient 5:1).
      const canaux = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
      const ecart = Math.max(...canaux(page.bg).map((v, i) => Math.abs(v - canaux(style.palette!.fond)[i])))
      expect(ecart, `${id} : ${page.bg} / ${style.palette!.fond}`).toBeLessThanOrEqual(0x14)
    }
  })

  it("un style sans page assortie n'en promet pas", () => {
    expect(themeDePageAssorti("neon")).toBeNull()
    expect(phraseDeLaPageAssortie("neon", "Néon")).toBeNull()
    expect(phraseDeLaPageAssortie("art-deco", "Art déco")).toBe("Votre page peut porter le même style : dans l'éditeur, Thème → Signature QRowg → « Art déco ».")
  })
})
