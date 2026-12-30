import { describe, it, expect } from "vitest"
import { menuDeroulant } from "./menuDeroulant"

describe("menuDeroulant", () => {
  it("garde la couleur de fond sans le raccourci (qui effacerait le chevron)", () => {
    const s = menuDeroulant({ background: "var(--field)", color: "red" })
    expect(s.background).toBeUndefined()
    expect(s.backgroundColor).toBe("var(--field)")
    expect(s.color).toBe("red")
  })
  it("décompose la marge intérieure : jamais `padding` et `paddingRight` ensemble", () => {
    expect(menuDeroulant({ padding: "9px 11px" })).toMatchObject({ paddingTop: "9px", paddingLeft: "11px", paddingBottom: "9px", paddingRight: 32 })
    expect(menuDeroulant({ padding: 8 })).toMatchObject({ paddingTop: 8, paddingLeft: 8, paddingRight: 32 })
    expect(menuDeroulant({ padding: "1px 2px 3px 4px" }).padding).toBeUndefined()
  })
})
