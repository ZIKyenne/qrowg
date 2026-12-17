import { describe, it, expect } from "vitest"

// Studio — étape 2 : soirées, programmes, rappels, annulations, reports.
// Les règles PURES : lecture de la page, changements, projets, rendu.

import { dateDeSoiree, heureDe, statutDe, soireesDeLaPage, titreSansStatut, type Soiree } from "./soirees"
import { comparer, programmesDeLaRevision, periodePour, cleDeProgramme, type Changement } from "./changements"
import {
  appliquerChangement, confirmerFait, deciderRetrait, etatDuProjet, publicationPossible, fileDesRappels, echeanceDuRappel,
  concerneLAlcool, nomDeFichier, baseDuNom, MENTION_ALCOOL, type Projet,
} from "./projets"
import { MODELES, modele, sceneDuProjet, ecransDu, legende, textesDesFaits } from "./modeles"
import { controlesDeScene } from "./scene"
import type { FaitsPublies } from "./faits"
import type { Identite } from "./identite"

const NOW = new Date("2026-12-01T09:00:00Z")
const AUJ = "2026-12-01"
const ID: Identite = {
  nom: "The Red Fish", adresse: "12 rue du Port, 51100 Reims", instagram: "@theredfish", logo: "", photo: "", police: "serif",
  couleurs: { fond: "#0B0B0B", surface: "#161616", texte: "#F2E8D5", primaire: "#E0313F", accent: "#E0313F", discret: "#BDB4A4" },
}
const MOD = { id: "encadree-soiree", version: 1 }

const soiree = (o: Partial<Soiree> & { titre: string; date: string | null }): Soiree => ({
  blocId: "b", rang: 1, dateTexte: o.date ?? "", heure: "", description: "", prix: "", lieu: "", icone: "", certitude: "structuree", statut: "prevue", ...o,
})
const faits = (soirees: Soiree[]): FaitsPublies => ({ v: 1, fuseau: "Europe/Paris", fermeture: null, horaires: null, soirees })

describe("les dates écrites à la main (v513)", () => {
  const le15 = new Date("2026-12-15T00:00:00Z")
  const lue = (t: string) => dateDeSoiree(t, le15)?.date ?? null

  it("une vieille soirée restée sur la page ne revient pas comme celle de l'an prochain", () => {
    expect(lue("19 septembre")).toBeNull()
    expect(lue("19/09")).toBeNull()
    // Hier reste hier, et le printemps prochain s'annonce déjà.
    expect(lue("10 décembre")).toBe("2026-12-10")
    expect(lue("14 février")).toBe("2027-02-14")
    expect(lue("19 septembre 2027"), "l'année écrite fait foi").toBe("2027-09-19")
  })

  it("« samedi 19 », sans mois : le seul samedi 19 à venir", () => {
    expect(lue("Samedi 19 · 21h")).toBe("2026-12-19")
    expect(lue("vendredi 1er")).toBe("2027-01-01")
    expect(lue("lundi 19"), "aucun lundi 19 dans les deux mois").toBeNull()
  })

  it("un jour seul ou une habitude ne disent pas quel jour", () => {
    expect(lue("samedi")).toBeNull()
    expect(lue("tous les jeudis")).toBeNull()
    expect(lue("samedi 21h")).toBeNull()
  })

  it("la négation ne fait pas une annulation", () => {
    expect(statutDe("La soirée n'est pas annulée")).toBe("prevue")
    expect(statutDe("Concert non reporté, on vous attend")).toBe("prevue")
    expect(statutDe("Annulé, pas reporté")).toBe("annulee")
  })
})

