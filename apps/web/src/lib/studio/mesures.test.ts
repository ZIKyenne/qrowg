import { describe, it, expect } from "vitest"
import { evenement, estSecondeCreationAutreJour, mesuresDuStudio, NOMS_EVENEMENTS } from "./mesures"

describe("un événement ne porte que des champs techniques", () => {
  it("les faits, titres, adresses passés par erreur tombent", () => {
    const e = evenement("export_reussi", "export:x:1", "u1", { usage: "soiree", format: "story", duree_ms: 812.4, octets: 1234, titre: "Années 80", faits: { nom: "Bar" }, adresse: "1 rue X", origine: "gerant@bar.fr" } as any)
    expect(e).toEqual({ cle: "export:x:1", nom: "export_reussi", user_id: "u1", usage: "soiree", format: "story", duree_ms: 812, octets: 1234 })
  })
  it("pas de nombre négatif ni de texte libre", () => {
    expect(evenement("export_echoue", "k", "u", { duree_ms: -5, usage: "plat du jour !" })).toEqual({ cle: "k", nom: "export_echoue", user_id: "u", duree_ms: 0 })
    expect(NOMS_EVENEMENTS).toHaveLength(5)
  })
})

describe("revenu un autre jour", () => {
  const premier = { projet_id: "p1", cree_le: "2026-12-01T21:00:00Z" }
  it("une autre création, un autre jour civil : oui ; même création ou même jour : non", () => {
    expect(estSecondeCreationAutreJour(premier, "p2", new Date("2026-12-03T10:00:00Z"))).toBe(true)
    expect(estSecondeCreationAutreJour(premier, "p1", new Date("2026-12-03T10:00:00Z"))).toBe(false)
    expect(estSecondeCreationAutreJour(premier, "p2", new Date("2026-12-01T22:30:00Z"))).toBe(false)
    expect(estSecondeCreationAutreJour(null, "p2", new Date())).toBe(false)
    // Au calendrier français : 23h30 UTC le 1er = 00h30 le 2 à Paris, un autre jour que 22h le 1er.
    expect(estSecondeCreationAutreJour(premier, "p2", new Date("2026-12-01T23:30:00Z"))).toBe(true)
  })
})

describe("les mesures du pilotage", () => {
  it("comptes, taux d'échec, retour, médiane et ressources par pack", () => {
    const m = mesuresDuStudio([
      { nom: "preparation_demarree", user_id: "a" }, { nom: "preparation_demarree", user_id: "b" },
      { nom: "export_reussi", user_id: "a", duree_ms: 1000, octets: 2_000_000, usage: "soiree" },
      { nom: "export_reussi", user_id: "a", duree_ms: 3000, octets: 1_000_000, usage: "soiree" },
      { nom: "export_reussi", user_id: "b", duree_ms: 2000, octets: 1_000_000, usage: "fermeture" },
      { nom: "export_echoue", user_id: "b", duree_ms: 2000 },
      { nom: "pack_recupere", user_id: "a" }, { nom: "pack_recupere", user_id: "b" },
      { nom: "seconde_creation_autre_jour", user_id: "a" },
    ])
    expect(m).toEqual({
      comptesActifs: 2, preparations: 2, exportsReussis: 3, exportsEchoues: 1, tauxDEchec: 25,
      packsRecuperes: 2, comptesRevenus: 1, tauxDeRetour: 50, dureeMedianeMs: 2000,
      parPack: { secondesDeRendu: 4, mo: 2 },
      parUsage: [{ usage: "soiree", exports: 2 }, { usage: "fermeture", exports: 1 }],
    })
  })
  it("sans données : des zéros et des « null », jamais une division par zéro", () => {
    expect(mesuresDuStudio([])).toMatchObject({ comptesActifs: 0, tauxDEchec: null, tauxDeRetour: null, dureeMedianeMs: null, parPack: null })
  })
})
