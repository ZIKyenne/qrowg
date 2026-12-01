import { describe, it, expect } from "vitest"
import { diagnostiquer, type Ecc } from "./diagnosticQr"
import { qrScannability } from "./qrScannability"
import { DEFAULT_STYLE, type QRStyleConfig } from "./styleQr"

// ─────────────────────────────────────────────────────────────────────────────
// DEUX JUGES POUR LE MÊME QR — la contradiction, chiffrée
//
// Ce dépôt note la lisibilité d'un QR avec DEUX moteurs :
//
//   qrScannability.ts   branché. C'est lui que lit la jauge du Studio compact.
//   diagnosticQr.ts     dormant depuis v276, quand l'ancien Studio a été
//                       supprimé. Plus riche : problèmes nommés, corrections
//                       automatiques, taille minimale de lecture.
//
// `diagnosticQr.ts` le dit lui-même en en-tête : « Les deux notent le même objet
// avec des règles différentes. Les réunir est un changement de comportement, pas
// un rangement : il faudra choisir lequel fait foi. »
//
// Ce banc ne choisit pas. Il MESURE l'écart, pour que la décision se prenne sur
// des nombres et non sur une impression — et il épingle ces nombres : si l'écart
// grandit, ce test rougit (relevé du 1er décembre, v428).
// ─────────────────────────────────────────────────────────────────────────────

const RANGS = { excellent: 3, bon: 2, moyen: 1, risque: 0 } as const
const rangDuDiagnostic = { Excellent: 3, Bon: 2, Moyen: 1, Risque: 0 } as const

type Cas = {
  nom: string
  fg: string
  bg: string
  ecc: Ecc
  dotStyle: string
  logo: boolean
  silence: number
  transparent: boolean
}

/** Une grille de cas réalistes : ce qu'un commerçant règle vraiment. */
function grille(): Cas[] {
  const couleurs: [string, string, string][] = [
    ["noir sur blanc", "#080808", "#FFFFFF"],
    ["or sur noir", "#C9A227", "#0B0A08"],
    ["gris sur blanc", "#8A8478", "#FFFFFF"],
    ["bleu sur blanc", "#1D4ED8", "#FFFFFF"],
    ["blanc sur noir", "#FFFFFF", "#080808"],
    ["pâle sur pâle", "#D8D2C4", "#FFFFFF"],
    ["rouge sur vert", "#B91C1C", "#166534"],
  ]
  const out: Cas[] = []
  for (const [nom, fg, bg] of couleurs) {
    for (const ecc of ["L", "M", "Q", "H"] as Ecc[]) {
      for (const dotStyle of ["square", "dot", "luxury"]) {
        for (const logo of [false, true]) {
          for (const silence of [4, 2]) {
            out.push({ nom: `${nom} · ${ecc} · ${dotStyle}${logo ? " · logo" : ""}${silence === 2 ? " · marge courte" : ""}`,
              fg, bg, ecc, dotStyle, logo, silence, transparent: false })
          }
        }
      }
    }
  }
  // Et le fond transparent, que les deux juges traitent à part.
  out.push({ nom: "noir sur transparent", fg: "#080808", bg: "#FFFFFF", ecc: "M", dotStyle: "square", logo: false, silence: 4, transparent: true })
  return out
}

/** Les deux verdicts d'un même cas, sur la même échelle 0..3. */
function juger(c: Cas) {
  const style: QRStyleConfig = {
    ...DEFAULT_STYLE,
    dotStyle: c.dotStyle as QRStyleConfig["dotStyle"],
    silence: c.silence,
    transparent: c.transparent,
    logoUrl: c.logo ? "https://exemple.test/logo.png" : "",
  }
  // Un logo force la correction H : les deux moteurs le savent, chacun à sa façon.
  const eccEffectif: Ecc = c.logo ? "H" : c.ecc
  const d = diagnostiquer({ fg: c.fg, bg: c.bg, ecc: c.ecc, eccEffectif, style })
  const s = qrScannability({
    fg: c.fg, bg: c.bg, transparent: c.transparent, ecc: eccEffectif,
    dotStyle: c.dotStyle, hasLogo: c.logo, margin: c.silence,
    logoSize: c.logo ? (style.logoSize ?? 18) : undefined,
  })
  return {
    dormant: { rang: rangDuDiagnostic[d.grade], score: d.score, grade: d.grade },
    branche: { rang: RANGS[s.level], score: s.score, niveau: s.level },
  }
}

