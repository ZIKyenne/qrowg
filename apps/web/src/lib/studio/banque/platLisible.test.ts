import { describe, it, expect } from "vitest"

// UN PLAT SE LIT (v586). Ce banc garde la règle de `platLisible.ts` : sur un menu, les plats montent au corps du
// texte courant du style quand le titre n'y perd pas plus d'un vingtième, les autres textes pas plus d'un dixième.

import { THEMES } from "./index"
import { composerTheme } from "./composition"
import { composerLeStyle, PART_DU_TITRE, PART_DES_AUTRES } from "./platLisible"
import type { Element, FormatId } from "../scene"
import { DENSE_V529 } from "../annoncesDEssai.test-aide"

const PLATS = ["Velouté de potimarron", "Œuf parfait", "Blanquette de veau", "Dos de cabillaud", "Tarte aux pommes maison", "Assiette de fromages"]
const PRIX = ["6 €", "7 €", "14,50 €", "16 €", "6 €", "8 €"]
const menu = (n: number): Record<string, string> => ({ surtitre: "Menu du jour", quand: "Ce midi", formule: "Entrée + plat : 18 €", nom: "Le Comptoir d'essai", ...Object.fromEntries(PLATS.slice(0, n).flatMap((p, i) => [[`p${i + 1}_nom`, p], [`p${i + 1}_prix`, PRIX[i]]])) })
const JEUX = [menu(3), menu(5), menu(6), { ...DENSE_V529.menu, nom: "Le Comptoir d'essai" }]
// L'écran 16:9 suit la décision du carré : ses propres garanties (rien de plus petit que dans le carré) sont dans menuEcran.test.ts.
const FORMATS: FormatId[] = ["post", "story", "a4", "carre"]
const corps = (els: Element[]) => new Map(els.filter(e => e.genre === "texte" && e.taille).map(e => [e.id, e.taille!]))
const plat = (id: string) => /^p\d_(nom|prix)$/.test(id)

describe("un plat se lit (v586)", () => {
  it("aucun plat ni prix n'y perd, le titre n'y laisse pas plus d'un vingtième, le reste pas plus d'un dixième — 80 styles, 4 formats", () => {
    let gagnants = 0
    for (const t of THEMES) for (const f of FORMATS) for (const textes of JEUX) {
      const avant = corps(composerTheme(t, "menu", f, undefined, { textes })), apres = corps(composerLeStyle(t, "menu", f, undefined, { textes }))
      expect([...apres.keys()], `${t.id} ${f}`).toEqual([...avant.keys()])
      let gagne = false
      for (const [id, c] of avant) {
        const n = apres.get(id)!
        if (plat(id)) { expect(n, `${t.id} ${f} ${id}`).toBeGreaterThanOrEqual(c * 0.999); gagne ||= n > c * 1.01 }
        else expect(n, `${t.id} ${f} ${id}`).toBeGreaterThanOrEqual(c * (id === "surtitre" ? PART_DU_TITRE : PART_DES_AUTRES) * 0.999)
      }
      if (gagne) gagnants++
    }
    // La règle sert : des centaines de menus y gagnent (304 sur 1 600 à l'écriture), pas une poignée.
    expect(gagnants).toBeGreaterThan(150)
  })

  it("Pop, Karaoké et Disco, en post : les plats d'un menu de trois gagnent plus d'un dixième", () => {
    for (const id of ["pop", "karaoke", "disco"]) {
      const t = THEMES.find(x => x.id === id)!, textes = menu(3)
      const avant = corps(composerTheme(t, "menu", "post", undefined, { textes })), apres = corps(composerLeStyle(t, "menu", "post", undefined, { textes }))
      expect(apres.get("p1_nom")!, id).toBeGreaterThan(avant.get("p1_nom")! * 1.1)
      // … et le plat n'est plus écrit sous le texte courant du style, à l'échelle où l'annonce se pose.
      expect(apres.get("p1_nom")! / apres.get("formule")!, id).toBeGreaterThan(avant.get("p1_nom")! / avant.get("formule")!)
    }
  })

  it("hors menu, la composition est celle d'avant, à l'identique", () => {
    for (const t of THEMES.slice(0, 12)) for (const usage of ["soiree", "horaires", "plat", "annonce"] as const)
      expect(composerLeStyle(t, usage, "post", undefined, {}), `${t.id} ${usage}`).toEqual(composerTheme(t, usage, "post", undefined, {}))
  })
})
