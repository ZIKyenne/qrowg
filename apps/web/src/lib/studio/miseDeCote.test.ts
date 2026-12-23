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

// ── A7 : « Ne plus suivre cette soirée » ─────────────────────────────────────
import { alertesDuSuivi, libelleNePlusSuivre, nonSuivie, NON_SUIVIE } from "./miseDeCote"
import { appliquerChangement } from "./projets"
import type { Changement } from "./changements"
import type { Soiree } from "./soirees"
import type { Identite } from "./identite"

describe("A7 — ne plus suivre une annonce venue de la page", () => {
  const ID: Identite = { nom: "Le Comptoir", adresse: "", instagram: "", logo: "", photo: "", police: "serif", couleurs: { fond: "#0B0B0B", surface: "#161616", texte: "#F2E8D5", primaire: "#E0313F", accent: "#E0313F", discret: "#BDB4A4" } }
  const MOD = { id: "encadree-soiree", version: 1 }
  const s: Soiree = { cle: "s", titre: "Quiz", date: "2026-12-27", blocId: "b", rang: 1, dateTexte: "2026-12-27", heure: "21h", description: "", prix: "", lieu: "", icone: "", certitude: "structuree", statut: "prevue" }
  const cree = (appliquerChangement(null, { usage: "soiree", cle: "s", genre: "ajout", avant: null, apres: s, champs: [] }, 2, ID, MOD) as { projet: Projet }).projet
  const modif: Changement = { usage: "soiree", cle: "s", genre: "modification", avant: s, apres: { ...s, heure: "22h" }, champs: ["heure"] }
  const retrait: Changement = { usage: "soiree", cle: "s", genre: "suppression", avant: s, apres: null, champs: [] }

  it("la page n'y touche plus : ni l'heure corrigée, ni le retrait", () => {
    const detachee = { ...cree, etat: "ecarte" as const, alertes: alertesDuSuivi(cree.alertes, false) }
    expect(appliquerChangement(detachee, modif, 3, ID, MOD)).toEqual({ action: "ignorer", raison: "non_suivie" })
    expect(appliquerChangement(detachee, retrait, 3, ID, MOD)).toEqual({ action: "ignorer", raison: "non_suivie" })
    // Contre-épreuve : suivie, la même correction passe.
    expect(appliquerChangement(cree, modif, 3, ID, MOD).action).toBe("maj")
  })

  it("le marqueur se pose une fois, se retire à la reprise, et se lit", () => {
    const une = alertesDuSuivi(["Autre alerte"], false)
    expect(alertesDuSuivi(une, false)).toEqual(["Autre alerte", NON_SUIVIE])
    expect(nonSuivie(une)).toBe(true)
    expect(alertesDuSuivi(une, true)).toEqual(["Autre alerte"])
    expect(nonSuivie(null)).toBe(false)
  })

  it("remplace « Supprimer » seulement pour une annonce venue de la page", () => {
    expect(libelleNePlusSuivre("soiree", "page")).toBe("Ne plus suivre cette soirée")
    expect(libelleNePlusSuivre("fermeture", "page")).toBe("Ne plus suivre cette annonce")
    expect(libelleNePlusSuivre("soiree", "manuel")).toBeNull()
    expect(libelleNePlusSuivre("soiree", undefined)).toBeNull()
  })
})
