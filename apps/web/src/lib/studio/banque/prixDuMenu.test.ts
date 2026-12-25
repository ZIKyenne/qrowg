import { describe, it, expect } from "vitest"
import { THEMES } from "./index"
import { modele, sceneDuProjet } from "../modeles"
import type { FormatId } from "../scene"
import { FAITS_DEMO } from "@/app/dashboard/studio/demo"
import { IDENTITE } from "@/app/e2e-harness/studio/fixtures"

// LE PRIX D'UN PLAT SE LIT COMME LE PLAT (v557). Relevé du 18 déc. : dans un menu, le prix était écrit
// dans la voix « date ou prix » du style à 60 % — de 0,47 à 1,22 fois le corps du nom selon le style, et
// dans la couleur du fond pour les styles dont cette voix est faite pour un aplat. Un prix long
// (« 14,50 € ») rétrécissait seul : deux corps de prix sur la même carte.
describe("le prix d'un plat, dans un menu (v557)", () => {
  const FORMATS: FormatId[] = ["story", "post", "a4", "carre", "paysage"]
  type T = { id: string; taille?: number; couleur?: string }
  const menu = (id: string, f: FormatId, plus: Record<string, string> = {}) => {
    const s = sceneDuProjet(modele(`${id}-menu`, "menu")!, f, { ...FAITS_DEMO.menu, ...plus }, IDENTITE)
    const de = (x: string) => s.elements.find(e => e.id === x) as T | undefined
    return { s, noms: [1, 2, 3].map(i => de(`p${i}_nom`)!), prix: [1, 2, 3].map(i => de(`p${i}_prix`)!) }
  }
  it("tous les prix d'une carte ont le même corps, proche de celui du nom du plat", () => {
    for (const t of THEMES) for (const f of FORMATS) {
      const { noms, prix } = menu(t.id, f)
      const corps = prix.map(p => p.taille!)
      expect(Math.max(...corps) - Math.min(...corps), `${t.id} ${f}`).toBeLessThan(0.01)
      // Jamais moins de 70 % du nom : les polices très larges cèdent un peu pour tenir « 14,50 € » sur une ligne.
      expect(corps[0] / noms[0].taille!, `${t.id} ${f}`).toBeGreaterThanOrEqual(0.7)
    }
  }, 600_000)
  // Garde-fou plus que preuve : avant la v557, la scène rattrapait déjà ces couleurs (par un gris lisible).
  it("le prix n'est jamais écrit dans la couleur du fond", () => {
    for (const t of THEMES) {
      const { s, prix } = menu(t.id, "post")
      for (const p of prix) expect(p.couleur, t.id).not.toBe(s.fond)
    }
  })
  it("un prix long règle le corps de tous les autres, sans descendre sous l'ancien (60 % de la voix du style)", () => {
    for (const t of THEMES) {
      const court = menu(t.id, "post"), long = menu(t.id, "post", { p2_prix: "14,50 € · 22,00 €" })
      const corps = long.prix.map(p => p.taille!)
      expect(Math.max(...corps) - Math.min(...corps), t.id).toBeLessThan(0.01)
      // v587 : un dixième de marge. Le menu garde la meilleure de deux compositions (platLisible.ts) et peut retenir
      // les plats agrandis avec le prix double sans les retenir avec le prix simple (Snack : 40,4 contre 37,8).
      expect(corps[0], t.id).toBeLessThanOrEqual(court.prix[0].taille! * 1.1)
      // Le nom du plat cède au plus 5 % devant un prix double, comme avant la v557 (mesuré : Riviera 0,955, inchangé).
      // v586 : jusqu'à 7 %, parce que le nom au prix court a GRANDI (platLisible.ts) ; celui au prix double n'a pas bougé
      // (Diner 0,949).
      expect(long.noms[0].taille! / court.noms[0].taille!, t.id).toBeGreaterThan(0.93)
    }
  })
})
