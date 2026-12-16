import { describe, it, expect } from "vitest"

// v535 — le calendrier éditorial : la vue du mois, ce qui est publié, à publier,
// à vérifier, et ce que la page annonce sans que le Studio ait d'annonce.

import { etatDeLaCreation, evenementsSansAnnonce, joursDeLaCreation, moisDuCalendrier, moisVoisin, resumeDuMois, type CreationDuCalendrier } from "./calendrier"
import type { FaitsPublies } from "./faits"

const C = (id: string, usage: string, faits: Record<string, string>, etat = "pret", aFaire: string[] = []): CreationDuCalendrier => ({ id, usage, titre: faits.titre ?? usage, faits, etat, aFaire })
const AUJ = "2026-12-16"
const jourDe = (m: NonNullable<ReturnType<typeof moisDuCalendrier>>, iso: string) => m.semaines.flat().find(j => j.jour === iso)!

describe("le mois", () => {
  it("décembre 2026 : cinq semaines du lundi au dimanche, complétées par les mois voisins", () => {
    const m = moisDuCalendrier("2026-12", { creations: [], aujourdhui: AUJ })!
    expect(m.titre).toBe("Décembre 2026")
    expect(m.semaines).toHaveLength(5)
    expect(m.semaines.every(s => s.length === 7)).toBe(true)
    expect(m.semaines[0].map(j => j.jour)).toEqual(["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"])
    expect(m.semaines[0][0]).toMatchObject({ dansLeMois: false, numero: 30 })
    expect(m.semaines[4][6].jour).toBe("2027-01-03")
    expect(jourDe(m, AUJ)).toMatchObject({ aujourdhui: true, passe: false, dansLeMois: true })
    expect(jourDe(m, "2026-12-15")).toMatchObject({ aujourdhui: false, passe: true })
    expect(m.compte).toEqual({ manque: 0, bloque: 0, a_publier: 0, publie: 0 })
  })

  it("un mois qui déborde sur six semaines les montre toutes ; un mois illisible ne donne rien", () => {
    // Août 2026 commence un samedi : 31 jours sur six semaines.
    expect(moisDuCalendrier("2026-08", { creations: [], aujourdhui: AUJ })!.semaines).toHaveLength(6)
    // Février 2027 commence un lundi : quatre semaines pleines, la cinquième (hors mois) reste pour garder la hauteur ; la sixième non.
    expect(moisDuCalendrier("2027-02", { creations: [], aujourdhui: AUJ })!.semaines).toHaveLength(5)
    for (const v of ["2026-13", "2026-00", "décembre", "", "2026-1"]) expect(moisDuCalendrier(v, { creations: [], aujourdhui: AUJ }), v).toBeNull()
  })

  it("le mois voisin passe l'année", () => {
    expect(moisVoisin("2026-12", 1)).toBe("2027-01")
    expect(moisVoisin("2027-01", -1)).toBe("2026-12")
    expect(moisVoisin("2026-12", 0)).toBe("2026-12")
    expect(moisVoisin("n'importe", 1)).toBeNull()
  })

  it("sans « aujourd'hui » du commerce, rien n'est dit passé ni du jour", () => {
    const m = moisDuCalendrier("2026-12", { creations: [], aujourdhui: null })!
    expect(m.semaines.flat().some(j => j.passe || j.aujourdhui)).toBe(false)
  })
})

