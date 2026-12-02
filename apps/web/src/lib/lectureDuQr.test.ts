// La taille d'impression et la distance de lecture — ce qui se mesure.
//
// Ces règles venaient de `diagnosticQr.ts`, le juge dormant supprimé en v432.
// Elles méritaient de survivre : ce sont les SEULES de ce moteur qui ne notent
// rien et ne promettent rien. Elles mesurent.

import { describe, it, expect } from "vitest"
import {
  RAPPORT_DISTANCE, coteMinimumLisible, coteMinimumMm, distanceMaximaleCm,
  mesuresDeLecture, VALIDER_PAR_UN_SCAN,
} from "./lectureDuQr"
import { CONTRASTE_FAIBLE, CONTRASTE_FRANC, CONTRASTE_JUSTE } from "./contrasteQr"

describe("jusqu'où se lit un code", () => {
  it("un code de 3 cm se lit à une trentaine de centimètres", () => {
    expect(distanceMaximaleCm(30)).toBe(30)
    expect(distanceMaximaleCm(15)).toBe(15)
    expect(RAPPORT_DISTANCE).toBe(10)
  })

  it("un côté nul ou négatif ne se lit nulle part", () => {
    expect(distanceMaximaleCm(0)).toBe(0)
    expect(distanceMaximaleCm(-40)).toBe(0)
  })
})

describe("la taille minimale suit le contraste, et ses seuils sont ceux du produit", () => {
  it("contraste franc : le code peut être petit", () => {
    expect(coteMinimumMm(CONTRASTE_FRANC)).toBe(15)
    expect(coteMinimumMm(21)).toBe(15)
  })

  it("contraste juste, puis faible : il faut plus de surface", () => {
    expect(coteMinimumMm(CONTRASTE_JUSTE)).toBe(20)
    expect(coteMinimumMm(CONTRASTE_FAIBLE)).toBe(25)
  })

  it("en dessous : trente millimètres, au moins", () => {
    expect(coteMinimumMm(1.5)).toBe(30)
    expect(coteMinimumLisible(1.5)).toBe("30 mm au moins")
    expect(coteMinimumLisible(21)).toBe("15 mm")
  })

  it("un contraste non mesurable ne donne pas une taille inventée", () => {
    expect(coteMinimumMm(null)).toBeNull()
    expect(coteMinimumMm(undefined)).toBeNull()
    expect(coteMinimumMm(Number.NaN)).toBeNull()
    expect(coteMinimumLisible(null)).toBeNull()
  })

  it("les paliers suivent les seuils partagés : changer un seuil déplace la taille", () => {
    // La garde de non-régression : si quelqu'un réécrit 4,5 en dur ici, ce
    // test continue de passer — mais `unSeulJugeDuQr` le verra. Ici on
    // vérifie l'autre moitié : juste SOUS un seuil, on monte d'un palier.
    expect(coteMinimumMm(CONTRASTE_FRANC - 0.01)).toBe(20)
    expect(coteMinimumMm(CONTRASTE_JUSTE - 0.01)).toBe(25)
    expect(coteMinimumMm(CONTRASTE_FAIBLE - 0.01)).toBe(30)
  })
})

describe("la phrase de mesures, à la place d'une note sur 100", () => {
  it("dit le contraste, la marge, la taille et la distance", () => {
    const p = mesuresDeLecture({ contraste: 21, silenceModules: 4 })
    expect(p).toBe("Contraste 21,0:1 · marge 4 modules · imprimé à 15 mm au moins, lu jusqu'à ~15 cm")
  })

  it("un seul module se dit au singulier", () => {
    expect(mesuresDeLecture({ contraste: 21, silenceModules: 1 })).toContain("marge 1 module ·")
  })

  it("sans contraste mesurable, elle ne montre pas un zéro trompeur", () => {
    expect(mesuresDeLecture({ contraste: null, silenceModules: 4 })).toBe("marge 4 modules")
    expect(mesuresDeLecture({ contraste: null })).toBe("")
  })

  it("sans marge réglée, elle n'en invente pas une", () => {
    const p = mesuresDeLecture({ contraste: 21 })
    expect(p).not.toContain("marge")
    expect(p).toContain("Contraste 21,0:1")
  })

  it("la virgule française, pas le point", () => {
    expect(mesuresDeLecture({ contraste: 4.53 })).toContain("4,5:1")
  })
})

describe("ce qu'on promet, et ce qu'on ne promet pas", () => {
  it("toute estimation s'accompagne de la seule vérification qui vaille", () => {
    expect(VALIDER_PAR_UN_SCAN).toContain("scannant le support imprimé")
    expect(VALIDER_PAR_UN_SCAN.startsWith("Estimation")).toBe(true)
  })
})
