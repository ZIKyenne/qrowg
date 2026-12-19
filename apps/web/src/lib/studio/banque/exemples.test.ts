import { describe, it, expect } from "vitest"
import { THEMES } from "./index"
import { EXEMPLES, LISTES, exempleDuStyle } from "./exemples"
import { concerneLAlcool } from "../projets"
import { FAITS_DEMO } from "@/app/dashboard/studio/demo"

// L'EXEMPLE DE CHAQUE STYLE (v576) : la galerie montrait « Soirée années 80-90 » sur les quatre-vingts styles.
describe("le contenu d'exemple de chaque style (v576)", () => {
  // Trois styles n'ont pas de métier : ils gardent l'exemple commun.
  const NEUTRES = ["encadree", "directe", "plein-cadre"]

  it("chaque style à thème porte le sien, aucun exemple ne reste sans style", () => {
    expect(THEMES.map(t => t.id).filter(id => !EXEMPLES[id])).toEqual(NEUTRES)
    expect(Object.keys(EXEMPLES).filter(id => !THEMES.some(t => t.id === id))).toEqual([])
  })

  it("deux styles ne montrent jamais le même rendez-vous ni le même plat", () => {
    const tous = Object.values(EXEMPLES)
    expect(new Set(tous.map(e => e.s[0])).size).toBe(tous.length)
    expect(new Set(tous.map(e => e.p[0])).size).toBe(tous.length)
    expect(new Set(tous.map(e => e.o[0])).size).toBe(tous.length)
  })

  it("reste à la mesure de l'exemple commun : un titre trop long ferait rétrécir celui de la vignette", () => {
    for (const [id, e] of Object.entries(EXEMPLES)) {
      expect(e.s[0].length, `${id} : ${e.s[0]}`).toBeLessThanOrEqual(30)
      expect(e.s[1].length, `${id} : ${e.s[1]}`).toBeLessThanOrEqual(46)
      expect(e.p[0].length, `${id} : ${e.p[0]}`).toBeLessThanOrEqual(FAITS_DEMO.plat.titre.length + 2)
      expect(e.p[1].length, `${id} : ${e.p[1]}`).toBeLessThanOrEqual(36)
      expect(e.p[2].length, `${id} : ${e.p[2]}`).toBeLessThanOrEqual(12)
      for (const d of e.d) expect(d.length, `${id} : ${d}`).toBeLessThanOrEqual(26)
      expect(e.o[0].length, `${id} : ${e.o[0]}`).toBeLessThanOrEqual(26)
      expect(e.o[1].length, `${id} : ${e.o[1]}`).toBeLessThanOrEqual(46)
      for (const texte of [e.s[1], e.p[1], e.o[1]]) expect(texte, id).toMatch(/[.!?]$/)
    }
  })

  it("ne parle jamais d'alcool : un exemple ne doit pas faire croire qu'une mention sanitaire manque", () => {
    const fautifs: string[] = []
    for (const [id, e] of Object.entries(EXEMPLES)) for (const texte of [...e.s.slice(0, 2), ...e.p, ...e.d, ...e.o] as string[]) if (concerneLAlcool(texte)) fautifs.push(`${id} : ${texte}`)
    expect(fautifs).toEqual([])
  })

  it("ne change que les champs du métier, et seulement pour un modèle de la banque", () => {
    expect(exempleDuStyle("breizh-soiree", "soiree")).toEqual({ titre: "Fest-noz", description: "Sonneurs et danses bretonnes." })
    expect(exempleDuStyle("grand-cru-plat", "plat").titre).toBe(EXEMPLES["grand-cru"].p[0])
    expect(exempleDuStyle("breizh-programme", "programme")).toEqual({ e1_titre: "Soirée crêpes", e2_titre: "Contes de Bretagne", e3_titre: "Fest-noz" })
    // Hors de la banque, style neutre, annonce qui ne dépend pas du métier : l'exemple commun.
    for (const [m, u] of [["encadree-soiree", "soiree"], ["soiree-affiche", "soiree"], ["", "soiree"], ["breizh-horaires", "horaires"], ["breizh-fermeture", "fermeture"], ["breizh-soiree", "plat"]]) expect(exempleDuStyle(m, u), m).toEqual({})
    // Chaque champ posé existe dans l'exemple commun : rien d'inventé que le modèle ne lirait pas.
    for (const id of Object.keys(EXEMPLES)) for (const u of ["soiree", "programme", "plat", "menu", "promo"]) {
      for (const champ of Object.keys(exempleDuStyle(`${id}-${u}`, u))) expect(FAITS_DEMO[u], `${id} ${u} ${champ}`).toHaveProperty(champ)
    }
  })

  // LA LISTE D'UN MÉTIER SANS CUISINE (v580) : un barbier ne montre plus « velouté, blanquette, tarte ».
  it("tout style dont l'exemple n'entre pas dans un menu a sa propre liste, à la mesure de l'exemple commun", () => {
    const sansMenu = Object.keys(EXEMPLES).filter(id => Object.keys(exempleDuStyle(`${id}-menu`, "menu")).length === 0)
    expect(sansMenu).toEqual([])
    expect(Object.keys(LISTES).filter(id => !EXEMPLES[id])).toEqual([])
    const plusLong = Math.max(FAITS_DEMO.menu.p1_nom.length, FAITS_DEMO.menu.p2_nom.length, FAITS_DEMO.menu.p3_nom.length)
    for (const [id, [titre, quand, lignes, formule]] of Object.entries(LISTES)) {
      expect(titre.length, `${id} : ${titre}`).toBeLessThanOrEqual(18)
      expect(quand.length, `${id} : ${quand}`).toBeLessThanOrEqual(18)
      expect(formule.length, `${id} : ${formule}`).toBeLessThanOrEqual(32)
      for (const [nom, prix] of lignes) {
        expect(nom.length, `${id} : ${nom}`).toBeGreaterThan(0)
        expect(nom.length, `${id} : ${nom}`).toBeLessThanOrEqual(plusLong + 2)
        expect(prix.length, `${id} : ${prix}`).toBeLessThanOrEqual(FAITS_DEMO.menu.p2_prix.length)
        expect(concerneLAlcool(nom), `${id} : ${nom}`).toBe(false)
      }
      for (const texte of [titre, quand, formule]) expect(concerneLAlcool(texte), `${id} : ${texte}`).toBe(false)
      // La liste remplace tout l'exemple commun : aucun plat du menu de bistrot ne reste dessous.
      const posés = exempleDuStyle(`${id}-menu`, "menu")
      for (const champ of ["surtitre", "quand", "p1_nom", "p1_prix", "p2_nom", "p2_prix", "p3_nom", "p3_prix", "formule"]) expect(posés, `${id} ${champ}`).toHaveProperty(champ)
    }
  })

  it("un rendez-vous de jour ne s'annonce pas « Soirée » à 21h, un prix au kilo n'entre pas dans un menu", () => {
    expect(exempleDuStyle("maree-soiree", "soiree")).toMatchObject({ surtitre: "Rendez-vous", heure: "9h" })
    expect(exempleDuStyle("maree-menu", "menu")).toMatchObject({ surtitre: "L'étal du jour", p1_nom: "Bar de ligne", p1_prix: "32 €/kg" })
    expect(exempleDuStyle("maree-plat", "plat")).toMatchObject({ prix: "32 € le kilo", surtitre: "À la une", quand: "" })
    expect(exempleDuStyle("barbier-plat", "plat")).toMatchObject({ titre: "Coupe et barbe", surtitre: "À la une" })
    expect(exempleDuStyle("barbier-menu", "menu")).toMatchObject({ surtitre: "Nos tarifs", p3_nom: "Coupe et barbe", p3_prix: "35 €" })
    expect(exempleDuStyle("bistrot-plat", "plat")).toEqual({ titre: "Œuf mayo, poireaux vinaigrette", description: "Le classique du comptoir.", prix: "7 €" })
    expect(exempleDuStyle("bistrot-menu", "menu")).toEqual({ p2_nom: "Œuf mayo, poireaux vinaigrette", p2_prix: "7 €" })
  })
})
