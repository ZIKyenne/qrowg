import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

// v1544 — trente et un blocs affichaient le champ « emoji » / « icon » tel quel,
// en émoji couleur, à côté de blocs qui le dessinaient au trait (IconeTrait).
// Une même page mêlait donc deux langages d'icônes. La règle : un émoji de
// contenu passe par IconeTrait (ou IconeLivret), qui garde tel quel un émoji
// qu'il ne connaît pas — on ne perd jamais le choix du commerçant.
const BLOCS = path.join(__dirname, "blocks")

function fichiers(d: string): string[] {
  const out: string[] = []
  for (const n of fs.readdirSync(d).sort()) {
    const p = path.join(d, n)
    if (fs.statSync(p).isDirectory()) out.push(...fichiers(p))
    else if (n.endsWith(".tsx") && !n.includes(".test.")) out.push(p)
  }
  return out
}

describe("icônes au trait dans les blocs (v1544)", () => {
  it("aucun bloc n'affiche un émoji de contenu tel quel", () => {
    const fautifs: string[] = []
    for (const f of fichiers(BLOCS)) {
      fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        if (/>\{[a-zA-Z_.]*(emoji|icon|icone)\}</.test(l)) fautifs.push(`${path.relative(BLOCS, f)}:${i + 1}`)
      })
    }
    expect(fautifs).toEqual([])
  })

  it("la garde lit bien les blocs", () => {
    expect(fichiers(BLOCS).length).toBeGreaterThan(150)
  })
})
