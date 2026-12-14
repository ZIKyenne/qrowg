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