describe("lecture des soirées", () => {
  it("l'heure écrite à la main, sans rien inventer", () => {
    expect(heureDe("27 décembre · 21h")).toBe("21h")
    expect(heureDe("de 21h30 à 2h")).toBe("21h30 – 2h")
    expect(heureDe("27 décembre")).toBe("")
  })

  it("la convention d'annulation est le TEXTE (« Annulé », « Reporté »), en mots entiers", () => {
    expect(statutDe("ANNULÉ — Années 80")).toBe("annulee")
    expect(statutDe("Soirée reportée au 9 janvier")).toBe("reportee")
    expect(statutDe("Annulation gratuite jusqu'à 48 h")).toBe("prevue")
    expect(statutDe("Le reportage photo de la soirée")).toBe("prevue")
    // Le nom garde ce que les clients connaissent ; le sort va dans l'étiquette.
    expect(titreSansStatut("ANNULÉ — Années 80-90")).toBe("Années 80-90")
    expect(titreSansStatut("Années 80-90 (reportée)")).toBe("Années 80-90")
    expect(titreSansStatut("Reportage")).toBe("Reportage")
    expect(titreSansStatut("Annulé")).toBe("Annulé")
  })

  it("une timeline qui raconte une histoire ou le déroulé d'une soirée n'est PAS un programme", () => {
    const histoire = soireesDeLaPage([{ id: "t", type: "timeline", content: { e1_date: "2020", e1_title: "Création", e2_date: "18h", e2_title: "Happy hour" } }], NOW)
    expect(histoire).toEqual([])
    const redFish = soireesDeLaPage([{ id: "t", type: "timeline", content: { e1_date: "19 décembre", e1_title: "Beaujolais", e2_date: "plus tard", e2_title: "Surprise", e3_date: "27 décembre · 21h", e3_title: "Années 80-90" } }], NOW)
    expect(redFish.map(s => [s.titre, s.date, s.heure, s.certitude])).toEqual([["Beaujolais", "2026-12-19", "", "lue"], ["Années 80-90", "2026-12-27", "21h", "lue"]])
  })

  it("bloc « Programme » : une ligne datée d'un jour est une soirée (page The red fish2, 9 déc.)", () => {
    // Contenu réel : le Studio n'y lisait AUCUNE soirée, et « Préparer » se taisait.
    const [s, ...rien] = soireesDeLaPage([{ id: "p", type: "event_program", content: { title: "Programme", s1_time: "10/12", s1_title: "Soirée CHAMPAGNE", s1_desc: "castelneau, baty ...." } }], NOW)
    expect(rien).toEqual([])
    expect(s).toMatchObject({ titre: "Soirée CHAMPAGNE", date: "2026-12-10", heure: "", description: "castelneau, baty ....", certitude: "lue", statut: "prevue", rang: 1 })
  })

  it("bloc « Programme » : le déroulé d'UNE soirée (heures seules) n'en crée aucune ; la date peut être dans le titre", () => {
    const deroule = soireesDeLaPage([{ id: "p", type: "event_program", content: { s1_time: "20h", s1_title: "Accueil", s2_time: "21h30", s2_title: "Concert" } }], NOW)
    expect(deroule).toEqual([])
    const [s] = soireesDeLaPage([{ id: "p", type: "event_program", content: { s1_time: "21h", s1_title: "Quiz musical · 12 décembre" } }], NOW)
    expect(s).toMatchObject({ date: "2026-12-12", heure: "21h" })
  })

  it("bloc « Programme » : une ligne sans titre ne s'affiche pas, donc ne compte pas", () => {
    expect(soireesDeLaPage([{ id: "p", type: "event_program", content: { s1_time: "12/12", s1_title: "" } }], NOW)).toEqual([])
  })

  it("« Infos événement » : date structurée, heure, tarif, lieu", () => {
    const [s] = soireesDeLaPage([{ id: "e", type: "event_info", content: { name: "Quiz", date: "2026-12-12", time: "21h00 - 23h00", price: "5 €", location: "Salle du haut" } }], NOW)
    expect(s).toMatchObject({ titre: "Quiz", date: "2026-12-12", heure: "21h – 23h", prix: "5 €", lieu: "Salle du haut", certitude: "structuree", statut: "prevue" })
  })
})

