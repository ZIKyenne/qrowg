import { describe, it, expect } from "vitest"
import { refusDesMedias, REFUS_DROITS, REFUS_LOGO, REFUS_LOGO_PARTI, REFUS_PHOTO_ABSENTE, REFUS_PHOTO_PARTIE, REFUS_QR, type SourcesDeLaPage } from "./medias"

const PAGE: SourcesDeLaPage = { photos: ["https://x.test/a.jpg"], destination: { qr: "https://qrowg.test/q/a" }, identite: { logo: "https://x.test/logo.png" } }
const BROUILLON: SourcesDeLaPage = { photos: [], destination: null, identite: { logo: "" } }

describe("J12 : les règles d'entrée de la photo, du QR et du logo, écrites une fois", () => {
  it("une photo de la page, attestée, entre ; sans attestation, non ; absente de la page, non", () => {
    expect(refusDesMedias({ photo: "https://x.test/a.jpg" }, PAGE, { attestee: true })).toBeNull()
    expect(refusDesMedias({ photo: "https://x.test/a.jpg" }, PAGE, { attestee: false })).toBe(REFUS_DROITS)
    expect(refusDesMedias({ photo: "https://x.test/b.jpg" }, PAGE, { attestee: true })).toBe(REFUS_PHOTO_ABSENTE)
    expect(refusDesMedias({ photo: "https://x.test/b.jpg" }, PAGE, { attestee: true, retour: true })).toBe(REFUS_PHOTO_PARTIE)
  })
  it("une photo importée par l'espace entre sans page — attestée seulement", () => {
    expect(refusDesMedias({ photo: "imp.jpg" }, null, { importee: true, attestee: true })).toBeNull()
    expect(refusDesMedias({ photo: "imp.jpg" }, null, { importee: true, attestee: false })).toBe(REFUS_DROITS)
  })
  it("le QR suppose une page publiée ; le logo, une image de profil", () => {
    expect(refusDesMedias({ qr: true }, BROUILLON, { attestee: false })).toBe(REFUS_QR)
    expect(refusDesMedias({ qr: true }, null, { attestee: false })).toBe(REFUS_QR)
    expect(refusDesMedias({ logo: true }, BROUILLON, { attestee: false })).toBe(REFUS_LOGO)
    expect(refusDesMedias({ logo: true }, BROUILLON, { attestee: false, retour: true })).toBe(REFUS_LOGO_PARTI)
    expect(refusDesMedias({ qr: true, logo: true }, PAGE, { attestee: false })).toBeNull()
  })
  it("retirer passe toujours, même sans page", () => {
    expect(refusDesMedias({ photo: "", qr: false, logo: false }, null, { attestee: false })).toBeNull()
    expect(refusDesMedias({}, null, { attestee: false })).toBeNull()
  })
})
