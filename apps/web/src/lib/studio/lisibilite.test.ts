import { describe, expect, it } from "vitest"
import { conseilsDeLisibilite, controlesDeScene, corpsLu, CORPS_LISIBLE_MIN, type Scene } from "./scene"

// H6 — le moteur connaît le corps réel de chaque texte : l'éditeur le dit, comme le ferait un graphiste.
const texte = (id: string, taille: number, o: Record<string, unknown> = {}) => ({
  id, libelle: id === "t" ? "Titre" : "Infos", genre: "texte", x: 100, y: 400, w: 800, h: 200, lignes: ["Un texte"], taille, interligne: 1.2,
  couleur: "#fff", fond: null, bordure: null, epaisseur: 0, rayon: 0, align: "center", police: "corps", policeId: "inter", poids: 400, espacement: 0, verrouille: false, deborde: false, ...o,
})
const scene = (format: string, w: number, h: number, elements: unknown[]) => ({ format, w, h, elements } as unknown as Scene)
const petits = (s: Scene) => conseilsDeLisibilite(s)

describe("H6 — alerte de lisibilité", () => {
  it("un texte sous le plancher est signalé, avec son corps et ce qu'il faut faire ; au-dessus, rien", () => {
    const a = petits(scene("story", 1080, 1920, [texte("i", 18), texte("t", 64)]))
    expect(a).toEqual([{ element: "i", niveau: "attention", phrase: "« Infos » fera 18 px : trop petit pour une story. Raccourcissez-le." }])
    expect(petits(scene("post", 1080, 1350, [texte("i", CORPS_LISIBLE_MIN)]))).toEqual([])
  })

  it("le plus petit corps d'un titre en bloc compte ; un texte déjà coupé garde sa seule alerte", () => {
    expect(petits(scene("post", 1080, 1350, [texte("t", 40, { tailles: [40, 16] })]))[0]?.phrase).toMatch(/fera 16 px : trop petit pour un post/)
    expect(petits(scene("post", 1080, 1350, [texte("i", 12, { deborde: true })]))).toEqual([])
  })

  it("le corps se compte sur le petit côté : l'affiche (1240) et l'écran 16:9 (le carré de 1080)", () => {
    expect(corpsLu({ taille: 31 }, 1240)).toBeCloseTo(27, 0)
    expect(petits(scene("paysage", 1920, 1080, [texte("i", 21)]))).toEqual([])
    expect(petits(scene("a4", 1240, 1754, [texte("i", 20)]))[0]?.phrase).toMatch(/fera 17 px : trop petit pour une affiche/)
  })
})

describe("H6 — un conseil, pas un contrôle", () => {
  it("les contrôles (publication, bancs « tout tient ») ne le comptent pas", () => {
    expect(controlesDeScene(scene("story", 1080, 1920, [texte("i", 14)]))).toEqual([])
  })
})
