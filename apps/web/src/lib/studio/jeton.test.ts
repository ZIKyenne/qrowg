import { describe, it, expect } from "vitest"
import { chiffrerLeJeton, dechiffrerLeJeton } from "./jeton"

// v543 — le jeton d'un compte relié n'entre en base que chiffré.
const JETON = "IGAAclairTresSecret123", COMPTE = "compte-1", SECRET = "secret-du-banc"

describe("Studio — le jeton chiffré", () => {
  it("se déchiffre avec le même secret et le même compte, et ne ressemble pas au clair", () => {
    const c = chiffrerLeJeton(JETON, COMPTE, SECRET)!
    expect(c).not.toContain(JETON)
    expect(c.startsWith("v1.")).toBe(true)
    expect(dechiffrerLeJeton(c, COMPTE, SECRET)).toBe(JETON)
  })

  it("deux écritures du même jeton ne donnent pas le même chiffré", () => {
    expect(chiffrerLeJeton(JETON, COMPTE, SECRET)).not.toBe(chiffrerLeJeton(JETON, COMPTE, SECRET))
  })

  it("ne se déchiffre ni sur un autre compte, ni avec un autre secret, ni altéré", () => {
    const c = chiffrerLeJeton(JETON, COMPTE, SECRET)!
    expect(dechiffrerLeJeton(c, "compte-2", SECRET)).toBeNull()
    expect(dechiffrerLeJeton(c, COMPTE, "autre-secret")).toBeNull()
    const [v, iv, m, corps] = c.split(".")
    const tordu = [v, iv, m, corps.slice(0, -2) + (corps.endsWith("AA") ? "BB" : "AA")].join(".")
    expect(dechiffrerLeJeton(tordu, COMPTE, SECRET)).toBeNull()
    expect(dechiffrerLeJeton(JETON, COMPTE, SECRET)).toBeNull() // un clair glissé en base n'est pas pris pour un jeton
    expect(dechiffrerLeJeton("v2.a.b.c", COMPTE, SECRET)).toBeNull()
    expect(dechiffrerLeJeton(null, COMPTE, SECRET)).toBeNull()
  })

  it("sans secret, rien n'est écrit ni lu (jamais de clair faute de clé)", () => {
    expect(chiffrerLeJeton(JETON, COMPTE, "")).toBeNull()
    expect(dechiffrerLeJeton(chiffrerLeJeton(JETON, COMPTE, SECRET), COMPTE, "")).toBeNull()
  })
})
