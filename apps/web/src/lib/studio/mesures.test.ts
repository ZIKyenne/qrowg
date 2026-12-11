import { describe, it, expect } from "vitest"
import { dureeLisible, evenement, origineDuFichier, estSecondeCreationAutreJour, mesuresDuParcours, mesuresDuStudio, NOMS_EVENEMENTS, type LigneEvenement } from "./mesures"
import { readFileSync } from "node:fs"
import { join } from "node:path"

describe("un événement ne porte que des champs techniques", () => {
  it("les faits, titres, adresses passés par erreur tombent", () => {
    const e = evenement("export_reussi", "export:x:1", "u1", { usage: "soiree", format: "story", duree_ms: 812.4, octets: 1234, titre: "Années 80", faits: { nom: "Bar" }, adresse: "1 rue X", origine: "gerant@bar.fr" } as any)
    expect(e).toEqual({ cle: "export:x:1", nom: "export_reussi", user_id: "u1", usage: "soiree", format: "story", duree_ms: 812, octets: 1234 })
  })
  it("pas de nombre négatif ni de texte libre", () => {
    expect(evenement("export_echoue", "k", "u", { duree_ms: -5, usage: "plat du jour !" })).toEqual({ cle: "k", nom: "export_echoue", user_id: "u", duree_ms: 0 })
    expect(NOMS_EVENEMENTS).toHaveLength(11)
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

describe("le parcours (v480)", () => {
  const T0 = Date.parse("2026-11-01T10:00:00Z"), H = 3600e3, J = 864e5
  const l = (nom: string, user_id: string, t: number, x: Partial<LigneEvenement> = {}): LigneEvenement => ({ nom, user_id, cree_le: new Date(t).toISOString(), ...x })
  const maintenant = new Date(T0 + 30 * J)

  it("la base SQL accepte exactement les noms du code (sinon l'insertion est avalée en silence)", () => {
    const sql = readFileSync(join(__dirname, "../../../../../supabase/migrations/20261211090000_studio_evenements_parcours.sql"), "utf8")
    const noms = [...sql.slice(sql.indexOf("check (nom in")).matchAll(/'([a-z_]+)'/g)].map(m => m[1])
    expect(noms.sort()).toEqual([...NOMS_EVENEMENTS].sort())
  })

  it("premier fichier par support : une fois par création et par support, le plus ancien", () => {
    const p = mesuresDuParcours([
      l("fichier_recupere", "u1", T0 + H, { projet_id: "p1", format: "story", duree_ms: 60e3 }),
      l("fichier_recupere", "u1", T0 + 2 * H, { projet_id: "p1", format: "story", duree_ms: 999e3, origine: "partage" }),
      l("fichier_recupere", "u2", T0 + H, { projet_id: "p2", format: "story", duree_ms: 120e3 }),
      l("fichier_recupere", "u2", T0 + H, { projet_id: "p2", format: "a4", duree_ms: 30e3 }),
    ], maintenant)
    expect(p.premierFichier).toEqual([{ format: "story", ms: 90e3, n: 2 }, { format: "a4", ms: 30e3, n: 1 }])
    expect(p.viaPartage).toEqual({ a: 1, sur: 4, pct: 25 })
  })

  it("parcours terminé = fichier récupéré ET déclaration ; une déclaration seule ne compte pas au dénominateur", () => {
    const p = mesuresDuParcours([
      l("fichier_recupere", "u1", T0, { projet_id: "p1", format: "story" }),
      l("fichier_recupere", "u1", T0, { projet_id: "p2", format: "story" }),
      l("publication_declaree", "u1", T0 + H, { projet_id: "p1", format: "story", origine: "premiere" }),
      l("publication_declaree", "u1", T0 + H, { projet_id: "p9", format: "story", origine: "premiere" }),
    ], maintenant)
    expect(p.parcoursTermines).toEqual({ a: 1, sur: 2, pct: 50 })
  })

  it("confirmation : la première par création ; correction comptée seulement après une confirmation", () => {
    const p = mesuresDuParcours([
      l("date_confirmee", "u1", T0, { projet_id: "p1", duree_ms: 10 * 60e3 }),
      l("date_confirmee", "u1", T0 + J, { projet_id: "p1", duree_ms: J }),
      l("date_confirmee", "u2", T0, { projet_id: "p2", duree_ms: 30 * 60e3 }),
      l("date_corrigee", "u1", T0 + 2 * J, { projet_id: "p1" }),
      l("date_corrigee", "u3", T0, { projet_id: "p3" }),
    ], maintenant)
    expect(p.confirmation).toEqual({ ms: 20 * 60e3, n: 2 })
    expect(p.correctionsApresConfirmation).toEqual({ a: 1, sur: 2, pct: 50 })
  })

  it("redéclaration : du support périmé à la redéclaration suivante du MÊME support", () => {
    const p = mesuresDuParcours([
      l("support_a_relire", "u1", T0, { projet_id: "p1", format: "story" }),
      l("publication_declaree", "u1", T0 - H, { projet_id: "p1", format: "story", origine: "premiere" }),
      l("publication_declaree", "u1", T0 + 2 * H, { projet_id: "p1", format: "post", origine: "redeclaration" }),
      l("publication_declaree", "u1", T0 + 3 * H, { projet_id: "p1", format: "story", origine: "redeclaration" }),
      l("support_a_relire", "u1", T0, { projet_id: "p1", format: "rappel" }),
    ], maintenant)
    expect(p.redeclaration).toEqual({ ms: 3 * H, n: 1, sur: 2 })
  })

  it("choix de soirée : médiane des durées valides, neuves et doublons évités", () => {
    const p = mesuresDuParcours([
      l("soiree_choisie", "u1", T0, { origine: "nouvelle", duree_ms: 4000 }),
      l("soiree_choisie", "u1", T0, { origine: "nouvelle", duree_ms: 8000 }),
      l("soiree_choisie", "u1", T0, { origine: "existante", duree_ms: null }),
    ], maintenant)
    expect(p.choixDeSoiree).toEqual({ ms: 6000, n: 2, nouvelles: 2, existantes: 1 })
  })

  it("retour la semaine suivante : seuls les comptes dont la semaine suivante est écoulée entrent au dénominateur", () => {
    const p = mesuresDuParcours([
      l("preparation_demarree", "revenu", T0), l("fichier_recupere", "revenu", T0 + 8 * J),
      l("preparation_demarree", "perdu", T0), l("fichier_recupere", "perdu", T0 + 15 * J),
      l("preparation_demarree", "trop-tot", T0 + 25 * J), l("preparation_demarree", "trop-tot", T0 + 26 * J),
      l("preparation_demarree", "hors-fenetre", T0 - 5 * J),
    ], maintenant)
    expect(p.retourSemaineSuivante).toMatchObject({ a: 1, sur: 2, pct: 50 })
    expect(p.retourSemaineSuivante.periode).toBe("première activité entre J-30 et J-14")
  })

  it("rien à mesurer : des données absentes, jamais des zéros trompeurs", () => {
    const p = mesuresDuParcours([], maintenant)
    expect(p.confirmation).toEqual({ ms: null, n: 0 })
    expect(p.parcoursTermines.pct).toBeNull()
    expect(p.retourSemaineSuivante.pct).toBeNull()
  })

  it("une durée se lit", () => {
    expect(dureeLisible(42_000)).toBe("42 s")
    expect(dureeLisible(7 * 60e3)).toBe("7 min")
    expect(dureeLisible(3 * H)).toBe("3 h")
    expect(dureeLisible(2.5 * J)).toBe("2,5 j")
  })
})

describe("le raccourci « À faire » (cahier, ligne 1)", () => {
  const T0 = Date.parse("2026-11-01T10:00:00Z")
  const f = (projet_id: string, format: string, usage: string, origine: string, duree_ms: number, t = T0): LigneEvenement =>
    ({ nom: "fichier_recupere", user_id: "u", projet_id, format, usage, origine, duree_ms, cree_le: new Date(t).toISOString() })

  it("la voie et l'entrée se lisent dans l'origine, sans champ de plus", () => {
    expect(origineDuFichier("partage", "afaire")).toBe("partage_afaire")
    expect(origineDuFichier(null, null)).toBe("telechargement")
    expect(origineDuFichier("n'importe", "ailleurs")).toBe("telechargement")
    expect(origineDuFichier(null, "afaire", true)).toBe("pack_afaire")
    expect(evenement("fichier_recupere", "k", "u", { origine: "partage_afaire" }).origine).toBe("partage_afaire")
  })

  it("compare sur des tâches semblables (même usage, même support), au premier fichier de chaque création", () => {
    const p = mesuresDuParcours([
      f("p1", "story", "soiree", "telechargement_afaire", 60e3),
      f("p1", "story", "soiree", "telechargement", 1e9, T0 + 1),
      f("p2", "story", "soiree", "telechargement_afaire", 120e3),
      f("p3", "story", "soiree", "partage", 600e3),
      f("p4", "post", "fermeture", "pack", 300e3),
      { nom: "publication_declaree", user_id: "u", projet_id: "p1", format: "story", origine: "premiere", cree_le: new Date(T0 + 5).toISOString() },
    ], new Date(T0 + 30 * 864e5))
    expect(p.raccourci).toEqual([
      { usage: "soiree", format: "story", afaire: { ms: 90e3, n: 2 }, autre: { ms: 600e3, n: 1 } },
      { usage: "fermeture", format: "post", afaire: { ms: null, n: 0 }, autre: { ms: 300e3, n: 1 } },
    ])
    expect(p.parcoursTerminesDepuisAFaire).toEqual({ a: 1, sur: 2, pct: 50 })
    expect(p.viaPartage).toEqual({ a: 1, sur: 5, pct: 20 })
  })
})
