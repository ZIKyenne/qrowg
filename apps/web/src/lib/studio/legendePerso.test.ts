import { describe, it, expect } from "vitest"
import { legende } from "./modeles"
import { aLeMotDiese, basculerMotDiese, faitsAvecLegende, legendeFinale, LEGENDE_MAX, motsDiese, nettoyerLegende, rangerLaLegende, seuleLaLegendeChange, variantes } from "./legendePerso"

const SOIREE = { titre: "Soirée années 80", date: "2026-12-12", heure: "21h", description: "Le DJ de la maison aux platines.", nom: "Le Comptoir", adresse: "3 rue du Port", statut: "prevue" }

describe("la légende que le gérant écrit", () => {
  it("sans légende à lui, c'est la proposée qui part", () => {
    const f = legendeFinale("soiree", SOIREE)
    expect(f).toMatchObject({ personnalisee: false, perimee: false })
    expect(f.texte).toBe(legende("soiree", SOIREE))
  })
  it("la sienne part telle quelle tant que l'annonce n'a pas changé", () => {
    const faits = faitsAvecLegende("soiree", SOIREE, "Ce samedi, on ressort les vinyles.\n\n#soirée")
    expect(faits.legende_source).toBe(legende("soiree", SOIREE))
    expect(legendeFinale("soiree", faits)).toMatchObject({ texte: "Ce samedi, on ressort les vinyles.\n\n#soirée", personnalisee: true, perimee: false })
  })
  it("la date change, ou la soirée est annulée : sa légende n'est plus utilisée, la proposée reprend la main", () => {
    const faits = faitsAvecLegende("soiree", SOIREE, "Ce samedi, on ressort les vinyles.")
    for (const change of [{ date: "2026-12-13" }, { statut: "annulee" }, { heure: "22h" }] as Record<string, string>[]) {
      const f = legendeFinale("soiree", { ...faits, ...change })
      expect(f, JSON.stringify(change)).toMatchObject({ personnalisee: true, perimee: true })
      expect(f.texte).toBe(legende("soiree", { ...SOIREE, ...change }))
      expect(f.texte).not.toMatch(/vinyles/)
    }
    expect(legendeFinale("soiree", { ...faits, statut: "annulee" }).texte).toMatch(/^ANNULÉ/)
  })
  it("la retoucher après le changement la remet d'aplomb", () => {
    const avant = faitsAvecLegende("soiree", SOIREE, "Ce samedi, on ressort les vinyles.")
    const apres = faitsAvecLegende("soiree", { ...avant, date: "2026-12-13" }, "Ce dimanche, on ressort les vinyles.")
    expect(legendeFinale("soiree", apres)).toMatchObject({ texte: "Ce dimanche, on ressort les vinyles.", perimee: false })
  })
  it("revenir au texte proposé, ou tout effacer, retire sa légende", () => {
    const faits = faitsAvecLegende("soiree", SOIREE, "À moi.")
    expect(faitsAvecLegende("soiree", faits, legende("soiree", SOIREE))).toEqual(SOIREE)
    expect(faitsAvecLegende("soiree", faits, "   ")).toEqual(SOIREE)
  })
  it("alcool : la mention sanitaire revient au bas de sa légende s'il l'a retirée — une seule fois", () => {
    const MENTION = "L'abus d'alcool est dangereux pour la santé. À consommer avec modération."
    const base = { ...SOIREE, mention: MENTION }
    expect(legendeFinale("soiree", faitsAvecLegende("soiree", base, "Soirée dégustation.")).texte).toBe(`Soirée dégustation.\n\n${MENTION}`)
    const gardee = legendeFinale("soiree", faitsAvecLegende("soiree", base, `Soirée dégustation.\n${MENTION}`)).texte
    expect(gardee.split(MENTION)).toHaveLength(2)
  })
  it("le texte rangé : retours à la ligne unifiés, pas de caractère de contrôle, 2 200 signes au plus", () => {
    expect(nettoyerLegende(" a\r\nb\u0000\u0007c\n\nd ")).toBe(" a\nbc\n\nd ")
    expect(nettoyerLegende("x".repeat(LEGENDE_MAX))).toHaveLength(LEGENDE_MAX)
    expect(nettoyerLegende("x".repeat(LEGENDE_MAX + 1))).toBeNull()
    expect(nettoyerLegende(42)).toBeNull()
    expect(nettoyerLegende("")).toBe("")
  })
})

