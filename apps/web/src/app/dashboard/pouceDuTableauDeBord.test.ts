// v695 — relevé mobile de 14 bancs qu'il ne couvrait pas : commandes voisines
// à 4-6 px (Mes pages, Ma carte, recadrage, barre du bas), curseur de zoom de
// 16 px de haut, deux textes longs sous 13 px. Ce garde empêche leur retour.

import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const lire = (p: string) => readFileSync(join(__dirname, p), "utf8")

describe("tableau de bord au pouce (relevé v695)", () => {
  it("Mes pages : filtres et actions mobiles à 8 px", () => {
    const src = lire("pages/PagesClient.tsx")
    // v1216 : sur téléphone, une grille (deux lignes de deux à quatre) — rien de caché hors de l'écran, l'écart de 8 px reste.
    expect(src).toContain('? { display: "grid", gap: 8, gridTemplateColumns:')
    expect(src).not.toContain('flexWrap: "nowrap", overflowX: "auto", width: "100%", scrollbarWidth: "none"')
    expect(src).toContain(': { display: "flex", gap: 8, flexWrap: "wrap" }}>')
    expect(src).not.toMatch(/repeat\(3, minmax\(0, 1fr\)\)", gap: 6/)
  })

  it("Ma carte : les quatre modes sont les onglets communs (46 px, v1399)", () => {
    expect(lire("pages/[id]/carte/CarteClient.tsx")).toContain('<Tabs label="Ce que je modifie" value={mode}')
  })

  it("recadrage : formats à 8 px, curseur de zoom de 44 px", () => {
    const src = lire("builder/ImageCropModal.tsx")
    expect(src).toContain('flexWrap: "wrap", gap: 8, marginBottom: 14')
    expect(src).toContain('aria-label="Zoom" style={{ flex: 1, height: 44')
  })

  it("barre du bas : onglets à 8 px", () => {
    expect(readFileSync(join(__dirname, "../../components/MobileNav.tsx"), "utf8")).toContain("repeat(${n}, 1fr)`, gap: 8 }")
  })

  it("coller sa carte et pilotage : textes longs à 13 px", () => {
    expect(lire("pages/[id]/carte/coller/ColleClient.tsx")).toContain('fontSize: 13, color: MUTED, textAlign: "center" }}>Elle s&apos;ajoute')
    expect(lire("pilotage/PilotageVue.tsx")).toContain('fontSize: 13, color: MUTED }}>Le coût est donné')
  })
})

describe("panneaux du builder au pouce (relevé v696)", () => {
  it("chaque champ de saisie des panneaux fait 44 px au moins (sauf l'éditeur de CSS, à chasse fixe)", () => {
    const src = lire("builder/builderPanels.tsx")
    const lignes = src.split("\n").filter(l => /const inputStyle: React\.CSSProperties = \{.+\}/.test(l))
    expect(lignes.length).toBeGreaterThanOrEqual(6)
    for (const l of lignes) expect(l).toContain("minHeight: 44")
  })
})
