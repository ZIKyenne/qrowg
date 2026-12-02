// UN SEUL juge pour la lisibilité d'un QR — et la garde qui l'empêche de se dédoubler.
//
// ── Ce que ce fichier mesurait avant (v428) ───────────────────────────────
//
// Il s'appelait `deuxJugesDuMemeQr.test.ts` et il chiffrait un désaccord. Le
// dépôt notait la lisibilité d'un QR avec DEUX moteurs :
//
//   qrScannability.ts   branché, lu par la jauge du Studio ;
//   diagnosticQr.ts     dormant depuis v276 — plus riche (problèmes nommés,
//                       correction automatique, taille minimale de lecture).
//
// Relevé du 1er décembre, sur 337 configurations réalistes : accord dans 143
// cas, désaccord d'un cran dans 194, contradiction franche JAMAIS. Autrement
// dit, le même QR était « bon » pour l'un et « moyen » pour l'autre dans 58 %
// des cas, et aucun des deux ne rassurait pendant que l'autre alertait.
//
// ── Ce qu'il mesure maintenant (v432) ─────────────────────────────────────
//
// La décision est prise : `qrScannability` fait foi, et il a HÉRITÉ des
// richesses du dormant (problèmes nommés, correction, taille minimale, marge
// comptée en modules). `diagnosticQr.ts` est supprimé.
//
// Un désaccord ne peut donc plus se mesurer : il n'y a plus qu'un juge. Ce
// banc garde ce qui peut encore se vérifier, et c'est le plus important — que
// personne n'en réécrive un second. Deux pièges connus :
//
//   · un module qui note un QR sans passer par le juge ;
//   · un module qui réécrit les seuils de contraste en dur, au lieu de lire
//     `lib/contrasteQr` — c'est exactement ce que faisait le dormant (2 / 3 /
//     4,5 recopiés), et la raison pour laquelle deux outils de QRowg
//     donnaient au même client deux réponses opposées sur le même fichier.

import { describe, it, expect } from "vitest"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { sansCommentaires } from "@/lib/codeSeul"
import { qrScannability } from "./qrScannability"
import { DEFAULT_STYLE, type QRStyleConfig } from "./styleQr"
import type { Ecc } from "./qrScannability"

const SRC = join(__dirname, "..", "..", "..")

/** Tout le produit, fichier par fichier, commentaires blanchis. */
function fichiersDuProduit(): { chemin: string; code: string }[] {
  const out: { chemin: string; code: string }[] = []
  const marcher = (d: string) => {
    for (const n of readdirSync(d).sort()) {
      const p = join(d, n)
      if (statSync(p).isDirectory()) { if (n !== "e2e-harness" && n !== "node_modules") marcher(p) }
      else if (/\.tsx?$/.test(n) && !/\.test\./.test(n)) out.push({ chemin: p, code: sansCommentaires(readFileSync(p, "utf8")) })
    }
  }
  marcher(SRC)
  return out
}

const PRODUIT = fichiersDuProduit()

describe("la lisibilité d'un QR se juge à un seul endroit", () => {
  it("le moteur dormant n'existe plus — ni le fichier, ni ses appels", () => {
    expect(PRODUIT.some(f => /diagnosticQr\.ts$/.test(f.chemin)), "diagnosticQr.ts est revenu").toBe(false)
    const appels = PRODUIT.filter(f => /\bdiagnosticQr\b/.test(f.code)).map(f => f.chemin)
    expect(appels, "un fichier appelle encore le moteur supprimé").toEqual([])
  })

  it("personne ne réécrit les seuils de contraste : ils viennent de lib/contrasteQr", () => {
    // Le piège exact du dormant : `ratio < 2`, `< 3`, `< 4.5` écrits à la main.
    // On cherche une comparaison d'un rapport de contraste à l'un des trois
    // seuils, ailleurs que dans le module qui les définit.
    const fautes: string[] = []
    for (const f of PRODUIT) {
      if (/lib[\\/]contrasteQr\.ts$/.test(f.chemin)) continue
      // `(?<![\w.])` écarte `item.ratio >= 2`, qui est un rapport d'ASPECT
      // (largeur/hauteur d'un support) et non un contraste. Trouvé en jouant
      // cette garde : sans ce garde-fou elle accusait renduDuSupport.tsx.
      for (const m of f.code.matchAll(/(?<![\w.])(ratio|contrast|contraste|rapport)[A-Za-z0-9_]*\s*[<>]=?\s*(2|3|4\.5|7)\b/g)) {
        fautes.push(`${f.chemin.slice(SRC.length + 1)} : ${m[0]}`)
      }
    }
    expect(fautes, "un seuil de contraste réécrit en dur").toEqual([])
  })

  it("l'écran montre ce qui se mesure, et ne promet plus une lecture", () => {
    // Avant v432, la jauge écrivait « ce QR devrait se lire sans difficulté ».
    // Aucune règle ne garantit une lecture : seul un scan du support imprimé le
    // fait. La phrase honnête existait depuis l'audit du 14 novembre, en
    // constante, affichée nulle part.
    const jauge = PRODUIT.find(f => /JaugeDeLisibilite\.tsx$/.test(f.chemin))!
    expect(jauge, "la jauge a disparu").toBeTruthy()
    expect(jauge.code, "les mesures, pas la note").toContain("scan.mesures")
    expect(jauge.code, "la seule vérification qui vaille").toContain("VALIDER_PAR_UN_SCAN")
    expect(jauge.code, "les problèmes nommés, un par un").toContain("scan.problemes.map")
    const promesses = PRODUIT.filter(f => /se lire sans difficult|se scanne sans souci|sera lu sans/.test(f.code))
    expect(promesses.map(f => f.chemin), "une promesse de lecture est revenue").toEqual([])
  })

  it("et un seul module rend un niveau de lisibilité nommé", () => {
    // « excellent / bon / moyen / risque » est le vocabulaire du juge. Si un
    // autre fichier produit ces quatre valeurs, c'est un second juge.
    const porteurs = PRODUIT.filter(f =>
      /"excellent"/.test(f.code) && /"risque"/.test(f.code) && /"moyen"/.test(f.code),
    ).map(f => f.chemin.slice(SRC.length + 1).replace(/\\/g, "/"))
    expect(porteurs).toEqual(["app/dashboard/qr-codes/qrScannability.ts"])
  })
})

