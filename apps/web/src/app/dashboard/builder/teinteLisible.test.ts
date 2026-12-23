// v697 — une couleur écrite sur sa propre teinte se lit sur le fond qu'elle colore.
import { describe, it, expect } from "vitest"
import { voile, teinteLisible, contraste } from "./couleurLisible"

describe("voile / teinteLisible", () => {
  it("voile compose la couleur sur le fond", () => {
    expect(voile("#000000", 0.5, "#FFFFFF")).toBe("#808080")
    expect(voile("#C2557E", 0, "#FFFFFF")).toBe("#ffffff")
  })

  it("« Annulation » de l'encadré Institut (3,8:1 mesuré) passe 4,5:1 sur sa teinte, même teinte", () => {
    const fond = voile("#C2557E", 0x12 / 255, "#FFFFFF")
    expect(contraste("#C2557E", fond)!).toBeLessThan(4.5)
    const c = teinteLisible("#C2557E", 0x12 / 255, "#FFFFFF")
    expect(contraste(c, fond)!).toBeGreaterThanOrEqual(4.5)
    expect(c).not.toBe("#000000")
  })

  it("une couleur déjà lisible n'est pas touchée", () => {
    expect(teinteLisible("#1A1A1A", 0.13, "#FFFFFF")).toBe("#1A1A1A")
  })

  it("les deux blocs l'utilisent", async () => {
    const { readFileSync } = await import("node:fs")
    const { join } = await import("node:path")
    const lire = (b: string) => readFileSync(join(__dirname, "shared-renderer/blocks", b, "index.tsx"), "utf8")
    expect(lire("highlight_box")).toContain("color: teinteLisible(accent,")
    expect(lire("stack_cards")).toContain("color: teinteLisible(u.G, 0x22 / 255")
    expect(lire("opening_hours")).toContain("color: teinteLisible(u.G, 0x0c / 255")
  })
})