describe("ce qu'un jour porte", () => {
  it("une soirée à sa date, un match à la sienne, une fermeture sur chacun de ses jours ; le reste n'a pas de jour", () => {
    expect(joursDeLaCreation("soiree", { date: "2026-12-19" })).toEqual(["2026-12-19"])
    expect(joursDeLaCreation("match", { date: "2026-12-20" })).toEqual(["2026-12-20"])
    expect(joursDeLaCreation("fermeture", { debut: "2026-12-24", fin: "2026-12-26" })).toEqual(["2026-12-24", "2026-12-25", "2026-12-26"])
    expect(joursDeLaCreation("fermeture", { debut: "2026-12-24", fin: "" })).toEqual(["2026-12-24"])
    expect(joursDeLaCreation("fermeture", { debut: "2026-12-24", fin: "2026-12-20" })).toEqual(["2026-12-24"])
    expect(joursDeLaCreation("fermeture", { debut: "2026-01-01", fin: "2026-12-31" })).toHaveLength(62)
    for (const u of ["horaires", "plat", "menu", "programme", "recrutement"]) expect(joursDeLaCreation(u, { date: "2026-12-19", debut: "2026-12-19" }), u).toEqual([])
    expect(joursDeLaCreation("soiree", { date: "19 décembre" })).toEqual([])
  })

  it("où en est une création : mise de côté → absente ; pas prête → à vérifier ; supports restants → à publier ; sinon publiée", () => {
    expect(etatDeLaCreation({ etat: "ecarte", aFaire: ["story"] })).toBeNull()
    for (const e of ["a_confirmer", "a_relire", "conflit", "source_annulee"]) expect(etatDeLaCreation({ etat: e, aFaire: [] }), e).toBe("bloque")
    expect(etatDeLaCreation({ etat: "pret", aFaire: ["story"] })).toBe("a_publier")
    expect(etatDeLaCreation({ etat: "pret", aFaire: [] })).toBe("publie")
  })

  it("le mois placé : soirées, fermeture, publications datées et manques, le plus pressant d'abord dans chaque jour", () => {
    const creations = [
      C("quiz", "soiree", { titre: "Quiz musical", date: "2026-12-19" }, "pret", ["story", "rappel"]),
      C("karaoke", "soiree", { titre: "Karaoké", date: "2026-12-19" }, "a_confirmer", ["story"]),
      C("noel", "fermeture", { titre: "Fermeture", debut: "2026-12-24", fin: "2026-12-26" }, "pret", []),
      C("ecartee", "soiree", { titre: "Annulée", date: "2026-12-19" }, "ecarte", ["story"]),
      C("janvier", "soiree", { titre: "Galette", date: "2027-01-08" }, "pret", ["story"]),
      C("horaires", "horaires", {}, "pret", ["post"]),
    ]
    const m = moisDuCalendrier("2026-12", {
      creations, aujourdhui: AUJ,
      echeances: [{ projetId: "quiz", support: "story", jour: "2026-12-16" }, { projetId: "quiz", support: "rappel", jour: "2026-12-19" }, { projetId: "ecartee", support: "story", jour: "2026-12-17" }, { projetId: "inconnue", support: "story", jour: "2026-12-17" }],
      manques: [{ pageId: "p1", quoi: "soirees", cle: "s9", titre: "Réveillon", debut: "2026-12-31", fin: "2026-12-31" }],
    })!
    expect(jourDe(m, "2026-12-16").entrees).toMatchObject([{ genre: "publication", id: "quiz", detail: "Story d'annonce à publier", etat: "a_publier", lien: "/dashboard/studio/quiz?ouvrir=format%3Astory" }])
    expect(jourDe(m, "2026-12-17").entrees).toEqual([])
    const le19 = jourDe(m, "2026-12-19")
    expect(le19.etat).toBe("bloque")
    expect(le19.entrees.map(e => [e.genre, e.id, e.etat])).toEqual([["evenement", "karaoke", "bloque"], ["evenement", "quiz", "a_publier"], ["publication", "quiz", "a_publier"]])
    expect(le19.entrees[2].detail).toBe("Rappel du jour J à publier")
    for (const j of ["2026-12-24", "2026-12-25", "2026-12-26"]) expect(jourDe(m, j)).toMatchObject({ etat: "publie", entrees: [{ id: "noel", detail: "Fermeture", lien: "/dashboard/studio/noel" }] })
    expect(jourDe(m, "2026-12-31")).toMatchObject({ etat: "manque", entrees: [{ genre: "manque", id: null, titre: "Réveillon", detail: "Sans annonce", lien: null, manque: { cle: "s9" } }] })
    // Une fermeture de trois jours compte pour UNE ; une publication datée ne compte pas en plus de sa soirée.
    expect(m.compte).toEqual({ manque: 1, bloque: 1, a_publier: 1, publie: 1 })
    expect(resumeDuMois(m.compte)).toBe("1 sans annonce · 1 à vérifier · 1 à publier · 1 publiée")
    // Janvier : la galette seule.
    expect(moisDuCalendrier("2027-01", { creations, aujourdhui: AUJ })!.compte).toEqual({ manque: 0, bloque: 0, a_publier: 1, publie: 0 })
  })

  it("une publication datée d'une annonce à vérifier est elle-même à vérifier ; le résumé d'un mois vide est vide", () => {
    const m = moisDuCalendrier("2026-12", { creations: [C("k", "soiree", { date: "2026-12-19" }, "a_relire", ["story"])], echeances: [{ projetId: "k", support: "story", jour: "2026-12-17" }], aujourdhui: AUJ })!
    expect(jourDe(m, "2026-12-17").entrees[0].etat).toBe("bloque")
    expect(resumeDuMois({ manque: 0, bloque: 0, a_publier: 0, publie: 0 })).toBe("")
    expect(resumeDuMois({ manque: 2, bloque: 0, a_publier: 3, publie: 4 })).toBe("2 sans annonce · 3 à publier · 4 publiées")
  })
})

