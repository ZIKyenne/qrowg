// I5 — les contrastes. Estomper un texte avec `opacity` le fait passer sous 4,5:1
// sans que personne ne le voie au moment d'écrire (12 px à 60 % ≈ 3,5:1). Dans le
// Studio, on estompe une IMAGE, jamais un texte : un texte secondaire prend
// `var(--muted)`, réglée pour rester lisible. Seules exceptions : la vignette d'une
// carte passée (une image) et un bouton désactivé (exempté par les règles d'accessibilité).
import { describe, it, expect } from "vitest"
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"

const STUDIO = join(__dirname)
const fichiers = (dossier: string): string[] => readdirSync(dossier, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
  .flatMap(e => e.isDirectory() ? fichiers(join(dossier, e.name)) : /\.tsx$/.test(e.name) && !/\.test\./.test(e.name) ? [join(dossier, e.name)] : [])

describe("les contrastes du Studio (I5)", () => {
  it("aucune opacité partielle sur un texte : seules la vignette estompée et le bouton désactivé en portent", () => {
    const porteurs = fichiers(STUDIO).flatMap(f => readFileSync(f, "utf8").split(/\r?\n/).filter(l => /opacity: *(0?\.\d|[a-zA-Z(!])/.test(l)).map(l => ({ f, l })))
    const admis = porteurs.filter(({ l }) => /data-estompee/.test(l) || /p\.disabled \? \{ opacity/.test(l))
    expect(porteurs.filter(p => !admis.includes(p)).map(p => p.l.trim().slice(0, 120))).toEqual([])
    expect(admis).toHaveLength(2)
  })

  it("la sélection et les repères de l'aperçu ont un double trait, clair et sombre, visible sur un style doré ou clair", () => {
    const rendu = readFileSync(join(STUDIO, "../../../lib/studio/RenduScene.tsx"), "utf8")
    expect(rendu).toMatch(/dashed #C9A84C`, outlineOffset: 2, boxShadow: "0 0 0 2px rgba\(17,17,17/)
    const apercu = readFileSync(join(STUDIO, "[id]/ApercuTactile.tsx"), "utf8")
    expect(apercu).toMatch(/background: "#35D0FF", boxShadow: "0 0 0 1px rgba\(17,17,17/)
    // La poignée de taille avait déjà les deux : or et bord sombre.
    expect(apercu).toMatch(/background: "#C9A84C", border: "2px solid #111"/)
  })
})
