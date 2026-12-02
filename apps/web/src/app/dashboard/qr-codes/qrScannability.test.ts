import { describe, it, expect } from "vitest"
import { qrScannability, scanLevelColor, correctionDeLisibilite, type QrScanInput } from "./qrScannability"

const base: QrScanInput = { fg: "#000000", bg: "#FFFFFF", ecc: "M" }

describe("qrScannability — contraste", () => {
  it("noir sur blanc = excellent, sans conseil bloquant", () => {
    const r = qrScannability(base)
    expect(r.level).toBe("excellent")
    expect(r.score).toBeGreaterThanOrEqual(85)
    expect(r.contrast).toBeGreaterThan(20)
    expect(r.inverted).toBe(false)
  })

  it("contraste insuffisant (gris clair sur blanc) => risque + conseil prioritaire", () => {
    const r = qrScannability({ fg: "#CCCCCC", bg: "#FFFFFF", ecc: "M" })
    expect(r.level).toBe("risque")
    expect(r.score).toBeLessThan(50)
    expect(r.advices[0]).toMatch(/[Cc]ontraste/)
  })

  it("contraste juste (gris moyen) => penalise mais pas catastrophique", () => {
    const r = qrScannability({ fg: "#767676", bg: "#FFFFFF", ecc: "M" })
    expect(r.contrast).not.toBeNull()
    expect(r.score).toBeLessThan(100)
    expect(r.score).toBeGreaterThan(50)
  })

  it("couleur invalide => contrast null + forte penalite", () => {
    const r = qrScannability({ fg: "pas-une-couleur", bg: "#FFFFFF", ecc: "M" })
    expect(r.contrast).toBeNull()
    expect(r.level).toBe("risque")
    expect(r.advices.some(a => /invalide/i.test(a))).toBe(true)
  })
})

describe("qrScannability — negatif / inversion", () => {
  it("blanc sur noir => inverted true + conseil negatif (mais reste lisible)", () => {
    const r = qrScannability({ fg: "#FFFFFF", bg: "#000000", ecc: "M" })
    expect(r.inverted).toBe(true)
    expect(r.advices.some(a => /négatif/i.test(a))).toBe(true)
    // contraste parfait -> pas 'risque' malgre l'inversion
    expect(r.score).toBeGreaterThan(70)
  })

  it("foncé sur clair => pas d'inversion", () => {
    expect(qrScannability({ fg: "#13243A", bg: "#F8F8F8", ecc: "M" }).inverted).toBe(false)
  })
})

