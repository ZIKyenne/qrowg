// bordureEnJeton.test.ts — v1395 : les filets fins des écrans se lisent dans le jeton.
//
// 75 bordures « 1px solid rgba(255,255,255,0.05 à 0.09) » étaient tapées à la main
// dans 25 fichiers du tableau de bord et des primitives, à côté de `var(--line)`
// (ivoire à 9 %) : deux blancs voisins, et un futur thème à corriger 75 fois.
// L'éditeur, le Studio, l'avatar et l'atelier d'impression dessinent des PAGES et
// des visuels (couleurs stockées ou thèmes) : ils restent hors de la règle.

import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const SRC = join(__dirname, "..")
const HORS = ["dashboard/builder", "dashboard/studio", "dashboard/avatar", "dashboard/print-studio", "e2e-harness"]

function fichiers(dir: string): string[] {
  const out: string[] = []
  for (const n of readdirSync(dir).sort()) {
    const p = join(dir, n)
    const rel = relative(SRC, p).replace(/\\/g, "/")
    if (HORS.some(h => rel.startsWith("app/" + h))) continue
    if (statSync(p).isDirectory()) out.push(...fichiers(p))
    else if (n.endsWith(".tsx") && !n.includes(".test.")) out.push(p)
  }
  return out
}

describe("un filet fin se lit dans le jeton", () => {
  it("aucun « 1px solid rgba(255,255,255,0.0x) » dans le tableau de bord ni les primitives", () => {
    const vus = [...fichiers(join(SRC, "app/dashboard")), ...fichiers(join(SRC, "components/ui")), ...fichiers(join(SRC, "components/mobile"))]
    expect(vus.length, "balayage aveugle").toBeGreaterThan(50)
    const fautes = vus.filter(f => /1px solid rgba\(255,\s?255,\s?255,\s?0\.0[5-9]\)/.test(readFileSync(f, "utf8")))
      .map(f => relative(SRC, f))
    expect(fautes, "écrire var(--line)").toEqual([])
  })
})
