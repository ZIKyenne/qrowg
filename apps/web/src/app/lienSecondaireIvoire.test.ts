// lienSecondaireIvoire.test.ts — sur les pages publiques, un lien texte n'est pas doré.
//
// v1504-1511 (1er janv. 2027) : « Lire le guide » ×14, « Créer ce QR code » ×21,
// « À lire aussi », « Mot de passe oublié ? », « Contactez-nous »… étaient en or, à côté
// du bouton doré qu'ils concurrençaient. L'or est réservé à l'appel principal, aux
// chiffres et aux données. Ce garde-fou lit les pages publiques (hors tableau de bord
// et hors pages publiées, dont l'accent est choisi par le client).
import { describe, expect, it } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const RACINE = __dirname
const EXCLUS = ["dashboard", "[slug]", "e2e-harness", "api", "studio"]

function fichiers(dir: string): string[] {
  return readdirSync(dir).sort().flatMap(n => {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) return EXCLUS.includes(n) ? [] : fichiers(p)
    return /\.tsx$/.test(n) && !/\.test\./.test(n) ? [p] : []
  })
}

const LIEN_DORE = /<(Link|a)\s[^>]*style=\{\{[^}]*\bcolor:\s*(G|GOLD|"#C9A84C"|'#C9A84C'|"var\(--accent\)")\s*[,}]/

describe("liens secondaires en ivoire sur les pages publiques", () => {
  it("aucun <Link>/<a> doré", () => {
    const fautifs = fichiers(RACINE).flatMap(f =>
      readFileSync(f, "utf8").split("\n").map((l, i) => LIEN_DORE.test(l) ? `${relative(RACINE, f)}:${i + 1}` : null).filter(Boolean))
    expect(fautifs).toEqual([])
  })
})