// ── Ce que le juge unique dit de la grille complète ────────────────────────
//
// La grille de v428 est conservée : c'est elle qui avait rendu le désaccord
// visible, et elle vaut maintenant comme relevé du juge seul. Un verdict ne
// doit pas dériver sans qu'on le sache.

type Cas = { nom: string; fg: string; bg: string; ecc: Ecc; dotStyle: string; logo: boolean; silence: number; transparent: boolean }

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
  out.push({ nom: "noir sur transparent", fg: "#080808", bg: "#FFFFFF", ecc: "M", dotStyle: "square", logo: false, silence: 4, transparent: true })
  return out
}

function juger(c: Cas) {
  const style: QRStyleConfig = {
    ...DEFAULT_STYLE,
    dotStyle: c.dotStyle as QRStyleConfig["dotStyle"],
    silence: c.silence,
    transparent: c.transparent,
    logoUrl: c.logo ? "https://exemple.test/logo.png" : "",
  }
  // Un logo force la correction H : le juge le sait, l'écran l'applique.
  const eccEffectif: Ecc = c.logo ? "H" : c.ecc
  return qrScannability({
    fg: c.fg, bg: c.bg, transparent: c.transparent, ecc: eccEffectif,
    dotStyle: c.dotStyle, hasLogo: c.logo, margin: c.silence,
    logoSize: c.logo ? (style.logoSize ?? 18) : undefined,
  })
}

const CAS = grille()
const VERDICTS = CAS.map(c => ({ cas: c, r: juger(c) }))

describe("le relevé du juge unique", () => {
  it("la grille couvre ce qu'un commerçant règle vraiment", () => {
    expect(CAS.length, "des cas").toBe(337)
    expect(new Set(CAS.map(c => c.nom)).size, "aucun cas en double").toBe(CAS.length)
  })

  it("le cas le plus simple est excellent, le pire est risqué", () => {
    expect(VERDICTS.find(v => v.cas.nom === "noir sur blanc · M · square")!.r.level).toBe("excellent")
    for (const v of VERDICTS.filter(v => v.cas.nom.startsWith("pâle sur pâle"))) {
      expect(v.r.level, v.cas.nom).toBe("risque")
    }
  })

  it("une marge courte n'est plus ignorée — c'est ce que le dormant voyait et pas lui", () => {
    // Le défaut : `margin <= 0` ne voyait que l'absence TOTALE de marge. Deux
    // modules passaient sans un mot, alors que la norme en demande quatre.
    const courte = VERDICTS.filter(v => v.cas.silence === 2)
    expect(courte.length).toBeGreaterThan(100)
    for (const v of courte) {
      expect(v.r.problemes.some(p => p.id === "marge-courte"), v.cas.nom).toBe(true)
    }
    for (const v of VERDICTS.filter(v => v.cas.silence === 4)) {
      expect(v.r.problemes.some(p => p.id.startsWith("marge")), v.cas.nom).toBe(false)
    }
  })

  it("tout problème nommé porte une phrase lisible, et sa correction est applicable", () => {
    const vus = new Set<string>()
    for (const v of VERDICTS) {
      for (const p of v.r.problemes) {
        vus.add(p.id)
        expect(p.message.length, p.id).toBeGreaterThan(20)
        expect(["bloquant", "risque", "info"]).toContain(p.severite)
        if (p.correction && Object.keys(p.correction).length) expect(p.geste, p.id).toBeTruthy()
      }
    }
    // La grille doit réellement rencontrer les familles de problèmes, sinon
    // elle ne prouve rien de ce qui précède.
    expect([...vus].sort()).toContain("marge-courte")
    expect([...vus].sort()).toContain("ecc-basse")
    expect(vus.size, `problèmes rencontrés : ${[...vus].sort().join(", ")}`).toBeGreaterThan(5)
  })

  it("et la taille minimale d'impression suit le contraste", () => {
    const noirBlanc = VERDICTS.find(v => v.cas.nom === "noir sur blanc · M · square")!
    const pale = VERDICTS.find(v => v.cas.nom.startsWith("pâle sur pâle"))!
    expect(noirBlanc.r.coteMinimumMm).toBe(15)
    expect(pale.r.coteMinimumMm).toBe(30)
    // 15 mm de côté se lisent à une quinzaine de centimètres : le rapport est
    // de 10, et c'est dit comme une estimation, pas comme une garantie.
    expect(noirBlanc.r.mesures).toContain("imprimé à 15 mm au moins, lu jusqu'à ~15 cm")
    expect(pale.r.mesures).toContain("imprimé à 30 mm au moins, lu jusqu'à ~30 cm")
  })
})
