import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { profil } from "./profilEtTexte"
import { BLOCK_DEFS } from "../../blockDefs"

// 30 déc. : la photo de couverture de l'en-tête (revue sévère, point 1 : « la page
// ressemble à un lien en bio »). Facultative, jamais remplie par défaut.
describe("photo de couverture du profil", () => {
  it("se lit, et suffit seule à montrer le bloc", () => {
    expect(profil({ cover: " https://x/salle.jpg ", name: "Le Bistrot" })?.couverture).toBe("https://x/salle.jpg")
    expect(profil({ cover: "https://x/salle.jpg" })).not.toBeNull()
    expect(profil({ name: "Le Bistrot" })?.couverture).toBe("")
  })
  it("se règle dans l'éditeur, en format large", () => {
    const champ = (BLOCK_DEFS as any).profile.fields.find((f: any) => f.key === "cover")
    expect(champ).toMatchObject({ type: "image", cropAspect: "wide" })
  })
  it("aucun modèle ne la remplit d'office (pas de fausse photo)", () => {
    const src = readFileSync(join(__dirname, "../../page-templates.ts"), "utf8")
    expect(src).not.toMatch(/\bcover:\s*"/)
  })
})
