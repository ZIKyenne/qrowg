import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

/**
 * v1382 — Le site public suit la même échelle que le tableau de bord : 400, 500,
 * 600, 700. La graisse 800 ou 900 (cartes des outils, comparatif des formules,
 * générateur, sécurité…) criait à côté des titres en 700, et c'est un des
 * marqueurs du rendu « généré » que la refonte retire.
 *
 * Hors champ : le rendu des pages publiées (thèmes des utilisateurs), le logo,
 * les images de partage (satori), les maquettes retirées.
 */
const RACINE = join(__dirname)
const DOSSIERS = ["homeSections", "outils", "qr-code", "generateur-qr-code", "generateur-qr-code-wifi", "security", "guides", "contact", "auth", "examples", "upgrade", "creer", "terms", "privacy"]
const FICHIERS_RACINE = ["HomeClient.tsx"]

function fichiers(d: string): string[] {
  let n: string[]
  try { n = readdirSync(d).sort() } catch { return [] }
  return n.flatMap(e => {
    const p = join(d, e)
    if (statSync(p).isDirectory()) return fichiers(p)
    return /\.tsx$/.test(e) && !/\.test\.|opengraph-image|twitter-image/.test(e) ? [p] : []
  })
}

const LISTE = [...DOSSIERS.flatMap(d => fichiers(join(RACINE, d))), ...FICHIERS_RACINE.map(f => join(RACINE, f))]

describe("graisse du site public", () => {
  it("couvre un vrai périmètre", () => { expect(LISTE.length).toBeGreaterThan(30) })

  it("aucun texte en 800 ou 900", () => {
    const fautes: string[] = []
    for (const f of LISTE) {
      readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        if (/fontWeight:\s*["']?(800|900)\b|font-weight:\s*(800|900)\b/.test(l)) fautes.push(`${relative(RACINE, f)}:${i + 1}`)
      })
    }
    expect(fautes).toEqual([])
  })

  // v1401 : le tableau de bord aussi, ternaires compris (`on ? 800 : 500`). Hors champ :
  // ce qui dessine une PAGE ou un VISUEL (rendu partagé, blocs, Studio, styles de bannière).
  it("ni dans le tableau de bord", () => {
    const HORS = /shared-renderer|[\\/]blocks[\\/]|[\\/]studio[\\/]|BannerStudio|avatar/
    const tableau = fichiers(join(RACINE, "dashboard")).filter(f => !HORS.test(f))
    expect(tableau.length).toBeGreaterThan(100)
    const fautes: string[] = []
    for (const f of tableau) {
      readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        if (/fontWeight:\s*[^,}\n]*?\b(800|900)\b/.test(l)) fautes.push(`${relative(RACINE, f)}:${i + 1}`)
      })
    }
    expect(fautes).toEqual([])
  })
})