const CAS = grille()
const VERDICTS = CAS.map(c => ({ cas: c, ...juger(c) }))
const ECARTS = VERDICTS.map(v => ({ ...v, ecart: Math.abs(v.dormant.rang - v.branche.rang) }))

describe("deux juges pour le même QR", () => {
  it("la grille couvre ce qu'un commerçant règle vraiment", () => {
    expect(CAS.length, "des cas").toBeGreaterThan(300)
    expect(new Set(CAS.map(c => c.nom)).size, "aucun cas en double").toBe(CAS.length)
  })

  it("les deux s'accordent sur le cas le plus simple", () => {
    const noirBlanc = ECARTS.find(e => e.cas.nom === "noir sur blanc · M · square")!
    expect(noirBlanc.dormant.grade).toBe("Excellent")
    expect(noirBlanc.branche.niveau).toBe("excellent")
  })

  it("et sur le pire : un QR illisible est illisible pour les deux", () => {
    const pale = ECARTS.filter(e => e.cas.nom.startsWith("pâle sur pâle"))
    expect(pale.length).toBeGreaterThan(10)
    for (const p of pale) {
      expect(p.dormant.rang, `${p.cas.nom} (dormant)`).toBeLessThanOrEqual(1)
      expect(p.branche.rang, `${p.cas.nom} (branché)`).toBeLessThanOrEqual(1)
    }
  })

  // ── Le relevé, épinglé ─────────────────────────────────────────────────────
  //
  // Ces nombres ne sont pas une cible : c'est l'écart MESURÉ entre les deux
  // juges au 1er décembre. Ils doivent baisser le jour où l'un des deux fera
  // foi ; ils ne doivent pas monter d'ici là.
  it("le désaccord est chiffré, et il ne grandit pas", () => {
    const parEcart = [0, 1, 2, 3].map(n => ECARTS.filter(e => e.ecart === n).length)
    const dAccord = parEcart[0]
    const contraires = ECARTS.filter(e => e.ecart >= 2).length
    const message = `accord ${dAccord}/${ECARTS.length} · un cran ${parEcart[1]} · deux ${parEcart[2]} · trois ${parEcart[3]}`

    // Relevé du 1er décembre, sur 337 cas : accord 143, un cran d’écart 194,
    // deux crans 0, trois 0. Les deux juges ne se contredisent donc JAMAIS
    // franchement — mais ils divergent d’un cran dans 58 % des cas : le même QR
    // est « bon » pour l’un et « moyen » pour l’autre.
    expect(ECARTS.length, `la grille a changé — ${message}`).toBe(337)
    expect(dAccord, `l’accord a baissé — ${message}`).toBeGreaterThanOrEqual(143)
    expect(parEcart[1], `le désaccord d’un cran a grandi — ${message}`).toBeLessThanOrEqual(194)
    expect(contraires, `une contradiction franche est apparue — ${message}`).toBe(0)
  })

  it("aucun cas où l'un dit « excellent » et l'autre « risqué »", () => {
    // C'est la seule contradiction qu'on refuse d'emblée : le commerçant
    // imprimerait un QR mort en lisant « excellente lisibilité ».
    const opposes = ECARTS.filter(e => e.ecart === 3).map(e => `${e.cas.nom} → dormant ${e.dormant.grade}, branché ${e.branche.niveau}`)
    expect(opposes, "un juge rassure pendant que l'autre alerte").toEqual([])
  })

  it("le moteur dormant est le plus riche — c'est ce qui rend la fusion utile", () => {
    const d = diagnostiquer({
      fg: "#D8D2C4", bg: "#FFFFFF", ecc: "L", eccEffectif: "L",
      style: { ...DEFAULT_STYLE, dotStyle: "dot", silence: 2, logoUrl: "https://exemple.test/l.png", logoSize: 30 },
    })
    expect(d.issues.length, "des problèmes nommés, un par un").toBeGreaterThan(1)
    for (const i of d.issues) {
      expect(i.title.length, i.id).toBeGreaterThan(3)
      expect(i.detail.length, i.id).toBeGreaterThan(10)
    }
    expect(d.canAutoFix, "et une correction à appliquer en un geste").toBe(true)
    expect(d.minSize, "avec la taille minimale d'impression").toMatch(/\d/)
  })
})
