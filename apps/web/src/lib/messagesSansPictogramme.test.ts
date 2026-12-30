// Un avertissement se lit à sa couleur et à sa phrase : le « ⚠ » posé devant
// (v1343) faisait doublon avec la couleur et donnait à l'interface cet air de
// texte généré qu'on retire partout. Les pictogrammes passent par des icônes
// dessinées (lucide), jamais par un caractère dans le texte.
import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

const RACINE = path.resolve(__dirname, "..")
const DOSSIERS = ["app", "components"]
// Tables de correspondance émoji → icône : elles contiennent le caractère exprès.
const EXCLUS = new Set(["IconeTrait.tsx", "IconeLivret.tsx", "IconeDeBloc.tsx", "homeSectionsRetirees.tsx"])

function fichiers(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap(e => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return e.name === "node_modules" || e.name === "e2e-harness" ? [] : fichiers(p)
    return e.name.endsWith(".tsx") && !e.name.includes(".test.") && !EXCLUS.has(e.name) ? [p] : []
  })
}

describe("messages sans pictogramme collé", () => {
  const tous = DOSSIERS.flatMap(d => fichiers(path.join(RACINE, d)))
  it("aucun « ⚠ » ni « ⛶ » écrit dans le texte de l'interface", () => {
    // Les commentaires ont le droit de citer l'ancien texte.
    const commentaire = (l: string) => /^\s*(\/\/|\*|\/\*|\{\/\*)/.test(l)
    const fautifs = tous
      .filter(f => fs.readFileSync(f, "utf8").split("\n").some(l => !commentaire(l) && /[⚠⛶]/.test(l)))
      .map(f => path.relative(RACINE, f))
    expect(fautifs).toEqual([])
  })
  it("contre-épreuve : le garde voit bien un fichier de l'interface", () => {
    expect(tous.some(f => f.endsWith("OutilsDeLaBarre.tsx"))).toBe(true)
  })
})
