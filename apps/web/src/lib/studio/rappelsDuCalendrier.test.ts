import { describe, it, expect } from "vitest"

// v536 — les rappels pilotés par le calendrier : la story d'annonce trois jours
// avant la soirée (sans que le gérant ait rien choisi), et le programme du mois
// suivant décidé par la date, pas par une publication.

import { echeanceDAnnonceDuCalendrier, fileDesAnnonces, JOURS_AVANT_LANNONCE } from "./projets"
import { programmeDuMoisSuivant, JOURS_AVANT_LE_MOIS } from "./changements"
import { prochaineEtape } from "./parcours"
import type { Soiree } from "./soirees"

const soiree = (f: Record<string, string> = {}, o: Record<string, unknown> = {}) => ({ usage: "soiree" as const, faits: { date: "2026-12-19", statut: "prevue", ...f }, a_confirmer: [] as string[], etat: "pret" as const, ...o }) as any

describe("la story d'annonce, trois jours avant", () => {
  it("le jour du calendrier : J−3 ; s'il est passé, aujourd'hui ; jamais le jour même", () => {
    expect(JOURS_AVANT_LANNONCE).toBe(3)
    expect(echeanceDAnnonceDuCalendrier(soiree(), "2026-12-01")).toBe("2026-12-16")
    expect(echeanceDAnnonceDuCalendrier(soiree(), "2026-12-16")).toBe("2026-12-16")
    expect(echeanceDAnnonceDuCalendrier(soiree(), "2026-12-17")).toBe("2026-12-17")
    expect(echeanceDAnnonceDuCalendrier(soiree(), "2026-12-18")).toBe("2026-12-18")
    // Le jour J, c'est le rappel qui se publie ; après, plus rien.
    expect(echeanceDAnnonceDuCalendrier(soiree(), "2026-12-19")).toBeNull()
    expect(echeanceDAnnonceDuCalendrier(soiree(), "2026-12-20")).toBeNull()
    // Le passage d'un mois et d'une année.
    expect(echeanceDAnnonceDuCalendrier(soiree({ date: "2027-01-02" }), "2026-12-01")).toBe("2026-12-30")
  })

  it("une soirée annulée, à la date incertaine, mise de côté ou illisible n'a pas de jour", () => {
    expect(echeanceDAnnonceDuCalendrier(soiree({ statut: "annulee" }), "2026-12-01")).toBeNull()
    expect(echeanceDAnnonceDuCalendrier(soiree({}, { a_confirmer: ["date"] }), "2026-12-01")).toBeNull()
    expect(echeanceDAnnonceDuCalendrier(soiree({}, { etat: "ecarte" }), "2026-12-01")).toBeNull()
    expect(echeanceDAnnonceDuCalendrier(soiree({ date: "samedi" }), "2026-12-01")).toBeNull()
    expect(echeanceDAnnonceDuCalendrier({ ...soiree(), usage: "fermeture" }, "2026-12-01")).toBeNull()
    expect(echeanceDAnnonceDuCalendrier(soiree(), "aujourd'hui")).toBeNull()
  })

  it("la file : le jour choisi par le gérant fait foi ; sans lui (ou s'il ne convient plus), celui du calendrier", () => {
    const projets = new Map([["choisi", soiree()], ["libre", soiree()], ["perime", soiree({ date: "2026-12-14" })], ["publiee", soiree()], ["annulee", soiree({ statut: "annulee" })]])
    const lignes = [
      { projet_id: "choisi", support: "story", statut: "a_faire", echeance: "2026-12-12" },
      { projet_id: "libre", support: "story", statut: "a_faire", echeance: null },
      { projet_id: "perime", support: "story", statut: "a_faire", echeance: "2026-12-16" }, // la soirée a été avancée au 14
      { projet_id: "publiee", support: "story", statut: "publie", echeance: null },
      { projet_id: "annulee", support: "story", statut: "a_faire", echeance: null },
      { projet_id: "libre", support: "rappel", statut: "a_faire", echeance: "2026-12-19" },
    ]
    expect(fileDesAnnonces(lignes, projets, "2026-12-10")).toEqual([
      { projetId: "perime", echeance: "2026-12-11", aujourdhui: false, auto: true },
      { projetId: "choisi", echeance: "2026-12-12", aujourdhui: false },
      { projetId: "libre", echeance: "2026-12-16", aujourdhui: false, auto: true },
    ])
    // La soirée approche : la story qui n'est pas partie est due aujourd'hui, chaque jour jusqu'à la veille.
    expect(fileDesAnnonces(lignes, projets, "2026-12-18").find(a => a.projetId === "libre")).toEqual({ projetId: "libre", echeance: "2026-12-18", aujourdhui: true, auto: true })
    expect(fileDesAnnonces(lignes, projets, "2026-12-19")).toEqual([])
  })

  it("« À faire » dit pourquoi : la soirée approche (calendrier) ou le jour était prévu (gérant)", () => {
    const base = { etat: "pret", aFaire: ["story", "post"], annonceAujourdhui: true }
    expect(prochaineEtape({ ...base, annonceDuCalendrier: true })).toMatchObject({ action: "Publier la story aujourd'hui", detail: "La soirée approche : story d'annonce à publier", cible: "format:story" })
    expect(prochaineEtape(base)).toMatchObject({ detail: "Story prévue aujourd'hui" })
    // Story déjà publiée : rien à réclamer.
    expect(prochaineEtape({ ...base, aFaire: ["post"], annonceDuCalendrier: true })?.detail).not.toMatch(/story/i)
  })
})

