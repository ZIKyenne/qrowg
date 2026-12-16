import { describe, it, expect } from "vitest"

// v533 — les couleurs d'écran converties en encres. La table embarquée est jugée
// contre des couleurs converties par le moteur de référence lui-même (LittleCMS,
// profil ISO Coated v2 300 %), hors de la grille : voir scripts/table-cmjn.py.

import { encreDuQr, part, pixelsEnCmjn, versCmjn } from "./cmjn"
import { PAS_CMJN, PROFIL_CMJN, TABLE_CMJN_B64 } from "./tableCmjn"
import { TEMOINS_CMJN } from "./tableCmjn.test-aide"

describe("la conversion RVB → CMJN", () => {
  it("la table est celle du profil de l'offset européen sur papier couché, 33 points par canal", () => {
    expect(PROFIL_CMJN).toBe("ISO Coated v2 300% (ECI)")
    expect(PAS_CMJN).toBe(33)
    expect(Buffer.from(TABLE_CMJN_B64, "base64").length).toBe(33 ** 3 * 4)
  })

  it("415 couleurs hors grille : à moins de 3 % d'encre du moteur de référence, 0,5 % en moyenne", () => {
    expect(TEMOINS_CMJN.length).toBe(415)
    let pire = 0, somme = 0
    for (const [r, g, b, ...ref] of TEMOINS_CMJN) {
      const c = versCmjn(r, g, b)
      const e = Math.max(...c.map((v, i) => Math.abs(v - ref[i])))
      somme += e
      if (e > pire) pire = e
    }
    expect(pire / 2.55).toBeLessThan(3)
    expect(somme / TEMOINS_CMJN.length / 2.55).toBeLessThan(0.5)
  })

  it("le papier reste nu sous le blanc ; le noir est soutenu ; le rouge de la maison est fait de magenta et de jaune", () => {
    expect(versCmjn(255, 255, 255)).toEqual([0, 0, 0, 0])
    const [c, m, j, n] = versCmjn(0, 0, 0)
    expect(n).toBeGreaterThan(230)
    expect(c > 150 && m > 150 && j > 120).toBe(true)
    const rouge = versCmjn(200, 16, 46)
    expect(rouge[0]).toBeLessThan(20)
    expect(rouge[1]).toBeGreaterThan(240)
    expect(rouge[2]).toBeGreaterThan(170)
  })

  it("jamais plus de 300 % d'encre au total, sur toute la table", () => {
    const t = Buffer.from(TABLE_CMJN_B64, "base64")
    let pire = 0
    for (let i = 0; i < t.length; i += 4) pire = Math.max(pire, t[i] + t[i + 1] + t[i + 2] + t[i + 3])
    expect(pire / 2.55).toBeLessThanOrEqual(301)
  })

  it("une image : chaque pixel reçoit les encres de sa couleur, la transparence est ignorée, l'aplat ne coûte rien", () => {
    const rvb = new Uint8Array([200, 16, 46, 200, 16, 46, 11, 11, 11, 255, 255, 255, 7, 99, 201])
    const attendu = [[200, 16, 46], [200, 16, 46], [11, 11, 11], [255, 255, 255], [7, 99, 201]].flatMap(c => versCmjn(c[0], c[1], c[2]))
    expect([...pixelsEnCmjn(rvb, 3)]).toEqual(attendu)
    const rvba = new Uint8Array([200, 16, 46, 255, 200, 16, 46, 0, 11, 11, 11, 255, 255, 255, 255, 255, 7, 99, 201, 255])
    expect([...pixelsEnCmjn(rvba, 4)]).toEqual(attendu)
    expect(pixelsEnCmjn(new Uint8Array(0), 3).length).toBe(0)
  })

  it("le sombre d'un QR : au noir seul s'il est neutre, converti s'il est coloré ou clair", () => {
    expect(encreDuQr(0, 0, 0)).toEqual([0, 0, 0, 255])
    expect(encreDuQr(11, 11, 11)).toEqual([0, 0, 0, 255])
    expect(encreDuQr(26, 26, 40)).toEqual([0, 0, 0, 255])
    expect(encreDuQr(20, 30, 90)).toEqual(versCmjn(20, 30, 90)) // bleu nuit : il garde sa couleur
    expect(encreDuQr(120, 120, 120)).toEqual(versCmjn(120, 120, 120)) // gris moyen : pas un noir
  })

  it("une encre s'écrit en part de 0 à 1", () => {
    expect([part(0), part(255), part(128)]).toEqual([0, 1, 0.502])
  })
})