describe("qrScannability — correction d'erreur & logo", () => {
  it("logo + ECC basse (M) => conseille de monter en Q/H", () => {
    const r = qrScannability({ ...base, hasLogo: true, ecc: "M" })
    expect(r.advices.some(a => /correction d'erreur/i.test(a))).toBe(true)
    expect(r.score).toBeLessThan(qrScannability({ ...base, hasLogo: true, ecc: "H" }).score)
  })

  it("logo + ECC H => aucune alerte de correction d'erreur", () => {
    const r = qrScannability({ ...base, hasLogo: true, ecc: "H" })
    expect(r.advices.some(a => /correction d'erreur/i.test(a))).toBe(false)
    expect(r.level).toBe("excellent")
  })

  it("sans logo, ECC L => conseil de monter a M (penalite legere)", () => {
    const r = qrScannability({ ...base, ecc: "L" })
    expect(r.advices.some(a => /\bL\b/.test(a) || /basse/i.test(a))).toBe(true)
    expect(r.score).toBeLessThan(100)
  })
})

describe("qrScannability — fond transparent & marge", () => {
  it("transparent => contrast null + conseil support clair", () => {
    const r = qrScannability({ fg: "#000000", bg: "#FFFFFF", transparent: true, ecc: "M" })
    expect(r.contrast).toBeNull()
    expect(r.advices.some(a => /transparent/i.test(a))).toBe(true)
  })

  it("marge nulle => conseil de marge tranquille", () => {
    const r = qrScannability({ ...base, margin: 0 })
    expect(r.advices.some(a => /marge tranquille/i.test(a))).toBe(true)
  })

  it("marge presente => pas d'alerte de marge", () => {
    const r = qrScannability({ ...base, margin: 10 })
    expect(r.advices.some(a => /marge tranquille/i.test(a))).toBe(false)
  })
})

describe("qrScannability — bornes & tri", () => {
  it("score borne entre 0 et 100", () => {
    const worst = qrScannability({ fg: "#FEFEFE", bg: "#FFFFFF", ecc: "L", hasLogo: true, dotStyle: "neon", margin: 0 })
    expect(worst.score).toBeGreaterThanOrEqual(0)
    expect(worst.score).toBeLessThanOrEqual(100)
  })

  it("conseils tries par priorite decroissante (contraste avant style)", () => {
    const r = qrScannability({ fg: "#BFBFBF", bg: "#FFFFFF", ecc: "M", dotStyle: "neon" })
    // le conseil contraste (penalite forte) doit preceder le conseil de style (penalite faible)
    const iContrast = r.advices.findIndex(a => /[Cc]ontraste/.test(a))
    const iStyle = r.advices.findIndex(a => /assez grand/.test(a))
    expect(iContrast).toBeGreaterThanOrEqual(0)
    if (iStyle >= 0) expect(iContrast).toBeLessThan(iStyle)
  })

  it("scanLevelColor renvoie une couleur par niveau", () => {
    expect(scanLevelColor("excellent")).toMatch(/^#/)
    expect(scanLevelColor("risque")).toMatch(/^#/)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// v432 — ce que le juge a hérité du moteur dormant, et le défaut que ça répare.
// ─────────────────────────────────────────────────────────────────────────────

describe("le bouton « Corriger » qui ne corrigeait rien", () => {
  // Le cas MESURÉ le 2 décembre, et la raison de ce lot. Noir sur blanc, donc
  // contraste 21:1 — parfait — mais des yeux pâles, un logo à 30 % et aucune
  // marge. Le juge classe « risqué », et le bouton de la jauge ne savait faire
  // qu'une chose : poser du noir sur du blanc. C'était déjà le cas. Le
  // commerçant cliquait, la jauge restait rouge, et rien ne lui disait quoi faire.
  const CAS_REEL: QrScanInput = {
    fg: "#000000", bg: "#FFFFFF", ecc: "M", dotStyle: "dot",
    hasLogo: true, logoSize: 30, margin: 0, eyeColor: "#EFEFEF", cornerColor: "#EFEFEF",
  }

  it("un QR au contraste PARFAIT peut être risqué : le contraste n'est pas tout", () => {
    const r = qrScannability(CAS_REEL)
    expect(r.contrast).toBeGreaterThan(20)
    expect(r.level).toBe("risque")
    expect(r.problemes.some(p => p.id.startsWith("contraste")), "aucun problème de contraste ici").toBe(false)
  })

  it("et la correction répare ce qui est VRAIMENT cassé", () => {
    const r = qrScannability(CAS_REEL)
    const fix = correctionDeLisibilite(r)!
    expect(fix.correction.logoSize, "le logo qui masque les modules").toBe(20)
    expect(fix.correction.margin, "la marge que la norme demande").toBe(4)
    expect(fix.correction.ecc, "la correction d'erreur qu'un logo exige").toBe("H")
    // Et elle ne touche PAS aux couleurs : elles allaient très bien.
    expect(fix.correction.fg).toBeUndefined()
    expect(fix.correction.bg).toBeUndefined()
    expect(fix.gestes.some(g => /yeux/i.test(g)), "les yeux pâles sont nommés").toBe(true)
  })

  it("appliquée, elle remonte réellement le niveau", () => {
    const r = qrScannability(CAS_REEL)
    const fix = correctionDeLisibilite(r)!
    // Les yeux reprennent la couleur des modules : c'est le geste nommé.
    const apres = qrScannability({ ...CAS_REEL, ...fix.correction, eyeColor: "", cornerColor: "" })
    expect(apres.score).toBeGreaterThan(r.score + 40)
    expect(apres.level).not.toBe("risque")
  })

  it("rien à réparer : aucun bouton proposé", () => {
    const r = qrScannability({ fg: "#000000", bg: "#FFFFFF", ecc: "M" })
    expect(r.problemes).toEqual([])
    expect(correctionDeLisibilite(r)).toBeNull()
  })

  it("un problème sans correction ne fabrique pas un bouton inopérant", () => {
    // Les modules fins ne se « corrigent » pas : on imprime plus grand.
    const r = qrScannability({ fg: "#000000", bg: "#FFFFFF", ecc: "M", dotStyle: "luxury" })
    expect(r.problemes.map(p => p.id)).toEqual(["modules-delicats"])
    expect(correctionDeLisibilite(r)).toBeNull()
  })

  it("la correction la plus grave gagne quand deux problèmes visent le même réglage", () => {
    // Le vrai conflit, et il existe : gris clair sur gris foncé déclenche DEUX
    // problèmes qui veulent tous deux décider des couleurs — « contraste juste »
    // (18 points, veut du noir sur blanc) et « négatif » (15 points, veut
    // inverser les deux). Le plus pénalisant décide, et l'ordre compte : inverser
    // deux gris pâles laisse deux gris pâles.
    const r = qrScannability({ fg: "#DDDDDD", bg: "#666666", ecc: "M" })
    expect(r.problemes.map(p => p.id)).toEqual(["contraste-juste", "negatif"])
    const fix = correctionDeLisibilite(r)!
    expect(fix.correction.fg).toBe("#080808")
    expect(fix.correction.bg).toBe("#FFFFFF")
    // Et la preuve par le résultat : appliquée, la correction règle TOUT.
    const apres = qrScannability({ ...{ fg: "#DDDDDD", bg: "#666666", ecc: "M" }, ...fix.correction })
    expect(apres.problemes).toEqual([])
    expect(apres.level).toBe("excellent")
    // Le geste d'inversion n'est pas proposé : il n'a plus rien à changer.
    expect(fix.gestes).toEqual(["Passer en noir sur blanc"])
  })

  it("et un fond transparent sur une couleur illisible : les deux sont réparés", () => {
    const r = qrScannability({ fg: "#FEFEFE", bg: "#FFFFFF", ecc: "M", transparent: true })
    const fix = correctionDeLisibilite(r)!
    expect(fix.correction.transparent).toBe(false)
    expect(fix.correction.bg).toBe("#FFFFFF")
  })
})

describe("les problèmes nommés, et les mesures qui les accompagnent", () => {
  it("chaque problème porte un identifiant, une gravité et une phrase", () => {
    const r = qrScannability({ fg: "#D8D2C4", bg: "#FFFFFF", ecc: "L", dotStyle: "dot", hasLogo: true, logoSize: 30, margin: 2 })
    expect(r.problemes.length).toBeGreaterThan(2)
    for (const p of r.problemes) {
      expect(p.id).toMatch(/^[a-z][a-z-]+$/)
      expect(["bloquant", "risque", "info"]).toContain(p.severite)
      expect(p.message.length).toBeGreaterThan(20)
      expect(p.penalite).toBeGreaterThan(0)
    }
  })

  it("ils sont triés du plus pénalisant au moins pénalisant, comme les conseils", () => {
    const r = qrScannability({ fg: "#BFBFBF", bg: "#FFFFFF", ecc: "L", dotStyle: "neon", margin: 0 })
    const penalites = r.problemes.map(p => p.penalite)
    expect([...penalites].sort((a, b) => b - a)).toEqual(penalites)
    expect(r.advices).toEqual(r.problemes.filter(p => p.penalite >= 5).map(p => p.message))
  })

  it("la marge sous la norme est vue — elle ne l'était pas", () => {
    // Avant v432 : seule `margin <= 0` comptait. Deux modules passaient en
    // silence alors que la norme ISO en demande quatre.
    const courte = qrScannability({ fg: "#000000", bg: "#FFFFFF", ecc: "M", margin: 2 })
    expect(courte.problemes.map(p => p.id)).toEqual(["marge-courte"])
    expect(courte.problemes[0].message).toContain("2 modules")
    expect(correctionDeLisibilite(courte)!.correction.margin).toBe(4)
    // À la norme, plus rien à dire.
    expect(qrScannability({ fg: "#000000", bg: "#FFFFFF", ecc: "M", margin: 4 }).problemes).toEqual([])
    // Et une marge non réglée ne se reproche pas : le produit l'applique ailleurs.
    expect(qrScannability({ fg: "#000000", bg: "#FFFFFF", ecc: "M" }).problemes).toEqual([])
  })

  it("le juge dit la taille d'impression et la distance, pas seulement une note", () => {
    const bon = qrScannability({ fg: "#000000", bg: "#FFFFFF", ecc: "M", margin: 4 })
    expect(bon.coteMinimumMm).toBe(15)
    expect(bon.mesures).toContain("imprimé à 15 mm au moins")
    const mauvais = qrScannability({ fg: "#D8D2C4", bg: "#FFFFFF", ecc: "M" })
    expect(mauvais.coteMinimumMm).toBe(30)
  })

  it("et sur une couleur illisible, il ne promet aucune taille", () => {
    const r = qrScannability({ fg: "pas-une-couleur", bg: "#FFFFFF", ecc: "M" })
    expect(r.coteMinimumMm).toBeNull()
    expect(r.mesures).not.toContain("mm")
  })
})
