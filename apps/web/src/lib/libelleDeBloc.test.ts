import { describe, it, expect } from "vitest"
import { libelleDeBloc } from "./libelleDeBloc"
import { BLOCK_DEFS } from "@/app/dashboard/builder/blockDefs"

describe("libelleDeBloc", () => {
  it("v928 : aucun type de la bibliothèque ne s'appelle « Autre bloc » ni par son nom technique", () => {
    const rates = Object.keys(BLOCK_DEFS).filter(t => libelleDeBloc(t) === "Autre bloc" || libelleDeBloc(t) === t)
    expect(rates).toEqual([])
  })
  it("le bouton d'appel et WhatsApp se distinguent dans les statistiques", () => {
    expect(libelleDeBloc("call_button")).not.toBe(libelleDeBloc("whatsapp_button"))
  })
  it("un type inconnu ou absent reste « Autre bloc »", () => {
    expect(libelleDeBloc("bloc_disparu")).toBe("Autre bloc")
    expect(libelleDeBloc(null)).toBe("Autre bloc")
  })
})
