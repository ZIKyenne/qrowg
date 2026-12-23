import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { surTitreLong, SURTITRE_LONG } from "./surTitre"

// v689 : le sur-titre long devient un titre ordinaire (voir surTitre.ts).
describe("le sur-titre qui s'allonge (v689)", () => {
  it("court, il ne change pas ; long, casse normale à 13 px, à l'échelle du bloc", () => {
    expect(surTitreLong("Nos tarifs")).toEqual({})
    expect(surTitreLong("x".repeat(SURTITRE_LONG))).toEqual({})
    expect(surTitreLong(undefined)).toEqual({})
    expect(surTitreLong("Ce que nos clients disent de nous")).toEqual({ fontSize: 13, textTransform: "none", letterSpacing: 0.2 })
    expect(surTitreLong("Ce que nos clients disent de nous", 1.2).fontSize).toBe(16)
    // Les espaces autour ne comptent pas.
    expect(surTitreLong(`   ${"x".repeat(SURTITRE_LONG)}   `)).toEqual({})
  })
  it("tous les sur-titres en capitales des blocs publics passent par la règle", () => {
    const fichiers: string[] = []
    const parcourir = (d: string) => { for (const n of fs.readdirSync(d).sort()) { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) parcourir(p); else if (/\.tsx$/.test(n) && !/Editor|\.test\./.test(n)) fichiers.push(p) } }
    parcourir(path.join(__dirname, "blocks"))
    const sans: string[] = [], avec: string[] = []
    for (const f of fichiers) for (const l of fs.readFileSync(f, "utf8").split("\n")) {
      if (!/<h2 style=\{\{[^\n]*uppercase/.test(l)) continue
      ;(/surTitreLong\(/.test(l) ? avec : sans).push(path.basename(path.dirname(f)))
      // Mis à l'échelle dans le bloc, le sur-titre long l'est aussi.
      if (/fontSize: (sz\(u|s\()/.test(l)) expect(l, f).toMatch(/surTitreLong\([^\n]*, u\.scale\)/)
    }
    expect(sans).toEqual([])
    expect(avec.length).toBeGreaterThanOrEqual(31)
  })
})
