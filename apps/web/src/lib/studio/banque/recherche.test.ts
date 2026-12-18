import { describe, it, expect } from "vitest"
import { stylesTrouves } from "./recherche"
import { THEMES } from "./index"

const ids = (texte: string) => stylesTrouves(texte, THEMES).map(t => t.id)

describe("chercher un style dans la banque (v556)", () => {
  it("recherche vide ou faite de mots vides : toute la banque, dans son ordre", () => {
    expect(ids("")).toEqual(THEMES.map(t => t.id))
    expect(ids("   ")).toEqual(THEMES.map(t => t.id))
    expect(ids("de la")).toEqual(THEMES.map(t => t.id))
  })
  it("un nom de style le trouve, avec ou sans accent, en majuscules ou non", () => {
    expect(ids("ardoise")).toContain("ardoise")
    expect(ids("DRAGEE")[0]).toBe("dragee")
    expect(ids("Marinière")[0]).toBe("mariniere")
    expect(ids("néon")).toContain("neon")
  })
  it("un métier met en tête les styles pensés pour lui, dans l'ordre du conseil", () => {
    expect(ids("pizzeria").slice(0, 3)).toEqual(["trattoria", "riviera", "affiche"])
    expect(ids("bar à cocktails").slice(0, 3)).toEqual(["palace", "minuit", "neon"])
    expect(ids("sushi")[0]).toBe("zen")
    expect(ids("pub")[0]).toBe("pub")
  })
  it("un début de mot suffit quand la carte du style le contient", () => {
    expect(ids("pizz")).toContain("trattoria")
    expect(ids("glac")).toContain("dragee")
  })
  it("une ambiance trouve tous ses styles", () => {
    const festifs = THEMES.filter(t => t.ambiance === "Festif").map(t => t.id)
    for (const id of festifs) expect(ids("festif"), id).toContain(id)
  })
  it("plusieurs mots : la carte doit les contenir tous", () => {
    for (const id of ids("bleu nuit")) {
      const t = THEMES.find(x => x.id === id)!
      const carte = `${t.nom} ${t.ambiance} ${t.pourQui} ${t.description}`.toLowerCase()
      expect(carte, id).toContain("bleu")
      expect(carte, id).toContain("nuit")
    }
    expect(ids("bleu nuit")).toContain("guinguette")
  })
  it("un mot qui n'est nulle part ne trouve rien, sans rapprochement approximatif", () => {
    expect(ids("xyzzy")).toEqual([])
    expect(ids("ardoize")).toEqual([])
  })
  it("aucun style n'est rendu deux fois", () => {
    for (const q of ["bar", "pizzeria italien", "pub", "cafe", "restaurant"]) expect(new Set(ids(q)).size, q).toBe(ids(q).length)
  })
  it("chaque style se retrouve par son propre nom", () => {
    for (const t of THEMES) expect(ids(t.nom), t.id).toContain(t.id)
  })
})