describe("le programme du mois suivant", () => {
  const S = (cle: string, date: string | null, statut = "prevue"): Soiree => ({ cle, blocId: "b", rang: 1, titre: "Soirée " + cle, date, dateTexte: "", heure: "", description: "", prix: "", lieu: "", icone: "", certitude: "structuree", statut } as Soiree)
  const janvier = [S("a", "2027-01-09"), S("b", "2027-01-23"), S("dec", "2026-12-31"), S("fev", "2027-02-06")]

  it("dans les sept derniers jours du mois, avec deux soirées prévues le mois suivant", () => {
    expect(JOURS_AVANT_LE_MOIS).toBe(7)
    expect(programmeDuMoisSuivant(janvier, [], "2026-12-24")).toBeNull()
    const ch = programmeDuMoisSuivant(janvier, [], "2026-12-25")!
    expect(ch).toMatchObject({ usage: "programme", cle: "programme-mois-2027-01-01", genre: "ajout", apres: { periode: { type: "mois", debut: "2027-01-01", fin: "2027-01-31" } } })
    expect(ch.usage === "programme" && ch.apres!.soirees.map(s => s.cle)).toEqual(["a", "b"])
    expect(programmeDuMoisSuivant(janvier, [], "2026-12-31")).not.toBeNull()
    // Le 1er janvier, « le mois suivant » est février : une seule soirée, rien.
    expect(programmeDuMoisSuivant(janvier, [], "2027-01-01")).toBeNull()
    // Février (28 jours) : la fenêtre s'ouvre le 22.
    const mars = [S("x", "2027-03-05"), S("y", "2027-03-19")]
    expect(programmeDuMoisSuivant(mars, [], "2027-02-21")).toBeNull()
    expect(programmeDuMoisSuivant(mars, [], "2027-02-22")).toMatchObject({ cle: "programme-mois-2027-03-01", apres: { periode: { fin: "2027-03-31" } } })
  })

  it("une seule soirée prévue, ou des annulées, ne font pas un programme ; l'annulée figure dans un programme qui existe", () => {
    expect(programmeDuMoisSuivant([S("a", "2027-01-09")], [], "2026-12-28")).toBeNull()
    expect(programmeDuMoisSuivant([S("a", "2027-01-09"), S("b", "2027-01-23", "annulee")], [], "2026-12-28")).toBeNull()
    expect(programmeDuMoisSuivant([S("a", "2027-01-09"), S("sans", null)], [], "2026-12-28")).toBeNull()
    const ch = programmeDuMoisSuivant([...janvier, S("c", "2027-01-16", "annulee")], [], "2026-12-28")!
    expect(ch.usage === "programme" && ch.apres!.soirees.map(s => s.cle)).toEqual(["a", "c", "b"])
  })

  it("un programme qui couvre déjà ces soirées (le même mois, ou leur semaine) n'en appelle pas un second", () => {
    const mois = { cle: "programme-mois-2027-01-01", periode: { type: "mois" as const, debut: "2027-01-01", fin: "2027-01-31" } }
    expect(programmeDuMoisSuivant(janvier, [mois], "2026-12-28")).toBeNull()
    const memeSemaine = [S("a", "2027-01-08"), S("b", "2027-01-09")]
    const semaine = { cle: "programme-semaine-2027-01-04", periode: { type: "semaine" as const, debut: "2027-01-04", fin: "2027-01-10" } }
    expect(programmeDuMoisSuivant(memeSemaine, [semaine], "2026-12-28")).toBeNull()
    // Une semaine qui n'en couvre qu'une partie ne suffit pas.
    expect(programmeDuMoisSuivant(janvier, [semaine], "2026-12-28")).not.toBeNull()
    expect(programmeDuMoisSuivant(janvier, [], "bientôt")).toBeNull()
  })
})