describe("changements de soirées", () => {
  const a = soiree({ cle: "s-a", titre: "Beaujolais", date: "2026-12-19", rang: 1 })
  const b = soiree({ cle: "s-b", titre: "Années 80-90", date: "2026-12-27", rang: 2 })

  it("annulée sur la page → genre « annulation » ; reportée → « report » ; ponctuation → rien", () => {
    const annulee = comparer(faits([a, b]), faits([a, { ...b, cle: undefined, titre: "ANNULÉ - Années 80-90", statut: "annulee" }]), 3, AUJ)
    expect(annulee.changements).toMatchObject([{ usage: "soiree", cle: "s-b", genre: "annulation" }])
    const reportee = comparer(faits([a, b]), faits([a, { ...b, cle: undefined, date: "2027-01-09", statut: "reportee" }]), 3, AUJ)
    expect(reportee.changements).toMatchObject([{ cle: "s-b", genre: "report" }])
    expect(comparer(faits([a, b]), faits([a, { ...b, cle: undefined, titre: "Années 80/90 !" }]), 3, AUJ).changements).toEqual([])
  })

  it("une soirée qui apparaît déjà annulée n'est annoncée nulle part", () => {
    const c = comparer(faits([a]), faits([a, soiree({ titre: "ANNULÉ Karaoké", date: "2026-12-20", statut: "annulee", rang: 3 })]), 3, AUJ)
    expect(c.changements).toEqual([])
  })

  it("deux soirées d'un même mois touchées ensemble → un programme du mois ; une seule → pas de programme", () => {
    const c = comparer(faits([]), faits([a, b]), 2, AUJ)
    const prog = programmesDeLaRevision([], c.faits.soirees, c.changements, AUJ)
    expect(prog).toMatchObject([{ usage: "programme", cle: "programme-mois-2026-12-01", genre: "ajout" }])
    expect((prog[0] as any).apres.soirees.map((s: Soiree) => s.titre)).toEqual(["Beaujolais", "Années 80-90"])
    const seule = comparer(faits([a]), faits([a, b]), 2, AUJ)
    expect(programmesDeLaRevision([], seule.faits.soirees, seule.changements, AUJ)).toEqual([])
  })

  it("la semaine quand tout tient en sept jours (du lundi), sinon le mois", () => {
    expect(periodePour(["2026-12-15", "2026-12-18"])).toEqual({ type: "semaine", debut: "2026-12-14", fin: "2026-12-20" })
    expect(periodePour(["2026-12-19", "2026-12-21"])).toMatchObject({ type: "mois", debut: "2026-12-01", fin: "2026-12-31" })
  })

  it("un programme EXISTANT suit chaque correction d'une de ses soirées, même seule ; vidé, il est marqué retiré", () => {
    const periode = periodePour(["2026-12-19", "2026-12-27"])
    const existants = [{ cle: cleDeProgramme(periode), periode }]
    const corrige = comparer(faits([a, b]), faits([a, { ...b, cle: undefined, heure: "22h" }]), 3, AUJ)
    expect(programmesDeLaRevision(existants, corrige.faits.soirees, corrige.changements, AUJ)).toMatchObject([{ cle: "programme-mois-2026-12-01", genre: "modification" }])
    const vide = comparer(faits([a, b]), faits([]), 3, AUJ)
    expect(programmesDeLaRevision(existants, vide.faits.soirees, vide.changements, AUJ)).toMatchObject([{ genre: "suppression" }])
  })
})

