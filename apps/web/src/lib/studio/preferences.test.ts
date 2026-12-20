import { describe, it, expect } from "vitest"
import { compteInstagram, preferencesLues, reglagesModifies } from "./preferences"

// LES RÉGLAGES NE RESTENT PLUS « MODIFIÉS » (v599). Le serveur retire le « @ » du compte Instagram — que le champ
// invite à taper (« @votrecompte ») — et ne distingue pas la casse d'une adresse. L'écran comparait mot pour mot :
// après un enregistrement réussi, la barre « Modifications non enregistrées » restait là, et réenregistrer n'y changeait rien.

const P = preferencesLues(null)

describe("les réglages modifiés se comparent comme le serveur les garde (v599)", () => {
  it("un « @ » devant le compte, des espaces autour : ce n'est pas une modification", () => {
    const enregistres = { ...P, instagram: "lecomptoir" }
    expect(reglagesModifies({ ...enregistres, instagram: "@lecomptoir" }, enregistres, "", "")).toBe(false)
    expect(reglagesModifies({ ...enregistres, instagram: "  lecomptoir " }, enregistres, "", "")).toBe(false)
    expect(reglagesModifies({ ...enregistres, instagram: "@autrecompte" }, enregistres, "", "")).toBe(true)
    expect(compteInstagram("@lecomptoir ")).toBe("lecomptoir")
    expect(compteInstagram(null)).toBe("")
  })

  it("la casse et les espaces d'une adresse ne comptent pas ; une autre adresse, si", () => {
    expect(reglagesModifies(P, P, " Gerant@Exemple.fr ", "gerant@exemple.fr")).toBe(false)
    expect(reglagesModifies(P, P, "autre@exemple.fr", "gerant@exemple.fr")).toBe(true)
    expect(reglagesModifies(P, P, "", "gerant@exemple.fr")).toBe(true)
  })

  it("un vrai changement reste un changement", () => {
    expect(reglagesModifies(P, P, "", "")).toBe(false)
    expect(reglagesModifies({ ...P, envoiAuto: !P.envoiAuto }, P, "", "")).toBe(true)
  })
})