describe("la légende rangée par le serveur", () => {
  const AVEC = faitsAvecLegende("soiree", SOIREE, "À moi.")
  it("ce que l'éditeur a en main et ce que le serveur range sont identiques", () => {
    expect(rangerLaLegende("soiree", SOIREE, AVEC)).toEqual(AVEC)
  })
  it("pas de légende dans la demande : elle est retirée (retour à la proposée, ou « Annuler »)", () => {
    expect(rangerLaLegende("soiree", AVEC, SOIREE)).toEqual(SOIREE)
    expect(rangerLaLegende("soiree", AVEC, { ...SOIREE, legende: "  " })).toEqual(SOIREE)
  })
  it("sans proposée jointe, c'est celle du serveur ; trop longue ou pas un texte : refus", () => {
    expect(rangerLaLegende("soiree", SOIREE, { legende: "À moi." })!.legende_source).toBe(legende("soiree", SOIREE))
    expect(rangerLaLegende("soiree", SOIREE, { legende: "x".repeat(LEGENDE_MAX + 1) })).toBeNull()
    expect(rangerLaLegende("soiree", SOIREE, { legende: 12 })).toBeNull()
    expect(rangerLaLegende("soiree", SOIREE, { legende: "ok", legende_source: {} })).toBeNull()
  })
  it("une proposée fausse ne fait que périmer la légende : c'est la proposée qui part", () => {
    const f = rangerLaLegende("soiree", SOIREE, { legende: "Texte glissé.", legende_source: "autre chose" })!
    expect(legendeFinale("soiree", f)).toMatchObject({ perimee: true, texte: legende("soiree", SOIREE) })
  })
  it("seule la légende a changé : reconnu, quel que soit l'ordre des faits", () => {
    expect(seuleLaLegendeChange(SOIREE, AVEC)).toBe(true)
    expect(seuleLaLegendeChange(AVEC, Object.fromEntries(Object.entries(SOIREE).reverse()))).toBe(true)
    expect(seuleLaLegendeChange(SOIREE, { ...AVEC, heure: "22h" })).toBe(false)
    expect(seuleLaLegendeChange(SOIREE, { ...SOIREE })).toBe(false)
  })
})

describe("les variantes proposées", () => {
  it("complète, courte, avec invitation : les mêmes faits, rien d'inventé", () => {
    const v = variantes("soiree", SOIREE)
    expect(v.map(x => x.id)).toEqual(["complete", "courte", "invitation"])
    expect(v[0].texte).toBe(legende("soiree", SOIREE))
    expect(v[1].texte.length).toBeLessThan(v[0].texte.length)
    expect(v[1].texte).toMatch(/^Soirée années 80\n/)
    expect(v[1].texte).toMatch(/Le Comptoir · 3 rue du Port$/)
    expect(v[1].texte).not.toMatch(/DJ/)
    // L'invitation vient avant la signature.
    expect(v[2].texte).toMatch(/On vous attend\.\n\nLe Comptoir · 3 rue du Port$/)
    expect(v[2].texte.replace("On vous attend.\n\n", "").replace(/\n+/g, "\n")).toBe(v[0].texte.replace(/\n+/g, "\n"))
  })
  it("alcool, soirée annulée ou reportée : pas de phrase d'invitation", () => {
    expect(variantes("soiree", SOIREE, [], true).map(x => x.id)).not.toContain("invitation")
    expect(variantes("soiree", { ...SOIREE, mention: "L'abus d'alcool est dangereux pour la santé." }).map(x => x.id)).not.toContain("invitation")
    expect(variantes("soiree", { ...SOIREE, statut: "annulee" }).map(x => x.id)).not.toContain("invitation")
    expect(variantes("soiree", { ...SOIREE, statut: "reportee" }).map(x => x.id)).not.toContain("invitation")
  })
  it("la courte garde la mention sanitaire", () => {
    const MENTION = "L'abus d'alcool est dangereux pour la santé."
    const courte = variantes("soiree", { ...SOIREE, mention: MENTION }).find(x => x.id === "courte")!
    expect(courte.texte).toContain(MENTION)
  })
  it("un programme ou des horaires n'ont pas de version courte : leur liste est l'annonce", () => {
    expect(variantes("horaires", { surtitre: "Nos horaires", nombre: "2", h1_jours: "Lundi", h1_heures: "9h–18h", h2_jours: "Mardi", h2_heures: "9h–18h", nom: "Le Comptoir" }).map(x => x.id)).not.toContain("courte")
  })
})

describe("les mots-dièse", () => {
  it("ceux de l'annonce et le nom du commerce, aucun d'office", () => {
    expect(motsDiese("soiree", { nom: "Le Comptoir d'essai" })).toEqual(["#soirée", "#sortir", "#agenda", "#LeComptoirDEssai"])
    expect(motsDiese("fermeture", { nom: "" })).toEqual(["#fermeture", "#infospratiques"])
    expect(legende("soiree", SOIREE)).not.toMatch(/#/)
  })
  it("un toucher l'ajoute au bas, un second le retire ; les suivants prolongent la même ligne", () => {
    const un = basculerMotDiese("Ce samedi.", "#soirée")
    expect(un).toBe("Ce samedi.\n\n#soirée")
    const deux = basculerMotDiese(un, "#sortir")
    expect(deux).toBe("Ce samedi.\n\n#soirée #sortir")
    expect(aLeMotDiese(deux, "#Sortir")).toBe(true)
    expect(basculerMotDiese(deux, "#soirée")).toBe("Ce samedi.\n\n#sortir")
    expect(basculerMotDiese(basculerMotDiese(deux, "#soirée"), "#sortir")).toBe("Ce samedi.")
  })
})
