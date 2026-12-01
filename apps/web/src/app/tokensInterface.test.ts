/**
 * Palette « Calme » (8 septembre) — garde-fou de contraste.
 *
 * Le dashboard écrit son texte avec --ink / --muted / --faint sur --bg,
 * --surface et --surface-2 ; les boutons primaires écrivent --ink-on-accent sur
 * --accent (= --gold par défaut). Ces couples doivent rester lisibles
 * (WCAG AA : 4,5:1 pour le texte, 3:1 pour les contours et les grands
 * éléments). Le test lit globals.css, le seul fichier CSS importé.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

const CSS = readFileSync(join(__dirname, "globals.css"), "utf8")
const ROOT = CSS.slice(CSS.indexOf(":root {"), CSS.indexOf("\n}\n", CSS.indexOf(":root {")))

function token(name: string): string {
  const m = ROOT.match(new RegExp(`--${name}\\s*:\\s*([^;]+);`))
  if (!m) throw new Error(`token --${name} absent de :root`)
  return m[1].trim()
}

type Rgb = [number, number, number]

function hex(h: string): Rgb {
  const s = h.replace("#", "")
  const f = s.length === 3 ? s.split("").map((c) => c + c).join("") : s
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)) as Rgb
}

/** rgba(r,g,b,a) posé sur un fond → couleur résultante. */
function over(fg: string, bg: Rgb): Rgb {
  const m = fg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+))?\s*\)/)
  if (!m) return hex(fg)
  const a = m[4] === undefined ? 1 : Number(m[4])
  return [1, 2, 3].map((i) => Math.round(Number(m[i]) * a + bg[i - 1] * (1 - a))) as Rgb
}

function lum([r, g, b]: Rgb): number {
  const c = [r, g, b].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

export function ratio(a: Rgb, b: Rgb): number {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

const bg = hex(token("bg"))
const surface = hex(token("surface"))
const surface2 = hex(token("surface-2"))
const field = hex(token("field"))
const ink = hex(token("ink"))
const muted = hex(token("muted"))
const faint = hex(token("faint"))
const gold = hex(token("gold"))
const accent = hex(token("accent"))

describe("palette « Calme » — contraste", () => {
  it("le texte courant (--ink) et secondaire (--muted) lisent AA sur tous les fonds", () => {
    for (const fond of [bg, surface, surface2, field]) {
      expect(ratio(ink, fond)).toBeGreaterThanOrEqual(4.5)
      expect(ratio(muted, fond)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it("les libellés discrets (--faint) restent AA sur --bg, --surface et --surface-2", () => {
    for (const fond of [bg, surface, surface2]) expect(ratio(faint, fond)).toBeGreaterThanOrEqual(4.5)
  })

  it("l'or lit ≥ 3:1 sur les fonds (contours, icônes, texte ≥ 18 px)", () => {
    for (const fond of [bg, surface, surface2]) expect(ratio(gold, fond)).toBeGreaterThanOrEqual(3)
  })

  it("l'encre des boutons primaires (#15150F) lit AA sur l'or et sur l'accent par défaut", () => {
    const encre = hex(token("ink-on-accent"))
    expect(ratio(encre, gold)).toBeGreaterThanOrEqual(4.5)
    expect(ratio(encre, accent)).toBeGreaterThanOrEqual(4.5)
  })

  it("les contours restent perceptibles : --line-strong ≥ 1,3:1 sur --surface, --line en dessous", () => {
    const strong = over(token("line-strong"), surface)
    const fin = over(token("line"), surface)
    expect(ratio(strong, surface)).toBeGreaterThanOrEqual(1.3)
    expect(ratio(fin, surface)).toBeLessThan(ratio(strong, surface))
  })

  it("--accent vaut --gold par défaut (le profil peut le remplacer)", () => {
    expect(token("accent")).toBe(token("gold"))
  })
})

describe("couche « Calme » — plus d'effets perpétuels", () => {
  const calme = CSS.slice(CSS.indexOf("COUCHE « CALME »"))

  it("le décor perpétuel n'est plus neutralisé : il n'est plus déclaré", () => {
    // Cette garde exigeait que la couche NOMME `.qb-halo`, `.dam-gloss` et
    // `.qb-sheen` pour les éteindre. Elle était verte, et elle ne prouvait rien :
    // mesuré le 1er décembre, aucun fichier du dépôt n'écrivait plus ces classes.
    // La couche éteignait un décor que personne ne portait, et ce test certifiait
    // l'extinction d'un fantôme (voir `lib/styleQuiVise.test.ts`).
    //
    // La règle est maintenant plus forte, et vérifiable : ces classes ne sont
    // plus DÉCLARÉES. Un sélecteur absent n'a pas besoin d'être éteint.
    for (const mort of [".qb-halo", ".qb-gloss", ".qb-sheen", ".dam-halo", ".dam-gloss", ".dam-sheen"]) {
      expect(CSS, `${mort} est revenu dans la feuille`).not.toContain(mort + " ")
      expect(CSS, `${mort} est revenu dans une liste de sélecteurs`).not.toContain(mort + ",")
    }
    // Ce qui reste a un porteur : les pseudo-éléments de la famille DA.
    expect(calme.length).toBeGreaterThan(100)
    expect(calme).toContain(".da-btn-primary::after")
    expect(calme).toMatch(/display:\s*none\s*!important/)
  })

  it("le bouton primaire reste un aplat d'accent, et son mouvement n'est jamais perpétuel", () => {
    // Cette garde exigeait « sans ombre ni translation ». Elle décrivait un bloc
    // qui éteignait la famille DA à coups de `!important` — et qui a emporté
    // avec lui le reflet, le soulèvement et le halo, c'est-à-dire l'identité du
    // produit. Le bloc est retiré au lot v184.
    //
    // Ce que « calme » voulait dire reste vrai et se vérifie : le fond est un
    // APLAT (aucun dégradé), l'encre est lisible dessus, et rien ne bouge en
    // permanence — un mouvement déclenché par le survol n'est pas un effet
    // perpétuel, une animation `infinite` en est un.
    const bloc = CSS.match(/\n\.da-btn-primary \{[^}]*\}/)?.[0] ?? ""
    expect(bloc, "règle .da-btn-primary introuvable").not.toBe("")
    expect(bloc).toContain("background:var(--accent)")
    expect(bloc).toContain("var(--ink-on-accent)")
    expect(bloc, "le fond du bouton primaire doit rester un aplat").not.toMatch(/background:\s*(linear|radial)-gradient/)
    expect(bloc, "aucun mouvement perpétuel sur un bouton").not.toMatch(/animation:[^;]*infinite/)
  })

  it("le fond global n'a plus de halo ni de grille : le corps est un aplat --bg", () => {
    const body = CSS.match(/\nbody::before\s*\{[^}]*\}/)?.[0] ?? ""
    expect(body).not.toMatch(/radial-gradient|linear-gradient/)
    expect(CSS).not.toMatch(/\nbody::after\s*\{/)
  })
})
