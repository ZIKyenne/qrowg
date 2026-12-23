import { describe, it, expect } from "vitest"
import { cheminDImport, estUnNomDImport, photoImportee, raisonDeRefus, refusDuPoidsImporte, tailleDImport } from "./photoImportee"

const STOCK = "https://base.supabase.test/storage/v1/object/public/page-assets/"
const ALICE = "11111111-1111-4111-8111-111111111111"
const BOB = "22222222-2222-4222-8222-222222222222"

describe("photo importée : l'adresse prouve qui l'a déposée", () => {
  const chemin = cheminDImport(ALICE, 1797346800000, "k3j9x2ab")!
  it("le chemin d'import tombe dans le dossier de celui qui envoie, et se reconnaît", () => {
    expect(chemin).toBe(`${ALICE}/studio-1797346800000-k3j9x2ab.jpg`)
    expect(photoImportee(STOCK + chemin, STOCK, [ALICE])).toBe(true)
    expect(estUnNomDImport(chemin.split("/")[1])).toBe(true)
  })
  it("un compte ou un aléa mal formés ne donnent aucun chemin", () => {
    expect(cheminDImport("a.b", 1797346800000, "k3j9x2ab")).toBeNull()
    expect(cheminDImport(ALICE, 1797346800000, "../x")).toBeNull()
    expect(cheminDImport(`${ALICE}/..`, 1797346800000, "k3j9x2ab")).toBeNull()
  })
  it("le dossier d'un autre compte est refusé — celui d'un membre de l'espace accepté", () => {
    expect(photoImportee(STOCK + chemin, STOCK, [BOB])).toBe(false)
    expect(photoImportee(STOCK + chemin, STOCK, [BOB, ALICE])).toBe(true)
    expect(photoImportee(STOCK + chemin, STOCK, [])).toBe(false)
    expect(photoImportee(STOCK + chemin, STOCK, [null, undefined, ""])).toBe(false)
  })
  it("seul un fichier d'import passe : pas une autre image du dossier, pas un autre format, pas un sous-dossier", () => {
    for (const reste of [
      `${ALICE}/burger-1797346800000.jpg`, `${ALICE}/studio-1797346800000-k3j9x2ab.png`, `${ALICE}/studio-1797346800000-k3j9x2ab.webp`,
      `${ALICE}/x/studio-1797346800000-k3j9x2ab.jpg`, `${ALICE}/studio-1797346800000-k3j9x2ab.jpg?x=1`, `${ALICE}/studio-1797346800000-k3j9x2ab.jpg/`,
      `${ALICE}/../${BOB}/studio-1797346800000-k3j9x2ab.jpg`, `${ALICE}%2Fstudio-1797346800000-k3j9x2ab.jpg`, `studio-1797346800000-k3j9x2ab.jpg`,
    ]) expect(photoImportee(STOCK + reste, STOCK, [ALICE, BOB]), reste).toBe(false)
  })
  it("hors du stockage QRowg, ou sans stockage connu : jamais", () => {
    expect(photoImportee(`https://ailleurs.test/${chemin}`, STOCK, [ALICE])).toBe(false)
    expect(photoImportee(STOCK + chemin, null, [ALICE])).toBe(false)
    expect(photoImportee(42, STOCK, [ALICE])).toBe(false)
  })
})

describe("photo importée : le fichier envoyé", () => {
  it("le grand côté est ramené au plafond, les proportions gardées, rien n'est agrandi", () => {
    expect(tailleDImport(4000, 3000)).toEqual({ w: 2000, h: 1500 })
    expect(tailleDImport(3024, 4032)).toEqual({ w: 1500, h: 2000 })
    expect(tailleDImport(800, 600)).toEqual({ w: 800, h: 600 })
    expect(tailleDImport(20000, 2)).toEqual({ w: 2000, h: 1 })
  })
  it("des dimensions absurdes ne donnent rien", () => {
    expect(tailleDImport(0, 100)).toBeNull()
    expect(tailleDImport(NaN, 100)).toBeNull()
    expect(tailleDImport(Infinity, 100)).toBeNull()
  })
  it("une image se tente, un SVG, un PDF, un fichier vide ou trop lourd se refusent avec une phrase", () => {
    expect(raisonDeRefus({ type: "image/heic", size: 4_000_000 })).toBeNull()
    expect(raisonDeRefus({ type: "image/jpeg", size: 9_000_000 })).toBeNull()
    expect(raisonDeRefus({ type: "image/svg+xml", size: 2000 })).toMatch(/photo/)
    expect(raisonDeRefus({ type: "application/pdf", size: 2000 })).toMatch(/photo/)
    expect(raisonDeRefus({ type: "image/jpeg", size: 0 })).toMatch(/vide/)
    expect(raisonDeRefus({ type: "image/jpeg", size: 40 * 1024 * 1024 })).toMatch(/lourde/)
  })
})

describe("G2 — refusDuPoidsImporte (le poids relu par le serveur)", () => {
  const N = "studio-1797346800000-k3j9x2ab.jpg"
  it("absente, vide, trop lourde : refusée ; légère ou poids inconnu : acceptée ; stockage injoignable : la saisie passe", () => {
    expect(refusDuPoidsImporte(null, N, 100)).toBeNull()
    expect(refusDuPoidsImporte([], N, 100)).toMatch(/plus dans vos photos/)
    expect(refusDuPoidsImporte([{ name: "autre.jpg", metadata: { size: 1 } }], N, 100)).toMatch(/plus dans vos photos/)
    expect(refusDuPoidsImporte([{ name: N, metadata: { size: 0 } }], N, 100)).toMatch(/vide/)
    expect(refusDuPoidsImporte([{ name: N, metadata: { size: 6 * 1024 * 1024 + 1 } }], N, 6 * 1024 * 1024)).toMatch(/trop lourde.*6 Mo/)
    expect(refusDuPoidsImporte([{ name: N, metadata: { size: 100 } }], N, 100)).toBeNull()
    expect(refusDuPoidsImporte([{ name: N, metadata: null }], N, 100)).toBeNull()
  })
})
