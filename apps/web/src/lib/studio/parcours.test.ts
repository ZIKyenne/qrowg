import { describe, it, expect } from "vitest"
import { changementDeDate, dernierBrouillon, echeanceDeLAnnonce, resumeDeLaSemaine, ouvrirLaMiseAJour, resumeDesEcarts, heureEcrite, libelleDeConfirmation, lienDEtape, aVenir, dernierJour, echeanceCourte, estPassee, etiquetteDEtat, formatsDansLOrdre, nomDuFormat, prochaineEtape } from "./parcours"

describe("étiquette d'état", () => {
  it("dit ce qui est à confirmer, pas toujours « la date »", () => {
    expect(etiquetteDEtat("a_confirmer", ["date"]).texte).toBe("Date à vérifier")
    expect(etiquetteDEtat("a_confirmer", ["heure"]).texte).toBe("Heure à vérifier")
    expect(etiquetteDEtat("a_confirmer", ["date", "heure"]).texte).toBe("Date et heure à vérifier")
  })
  it("un état inconnu ne prétend pas un blocage", () => {
    expect(etiquetteDEtat("pret")).toEqual({ ton: "success", texte: "Prête à publier" })
    expect(etiquetteDEtat("nimporte")).toEqual({ ton: "success", texte: "Prête à publier" })
    expect(etiquetteDEtat("pret", [], { toutPublie: true }), "v841 : publiée, plus « prête »").toEqual({ ton: "neutral", texte: "✓ Publiée" })
    expect(etiquetteDEtat("a_relire", [], { toutPublie: true }).texte).toBe("À relire")
  })
})

