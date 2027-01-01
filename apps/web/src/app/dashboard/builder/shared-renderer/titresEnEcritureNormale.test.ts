import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

// v1220 : les titres de section des pages publiques sont en écriture normale. Les petites capitales
// espacées (« NOS TARIFS », 11 px) faisaient « modèle généré » et se lisaient mal. Seule exception :
// le bloc « Grande phrase », où le commerçant choisit lui-même les majuscules (option « uppercase »).
const RACINES = [__dirname, path.join(__dirname, "..", "..", "..", "[slug]")]

function fichiers(): string[] {
  const out: string[] = []
  const marcher = (d: string) => {
    for (const n of fs.readdirSync(d).sort()) {
      const p = path.join(d, n)
      if (fs.statSync(p).isDirectory()) marcher(p)
      else if (/\.tsx$/.test(n) && !/\.test\./.test(n)) out.push(p)
    }
  }
  for (const r of RACINES) marcher(r)
  return out
}

describe("titres en écriture normale (v1220)", () => {
  it("aucun rendu n'écrit de majuscules imposées, hors choix du commerçant", () => {
    const fautifs: string[] = []
    for (const f of fichiers()) {
      fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        if (!/"uppercase"/.test(l)) return
        if (/c\.uppercase/.test(l)) return
        fautifs.push(`${path.basename(path.dirname(f))}/${path.basename(f)}:${i + 1}`)
      })
    }
    expect(fautifs).toEqual([])
  })
  it("la garde lit bien des fichiers", () => {
    expect(fichiers().length).toBeGreaterThan(100)
  })
  // v1538 — les majuscules revenaient par le contenu : quinze sur-titres des
  // modèles étaient tapés en capitales (« TORRÉFACTION MAISON »). Le rendu
  // n'imposait rien, le texte si.
  it("aucun sur-titre de modèle n'est tapé en capitales", () => {
    const src = fs.readFileSync(path.join(__dirname, "..", "templatesStudio.ts"), "utf8")
    const surTitres = [...src.matchAll(/eyebrow: "([^"]+)"/g)].map(m => m[1])
    expect(surTitres.length).toBeGreaterThan(10)
    expect(surTitres.filter(t => /[a-zà-ÿ]/.test(t) === false)).toEqual([])
  })
})
