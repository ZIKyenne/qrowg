import { describe, it, expect } from "vitest"

// LE MACARON N'EST PAS POUR « CE MIDI » (v587). Cinq styles posent leur prix dans un macaron : c'est sa place sur un
// plat ou une nouveauté. Sur un menu, le macaron recevait « Ce midi » et prenait un tiers de la largeur — le titre
// et les plats, qui sont l'annonce, s'écrivaient 10 à 50 % plus petit. Sur un menu, la clé retombe sur l'aplat.

import { THEMES } from "./index"
import { composerTheme } from "./composition"
import type { FormatId } from "../scene"

const A_MACARON = THEMES.filter(t => t.cle?.forme === "macaron")
const FORMATS: FormatId[] = ["post", "story", "a4", "carre", "paysage"]
const MENU = { surtitre: "Menu du jour", quand: "Ce midi", formule: "Entrée + plat : 18 €", nom: "Le Comptoir d'essai", p1_nom: "Velouté de potimarron", p1_prix: "6 €", p2_nom: "Œuf parfait", p2_prix: "7 €", p3_nom: "Tarte aux pommes", p3_prix: "6 €" }
const PLAT = { titre: "Smash burger", description: "Double steak, cheddar fondu.", prix: "11,90 €", nom: "Le Comptoir d'essai" }
const macaron = (els: { libelle?: string }[]) => els.some(e => e.libelle === "Fond du macaron")

describe("le macaron sur un menu (v587)", () => {
  it("six styles ont un macaron (Terrazzo, v698)", () => {
    expect(A_MACARON.map(t => t.id).sort()).toEqual(["affiche", "fournil", "pop", "retro", "snack", "terrazzo"])
  })
  it("sur un menu, pas de macaron : « Ce midi » reste écrit, dans une pastille, sous le corps des plats ou guère plus", () => {
    for (const t of A_MACARON) for (const f of FORMATS) {
      const els = composerTheme(t, "menu", f, undefined, { textes: MENU })
      expect(macaron(els), `${t.id} ${f}`).toBe(false)
      const quand = els.find(e => e.id === "quand"), plat = els.find(e => e.id === "p1_nom")
      expect(quand, `${t.id} ${f}`).toBeDefined()
      expect(quand!.taille!, `${t.id} ${f}`).toBeLessThan(plat!.taille! * 1.5)
    }
  })
  it("sur un plat, le prix garde son macaron", () => {
    for (const t of A_MACARON) expect(macaron(composerTheme(t, "plat", "post", undefined, { textes: PLAT })), t.id).toBe(true)
  })
})