describe("projets de soirée", () => {
  const ajout = (s: Soiree): Changement => ({ usage: "soiree", cle: s.cle!, genre: "ajout", avant: null, apres: s, champs: [] })

  it("heure devinée dans le texte → confirmée avec la date, d'un seul geste ; structurée → rien à confirmer", () => {
    const lue = (appliquerChangement(null, ajout(soiree({ cle: "s", titre: "Quiz", date: "2026-12-27", heure: "21h", certitude: "lue" })), 2, ID, MOD) as { projet: Projet }).projet
    expect(lue.a_confirmer).toEqual(["date", "heure"])
    expect(publicationPossible(lue)).toEqual({ ok: false, phrase: "Confirmez d'abord la date et l'heure, lues dans le texte de votre page." })
    const sansHeure = (appliquerChangement(null, ajout(soiree({ cle: "s", titre: "Quiz", date: "2026-12-27", certitude: "lue" })), 2, ID, MOD) as { projet: Projet }).projet
    expect(sansHeure.a_confirmer).toEqual(["date"]) // une heure absente reste absente : rien à confirmer
    const structuree = (appliquerChangement(null, ajout(soiree({ cle: "s", titre: "Quiz", date: "2026-12-27", heure: "21h" })), 2, ID, MOD) as { projet: Projet }).projet
    expect(structuree.a_confirmer).toEqual([])
    // Date confirmée, puis l'heure change dans le texte : seule l'heure revient à confirmer.
    const confirmee = confirmerFait(confirmerFait(lue, "date"), "heure")
    expect(confirmee.a_confirmer).toEqual([])
    const s = soiree({ cle: "s", titre: "Quiz", date: "2026-12-27", heure: "21h", certitude: "lue" })
    const modif: Changement = { usage: "soiree", cle: "s", genre: "modification", avant: s, apres: { ...s, heure: "22h" }, champs: ["heure"] }
    const p = (appliquerChangement(confirmee, modif, 3, ID, MOD) as { projet: Projet }).projet
    expect(p.a_confirmer).toEqual(["heure"])
    expect(publicationPossible(p)).toEqual({ ok: false, phrase: "Confirmez d'abord l'heure, lue dans le texte de votre page." })
  })

  it("date lue dans un texte libre → à confirmer : pas prête, pas de rappel, pas déclarable publiée", () => {
    const d = appliquerChangement(null, ajout(soiree({ cle: "s", titre: "Années 80", date: "2026-12-27", certitude: "lue" })), 2, ID, MOD)
    const p = (d as { projet: Projet }).projet
    expect(p.a_confirmer).toEqual(["date"])
    expect(etatDuProjet(p)).toBe("a_confirmer")
    expect(echeanceDuRappel(p)).toBeNull()
    expect(publicationPossible(p).ok).toBe(false)
    const ok = confirmerFait(p, "date")
    expect(ok.etat).toBe("pret")
    expect(echeanceDuRappel(ok)).toBe("2026-12-27")
  })

  it("alcool repéré → mention sanitaire d'office, relecture de la version exigée ; un mocktail n'en est pas", () => {
    expect(concerneLAlcool("Mocktails et jus pressés")).toBe(false)
    expect(concerneLAlcool("Vingt ans du bar")).toBe(false)
    expect(concerneLAlcool("Soirée Beaujolais nouveau")).toBe(true)
    const p = (appliquerChangement(null, ajout(soiree({ cle: "s", titre: "Happy hour cocktails", date: "2026-12-12" })), 2, ID, MOD) as { projet: Projet }).projet
    expect(p.alcool).toBe(true)
    expect(p.faits.mention).toBe(MENTION_ALCOOL)
    expect(etatDuProjet(p)).toBe("a_relire")
    expect(publicationPossible(p)).toMatchObject({ ok: false, phrase: expect.stringMatching(/relisez/) })
    expect(etatDuProjet({ ...p, relu_version: 1 })).toBe("pret")
    expect(etatDuProjet({ ...p, relu_version: 1, version: 2 })).toBe("a_relire") // une nouvelle version se relit
    const sansMention = (appliquerChangement(null, ajout(soiree({ cle: "s", titre: "Happy hour cocktails", date: "2026-12-12" })), 2, ID, MOD, { mentionAlcool: false }) as { projet: Projet }).projet
    // P0.1 : la préférence ne retire plus la mention, l'ancienne colonne est ignorée.
    expect(sansMention.faits.mention).toBe(MENTION_ALCOOL)
  })

  it("report publié : la nouvelle date attend confirmation, l'ancienne est gardée", () => {
    const avant = soiree({ cle: "s", titre: "Années 80", date: "2026-12-27" })
    const p = (appliquerChangement(null, ajout(avant), 2, ID, MOD) as { projet: Projet }).projet
    const apres = { ...avant, date: "2027-01-09", statut: "reportee" as const }
    const d = appliquerChangement(p, { usage: "soiree", cle: "s", genre: "report", avant, apres, champs: ["date", "statut"] }, 3, ID, MOD)
    const q = (d as { projet: Projet }).projet
    expect(q.faits).toMatchObject({ statut: "reportee", date: "2027-01-09", date_initiale: "2026-12-27" })
    expect(q.a_confirmer).toEqual(["date"])
    expect(textesDesFaits("soiree", q.faits, { aConfirmer: q.a_confirmer }).date_phrase).toBe("Nouvelle date à venir")
    expect(textesDesFaits("soiree", q.faits).date_phrase).toBe("Nouvelle date : Samedi 9 janvier")
  })

  it("soirée retirée de la page : le gérant tranche — annulation, report à SA date, ou rien", () => {
    const p = (appliquerChangement(null, ajout(soiree({ cle: "s", titre: "Années 80", date: "2026-12-27", heure: "21h" })), 2, ID, MOD) as { projet: Projet }).projet
    const retiree = (appliquerChangement(p, { usage: "soiree", cle: "s", genre: "suppression", avant: null, apres: null, champs: [], ambigu: true }, 3, ID, MOD) as { projet: Projet }).projet
    expect(retiree.etat).toBe("source_annulee")
    expect(echeanceDuRappel(retiree)).toBeNull()
    const annulee = deciderRetrait(retiree, { choix: "annuler" })!
    expect(annulee).toMatchObject({ etat: "pret", version: 2, faits: { statut: "annulee" } })
    expect(textesDesFaits("soiree", annulee.faits)).toMatchObject({ etiquette: "Annulée", date_phrase: "Prévue le dimanche 27 décembre", infos: "" })
    expect(echeanceDuRappel(annulee)).toBeNull()
    const reportee = deciderRetrait(retiree, { choix: "reporter", date: "2027-01-09" })!
    expect(reportee.faits).toMatchObject({ statut: "reportee", date: "2027-01-09", date_initiale: "2026-12-27" })
    expect(reportee.a_confirmer).toEqual([]) // la date vient du gérant : elle est confirmée
    expect(deciderRetrait(retiree, { choix: "reporter", date: "" })).toBeNull()
    expect(deciderRetrait(retiree, { choix: "ecarter" })!.etat).toBe("ecarte")
  })
})

