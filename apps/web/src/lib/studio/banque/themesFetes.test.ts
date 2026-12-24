import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { THEMES_FETES } from "./themesFetes"
import { EXEMPLES } from "./exemples"
import { styleDeSaison, feteDesMeresDe, nemeDimanche, blackFridayDe } from "./saison"

// LA COLLECTION FÊTES DE L'ANNÉE (v758) : Galette, Chandeleur, Muguet, Tendresse, Cravate, Rentrée, Patrimoine, Dégriffe.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts et les autres bancs qui
// parcourent toute la banque ; leurs périodes : saison.test.ts ; ici, ce qui les distingue.
const FETES = ["galette", "chandeleur", "muguet", "tendresse", "cravate", "rentree", "patrimoine", "degriffe"]

describe("la collection Fêtes de l'année (v758)", () => {
  it("ferme la banque : cent soixante-seize styles, tous de saison, chacun avec sa palette, son public et son exemple", () => {
    expect(THEMES_FETES.map(t => t.id)).toEqual(FETES)
    expect(THEMES.map(t => t.id).slice(168, 176)).toEqual(FETES)
    expect(THEMES.length).toBeGreaterThanOrEqual(176)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of FETES) {
      const t = themeDe(id)!
      expect(t.ambiance, id).toBe("De saison")
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(EXEMPLES[id], id).toBeTruthy()
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
      expect(t.decorEcran, id).toBe(true)
    }
  })

  it("les dates mobiles tombent le bon jour", () => {
    // Fête des mères : dernier dimanche de mai, sauf Pentecôte (2027 : Pentecôte le 16 mai, fête le 30 ; 2032 : Pentecôte le 16 mai… ; 2024 : Pentecôte le 19 mai, fête le 26).
    expect(feteDesMeresDe(2026)).toEqual([5, 31])
    expect(feteDesMeresDe(2027)).toEqual([5, 30])
    // 2028 : Pâques le 16 avril, Pentecôte le 4 juin ; dernier dimanche de mai le 28.
    expect(feteDesMeresDe(2028)).toEqual([5, 28])
    // 2034 : Pâques le 9 avril, Pentecôte le 28 mai = dernier dimanche de mai → la fête passe au 4 juin.
    expect(feteDesMeresDe(2034)).toEqual([6, 4])
    expect(nemeDimanche(2026, 6, 3)).toEqual([6, 21])
    expect(nemeDimanche(2027, 6, 3)).toEqual([6, 20])
    expect(nemeDimanche(2026, 9, 3)).toEqual([9, 20])
    expect(blackFridayDe(2026)).toEqual([11, 27])
    expect(blackFridayDe(2027)).toEqual([11, 26])
  })

  it("chacune a sa période, et les rendez-vous d'avant gardent la leur", () => {
    expect(styleDeSaison(2027, 1, 1)?.id).toBe("reveillon")
    expect(styleDeSaison(2027, 1, 6)?.id).toBe("galette")
    expect(styleDeSaison(2027, 2, 2)?.id).toBe("chandeleur")
    expect(styleDeSaison(2027, 2, 3)?.id).toBe("billetdoux")
    expect(styleDeSaison(2027, 5, 1)?.id).toBe("muguet")
    expect(styleDeSaison(2027, 5, 30)?.id).toBe("tendresse")
    expect(styleDeSaison(2027, 6, 20)?.id).toBe("cravate")
    expect(styleDeSaison(2027, 6, 21)?.id).toBe("fanfare")
    // 2026 : la fête des pères tombe le jour de la Fête de la musique — la musique garde son jour.
    expect(styleDeSaison(2026, 6, 21)?.id).toBe("fanfare")
    expect(styleDeSaison(2026, 6, 20)?.id).toBe("cravate")
    expect(styleDeSaison(2027, 8, 30)?.id).toBe("rentree")
    expect(styleDeSaison(2027, 9, 19)?.id).toBe("patrimoine")
    expect(styleDeSaison(2027, 9, 25)?.id).toBe("baviere")
    expect(styleDeSaison(2027, 11, 26)?.id).toBe("degriffe")
    expect(styleDeSaison(2027, 11, 18)?.id).toBe("primeur")
    expect(styleDeSaison(2027, 12, 1)?.id).toBe("noel")
    expect(styleDeSaison(2027, 7, 14)?.id).toBe("tricolore")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["galette", "d_feve"], ["chandeleur", "d_g0"], ["tendresse", "d_c0"], ["cravate", "d_lame"], ["rentree", "d_lH0"], ["degriffe", "d_px0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
