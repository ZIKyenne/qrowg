import { describe, it, expect } from "vitest"
import { EXEMPLES, exempleDuStyle } from "./exemples"
import { METIERS, exempleDuMetier } from "./exemplesDeMetier"
import { concerneLAlcool } from "../projets"
import { FAITS_DEMO } from "@/app/dashboard/studio/demo"

// L'EXEMPLE DES MÉTIERS SANS CUISINE NI COMPTOIR (v582) : un barbier n'affiche plus « Cuisine jusqu'à 22h. »,
// « Le cocktail de la maison », « Serveur ou serveuse », « Un dîner pour deux », « Votre soirée chez nous ».
describe("l'exemple des métiers sans cuisine ni comptoir (v582)", () => {
  const ANNONCES = ["horaires", "cocktail", "recrutement", "concours", "privatisation"]
  const DE_BAR = /cuisine|cocktail|serveu|dîner|comptoir|soirée chez nous/i

  it("chaque métier est un style de la banque, et un style de bar garde l'exemple commun", () => {
    expect(Object.keys(METIERS).filter(id => !EXEMPLES[id])).toEqual([])
    for (const u of ANNONCES) {
      expect(exempleDuStyle(`bistrot-${u}`, u), u).toEqual({})
      expect(exempleDuMetier("inconnu", u), u).toEqual({})
    }
    // Les annonces que le métier ne change pas restent à l'exemple commun.
    for (const u of ["fermeture", "match", "avis", "annonce"]) expect(exempleDuStyle(`barbier-${u}`, u), u).toEqual({})
  })

  it("plus un mot de bar dans ces cinq annonces, et chaque champ posé existe dans l'exemple commun", () => {
    for (const id of Object.keys(METIERS)) for (const u of ANNONCES) {
      const posés = exempleDuStyle(`${id}-${u}`, u)
      expect(Object.keys(posés).length, `${id} ${u}`).toBeGreaterThan(0)
      for (const champ of Object.keys(posés)) expect(FAITS_DEMO[u], `${id} ${u} ${champ}`).toHaveProperty(champ)
      const lu = { ...FAITS_DEMO[u], ...posés }
      const textes = ["titre", "description", "note", "contact", "capacite", "prix"].map(c => lu[c] ?? "").filter(Boolean)
      // Le lot d'un concours reste décrit par la phrase commune (« Comment participer… ») : elle ne parle pas de bar.
      for (const t of textes) expect(t, `${id} ${u}`).not.toMatch(DE_BAR)
      expect(concerneLAlcool(...Object.values(posés)), `${id} ${u}`).toBe(false)
    }
  })

  it("reste à la mesure de l'exemple commun : aucun titre ne fait rétrécir la vignette", () => {
    const D = FAITS_DEMO
    for (const [id, m] of Object.entries(METIERS)) {
      expect(m.note.length, `${id} : ${m.note}`).toBeLessThanOrEqual(32)
      expect(m.n[0].length, `${id} : ${m.n[0]}`).toBeLessThanOrEqual(D.cocktail.titre.length)
      expect(m.n[1].length, `${id} : ${m.n[1]}`).toBeLessThanOrEqual(36)
      expect(m.n[2].length, `${id} : ${m.n[2]}`).toBeLessThanOrEqual(12)
      expect(m.r[0].length, `${id} : ${m.r[0]}`).toBeLessThanOrEqual(D.recrutement.titre.length + 4)
      expect(m.r[1].length, `${id} : ${m.r[1]}`).toBeLessThanOrEqual(D.recrutement.description.length)
      expect(m.c.length, `${id} : ${m.c}`).toBeLessThanOrEqual(D.concours.titre.length + 5)
      expect(m.v[0].length, `${id} : ${m.v[0]}`).toBeLessThanOrEqual(D.privatisation.titre.length + 5)
      expect(m.v[1].length, `${id} : ${m.v[1]}`).toBeLessThanOrEqual(D.privatisation.description.length + 4)
      expect(m.v[2].length, `${id} : ${m.v[2]}`).toBeLessThanOrEqual(D.privatisation.capacite.length)
      for (const phrase of [m.note, m.n[1], m.r[1], m.v[1]]) expect(phrase, id).toMatch(/\.$/)
    }
  })

  it("les horaires d'un métier tiennent en quatre lignes, comme l'exemple commun", () => {
    for (const id of Object.keys(METIERS)) {
      const h = exempleDuStyle(`${id}-horaires`, "horaires")
      for (let i = 1; i <= 4; i++) {
        expect(h[`h${i}_jours`], `${id} ${i}`).toBeTruthy()
        expect(h[`h${i}_heures`].length, `${id} ${i}`).toBeLessThanOrEqual(FAITS_DEMO.horaires.h2_heures.length + 3)
      }
    }
    expect(exempleDuStyle("barbier-horaires", "horaires")).toMatchObject({ note: "Sans rendez-vous.", h2_heures: "9h30 - 19h", h4_heures: "Fermé" })
    expect(exempleDuStyle("barbier-recrutement", "recrutement")).toEqual({ titre: "Barbier ou barbière", description: "Du mardi au samedi.", contact: "CV au salon" })
    expect(exempleDuStyle("maree-privatisation", "privatisation")).toMatchObject({ surtitre: "Sur commande", titre: "Vos plateaux de fête", contact: "Renseignements à l'étal" })
    expect(exempleDuStyle("tonus-privatisation", "privatisation").surtitre).toBeUndefined()
  })
})
