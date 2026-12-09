import { describe, it, expect } from "vitest"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

// Une règle CSS globale qui vise un ÉLÉMENT nu (`section { … }`) touche tout le
// site : la marge mobile de l'accueil, écrite `section { padding … !important }`,
// s'appliquait aux blocs des pages publiques (16 px demandés, 18 rendus), aux
// cartes du tableau de bord (0 demandé, 18 rendus) et doublait la marge des pages
// éditoriales. Elle est bornée à `.accueil` ; cette garde empêche son retour.

const RACINE = join(__dirname, "..")
const feuilles = (dir: string): string[] => readdirSync(dir).sort().flatMap(n => {
  const p = join(dir, n)
  if (statSync(p).isDirectory()) return n === "node_modules" || n.startsWith(".") ? [] : feuilles(p)
  return p.endsWith(".css") ? [p] : []
})

/** Les sélecteurs (séparés par des virgules) qui précèdent un bloc contenant `padding`.
 *  Décommentage local : en CSS seul `/* … *\/` existe (dérogation de gardeQuiLitDuCode). */
function selecteursAvecPadding(css: string): string[] {
  const sansCommentaires = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const out: string[] = []
  for (const m of sansCommentaires.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/padding/.test(m[2])) continue
    for (const s of m[1].split(",")) out.push(s.trim())
  }
  return out
}

describe("règle de section bornée", () => {
  it("aucune feuille ne pose de marge sur toutes les <section> du site", () => {
    const fautifs = feuilles(RACINE).flatMap(f =>
      selecteursAvecPadding(readFileSync(f, "utf8"))
        .filter(s => /^section(\s*$|[:[])/.test(s))
        .map(s => `${f.slice(RACINE.length + 1)} — ${s}`))
    expect(fautifs).toEqual([])
  })

  it("la marge mobile de l'accueil existe toujours, bornée à .accueil", () => {
    const css = readFileSync(join(RACINE, "app/globals.css"), "utf8")
    expect(selecteursAvecPadding(css)).toContain(".accueil section")
    expect(readFileSync(join(RACINE, "app/HomeClient.tsx"), "utf8")).toMatch(/className="accueil"/)
  })

  it("contre-épreuve : la garde voit l'ancienne règle", () => {
    expect(selecteursAvecPadding("@media (max-width: 760px) { section { padding-left: 22px !important; } }")
      .filter(s => /^section(\s*$|[:[])/.test(s))).toEqual(["section"])
  })
})
