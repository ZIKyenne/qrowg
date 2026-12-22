import { describe, expect, it } from "vitest"
import { etatCherche, pastilles, phraseDuResultat, rechercheActive, retrouver, RECHERCHE_VIDE, sansAccents, texteCherchable, type CreationARetrouver } from "./retrouver"

const c = (usage: CreationARetrouver["usage"], faits: Record<string, string>, etat = "pret", aFaire: string[] = []): CreationARetrouver => ({ usage, faits, etat, aFaire })
const ANNEES = c("soiree", { titre: "Soirée Années 80", date: "2026-12-31", photo: "https://x/annees-photo.jpg" }, "pret", ["story"])
const FERME = c("fermeture", { debut: "2026-12-24", fin: "2026-12-26", message: "Joyeux Noël à tous" }, "a_confirmer")
const PINTE = c("promo", { titre: "La pinte à 5 €", intitule: "Happy hour d'hiver" }, "pret")
const VIEILLE = c("soiree", { titre: "Quiz musical" }, "ecarte")
const TOUTES = [ANNEES, FERME, PINTE, VIEILLE]

describe("E2 — retrouver une annonce", () => {
  it("la recherche ignore accents et majuscules, et veut tous les mots tapés", () => {
    expect(sansAccents("  Soirée  ANNÉES 80 ")).toBe("soiree annees 80")
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, texte: "annees" })).toEqual([ANNEES])
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, texte: "NOEL" })).toEqual([FERME])
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, texte: "soiree quiz" })).toEqual([VIEILLE])
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, texte: "soiree pinte" })).toEqual([])
  })

  it("le nom donné et le type comptent ; les liens de photo, de QR ou de logo, jamais", () => {
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, texte: "hiver" })).toEqual([PINTE])
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, texte: "happy hour" })).toEqual([PINTE])
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, texte: "fermeture" })).toEqual([FERME])
    expect(texteCherchable(ANNEES)).not.toContain("annees-photo")
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, texte: "https" })).toEqual([])
  })

  it("quatre états : à vérifier, à publier, tout publié, mises de côté", () => {
    expect([ANNEES, FERME, PINTE, VIEILLE].map(etatCherche)).toEqual(["a_publier", "a_verifier", "publie", "de_cote"])
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, etat: "a_publier" })).toEqual([ANNEES])
    expect(retrouver(TOUTES, { ...RECHERCHE_VIDE, usage: "soiree" })).toEqual([ANNEES, VIEILLE])
    expect(retrouver(TOUTES, { texte: "quiz", usage: "soiree", etat: "a_publier" })).toEqual([])
  })

  it("les pastilles ne montrent que ce qui existe, avec son nombre", () => {
    const p = pastilles(TOUTES)
    expect(p.types[0]).toEqual({ usage: "soiree", libelle: "Soirée", n: 2 })
    expect(p.types.map(t => t.usage).sort()).toEqual(["fermeture", "promo", "soiree"])
    expect(p.etats.map(e => [e.etat, e.n])).toEqual([["a_verifier", 1], ["a_publier", 1], ["publie", 1], ["de_cote", 1]])
    expect(pastilles([PINTE]).etats.map(e => e.etat)).toEqual(["publie"])
  })

  it("rien de cherché : tout ; le résultat se dit", () => {
    expect(rechercheActive(RECHERCHE_VIDE)).toBe(false)
    expect(rechercheActive({ ...RECHERCHE_VIDE, texte: "   " })).toBe(false)
    expect(retrouver(TOUTES, RECHERCHE_VIDE)).toEqual(TOUTES)
    expect(phraseDuResultat(0, 4)).toMatch(/Aucune/)
    expect(phraseDuResultat(2, 4)).toBe("2 sur 4")
    expect(phraseDuResultat(1, 1)).toBe("1 création")
  })
})
