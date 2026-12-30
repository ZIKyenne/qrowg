import { describe, it, expect } from "vitest"
import { arrives, phraseDeLArrivee, titreAvecNonLus, RELIRE_LES_NON_LUS_MS } from "./alerteDeMessage"

describe("alerteDeMessage", () => {
  it("compte les arrivées, jamais les lectures", () => {
    expect(arrives(null, 3)).toBe(0)        // première lecture : rien n'est « arrivé »
    expect(arrives(2, 3)).toBe(1)
    expect(arrives(3, 1)).toBe(0)
  })
  it("l'appel en salle dit sa table et sa demande", () => {
    expect(phraseDeLArrivee({ type: "serveur", name: "Table 4", message: "L'addition" }, 1)).toBe("Table 4 : L'addition")
    expect(phraseDeLArrivee({ type: "serveur", name: "", message: "" }, 1)).toBe("Une table vous appelle")
  })
  it("un message ordinaire dit qui l'envoie, plusieurs disent combien", () => {
    expect(phraseDeLArrivee({ type: "reservation", name: "Camille" }, 1)).toBe("Nouveau message de Camille")
    expect(phraseDeLArrivee(null, 1)).toBe("Nouveau message")
    expect(phraseDeLArrivee({ type: "serveur", name: "Table 4" }, 3)).toBe("3 nouveaux messages")
  })
  it("le titre porte le nombre une seule fois", () => {
    expect(titreAvecNonLus("Messages — QRowg", 2)).toBe("(2) Messages — QRowg")
    expect(titreAvecNonLus("(2) Messages — QRowg", 5)).toBe("(5) Messages — QRowg")
    expect(titreAvecNonLus("(2) Messages — QRowg", 0)).toBe("Messages — QRowg")
    expect(titreAvecNonLus("X", 120)).toBe("(99+) X")
  })
  it("même cadence que l'écran Messages", () => {
    expect(RELIRE_LES_NON_LUS_MS).toBe(30_000)
  })
})
