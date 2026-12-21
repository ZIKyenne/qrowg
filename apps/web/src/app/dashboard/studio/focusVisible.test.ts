// I3 — garde : aucun bouton du Studio ne perd son contour de focus.
// `all: "unset"` en style en ligne remet `outline` à zéro, et la règle globale
// `:focus-visible` (globals.css) ne peut plus le rendre : au clavier, rien ne
// montre l'élément choisi. Un bouton sans habit défait ses propriétés une à une.

import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"

const RACINES = [path.join(__dirname), path.join(__dirname, "../../../lib/studio")]
function fichiers(d: string): string[] {
  return fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap(e => {
    const p = path.join(d, e.name)
    if (e.isDirectory()) return fichiers(p)
    return /\.tsx$/.test(e.name) && !/\.test\./.test(e.name) ? [p] : []
  })
}

describe("le contour de focus reste visible dans le Studio (I3)", () => {
  it("aucun style en ligne `all: \"unset\"`", () => {
    const fautes: string[] = []
    for (const f of RACINES.flatMap(fichiers)) {
      for (const [i, l] of fs.readFileSync(f, "utf8").split("\n").entries()) {
        const t = l.trim()
        if (t.startsWith("//") || t.startsWith("*")) continue
        if (/\ball:\s*["']unset["']/.test(t)) fautes.push(`${path.relative(process.cwd(), f)}:${i + 1}`)
      }
    }
    expect(fautes).toEqual([])
  })

  it("la règle globale existe toujours", () => {
    const css = fs.readFileSync(path.join(__dirname, "../../globals.css"), "utf8")
    expect(css).toMatch(/:focus-visible\s*\{\s*outline:\s*2px solid/)
  })
})
