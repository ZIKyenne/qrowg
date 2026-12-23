import { describe, expect, it } from "vitest"
import { bordsCaches } from "./defilement"

describe("D5 — une rangée qui défile dit qu'elle continue", () => {
  it("tout tient : aucun bord estompé", () => {
    expect(bordsCaches(0, 400, 400)).toEqual({ gauche: false, droite: false })
    expect(bordsCaches(0, 400, 401)).toEqual({ gauche: false, droite: false })
  })
  it("au début, la suite est à droite ; au milieu, des deux côtés ; au bout, à gauche", () => {
    expect(bordsCaches(0, 300, 600)).toEqual({ gauche: false, droite: true })
    expect(bordsCaches(150, 300, 600)).toEqual({ gauche: true, droite: true })
    expect(bordsCaches(299.5, 300, 600)).toEqual({ gauche: true, droite: false })
  })
})
