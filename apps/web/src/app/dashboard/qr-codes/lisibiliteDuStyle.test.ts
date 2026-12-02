// Le juge branché sur l'objet de style : ce que l'écran applique vraiment.
//
// Ce banc existe parce que la traduction « style du produit -> entrée du juge »
// vivait DANS le composant, hors de portée de tout test : c'est là que la
// marge réglée par l'écran se perdait en route, et donc là que le juge ne
// pouvait jamais la reprocher.

import { describe, it, expect } from "vitest"
import { lisibiliteDuStyle, reglagesRepares, type ReglagesDuQr } from "./lisibiliteDuStyle"
import { DEFAULT_STYLE } from "./styleQr"

function reglages(p: Partial<ReglagesDuQr> & { style?: Partial<typeof DEFAULT_STYLE> } = {}): ReglagesDuQr {
  return {
    fg: p.fg ?? "#080808",
    bg: p.bg ?? "#FFFFFF",
    ecc: p.ecc ?? "M",
    style: { ...DEFAULT_STYLE, ...(p.style ?? {}) },
  }
}

describe("ce que l'écran donne au juge", () => {
  it("des couleurs vides ne sont pas des couleurs invalides : on retombe sur le noir sur blanc", () => {
    // L'écran démarre avec `fg = ""` tant que le QR n'est pas chargé.
    const r = lisibiliteDuStyle(reglages({ fg: "", bg: "" }))
    expect(r.contrast).toBeGreaterThan(20)
    expect(r.level).toBe("excellent")
  })

  it("la marge réglée dans l'écran entre bien dans le jugement", () => {
    // Le défaut : `styleConf.silence` n'était pas transmis. Une marge de deux
    // modules passait donc toujours en silence, quoi que règle le commerçant.
    const courte = lisibiliteDuStyle(reglages({ style: { silence: 2 } }))
    expect(courte.problemes.map(p => p.id)).toEqual(["marge-courte"])
    const norme = lisibiliteDuStyle(reglages({ style: { silence: 4 } }))
    expect(norme.problemes).toEqual([])
  })

  it("le logo, son format et le dégradé arrivent aussi", () => {
    const r = lisibiliteDuStyle(reglages({ style: { logoUrl: "https://x.test/l.png", logoSize: 30 } }))
    expect(r.problemes.some(p => p.id === "logo-trop-grand")).toBe(true)
    expect(r.problemes.some(p => p.id === "ecc-logo"), "un logo exige la correction H").toBe(true)
  })
})

describe("ce que l'écran applique quand on clique « Corriger »", () => {
  it("rien à réparer : aucun réglage proposé", () => {
    expect(reglagesRepares(reglages())).toBeNull()
  })

  it("le cas mesuré : contraste parfait, et pourtant trois choses à réparer", () => {
    const avant = reglages({
      fg: "#000000", bg: "#FFFFFF",
      style: { dotStyle: "dot", logoUrl: "https://x.test/l.png", logoSize: 30, silence: 0, eyeColor: "#EFEFEF", cornerColor: "#EFEFEF" },
    })
    const scan = lisibiliteDuStyle(avant)
    expect(scan.level).toBe("risque")

    const fix = reglagesRepares(avant)!
    expect(fix.reglages.style.logoSize).toBe(20)
    expect(fix.reglages.style.silence).toBe(4)
    expect(fix.reglages.ecc).toBe("H")
    // Les yeux pâles reprennent la couleur des modules : on les vide.
    expect(fix.reglages.style.eyeColor).toBe("")
    expect(fix.reglages.style.cornerColor).toBe("")
    // Et on ne touche pas aux couleurs : elles étaient parfaites.
    expect(fix.reglages.fg).toBe("#000000")
    expect(fix.reglages.bg).toBe("#FFFFFF")

    // La preuve qui compte : appliqué, le niveau remonte.
    const apres = lisibiliteDuStyle(fix.reglages)
    expect(apres.score).toBeGreaterThan(scan.score + 40)
    expect(apres.level).not.toBe("risque")
  })

  it("un contraste illisible, lui, ramène bien le noir sur blanc", () => {
    const fix = reglagesRepares(reglages({ fg: "#FEFEFE", bg: "#FFFFFF" }))!
    expect(fix.reglages.fg).toBe("#080808")
    expect(fix.reglages.bg).toBe("#FFFFFF")
    expect(lisibiliteDuStyle(fix.reglages).level).toBe("excellent")
  })

  it("le fond transparent redevient opaque, et le reste du style est préservé", () => {
    const avant = reglages({ style: { transparent: true, dotStyle: "rounded", logoUrl: "https://x.test/l.png", logoSize: 18 } })
    const fix = reglagesRepares(avant)!
    expect(fix.reglages.style.transparent).toBe(false)
    expect(fix.reglages.style.dotStyle, "le style choisi ne doit pas être écrasé").toBe("rounded")
    expect(fix.reglages.style.logoUrl, "ni le logo").toBe("https://x.test/l.png")
  })

  it("un dégradé trop pâle est retiré, pas corrigé au hasard", () => {
    const fix = reglagesRepares(reglages({ fg: "#333333", bg: "#FFFFFF", style: { gradient: "linear", fg2: "#F0F0F0" } }))!
    expect(fix.reglages.style.gradient).toBe("none")
    expect(fix.reglages.style.fg2).toBe("")
  })

  it("les gestes sont nommés, pour que le bouton dise ce qu'il va faire", () => {
    const fix = reglagesRepares(reglages({ style: { silence: 1, logoUrl: "https://x.test/l.png", logoSize: 30 } }))!
    expect(fix.gestes.length).toBeGreaterThan(1)
    for (const g of fix.gestes) expect(g.length).toBeGreaterThan(8)
    expect(fix.gestes.join(" ")).toMatch(/marge/i)
  })

  it("un scan déjà lu n'est pas recalculé — et donne le même résultat", () => {
    const r = reglages({ style: { silence: 2 } })
    const scan = lisibiliteDuStyle(r)
    expect(reglagesRepares(r, scan)).toEqual(reglagesRepares(r))
  })
})