describe("file des rappels du jour J", () => {
  it("datés, à venir, soirée toujours prévue — l'annulation la vide", () => {
    const projets = new Map<string, any>([
      ["p1", { usage: "soiree", etat: "pret", a_confirmer: [], faits: { date: "2026-12-01", statut: "prevue" } }],
      ["p2", { usage: "soiree", etat: "pret", a_confirmer: [], faits: { date: "2026-12-27", statut: "prevue" } }],
      ["p3", { usage: "soiree", etat: "pret", a_confirmer: [], faits: { date: "2026-12-20", statut: "annulee" } }],
      ["p4", { usage: "soiree", etat: "a_confirmer", a_confirmer: ["date"], faits: { date: "2026-12-22", statut: "prevue" } }],
      ["p5", { usage: "soiree", etat: "pret", a_confirmer: [], faits: { date: "2026-11-20", statut: "prevue" } }],
    ])
    const lignes = ["p1", "p2", "p3", "p4", "p5"].map(id => ({ projet_id: id, support: "rappel", statut: "a_faire", echeance: projets.get(id).faits.date }))
    lignes.push({ projet_id: "p2", support: "post", statut: "a_faire", echeance: null as any })
    expect(fileDesRappels(lignes, projets, AUJ)).toEqual([
      { projetId: "p1", echeance: "2026-12-01", aujourdhui: true },
      { projetId: "p2", echeance: "2026-12-27", aujourdhui: false },
    ])
  })
})

