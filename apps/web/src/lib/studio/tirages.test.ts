import { describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

import { nomDuTirage, phraseDeLAffiche, tiragesOuverts } from "./tirages"

// Un QR par affiche (v539) : ce qui se dit. La création du QR, son unicité et
// ses replis se jouent au banc du moteur.

const jour = (iso: string) => `J(${iso})`

describe("le QR d'une affiche", () => {
  it("n'est ouvert que par STUDIO_QR_TIRAGE=1", () => {
    expect(tiragesOuverts("1")).toBe(true)
    for (const v of [undefined, "", "0", "true", " 1"]) expect(tiragesOuverts(v)).toBe(false)
  })

  it("porte le nom de l'annonce, en 60 caractères au plus", () => {
    expect(nomDuTirage({ usage: "soiree", faits: { intitule: "Soirée   années 80" } as never })).toBe("Affiche · Soirée années 80")
    expect(nomDuTirage({ usage: "soiree", faits: { intitule: "x".repeat(200) } as never }).length).toBe(60)
  })

  it("dit des scans, jamais des personnes, et le dit au singulier comme au pluriel", () => {
    expect(phraseDeLAffiche({ scans: 0, depuis: "2026-12-03T10:00:00Z" }, jour)).toBe("Cette affiche a son propre QR. Aucun scan pour l'instant.")
    expect(phraseDeLAffiche({ scans: 1, depuis: "2026-12-03T10:00:00Z" }, jour)).toBe("Cette affiche a son propre QR : 1 scan depuis le J(2026-12-03).")
    expect(phraseDeLAffiche({ scans: 40, depuis: "" }, jour)).toBe("Cette affiche a son propre QR : 40 scans.")
    expect(phraseDeLAffiche({ scans: 40, depuis: "2026-12-03" }, jour)).not.toMatch(/personne|client|visiteur/i)
  })
})
