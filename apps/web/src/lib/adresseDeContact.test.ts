import { describe, expect, it } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import { ADRESSE_DE_CONTACT } from "./adresseDeContact"

// Garde : une adresse à écrire se lit dans `lib/adresseDeContact`, jamais en dur.
// Le 31 déc., le site en montrait six, toutes en @qrowg.com, et aucune n'existait.
const RACINE = join(__dirname, "..")
const ADRESSE_EN_DUR = /\b(contact|support|partners|hello|privacy|bonjour)@qrowg\.(com|fr)\b/

function fichiers(dossier: string): string[] {
  return readdirSync(dossier).sort().flatMap(n => {
    const p = join(dossier, n)
    if (statSync(p).isDirectory()) return n === "e2e-harness" ? [] : fichiers(p)
    return /\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n) ? [p] : []
  })
}

describe("une seule adresse de contact", () => {
  it("est une vraie boîte relevée", () => {
    expect(ADRESSE_DE_CONTACT).toBe("qrowg.supp@gmail.com")
  })

  it("aucun fichier du produit n'écrit une adresse inventée en dur", () => {
    const fautifs = fichiers(RACINE)
      .map(p => ({ p, s: readFileSync(p, "utf8").split("\n").filter(l => !/^\s*(\/\/|\*)/.test(l)).join("\n") }))
      .filter(({ s }) => ADRESSE_EN_DUR.test(s))
      .map(({ p }) => relative(RACINE, p))
    expect(fautifs).toEqual([])
  })

  it("le balayage voit bien les fichiers (sinon il ne prouve rien)", () => {
    expect(fichiers(RACINE).length).toBeGreaterThan(200)
    expect(ADRESSE_EN_DUR.test('href="mailto:hello@qrowg.com"')).toBe(true)
  })
})