describe("rendu des soirées et des programmes", () => {
  const dense = {
    surtitre: "Soirée spéciale", titre: "Les années 80-90 avec DJ Maxime et ses invités surprise", date: "2026-12-27", heure: "21h – 2h",
    description: "Tubes, déguisements et concours de la meilleure tenue : venez nombreux, la piste est à vous jusqu'au bout de la nuit.",
    prix: "Entrée 10 € avec une boisson", lieu: "Salle du haut", statut: "prevue", date_initiale: "", message: "Réservation conseillée.",
    mention: MENTION_ALCOOL, nom: "Le Comptoir des Amis de la Place du Marché", adresse: "12 rue du Port, 51100 Reims", instagram: "@lecomptoirdesamis",
  }

  it("titre long, tarif, mention : tout tient, rien sous l'interface d'Instagram", () => {
    for (const m of MODELES.filter(x => x.usage === "soiree")) for (const f of m.formats) {
      const s = sceneDuProjet(m, f, dense, ID)
      expect(controlesDeScene(s).filter(a => a.niveau === "bloquant" || f === "story" || f === "rappel"), `${m.id}/${f}`).toEqual([])
    }
  })

  it("tarif absent → aucun élément « tarif » ; date absente → rien d'inventé", () => {
    const s = sceneDuProjet(modele("encadree-soiree")!, "post", { ...dense, prix: "", lieu: "" }, ID)
    expect(s.elements.find(e => e.id === "infos")).toBeUndefined()
    expect(sceneDuProjet(modele("encadree-soiree")!, "post", { ...dense, date: "", heure: "" }, ID).elements.find(e => e.id === "date_phrase")).toBeUndefined()
  })

  it("la story rappel : « Ce soir », le nom, l'heure", () => {
    const s = sceneDuProjet(modele("directe-soiree")!, "rappel", dense, ID)
    expect(s.elements.find(e => e.id === "rappel_titre")!.lignes).toEqual(["Ce soir"])
    expect(s.elements.find(e => e.id === "rappel_heure")!.lignes.join(" ")).toBe("Dès 21h")
  })

  const programme = (n: number) => {
    const f: Record<string, string> = { titre: "Programme de décembre", nombre: String(n), periode_type: "mois", periode_debut: "2026-12-01", periode_fin: "2026-12-31", message: "", mention: "", nom: "The Red Fish", adresse: "", instagram: "@theredfish" }
    for (let i = 1; i <= n; i++) Object.assign(f, { [`e${i}_date`]: `2026-12-${String(i * 3).padStart(2, "0")}`, [`e${i}_titre`]: `Soirée numéro ${i} avec un nom plutôt long pour tester`, [`e${i}_heure`]: "21h", [`e${i}_statut`]: i === 2 ? "annulee" : "prevue" })
    return f
  }

  it("à partir de cinq soirées, le programme se découpe en écrans (4 par story) ; l'A4 en tient huit", () => {
    const m = modele("encadree-programme")!
    expect(ecransDu(m, "story", programme(4))).toBe(1)
    expect(ecransDu(m, "story", programme(6))).toBe(2)
    expect(ecransDu(m, "a4", programme(6))).toBe(1)
    const e2 = sceneDuProjet(m, "story", programme(6), ID, {}, { ecran: 2 })
    expect(e2.elements.find(e => e.id === "pagination")!.lignes).toEqual(["2/2"])
    expect(e2.elements.find(e => e.id === "l1_titre")!.lignes.join(" ")).toMatch(/numéro 5/)
    expect(e2.elements.find(e => e.id === "l3_titre")).toBeUndefined()
    const e1 = sceneDuProjet(m, "story", programme(6), ID, {}, { ecran: 1 })
    expect(e1.elements.find(e => e.id === "l2_info")!.lignes).toEqual(["Annulée"])
  })

  it("programme dense : chaque écran reste lisible", () => {
    const m = modele("encadree-programme")!
    for (const f of m.formats) for (let e = 1; e <= ecransDu(m, f, programme(8)); e++) {
      const s = sceneDuProjet(m, f, { ...programme(8), message: "Réservation conseillée.", mention: MENTION_ALCOOL }, ID, {}, { ecran: e })
      expect(controlesDeScene(s).filter(a => a.niveau === "bloquant" || f === "story"), `${f}/${e}`).toEqual([])
    }
  })

  it("légendes : faits seulement, annulation dite clairement", () => {
    expect(legende("soiree", { ...dense, statut: "annulee" })).toMatch(/^ANNULÉ — Les années 80-90/)
    expect(legende("soiree", { ...dense, statut: "annulee" })).not.toMatch(/10 €/)
    expect(legende("programme", programme(3)).split("\n").slice(2, 5)).toEqual([
      "Jeu. 3 déc. · Soirée numéro 1 avec un nom plutôt long pour tester · 21h",
      "Dim. 6 déc. · Soirée numéro 2 avec un nom plutôt long pour tester · annulée",
      "Mer. 9 déc. · Soirée numéro 3 avec un nom plutôt long pour tester · 21h",
    ])
  })

  it("noms de fichiers lisibles, écran compris", () => {
    expect(nomDeFichier(baseDuNom({ usage: "soiree", faits: { titre: "Années 80-90", statut: "prevue" } }), "rappel", 2, "png")).toBe("annees-80-90-story-rappel-v2.png")
    expect(nomDeFichier(baseDuNom({ usage: "soiree", faits: { titre: "Années 80-90", statut: "annulee" } }), "post", 3, "png")).toBe("annulation-annees-80-90-post-v3.png")
    expect(nomDeFichier(baseDuNom({ usage: "programme", faits: { periode_type: "mois", periode_debut: "2026-12-01" } }), "story", 1, "png", 2, 2)).toBe("programme-decembre-story-2sur2-v1.png")
  })
})