describe("ce que la page annonce et que le Studio n'a pas", () => {
  const S = (cle: string, date: string | null, statut = "prevue", titre = "Soirée " + cle) => ({ cle, blocId: "b", rang: 1, titre, date, dateTexte: "", heure: "", description: "", prix: "", lieu: "", icone: "", certitude: "structuree" as const, statut: statut as "prevue" })
  const faits = (soirees: ReturnType<typeof S>[], fermeture: FaitsPublies["fermeture"] = null): FaitsPublies => ({ v: 1, fuseau: "Europe/Paris", fermeture, horaires: null, soirees })

  it("une soirée datée à venir sans création est un manque ; passée, annulée, sans date ou déjà créée : non", () => {
    const sources = [{ pageId: "p1", faits: faits([S("a", "2026-12-19"), S("b", "2026-12-20"), S("passee", "2026-12-10"), S("annulee", "2026-12-21", "annulee"), S("floue", null), S("c", "2026-12-16")]) }]
    const r = evenementsSansAnnonce(sources, new Set(["p1:a"]), AUJ)
    expect(r.map(x => x.cle)).toEqual(["c", "b"])
    expect(r[0]).toEqual({ pageId: "p1", quoi: "soirees", cle: "c", titre: "Soirée c", debut: "2026-12-16", fin: "2026-12-16" })
    // Une clé enregistrée sans le préfixe de page (anciens projets) est reconnue aussi.
    expect(evenementsSansAnnonce(sources, new Set(["p1:a", "b", "c"]), AUJ)).toEqual([])
  })

  it("une fermeture pas terminée sans création est un manque, sur toute sa période ; terminée ou déjà créée : non", () => {
    const f = { cle: "fermeture-2026-12-24-r3", debut: "2026-12-24", fin: "2026-12-26", reouverture: null, texte: "" }
    expect(evenementsSansAnnonce([{ pageId: "p1", faits: faits([], f) }], new Set(), AUJ)).toEqual([{ pageId: "p1", quoi: "fermeture", cle: f.cle, titre: "Fermeture", debut: "2026-12-24", fin: "2026-12-26" }])
    expect(evenementsSansAnnonce([{ pageId: "p1", faits: faits([], f) }], new Set([`p1:${f.cle}`]), AUJ)).toEqual([])
    expect(evenementsSansAnnonce([{ pageId: "p1", faits: faits([], f) }], new Set(), "2026-12-27")).toEqual([])
    const m = moisDuCalendrier("2026-12", { creations: [], manques: evenementsSansAnnonce([{ pageId: "p1", faits: faits([], f) }], new Set(), AUJ), aujourdhui: AUJ })!
    expect(m.semaines.flat().filter(j => j.etat === "manque").map(j => j.jour)).toEqual(["2026-12-24", "2026-12-25", "2026-12-26"])
    expect(m.compte.manque).toBe(1)
  })

  it("sans jour du commerce, ou sans photo de la page : aucun manque inventé", () => {
    expect(evenementsSansAnnonce([{ pageId: "p1", faits: faits([S("a", "2026-12-19")]) }], new Set(), null)).toEqual([])
    expect(evenementsSansAnnonce([{ pageId: "p1", faits: null }], new Set(), AUJ)).toEqual([])
  })
})
