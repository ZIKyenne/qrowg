import { describe, it, expect, vi } from "vitest"
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

vi.mock("server-only", () => ({}))
import { POLICES_EMBARQUEES } from "./policesEmbarquees"

// Les polices du rendu sont embarquées en base64 : la production lisait les
// .woff par `new URL(..., import.meta.url)`, ce qui échoue dans une action
// serveur empaquetée — tous les exports étaient en échec. Cette garde tient
// le module généré égal aux fichiers, et interdit le retour de la lecture disque.
describe("polices du rendu embarquées", () => {
  it("chaque .woff du dossier est embarqué, octet pour octet", () => {
    const dossier = join(__dirname, "polices")
    const fichiers = readdirSync(dossier).filter(f => f.endsWith(".woff")).sort()
    expect(Object.keys(POLICES_EMBARQUEES).sort()).toEqual(fichiers)
    for (const f of fichiers) expect(Buffer.from((POLICES_EMBARQUEES as Record<string, string>)[f], "base64").equals(readFileSync(join(dossier, f))), f).toBe(true)
  })
  it("le rendu ne lit aucun fichier sur disque", () => {
    const src = readFileSync(join(__dirname, "rendreFichier.tsx"), "utf8")
    expect(src).not.toMatch(/readFileSync|import\.meta\.url|node:fs/)
  })
})
