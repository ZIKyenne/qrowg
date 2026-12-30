import { SECTIONS, SECTIONS_DU_PLUS } from "@/lib/sectionsDuProduit"
import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// 9 septembre — la barre du bas suit la maquette : plate sur --bg avec un filet,
// tuiles icône + nom comme le rail PC, tuile active sur surface-2 + contour
// d'accent, « Créer » en tuile pleine. L'ancienne « Liquid Nav » (bulle, gouttes,
// filtre goo, halo, éclaboussures) est retirée : rien ne bouge en boucle.
// La feuille « Plus » range toutes les sections par module, comme le rail.

const nav = readFileSync(join(__dirname, "MobileNav.tsx"), "utf8")
const shell = readFileSync(join(__dirname, "../app/dashboard/DashboardShell.tsx"), "utf8")
const css = readFileSync(join(__dirname, "../app/globals.css"), "utf8")

describe("la barre du bas", () => {
  it("n'a plus de bulle liquide, de filtre goo, de halo ni d'éclaboussures", () => {
    for (const t of ["qrf-goo", "feGaussianBlur", "blob(", "burst", "notchMask", "Liquid Nav", "filter: 'blur"]) expect(nav, t).not.toContain(t)
    expect(css).not.toContain("qrf-burst")
  })
  it("est plate : --bg + filet, tuile active sur surface-2, contour et texte neutres (30 déc.)", () => {
    expect(nav).toContain("background: 'var(--bg)', borderTop: '1px solid var(--line)'")
    expect(nav).toContain("background: isActive ? 'var(--surface-2)' : 'transparent'")
    // L'or de la barre est réservé à « Créer » : l'onglet actif s'écrit en encre.
    expect(nav).toContain("border: `1px solid ${isActive ? 'var(--line-strong)' : 'transparent'}`")
    expect(nav).toContain("color: isActive ? 'var(--ink)' : MUTED")
  })
  it("« Créer » est la seule tuile pleine (accent + encre sombre)", () => {
    expect(nav).toContain("background: 'var(--accent)', color: 'var(--ink-on-accent)'")
    expect((nav.match(/'var\(--accent\)', color: 'var\(--ink-on-accent\)'/g) ?? []).length).toBe(1)
  })
  it("chaque tuile fait au moins 44 px et porte son nom", () => {
    expect(nav).toContain("minHeight: 52")
    // Cette garde citait la taille exacte du libellé. Son sujet — son propre
    // titre le dit — est que la tuile soit assez grande ET porte son nom. Le
    // lot v194 a aligné les tailles sur une échelle et supprimé les demi-pas :
    // épingler 11,5 interdisait cet alignement.
    expect(nav, "la tuile ne porte plus son nom").toContain("{tab.label}</span>")
    const m = nav.match(/<span style=\{\{ fontSize: (\d+(?:\.\d+)?)[^}]*\}\}>\{tab\.label\}/)
    expect(m, "le libellé de tuile n'a plus de taille lisible").not.toBeNull()
    const px = Number(m![1])
    expect(px, `libellé à ${px}px`).toBeGreaterThanOrEqual(11)
    expect(px, `libellé à ${px}px : ce n'est plus un libellé de tuile`).toBeLessThanOrEqual(13)
  })
})

describe("la feuille « Plus »", () => {
  it("range les sections par module, dans l'ordre du rail PC", () => {
    // 30 déc. : une seule liste (lib/sectionsDuProduit) pour le rail PC et la feuille.
    // La feuille reprend chaque section, sans les écrans qui ont déjà leur onglet.
    expect(nav).toContain("= SECTIONS_DU_PLUS")
    // Une section réduite à un écran du même nom (Messages, Équipe) prend pour titre
    // son métier (v1310) : sans titre, elle semblait rangée sous « Visuels ».
    const labels = SECTIONS_DU_PLUS.map(g => g.label)
    expect(labels).toEqual(["Pages", "Vos QR codes", "Visuels", "Vos clients", "Votre équipe", "Paramètres"])
    expect(SECTIONS_DU_PLUS[3].items.map(i => i.label)).toEqual(["Messages"])
    expect(SECTIONS_DU_PLUS[4].items.map(i => i.label)).toEqual(["Équipe"])
    const ordrePc = SECTIONS.flatMap(s => s.items).filter(i => !i.enBarre).map(i => i.href)
    expect(SECTIONS_DU_PLUS.flatMap(g => g.items).map(i => i.href)).toEqual(ordrePc)
  })
  it("MORE_ITEMS reste la liste à plat (badge, routes actives) et couvre chaque groupe", () => {
    expect(nav).toContain("export const MORE_ITEMS: { href: string; label: string; sub: string }[] = MORE_GROUPS.flatMap(g => g.items)")
    expect(nav).toContain("routes: MORE_ITEMS.map(m => m.href)")
  })
  // Lot 5 « appli » (18 nov.) : le panneau EST MobileSheet, sur --surface (sa
  // seule définition). Ce qui reste à tenir ici : le contenu n'ajoute ni verre
  // ni contour doré par-dessus.
  it("est LA feuille (sur --surface), sans verre ni contour doré ajoutés", () => {
    const feuille = nav.slice(nav.indexOf("{/* Feuille « Plus »"))
    expect(feuille).toContain("<MobileSheet open={moreOpen}")
    expect(readFileSync(join(__dirname, "mobile/MobileSheet.tsx"), "utf8")).toContain('background: "var(--surface)"')
    expect(feuille).not.toContain("backdropFilter")
    expect(feuille).not.toContain("color-mix(in srgb, ${GOLD}")
  })
})

describe("la feuille « Créer »", () => {
  it("est sur --surface avec un filet, icônes sur surface-2, sans flou", () => {
    // On découpait sur `aria-label="Créer"`, puis sur `{...propsCreer}` (lot
    // v122). Lot 5 « appli » : la feuille EST MobileSheet, sur --surface.
    const feuille = shell.slice(shell.indexOf('titre="Créer"'), shell.indexOf("{/* BARRE DE NAVIGATION MOBILE"))
    expect(feuille.length, "la feuille « Créer » n'est plus MobileSheet").toBeGreaterThan(200)
    expect(shell).toContain("<MobileSheet open={isMobile && !hideMobileNav && createOpen}")
    expect(feuille).toContain('background: "var(--surface-2)", border: "1px solid var(--line)"')
    expect(feuille).not.toContain("backdropFilter")
    expect(feuille).not.toContain("color-mix(in srgb, ${G} 14%")
  })
})
