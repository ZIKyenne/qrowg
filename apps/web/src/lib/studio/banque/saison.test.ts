import { describe, it, expect } from "vitest"
import { saisonsDe, rendezVousDuMois, styleDeSaison, styleDeSaisonLe, paquesDe, troisiemeJeudiDeNovembre } from "./saison"
import { THEMES, themeDe } from "./index"
import { stylesTrouves } from "./recherche"
import { THEMES_DE_SAISON } from "./themesDeSaison"
import { THEMES_DU_CALENDRIER } from "./themesDuCalendrier"
import { THEMES_FETES } from "./themesFetes"

describe("le style de saison (v565, dates mobiles en v567)", () => {
  const r = ([m, j]: readonly [number, number]) => m * 100 + j
  it("chaque période nomme un style qui existe, et chaque style de saison a sa période", () => {
    for (const annee of [2026, 2027, 2030]) {
      const S = saisonsDe(annee)
      for (const s of S) expect(themeDe(s.id), s.id).toBeTruthy()
      expect([...new Set(S.map(s => s.id))].sort()).toEqual([...THEMES_DE_SAISON, ...THEMES_DU_CALENDRIER, ...THEMES_FETES].map(t => t.id).sort())
      for (const s of S) { expect(s.raison.startsWith("De saison"), s.id).toBe(true); expect(r(s.du), `${annee} ${s.id}`).toBeLessThanOrEqual(r(s.au)) }
    }
  })
  it("les vingt se rangent sous une même ambiance, « De saison » : un filtre de la galerie rien que pour eux (v568)", () => {
    expect(THEMES.filter(t => t.ambiance === "De saison").map(t => t.id).sort()).toEqual([...THEMES_DE_SAISON, ...THEMES_DU_CALENDRIER, ...THEMES_FETES].map(t => t.id).sort())
    expect(stylesTrouves("de saison", THEMES)).toHaveLength(20)
  })
  it("Pâques et le beaujolais nouveau tombent le bon jour", () => {
    expect(paquesDe(2026)).toEqual([4, 5])
    expect(paquesDe(2027)).toEqual([3, 28])
    expect(paquesDe(2028)).toEqual([4, 16])
    expect(paquesDe(2038)).toEqual([4, 25])
    expect(troisiemeJeudiDeNovembre(2026)).toEqual([11, 19])
    expect(troisiemeJeudiDeNovembre(2027)).toEqual([11, 18])
    expect(troisiemeJeudiDeNovembre(2029)).toEqual([11, 15])
  })
  it("le bon style, le bon jour — bornes comprises", () => {
    expect(styleDeSaison(2026, 12, 1)?.id).toBe("noel")
    expect(styleDeSaison(2026, 12, 25)?.id).toBe("noel")
    expect(styleDeSaison(2026, 12, 26)?.id).toBe("reveillon")
    expect(styleDeSaison(2027, 1, 1)?.id).toBe("reveillon")
    expect(styleDeSaison(2027, 2, 14)?.id).toBe("billetdoux")
    expect(styleDeSaison(2027, 3, 17)?.id).toBe("trefle")
    expect(styleDeSaison(2027, 6, 21)?.id).toBe("fanfare")
    expect(styleDeSaison(2027, 6, 22)?.id).toBe("plage")
    expect(styleDeSaison(2027, 9, 20)?.id).toBe("baviere")
    expect(styleDeSaison(2027, 10, 31)?.id).toBe("frisson")
    // 2027 : Pâques le 28 mars, Mardi gras le 9 février, beaujolais le 18 novembre.
    expect(styleDeSaison(2027, 3, 28)?.id).toBe("paques")
    expect(styleDeSaison(2027, 3, 29)?.id).toBe("paques")
    expect(styleDeSaison(2027, 3, 30)).toBeNull()
    expect(styleDeSaison(2027, 11, 18)?.id).toBe("primeur")
    // v758 : le Black Friday (26 novembre 2027) prend la semaine qui précède — le 22 n'est plus hors période.
    expect(styleDeSaison(2027, 11, 22)?.id).toBe("degriffe")
  })
  it("le rendez-vous d'un jour passe avant la longue saison", () => {
    // Le 14 Juillet tombe en plein été : Tricolore du 4 au 14, Plage avant et après.
    expect(styleDeSaison(2027, 7, 3)?.id).toBe("plage")
    expect(styleDeSaison(2027, 7, 14)?.id).toBe("tricolore")
    expect(styleDeSaison(2027, 7, 15)?.id).toBe("plage")
    // 2027 : Mardi gras le 9 février, en pleine quinzaine de la Saint-Valentin, qui garde la main.
    expect(styleDeSaison(2027, 2, 9)?.id).toBe("billetdoux")
    // 2026 : Mardi gras le 17 février — le carnaval reprend après la Saint-Valentin.
    expect(styleDeSaison(2026, 2, 16)?.id).toBe("carnaval")
    // 2027 : Pâques tôt (28 mars) — la Saint-Patrick garde ses jours, Pâques prend la suite.
    expect(styleDeSaison(2027, 3, 16)?.id).toBe("trefle")
    expect(styleDeSaison(2027, 3, 18)?.id).toBe("paques")
  })
  it("les rendez-vous d'un mois : le bon jour, le bon style, dans l'ordre (v569)", () => {
    expect(rendezVousDuMois("2026-12")).toEqual([{ jour: "2026-12-25", nom: "Noël", style: "noel" }, { jour: "2026-12-31", nom: "Réveillon du Nouvel An", style: "reveillon" }])
    expect(rendezVousDuMois("2027-02").map(r => r.jour + " " + r.style)).toEqual(["2027-02-09 carnaval", "2027-02-14 billetdoux"])
    expect(rendezVousDuMois("2027-03").map(r => r.jour + " " + r.style)).toEqual(["2027-03-17 trefle", "2027-03-28 paques"])
    expect(rendezVousDuMois("2027-11").map(r => r.jour)).toEqual(["2027-11-18"])
    expect(rendezVousDuMois("2027-05")).toEqual([])
    expect(rendezVousDuMois("n'importe quoi")).toEqual([])
    // Chaque rendez-vous nomme un style qui existe, et tombe dans la période où ce style est proposé.
    for (let mm = 1; mm <= 12; mm++) for (const r0 of rendezVousDuMois(`2027-${String(mm).padStart(2, "0")}`)) {
      expect(themeDe(r0.style), r0.nom).toBeTruthy()
      // (Une période, pas forcément celle qui l'emporte ce jour-là : en 2027, Mardi gras tombe pendant la quinzaine de la Saint-Valentin.)
      const j = r(([+r0.jour.slice(5, 7), +r0.jour.slice(8, 10)]))
      expect(saisonsDe(2027).some(x => x.id === r0.style && j >= r(x.du) && j <= r(x.au)), r0.nom).toBe(true)
    }
  })
  it("hors période, rien : la galerie garde son ordre", () => {
    // v758 : le 2 janvier (galette), le 1er mai (muguet) et le 1er septembre (rentrée) ont désormais leur style.
    for (const [m, j] of [[1, 20], [2, 20], [4, 15], [5, 10], [6, 9], [10, 10], [11, 1]] as const) expect(styleDeSaison(2027, m, j), `${j}/${m}`).toBeNull()
  })
  it("lu sur un instant : le jour civil du commerce, pas celui de la machine", () => {
    // 25 décembre, 23 h 30 à Paris (22 h 30 UTC) : encore Noël. Une demi-heure plus tard : le réveillon.
    expect(styleDeSaisonLe(Date.UTC(2026, 11, 25, 22, 30))?.id).toBe("noel")
    expect(styleDeSaisonLe(Date.UTC(2026, 11, 25, 23, 0))?.id).toBe("reveillon")
    // Le même instant, vu d'un commerce à Montréal : encore le 25.
    expect(styleDeSaisonLe(Date.UTC(2026, 11, 25, 23, 0), "America/Toronto")?.id).toBe("noel")
    expect(styleDeSaisonLe(Date.UTC(2027, 4, 10, 12, 0))).toBeNull()
  })
})
