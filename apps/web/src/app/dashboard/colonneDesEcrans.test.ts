// Un écran du tableau de bord, une seule mise en page (v1346).
//
// Mesuré à 1280 px avant ce lot : le titre tombait à 228, 242, 262, 392 ou 404 px
// du bord selon l'onglet — chaque écran CENTRAIT sa colonne (680, 760, 900, 1000,
// 1100 px…) avec sa propre marge. Passer d'Équipe à Médias faisait sauter le titre
// de 150 px. Le fil d'Ariane de la barre du haut, lui, ne bouge jamais : il commence
// après le menu, à la gouttière. Les colonnes s'ancrent donc à GAUCHE (marginRight:
// auto) et prennent la gouttière commune : titre à 240 × 100 px partout.
//
// Même lot : les écrans imposaient DM Sans par-dessus l'Inter du corps et du menu —
// deux linéales presque identiques côte à côte. Ils héritent maintenant d'Inter.
//
// Pour un module à venir : `maxWidth: N, marginRight: "auto"` et la gouttière
// `var(--qd-gouttiere)` ; jamais `margin: "0 auto"` sur la colonne de l'écran.
import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { LARGEUR_DES_ECRANS } from "@/lib/largeurDesEcrans"

const ICI = __dirname
// Ce qui dessine le rendu d'un commerçant, un imprimé ou un parcours plein écran.
const HORS = ["builder", "studio/[id]", "onboarding", "kit", "ui-demo", "e2e"]

function fichiers(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap(e => {
    const p = path.join(dir, e.name)
    const rel = path.relative(ICI, p).replace(/\\/g, "/")
    if (HORS.some(h => rel === h || rel.startsWith(h + "/"))) return []
    if (e.isDirectory()) return fichiers(p)
    return e.name.endsWith(".tsx") && !e.name.includes(".test.") ? [p] : []
  })
}
const tous = fichiers(ICI)
const ecrans = tous.filter(f => fs.readFileSync(f, "utf8").includes("<PageHeader"))

describe("colonne des écrans", () => {
  it("aucune colonne large (≥ 500 px) n'est centrée dans le tableau de bord", () => {
    const fautes: string[] = []
    for (const f of tous) {
      fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        const m = l.match(/maxWidth: ?(\d+)[^}]*margin: ?"0 auto"|margin: ?"0 auto"[^}]*maxWidth: ?(\d+)/)
        if (m && Number(m[1] ?? m[2]) >= 500) fautes.push(`${path.relative(ICI, f)}:${i + 1}`)
      })
    }
    expect(fautes).toEqual([])
  })
  it("les écrans héritent d'Inter : plus de DM Sans imposé", () => {
    const fautes = tous.filter(f => /fontFamily: ?["'`][^"'`]*DM Sans/.test(fs.readFileSync(f, "utf8")) && !f.endsWith("TemplatePreviewModal.tsx"))
    expect(fautes.map(f => path.relative(ICI, f))).toEqual([])
  })
  it("un seul en-tête de page : plus de variante", () => {
    const src = fs.readFileSync(path.join(ICI, "../../components/ui/PageHeader.tsx"), "utf8")
    expect(src).not.toContain("variante")
    expect(fs.readFileSync(path.join(ICI, "../globals.css"), "utf8")).not.toContain(".ui-page-header--sobre")
  })
  // v1384 : seize largeurs → trois genres (formulaire, liste, grille) + l'atelier.
  // Une colonne ancrée prend sa largeur de lib/largeurDesEcrans.ts, jamais un nombre.
  it("aucune colonne ancrée ne porte une largeur en chiffres", () => {
    const fautes: string[] = []
    for (const f of tous) {
      fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
        const m = l.match(/maxWidth: ?(\d+)[^}]*marginRight: ?"auto"|marginRight: ?"auto"[^}]*maxWidth: ?(\d+)/)
        if (m && Number(m[1] ?? m[2]) >= 500) fautes.push(`${path.relative(ICI, f)}:${i + 1}`)
      })
    }
    expect(fautes).toEqual([])
  })
  it("l'accueil suit la largeur « grille », ancré à gauche", () => {
    const css = fs.readFileSync(path.join(ICI, "../globals.css"), "utf8")
    const regle = css.match(/\.qd-page \{[^}]*\}/)?.[0] ?? ""
    expect(regle).toContain(`calc(${LARGEUR_DES_ECRANS.grille}px + 2 * var(--qd-gouttiere))`)
    expect(regle).toContain("margin: 0 auto 0 0")
  })
  it("contre-épreuve : la garde des largeurs voit un nombre", () => {
    expect(/maxWidth: ?(\d+)[^}]*marginRight: ?"auto"/.test(`<div style={{ maxWidth: 900, marginRight: "auto" }}>`)).toBe(true)
    expect(/maxWidth: ?(\d+)[^}]*marginRight: ?"auto"/.test(`<div style={{ maxWidth: largeurAvecGouttiere("liste"), marginRight: "auto" }}>`)).toBe(false)
  })
  it("contre-épreuve : le garde voit les écrans du menu", () => {
    const noms = ecrans.map(f => path.relative(ICI, f).replace(/\\/g, "/"))
    for (const n of ["team/page.tsx", "settings/page.tsx", "assets/page.tsx", "qr-link/page.tsx", "templates/page.tsx"]) expect(noms).toContain(n)
  })
})
