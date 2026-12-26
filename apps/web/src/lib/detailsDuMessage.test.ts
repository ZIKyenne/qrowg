import { describe, it, expect } from "vitest"
import { detailsDuMessage } from "./detailsDuMessage"

describe("les détails d'un message reçu", () => {
  it("le texte du client n'est pas répété, ni son nom et ses coordonnées", () => {
    expect(detailsDuMessage({ message: "Une table pour six ?", data: { Nom: "C", Email: "c@x.fr", "Téléphone": "06", Message: " Une table pour six ? " } })).toEqual([])
  })
  it("ce que la carte ne montre pas reste visible", () => {
    expect(detailsDuMessage({ message: "Bonjour", data: { Couverts: "6", Date: "samedi" } })).toEqual([["Couverts", "6"], ["Date", "samedi"]])
    expect(detailsDuMessage({ message: null, data: { Couverts: "", Message: "x" } })).toHaveLength(2)
    expect(detailsDuMessage({ message: null, data: null })).toEqual([])
  })
})

import { phraseDuDetail, valeurLisible } from "./detailsDuMessage"
describe("v861 — un détail se lit comme une phrase", () => {
  it("le nombre de personnes devient « 4 personnes »", () => {
    expect(phraseDuDetail("Nb personnes", "4")).toBe("4 personnes")
    expect(phraseDuDetail("Couverts", "1")).toBe("1 couvert")
    expect(phraseDuDetail("Invités", "12")).toBe("12 invités")
  })
  it("une date de formulaire est écrite en français", () => {
    expect(valeurLisible("2030-03-04")).toBe("lundi 4 mars 2030")
    expect(valeurLisible("2030-03-04T19:30")).toBe("lundi 4 mars 2030 à 19 h 30")
    expect(phraseDuDetail("Date souhaitée", "2030-03-04")).toBe("Date souhaitée : lundi 4 mars 2030")
  })
  it("le reste ne change pas", () => {
    expect(valeurLisible("samedi soir")).toBe("samedi soir")
    expect(phraseDuDetail("Allergies", "arachide")).toBe("Allergies : arachide")
    expect(phraseDuDetail("Nb personnes", "beaucoup")).toBe("Nb personnes : beaucoup")
  })
})
