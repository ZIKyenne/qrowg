import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"

/**
 * v1359 — Les couleurs d'état (validé, erreur, attention) de l'interface passent
 * par leurs jetons (--success, --danger, --warning, définis dans globals.css).
 * Avant, le vert fluo #39FF8F était recopié en dur à 50 endroits : changer la
 * teinte du jeton ne changeait rien à l'écran.
 *
 * Exception assumée : les DONNÉES enregistrées dans une page (thèmes, palettes
 * proposées à l'utilisateur, couleurs par défaut des blocs) restent en
 * hexadécimal — une page publique ne connaît pas les jetons de l'application.
 */
const RACINE = join(__dirname)
const DOSSIERS = ["dashboard", "auth", "contact", "generateur-qr-code"].map(d => join(RACINE, d))
const DONNEES = ["shared-renderer", "avatar", "page-templates", "editorPresets", "blockDefs", "BuilderWelcome", "profile"]

function fichiers(dir: string): string[] {
  return readdirSync(dir).sort().flatMap(n => {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) return fichiers(p)
    return /\.tsx$/.test(n) && !/\.test\./.test(n) ? [p] : []
  })
}

const EN_DUR = /rgba\(\s*(57,\s*255,\s*143|255,\s*107,\s*107|251,\s*191,\s*36|239,\s*68,\s*68|249,\s*115,\s*22)\s*,/

describe("couleurs d'état par jeton", () => {
  it("l'interface n'écrit plus les couleurs d'état en dur", () => {
    const fautifs = DOSSIERS.flatMap(fichiers)
      .filter(f => !DONNEES.some(d => f.includes(d)))
      .filter(f => EN_DUR.test(readFileSync(f, "utf8")))
    expect(fautifs).toEqual([])
  })

  it("une palette proposée à l'utilisateur ne contient pas de variable CSS (elle serait enregistrée telle quelle dans la page)", () => {
    const fautifs = fichiers(join(RACINE, "dashboard", "builder"))
      .filter(f => /const PALETTE\s*=\s*\[[^\]]*var\(--/.test(readFileSync(f, "utf8")))
    expect(fautifs).toEqual([])
  })

  it("une teinte transparente se fait par color-mix, jamais en collant deux chiffres derrière une couleur (« ${c}15 » ne marche pas quand c est un jeton : le fond disparaît)", () => {
    const COLLAGE = /\$\{[a-zA-Z_.]+\}[0-9a-fA-F]{2}[`"]|\b[A-Z_]{2,}\s*\+\s*"[0-9a-fA-F]{2}"/
    const fautifs = [...DOSSIERS, join(RACINE, "..", "components")].flatMap(fichiers)
      .filter(f => !f.includes("shared-renderer"))
      .filter(f => COLLAGE.test(readFileSync(f, "utf8")))
    expect(fautifs).toEqual([])
  })

  it("le vert d'état n'est plus le fluo", () => {
    const css = readFileSync(join(RACINE, "globals.css"), "utf8")
    expect(css).toMatch(/--success:\s*#4CC38A/)
  })
})
