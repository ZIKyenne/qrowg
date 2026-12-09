import { describe, it, expect } from "vitest"
import { dernierJour, estPassee, etiquetteDEtat, formatsDansLOrdre, nomDuFormat, prochaineEtape } from "./parcours"

describe("étiquette d'état", () => {
  it("dit ce qui est à confirmer, pas toujours « la date »", () => {
    expect(etiquetteDEtat("a_confirmer", ["date"]).texte).toBe("Date à confirmer")
    expect(etiquetteDEtat("a_confirmer", ["heure"]).texte).toBe("Heure à confirmer")
    expect(etiquetteDEtat("a_confirmer", ["date", "heure"]).texte).toBe("Date et heure à confirmer")
  })
  it("un état inconnu ne prétend pas un blocage", () => {
    expect(etiquetteDEtat("pret")).toEqual({ ton: "success", texte: "Prête" })
    expect(etiquetteDEtat("nimporte")).toEqual({ ton: "success", texte: "Prête" })
  })
})

describe("prochaine étape", () => {
  const supports = ["story", "post", "rappel"]
  it("ce qui bloque passe avant la publication : jamais « publier » une date non confirmée", () => {
    const e = prochaineEtape({ etat: "a_confirmer", aConfirmer: ["date"], aFaire: supports, echecs: 2 })
    expect(e).toMatchObject({ action: "Confirmer la date", rang: 2 })
    expect(prochaineEtape({ etat: "a_relire", aFaire: supports })).toMatchObject({ action: "Relire" })
    expect(prochaineEtape({ etat: "source_annulee", aFaire: supports })).toMatchObject({ action: "Décider", ton: "danger" })
  })
  it("puis les fichiers en échec, puis le rappel du jour, puis le reste à publier", () => {
    expect(prochaineEtape({ etat: "pret", aFaire: supports, echecs: 2 })).toMatchObject({ action: "Relancer 2 fichiers" })
    expect(prochaineEtape({ etat: "pret", aFaire: supports, echecs: 1 })).toMatchObject({ action: "Relancer le fichier" })
    expect(prochaineEtape({ etat: "pret", aFaire: supports, rappelAujourdhui: true })).toMatchObject({ action: "Publier le rappel" })
    expect(prochaineEtape({ etat: "pret", aFaire: ["story", "post"] })).toEqual({ action: "Publier", detail: "Story d'annonce, Post Instagram", ton: "neutral", rang: 6 })
  })
  it("rien à faire : rien n'est inventé", () => {
    expect(prochaineEtape({ etat: "pret", aFaire: [] })).toBeNull()
    expect(prochaineEtape({ etat: "ecarte", aFaire: supports, echecs: 3 })).toBeNull()
  })
  it("les rangs suivent l'urgence", () => {
    const rangs = [
      prochaineEtape({ etat: "source_annulee", aFaire: [] }), prochaineEtape({ etat: "conflit", aFaire: [] }),
      prochaineEtape({ etat: "a_confirmer", aConfirmer: ["date"], aFaire: [] }), prochaineEtape({ etat: "a_relire", aFaire: [] }),
      prochaineEtape({ etat: "pret", aFaire: [], echecs: 1 }), prochaineEtape({ etat: "pret", aFaire: ["rappel"], rappelAujourdhui: true }),
      prochaineEtape({ etat: "pret", aFaire: ["post"] }),
    ].map(e => e!.rang)
    expect(rangs).toEqual([...rangs].sort((a, b) => a - b))
  })
})

describe("formats", () => {
  it("se lisent toujours dans le même ordre, l'imprimé en dernier", () => {
    expect(formatsDansLOrdre(["a4", "post", "story"])).toEqual(["story", "post", "a4"])
    expect(formatsDansLOrdre(["post", "story", "rappel", "a4"])).toEqual(["story", "post", "rappel", "a4"])
  })
  it("portent le nom du support publié", () => {
    expect(nomDuFormat("a4")).toBe("Affiche imprimée")
    expect(nomDuFormat("rappel")).toBe("Story rappel (jour J)")
  })
})

describe("création passée", () => {
  const auj = "2026-12-12"
  it("le dernier jour dépend de l'annonce", () => {
    expect(dernierJour("soiree", { date: "2026-12-11" })).toBe("2026-12-11")
    expect(dernierJour("fermeture", { debut: "2026-12-24", fin: "2026-12-26" })).toBe("2026-12-26")
    expect(dernierJour("fermeture", { debut: "2026-12-24", fin: "" })).toBe("2026-12-24")
    expect(dernierJour("programme", { periode_debut: "2026-12-01", periode_fin: "2026-12-31" })).toBe("2026-12-31")
    expect(dernierJour("horaires", { date: "2026-01-01" })).toBeNull()
    expect(dernierJour("plat", {})).toBeNull()
  })
  it("passée le lendemain, pas le jour même (le rappel du jour J sert encore)", () => {
    expect(estPassee("soiree", { date: "2026-12-11" }, auj)).toBe(true)
    expect(estPassee("soiree", { date: "2026-12-12" }, auj)).toBe(false)
    expect(estPassee("programme", { periode_fin: "2026-12-31" }, auj)).toBe(false)
  })
  it("sans date lisible ou sans « aujourd'hui », rien ne passe", () => {
    expect(estPassee("soiree", { date: "" }, auj)).toBe(false)
    expect(estPassee("soiree", { date: "11 décembre" }, auj)).toBe(false)
    expect(estPassee("soiree", { date: "2026-12-01" }, null)).toBe(false)
    expect(estPassee("soiree", { date: "2026-12-01" }, "demain")).toBe(false)
  })
  it("une création passée sort de « À faire », même bloquée", () => {
    expect(prochaineEtape({ etat: "a_confirmer", aConfirmer: ["date"], aFaire: ["story"], echecs: 2, passee: true })).toBeNull()
    expect(prochaineEtape({ etat: "a_confirmer", aConfirmer: ["date"], aFaire: ["story"], passee: false })).toMatchObject({ action: "Confirmer la date" })
  })
  it("l'étiquette dit « Passée », sauf pour une création mise de côté", () => {
    expect(etiquetteDEtat("a_confirmer", ["date"], { passee: true })).toEqual({ ton: "neutral", texte: "Passée" })
    expect(etiquetteDEtat("ecarte", [], { passee: true }).texte).toBe("Mise de côté")
  })
})