describe("prochaine étape", () => {
  const supports = ["story", "post", "rappel"]
  it("ce qui bloque passe avant la publication : jamais « publier » une date non confirmée", () => {
    const e = prochaineEtape({ etat: "a_confirmer", aConfirmer: ["date"], aFaire: supports, echecs: 2 })
    expect(e).toMatchObject({ action: "Vérifier la date", detail: "Date lue sur votre page : à confirmer", rang: 2 })
    expect(prochaineEtape({ etat: "a_relire", aFaire: supports })).toMatchObject({ action: "Relire l'annonce" })
    expect(prochaineEtape({ etat: "source_annulee", aFaire: supports })).toMatchObject({ action: "Décider", ton: "danger" })
  })
  it("puis les fichiers en échec, puis le rappel du jour, puis le reste à publier", () => {
    expect(prochaineEtape({ etat: "pret", aFaire: supports, echecs: 2 })).toMatchObject({ action: "Réessayer les 2 fichiers", cible: "echec" })
    expect(prochaineEtape({ etat: "pret", aFaire: supports, echecs: 1 })).toMatchObject({ action: "Réessayer" })
    expect(prochaineEtape({ etat: "pret", aFaire: supports, rappelAujourdhui: true })).toMatchObject({ action: "Publier le rappel", cible: "format:rappel" })
    expect(prochaineEtape({ etat: "pret", aFaire: ["post", "story"] })).toEqual({ action: "Publier la story", detail: "2 visuels à publier", ton: "neutral", rang: 6, cible: "format:story" })
    expect(prochaineEtape({ etat: "pret", aFaire: ["affiche"] })).toMatchObject({ action: "Imprimer l'affiche", cible: "format:a4" })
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
    expect(nomDuFormat("a4")).toBe("Affiche")
    expect(nomDuFormat("rappel")).toBe("Story du jour J")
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
  it("une annonce passée sort de « À faire », même bloquée", () => {
    expect(prochaineEtape({ etat: "a_confirmer", aConfirmer: ["date"], aFaire: ["story"], echecs: 2, passee: true })).toBeNull()
    expect(prochaineEtape({ etat: "a_confirmer", aConfirmer: ["date"], aFaire: ["story"], passee: false })).toMatchObject({ action: "Vérifier la date" })
  })
  it("l'étiquette dit « Passée », sauf pour une annonce mise de côté", () => {
    expect(etiquetteDEtat("a_confirmer", ["date"], { passee: true })).toEqual({ ton: "neutral", texte: "Passée" })
    expect(etiquetteDEtat("ecarte", [], { passee: true }).texte).toBe("Mise de côté")
  })
})

describe("frise « À venir »", () => {
  const c = (id: string, usage: string, faits: Record<string, string>, etat = "pret") => ({ id, usage, faits, etat })
  const jour = "2026-12-09"
  it("trie par premier jour, écarte passé, programme, mis de côté et date illisible", () => {
    const l = aVenir([
      c("b", "soiree", { date: "2026-12-19" }),
      c("a", "soiree", { date: "2026-12-11" }),
      c("passee", "soiree", { date: "2026-12-08" }),
      c("prog", "programme", { periode_fin: "2026-12-31" }),
      c("cote", "soiree", { date: "2026-12-10" }, "ecarte"),
      c("flou", "soiree", { date: "vendredi" }),
      c("horaires", "horaires", {}),
    ], jour)
    expect(l.map(x => [x.c.id, x.jour, x.dans])).toEqual([["a", "2026-12-11", 2], ["b", "2026-12-19", 10]])
  })
  it("une fermeture commencée compte pour aujourd'hui, jusqu'à sa fin", () => {
    expect(aVenir([c("f", "fermeture", { debut: "2026-12-01", fin: "2026-12-12" })], jour)[0]).toMatchObject({ jour, dans: 0 })
    expect(aVenir([c("f", "fermeture", { debut: "2026-12-01", fin: "2026-12-05" })], jour)).toEqual([])
  })
  it("sans jour du commerce valide, rien n'est deviné ; le nombre est plafonné", () => {
    expect(aVenir([c("a", "soiree", { date: "2026-12-11" })], "")).toEqual([])
    expect(aVenir(Array.from({ length: 12 }, (_, i) => c(String(i), "soiree", { date: `2026-12-${String(10 + i).padStart(2, "0")}` })), jour, 8)).toHaveLength(8)
  })
  it("dit l'échéance en mots courts", () => {
    expect([0, 1, 5, -1].map(echeanceCourte)).toEqual(["Aujourd'hui", "Demain", "Dans 5 j", "Aujourd'hui"])
  })
})

import { ecartsEntre, phraseVersionPerimee } from "./parcours"

describe("écart entre deux versions", () => {
  it("met la date d'abord, et le dit", () => {
    const r = ecartsEntre({ date: "2026-12-12", titre: "Quiz", prix: "5 €" }, { date: "2026-12-19", titre: "Quiz", prix: "6 €" })
    expect(r.ecarts.map(e => e.champ)).toEqual(["date", "prix"])
    expect(r.date).toBe(true)
    expect(phraseVersionPerimee(r.date)).toBe("La date a changé. Ouvrez la dernière version.")
  })
  it("une entrée de programme qui bouge est vue ; un habillage seul ne donne aucun écart de fait", () => {
    expect(ecartsEntre({ e1_titre: "Quiz" }, { e1_titre: "Blind test" }).programme).toBe(true)
    expect(ecartsEntre({ titre: "Quiz", papier: "" }, { titre: "Quiz", papier: "clair" })).toEqual({ ecarts: [], programme: false, date: false })
    expect(phraseVersionPerimee(false)).toBe("Le visuel a changé. Ouvrez la dernière version.")
  })
  it("sans version d'avant connue, rien n'est affirmé", () => {
    expect(ecartsEntre(null, { date: "2026-12-12" })).toEqual({ ecarts: [], programme: false, date: false })
  })
})

describe("P1.1 — le lien d'une étape ouvre la décision qui bloque", () => {
  it("chaque état bloquant a sa cible, le lien la porte", () => {
    expect(prochaineEtape({ etat: "a_confirmer", aConfirmer: ["date"], aFaire: [] })).toMatchObject({ cible: "date", detail: expect.stringMatching(/^Date lue sur votre page/) })
    expect(prochaineEtape({ etat: "a_relire", aFaire: [] })).toMatchObject({ cible: "alcool" })
    expect(prochaineEtape({ etat: "pret", aFaire: [], photoAAttester: true })).toMatchObject({ cible: "photo" })
    expect(prochaineEtape({ etat: "conflit", aFaire: [] })).toMatchObject({ action: "Choisir quel texte garder", cible: "conflit" })
    expect(prochaineEtape({ etat: "source_annulee", aFaire: [] })).toMatchObject({ cible: "retrait" })
    expect(lienDEtape("abc", { cible: "format:rappel" })).toBe("/dashboard/studio/abc?ouvrir=format%3Arappel&depuis=afaire")
    expect(lienDEtape("abc", null)).toBe("/dashboard/studio/abc?depuis=afaire")
  })
})

describe("P1.3 — confirmer dit ce qu'il confirme", () => {
  const jour = (iso: string) => iso === "2026-12-11" ? "11 décembre" : ""
  it("date et heure en clair", () => {
    expect(heureEcrite("21h")).toBe("21 h")
    expect(heureEcrite("21:30")).toBe("21 h 30")
    expect(heureEcrite("21 h 00")).toBe("21 h")
    expect(heureEcrite("dès 20h")).toBe("dès 20h")
    expect(libelleDeConfirmation(["date"], { date: "2026-12-11", heure: "21h" }, jour)).toBe("Confirmer le 11 décembre à 21 h")
    expect(libelleDeConfirmation(["date"], { date: "2026-12-11" }, jour)).toBe("Confirmer le 11 décembre")
    expect(libelleDeConfirmation(["heure"], { date: "2026-12-11", heure: "21h" }, jour)).toBe("Confirmer 21 h")
    expect(libelleDeConfirmation(["date"], { date: "" }, jour)).toBe("Confirmer la date")
  })
})

describe("P1.4 — l'écart depuis la publication, en clair", () => {
  const court = (iso: string) => ({ "2026-12-12": "12 déc.", "2026-12-19": "19 déc." } as Record<string, string>)[iso] ?? ""
  it("date puis heure, deux lignes au plus ; le programme dit qu'il a changé", () => {
    const e = ecartsEntre({ date: "2026-12-12", heure: "21h", lieu: "Salle", titre: "Quiz" }, { date: "2026-12-19", heure: "22h", lieu: "Cour", titre: "Quiz" })
    expect(resumeDesEcarts(e, court)).toEqual(["Date publiée : 12 déc. · Nouvelle date : 19 déc.", "Heure publiée : 21 h · Nouvelle heure : 22 h"])
    expect(resumeDesEcarts({ ecarts: [], programme: true }, court)).toEqual(["Les soirées du programme ont changé depuis la publication."])
    expect(resumeDesEcarts({ ecarts: [], programme: false }, court)).toEqual([])
    expect(ouvrirLaMiseAJour("affiche")).toBe("Ouvrir l'affiche mise à jour")
  })
})

describe("P2 — la semaine, l'échéance de l'annonce, le dernier brouillon", () => {
  const c = (usage: string, faits: Record<string, string>, aFaire: string[] = [], etat = "pret", majLe = "2026-12-01") => ({ usage, faits, aFaire, etat, majLe })
  it("résumé des 7 prochains jours", () => {
    const cs = [c("soiree", { date: "2026-12-12" }, ["story"]), c("soiree", { date: "2026-12-16" }, []), c("soiree", { date: "2026-12-30" }, ["story", "post"]), c("soiree", { date: "2026-12-13" }, ["post"], "ecarte")]
    expect(resumeDeLaSemaine(cs, "2026-12-11")).toBe("Cette semaine · 2 soirées · 1 annonce à publier")
    expect(resumeDeLaSemaine([c("soiree", { date: "2026-12-30" })], "2026-12-11")).toBeNull()
    expect(resumeDeLaSemaine([c("soiree", { date: "2026-12-12" }, ["story"], "a_confirmer"), c("soiree", { date: "2026-12-13" }, ["post"])], "2026-12-11"), "à vérifier n'est pas à publier, et se dit dans « À faire »").toBe("Cette semaine · 2 soirées · 1 annonce à publier")
    expect(resumeDeLaSemaine([c("soiree", { date: "2026-12-12" }, ["story", "rappel", "post"])], "2026-12-11")).toBe("Cette semaine · 1 soirée · 1 annonce à publier")
  })
  it("échéance de l'annonce : J-3, jamais avant aujourd'hui", () => {
    expect(echeanceDeLAnnonce("2026-12-19", "2026-12-11")).toBe("2026-12-16")
    expect(echeanceDeLAnnonce("2026-12-12", "2026-12-11")).toBe("2026-12-11")
    expect(echeanceDeLAnnonce("2026-12-10", "2026-12-11")).toBeNull()
    expect(echeanceDeLAnnonce("", "2026-12-11")).toBeNull()
  })
  it("dernier brouillon : le plus récent du même usage, sans dates ni mention", () => {
    const cs = [c("plat", { titre: "Burger", prix: "14 €" }, [], "pret", "2026-12-01"), c("plat", { titre: "Tartare", prix: "", description: "Frites maison" }, [], "pret", "2026-12-05"), c("soiree", { titre: "Quiz", date: "2026-12-12" })]
    expect(dernierBrouillon(cs, "plat", ["titre", "prix", "description"])).toEqual({ titre: "Tartare", description: "Frites maison" })
    expect(dernierBrouillon(cs, "soiree", ["titre", "date", "mention"])).toEqual({ titre: "Quiz" })
    expect(dernierBrouillon(cs, "cocktail", ["titre"])).toBeNull()
    // Sur la page choisie seulement.
    const deuxPages = [{ ...cs[0], pageId: "A" }, { ...cs[1], pageId: "B" }]
    expect(dernierBrouillon(deuxPages, "plat", ["titre"], "A")).toEqual({ titre: "Burger" })
    expect(dernierBrouillon(deuxPages, "plat", ["titre"], "C")).toBeNull()
  })
})

describe("P2.2 — la story d'annonce prévue pour aujourd'hui", () => {
  it("remonte dans « À faire » avec son accès direct, après ce qui bloque", () => {
    expect(prochaineEtape({ etat: "pret", aFaire: ["story", "post"], annonceAujourdhui: true })).toMatchObject({ action: "Publier la story aujourd'hui", cible: "format:story", rang: 5 })
    expect(prochaineEtape({ etat: "a_relire", aFaire: ["story"], annonceAujourdhui: true })).toMatchObject({ action: "Relire l'annonce" })
    // Déjà publiée : plus rien à rappeler.
    expect(prochaineEtape({ etat: "pret", aFaire: ["post"], annonceAujourdhui: true })).toMatchObject({ action: "Publier le post" })
  })
})

describe("UX — une raison courte, le geste qui la règle (spec UX §3)", () => {
  it("date, heure, les deux : « … à vérifier » → « Vérifier … »", () => {
    expect(prochaineEtape({ etat: "a_confirmer", aConfirmer: ["heure"], aFaire: [] })).toMatchObject({ action: "Vérifier l'heure", detail: "Heure lue sur votre page : à confirmer" })
    expect(prochaineEtape({ etat: "a_confirmer", aConfirmer: ["date", "heure"], aFaire: [] })).toMatchObject({ action: "Vérifier la date et l'heure", detail: "Date et heure lues sur votre page : à confirmer" })
  })
  it("ancien visuel : ouvre le support mis à jour, la différence de date d'abord", () => {
    expect(prochaineEtape({ etat: "pret", aFaire: ["post", "affiche"], aRelire: ["affiche"], changementDeDate: "Date changée : sam. 12 déc. → sam. 19 déc." }))
      .toEqual({ action: "Ouvrir l'affiche mise à jour", detail: "Date changée : sam. 12 déc. → sam. 19 déc.", ton: "warning", rang: 5, cible: "format:a4" })
    expect(prochaineEtape({ etat: "pret", aFaire: ["story"], aRelire: ["story"] })).toMatchObject({ action: "Ouvrir la story mise à jour", detail: "Ancien visuel publié" })
    // Le rappel du jour reste devant ; un blocage aussi.
    expect(prochaineEtape({ etat: "pret", aFaire: ["rappel", "story"], aRelire: ["story"], rappelAujourdhui: true })).toMatchObject({ action: "Publier le rappel" })
    expect(prochaineEtape({ etat: "a_relire", aFaire: ["story"], aRelire: ["story"] })).toMatchObject({ action: "Relire l'annonce" })
  })
})

describe("changementDeDate : la différence qui se dit, ou rien", () => {
  const jour = (iso: string) => ({ "2026-12-12": "sam. 12 déc.", "2026-12-19": "sam. 19 déc." } as Record<string, string>)[iso] ?? ""
  it("une date déplacée", () => {
    expect(changementDeDate({ date: "2026-12-12" }, { date: "2026-12-19" }, jour)).toBe("Date changée : sam. 12 déc. → sam. 19 déc.")
  })
  it("une heure réécrite sans changer n'est pas un changement", () => {
    expect(changementDeDate({ heure: "21h" }, { heure: "21:00" }, jour)).toBeNull()
  })
  it("un côté vide ne cache pas l'écart suivant", () => {
    expect(changementDeDate({ heure: "", date: "2026-12-12" }, { heure: "20h", date: "2026-12-19" }, jour)).toBe("Date changée : sam. 12 déc. → sam. 19 déc.")
  })
  it("rien de daté qui bouge : null", () => {
    expect(changementDeDate({ titre: "A" }, { titre: "B" }, jour)).toBeNull()
    expect(changementDeDate(null, { date: "2026-12-19" }, jour)).toBeNull()
  })
})

import { blocageDeLaCreation } from "./parcours"

describe("blocageDeLaCreation : le geste qui rouvre les fichiers", () => {
  it("rien ne bloque : null", () => {
    expect(blocageDeLaCreation({ etat: "pret", version: 2 })).toBeNull()
    expect(blocageDeLaCreation({ etat: "ecarte", version: 2 })).toBeNull()
  })
  it("le geste dit l'objet exact de la vérification", () => {
    expect(blocageDeLaCreation({ etat: "a_confirmer", aConfirmer: ["date"], version: 1 })).toEqual({ cible: "date", action: "Vérifier la date" })
    expect(blocageDeLaCreation({ etat: "a_confirmer", aConfirmer: ["heure"], version: 1 })?.action).toBe("Vérifier l'heure")
    expect(blocageDeLaCreation({ etat: "a_confirmer", aConfirmer: ["date", "heure"], version: 1 })?.action).toBe("Vérifier la date et l'heure")
  })
  it("la relecture nomme la version : relire la 3 ne vaut pas pour la 4", () => {
    expect(blocageDeLaCreation({ etat: "a_relire", version: 3 })).toEqual({ cible: "alcool", action: "Relire la version 3" })
  })
  it("même ordre qu'« À faire » : retrait, conflit, date, alcool, photo", () => {
    expect(blocageDeLaCreation({ etat: "source_annulee", version: 1, usage: "soiree", photoAAttester: true })?.cible).toBe("retrait")
    expect(blocageDeLaCreation({ etat: "conflit", version: 1, photoAAttester: true })?.cible).toBe("conflit")
    expect(blocageDeLaCreation({ etat: "a_relire", version: 1, photoAAttester: true })?.cible).toBe("alcool")
    expect(blocageDeLaCreation({ etat: "pret", version: 1, photoAAttester: true })).toEqual({ cible: "photo", action: "Confirmer la photo" })
  })
  it("chaque cible a sa rangée dans l'éditeur (data-cible), comme les liens d'« À faire »", () => {
    for (const etat of ["source_annulee", "conflit", "a_confirmer", "a_relire"]) {
      const b = blocageDeLaCreation({ etat, version: 1 })!
      const e = prochaineEtape({ etat, aConfirmer: ["date"], aFaire: [] })!
      expect(b.cible).toBe(e.cible)
    }
  })
})

import { combienDeSupports } from "./parcours"

describe("combienDeSupports : un nombre, selon l'état réel des fichiers", () => {
  it("fichiers inconnus : tous à publier", () => {
    expect(combienDeSupports(["story", "post", "rappel"])).toBe("3 visuels à publier")
  })
  it("prêts → à publier, les autres → à préparer", () => {
    expect(combienDeSupports(["story", "post", "rappel"], ["story"])).toBe("1 visuel à publier · 2 visuels à préparer")
    expect(combienDeSupports(["affiche"], [])).toBe("1 visuel à préparer")
    expect(combienDeSupports(["story", "post"], ["story", "post", "affiche"])).toBe("2 visuels à publier")
  })
  it("l'étape d'« À faire » le reprend ; le rappel du jour garde sa phrase", () => {
    expect(prochaineEtape({ etat: "pret", aFaire: ["post", "story"], prets: ["post"] })?.detail).toBe("1 visuel à publier · 1 visuel à préparer")
    expect(prochaineEtape({ etat: "pret", aFaire: ["rappel"], rappelAujourdhui: true })?.detail).toBe("Rappel à publier aujourd'hui")
  })
})

// ── v596 : le partage dit vrai hors d'Instagram ──────────────────────────────
import { motsDuPartage, POUR_INSTAGRAM } from "./parcours"
import { FORMAT_IDS } from "./scene"

describe("les mots du partage (v596)", () => {
  it("story, story du jour J, post et carré partent sur Instagram : la légende se copie, et on le dit", () => {
    expect([...POUR_INSTAGRAM].sort()).toEqual(["carre", "post", "rappel", "story"])
    for (const f of POUR_INSTAGRAM) expect(motsDuPartage(f)).toMatchObject({ legende: true, reussi: expect.stringMatching(/Légende copiée/), repli: expect.stringMatching(/Instagram/) })
  })

  it("l'affiche et l'écran de la salle ne parlent ni d'Instagram ni de légende, et ne touchent pas au presse-papiers", () => {
    for (const f of FORMAT_IDS.filter(f => !POUR_INSTAGRAM.includes(f))) {
      const m = motsDuPartage(f)
      expect(m.legende, f).toBe(false)
      expect(`${m.reussi} ${m.repli} ${m.bouton}`, f).not.toMatch(/Instagram|légende|publication|image/i)
    }
    expect(FORMAT_IDS.filter(f => !POUR_INSTAGRAM.includes(f)).sort()).toEqual(["a4", "paysage"])
  })
})

import { saisiePourLApercu } from "./parcours"

describe("l'aperçu de « Créer » ne montre pas ce qui manquera au fichier (v606)", () => {
  const champs = [{ id: "titre" }, { id: "date" }, { id: "info", facultatif: true }, { id: "prix", facultatif: true }]
  it("rien d'écrit : l'exemple entier (aucun champ n'est vidé)", () => {
    expect(saisiePourLApercu({ surtitre: "Soirée", titre: "  " }, champs)).toEqual({ saisie: { surtitre: "Soirée" }, commence: false })
  })
  it("dès qu'on écrit : le facultatif vide est retiré, l'obligatoire vide garde son exemple, l'écrit passe", () => {
    const r = saisiePourLApercu({ titre: "Blind test", info: "", prix: "5 €" }, champs)
    expect(r.commence).toBe(true)
    expect(r.saisie).toEqual({ info: "", titre: "Blind test", prix: "5 €" })
    expect("date" in r.saisie, "obligatoire vide : l'exemple reste").toBe(false)
  })
})
