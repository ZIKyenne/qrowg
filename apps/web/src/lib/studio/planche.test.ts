// L1 — la planche : tous les visuels à la même hauteur, sans jamais dépasser la place.

import { describe, it, expect } from "vitest"
import { rangeesDeLaPlanche } from "./planche"
import { FORMATS, FORMAT_IDS } from "./scene"

const TOUS = FORMAT_IDS.map(f => ({ format: f, w: FORMATS[f].w, h: FORMATS[f].h }))

describe("L1 — rangeesDeLaPlanche", () => {
  it("chaque rangée tient dans la largeur, écarts compris, et ses visuels ont la même hauteur", () => {
    for (const W of [320, 358, 600, 900, 1180]) for (const H of [200, 300, 440]) {
      const rangees = rangeesDeLaPlanche(TOUS, W, H)
      expect(rangees.flat().map(c => c.format).sort()).toEqual([...FORMAT_IDS].sort())
      for (const r of rangees) {
        expect(r.reduce((s, c) => s + c.largeur, 0) + 12 * (r.length - 1), `${W}×${H}`).toBeLessThanOrEqual(W)
        expect(new Set(r.map(c => c.hauteur)).size).toBe(1)
        expect(r[0].hauteur).toBeLessThanOrEqual(H)
      }
    }
  })
  it("en grand sur ordinateur : tout sur deux rangées au plus, à la hauteur visée", () => {
    const rangees = rangeesDeLaPlanche(TOUS, 1180, 400)
    expect(rangees.length).toBeLessThanOrEqual(2)
    expect(rangees[0][0].hauteur).toBe(400)
  })
  it("sur téléphone, l'écran 16:9 seul prend toute la largeur au lieu de déborder", () => {
    const r = rangeesDeLaPlanche([{ format: "paysage", w: 1920, h: 1080 }], 358, 300)
    expect(r).toEqual([[{ format: "paysage", largeur: 358, hauteur: 201 }]])
  })
})
