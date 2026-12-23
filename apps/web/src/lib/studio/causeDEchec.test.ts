import { describe, it, expect } from "vitest"
import { CAUSE_DELAI, CAUSE_INCONNUE, CAUSE_POIDS, CAUSE_RESEAU, PHOTO_ILLISIBLE, PhotoIllisible, causeDeLEchec, echecAttendu } from "./causeDEchec"
import { REFUS_IMPRIMEUR_EN_ESSAI } from "./acces"
import { court } from "./moteur"

describe("causeDeLEchec (G1) : la cause d'un échec, en clair", () => {
  it("les phrases déjà écrites pour le gérant passent telles quelles", () => {
    expect(causeDeLEchec(PHOTO_ILLISIBLE)).toBe(PHOTO_ILLISIBLE)
    expect(causeDeLEchec(REFUS_IMPRIMEUR_EN_ESSAI)).toBe(REFUS_IMPRIMEUR_EN_ESSAI)
    expect(causeDeLEchec("Format indisponible pour ce modèle.")).toBe("Format indisponible pour ce modèle.")
  })

  it("les messages techniques sont traduits par famille", () => {
    expect(causeDeLEchec("The operation was aborted due to timeout")).toBe(CAUSE_DELAI)
    expect(causeDeLEchec("Gateway 504")).toBe(CAUSE_DELAI)
    expect(causeDeLEchec("The object exceeded the maximum allowed size")).toBe(CAUSE_POIDS)
    expect(causeDeLEchec("Payload too large")).toBe(CAUSE_POIDS)
    expect(causeDeLEchec("fetch failed")).toBe(CAUSE_RESEAU)
    expect(causeDeLEchec("connect ECONNREFUSED 127.0.0.1:443")).toBe(CAUSE_RESEAU)
  })

  it("rien de connu, ou rien du tout : la phrase par défaut, jamais le message brut", () => {
    expect(causeDeLEchec("Cannot read properties of undefined (reading 'w')")).toBe(CAUSE_INCONNUE)
    expect(causeDeLEchec("Rendu interrompu")).toBe(CAUSE_INCONNUE)
    expect(causeDeLEchec(null)).toBe(CAUSE_INCONNUE)
    expect(causeDeLEchec(undefined)).toBe(CAUSE_INCONNUE)
  })

  it("la photo illisible survit au raccourcissement du moteur, et n'est pas signalée aux administrateurs", () => {
    const e = court(new PhotoIllisible())
    expect(e).toBe(PHOTO_ILLISIBLE)
    expect(echecAttendu(e)).toBe(true)
    expect(echecAttendu(REFUS_IMPRIMEUR_EN_ESSAI)).toBe(true)
    expect(echecAttendu("fetch failed")).toBe(false)
    expect(echecAttendu(null)).toBe(false)
  })

it("J9 : une erreur notée ne recopie jamais une adresse e-mail (refus du fournisseur d'e-mails)", () => {
  expect(court(new Error("Invalid `to` field: gerant.bar+essai@exemple.fr is not allowed"))).toBe("Invalid `to` field: <email> is not allowed")
})
})