describe("P2.2 — échéance de la story d'annonce (jour civil du commerce)", async () => {
  const { refusDeLEcheanceDeStory, fileDesAnnonces } = await import("./projets")
  const { isoDuJour } = await import("./faits")
  const { dateChezLeCommerce } = await import("@/lib/heureDuCommerce")
  const soiree = (f: Record<string, string> = {}, o: Record<string, unknown> = {}) => ({ usage: "soiree" as const, faits: { date: "2026-12-19", statut: "prevue", ...f }, a_confirmer: [] as string[], etat: "pret" as const, ...o }) as any
  it("entre aujourd'hui et le jour de la soirée, bornes comprises", () => {
    expect(refusDeLEcheanceDeStory("2026-12-16", soiree(), "2026-12-11")).toBeNull()
    expect(refusDeLEcheanceDeStory("2026-12-11", soiree(), "2026-12-11")).toBeNull()
    expect(refusDeLEcheanceDeStory("2026-12-19", soiree(), "2026-12-11")).toBeNull()
    expect(refusDeLEcheanceDeStory("2026-12-20", soiree(), "2026-12-11")).toMatch(/avant la soirée/)
    expect(refusDeLEcheanceDeStory("2026-12-10", soiree(), "2026-12-11")).toMatch(/passé/)
    expect(refusDeLEcheanceDeStory("2026-02-30", soiree(), "2026-01-01")).toMatch(/valide/)
    expect(refusDeLEcheanceDeStory("2026-13-01", soiree(), "2026-01-01")).toMatch(/valide/)
    expect(refusDeLEcheanceDeStory("2026-12-16", soiree({ statut: "annulee" }), "2026-12-11")).toMatch(/n'a plus lieu/)
    expect(refusDeLEcheanceDeStory("2026-12-16", soiree({}, { a_confirmer: ["date"] }), "2026-12-11")).toMatch(/Confirmez/)
  })
  it("la file : soirée avancée, annulée ou échéance passée en sortent d'elles-mêmes", () => {
    const projets = new Map([["a", soiree()], ["b", soiree({ date: "2026-12-14" })], ["c", soiree({ statut: "annulee" })], ["d", soiree()]])
    const lignes = [
      { projet_id: "a", support: "story", statut: "a_faire", echeance: "2026-12-16" },
      { projet_id: "b", support: "story", statut: "a_faire", echeance: "2026-12-16" }, // soirée avancée au 14 : après elle
      { projet_id: "c", support: "story", statut: "a_faire", echeance: "2026-12-12" },
      { projet_id: "d", support: "story", statut: "publie", echeance: "2026-12-12" },
      { projet_id: "a", support: "rappel", statut: "a_faire", echeance: "2026-12-19" },
    ]
    // v536 : un jour choisi qui ne convient plus laisse la place à celui du calendrier (`auto`) — voir rappelsDuCalendrier.test.ts.
    const choisies = (j: string) => fileDesAnnonces(lignes, projets, j).filter(a => !a.auto)
    expect(choisies("2026-12-11")).toEqual([{ projetId: "a", echeance: "2026-12-16", aujourdhui: false }])
    expect(choisies("2026-12-16")).toEqual([{ projetId: "a", echeance: "2026-12-16", aujourdhui: true }])
    expect(choisies("2026-12-17")).toEqual([])
  })
  it("minuit et changement d'heure : le jour est celui de Paris, pas de l'UTC", () => {
    expect(isoDuJour(dateChezLeCommerce(new Date("2026-12-15T23:30:00Z"), "Europe/Paris"))).toBe("2026-12-16")
    expect(isoDuJour(dateChezLeCommerce(new Date("2026-03-28T23:30:00Z"), "Europe/Paris"))).toBe("2026-03-29")
    expect(isoDuJour(dateChezLeCommerce(new Date("2026-10-24T22:30:00Z"), "Europe/Paris"))).toBe("2026-10-25")
  })
})
