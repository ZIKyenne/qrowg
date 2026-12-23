import { describe, it, expect } from "vitest"
import { etatApresMiseDeCote, supportRevient, RAISON_MISE_DE_COTE } from "./miseDeCote"
import type { Projet } from "./projets"

const P = (o: Partial<Projet>): Projet => ({ etat: "pret", conflits: [], a_confirmer: [], alcool: false, relu_version: null, version: 3, ...o } as unknown as Projet)

describe("E7 — mettre de côté, reprendre", () => {
  it("mettre de côté : l'état « écarté », quel que soit l'état d'avant", () => {
    for (const etat of ["pret", "a_relire", "conflit", "a_confirmer"] as const) expect(etatApresMiseDeCote(P({ etat }), true)).toBe("ecarte")
  })

  it("reprendre : l'état que ses faits lui donnent, pas forcément « prête »", () => {
    expect(etatApresMiseDeCote(P({ etat: "ecarte" }), false)).toBe("pret")
    expect(etatApresMiseDeCote(P({ etat: "ecarte", a_confirmer: ["date"] }), false)).toBe("a_confirmer")
    expect(etatApresMiseDeCote(P({ etat: "ecarte", alcool: true, relu_version: 2 }), false)).toBe("a_relire")
    expect(etatApresMiseDeCote(P({ etat: "ecarte", alcool: true, relu_version: 3 }), false)).toBe("pret")
  })

  it("reprendre une création qui n'est pas de côté ne change rien", () => {
    expect(etatApresMiseDeCote(P({ etat: "a_relire" }), false)).toBe("a_relire")
  })

  it("un support revient « à faire » seulement s'il avait été écarté par la mise de côté", () => {
    expect(supportRevient(RAISON_MISE_DE_COTE, "ecarte", "pret", false)).toBe(true)
    // Toujours de côté : il reste écarté.
    expect(supportRevient(RAISON_MISE_DE_COTE, "ecarte", "ecarte", false)).toBe(false)
    // Écarté pour une autre raison (soirée annulée, écarté à la main) : il ne revient pas.
    expect(supportRevient("soiree_annulee", "ecarte", "pret", false)).toBe(false)
    expect(supportRevient(undefined, "ecarte", "pret", false)).toBe(false)
    // Le rappel d'une soirée annulée reste retiré, même reprise.
    expect(supportRevient(RAISON_MISE_DE_COTE, "ecarte", "pret", true)).toBe(false)
    // Un support publié n'est pas touché.
    expect(supportRevient(RAISON_MISE_DE_COTE, "publie", "pret", false)).toBe(false)
  })
})
