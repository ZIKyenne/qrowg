import { SECTIONS } from "@/lib/sectionsDuProduit"
import { MORE_ITEMS } from "./MobileNav"
import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// Sur téléphone, la barre du bas avait cinq onglets et rien d'autre : Messages,
// Médias, Équipe, Domaines, Redirections, Paramètres n'avaient aucune entrée, et
// le badge « non lus » calculé par le shell n'avait pas de destination.

const nav = readFileSync(join(__dirname, "MobileNav.tsx"), "utf8")
const shell = readFileSync(join(__dirname, "../app/dashboard/DashboardShell.tsx"), "utf8")

// Toutes les routes de la barre latérale PC (hors invité).
// Depuis le 30 déc., le rail PC lit lib/sectionsDuProduit ; la barre du bas a ses
// onglets fixes, et « Plus » lit la même liste (SECTIONS_DU_PLUS).
const routesPc = SECTIONS.flatMap(s => s.items.map(i => i.href))
const routesMobile = [...[...nav.matchAll(/href: '([^']+)'/g)].map(m => m[1]), ...MORE_ITEMS.map(i => i.href)]

describe("la barre mobile", () => {
  it("donne une entrée à CHAQUE section de la barre latérale PC", () => {
    expect(shell).toContain("const NAV_GROUPS: NavGroup[] = SECTIONS")
    expect(routesPc.length).toBeGreaterThanOrEqual(12)
    const manquantes = routesPc.filter(r => !routesMobile.includes(r))
    expect(manquantes).toEqual([])
  })

  it("a un onglet « Plus » qui ouvre une feuille, actif sur les routes qu'elle liste", () => {
    expect(nav).toContain("key: 'more', label: 'Plus'")
    expect(nav).toContain("routes: MORE_ITEMS.map(m => m.href)")
    expect(nav).toContain('aria-haspopup="dialog"')
    // Le nom de la feuille : sur la balise, puis dans `useDialogue` (lot v122),
    // aujourd'hui le titre VISIBLE de MobileSheet, qui nomme le dialogue
    // (lot 5 « appli », 18 nov.) — toujours la même intention.
    expect(nav).toContain('titre="Toutes les sections"')
  })

  it("le badge des messages non lus a une destination : l'onglet Plus et la ligne Messages", () => {
    expect(nav).toContain("{tab.more && unread > 0 && (")
    expect(nav, "v1307 : un seul compteur, plus sur « Tableau de bord »").not.toContain("tab.href === '/dashboard' || tab.more")
    expect(nav).toContain("it.href === '/dashboard/leads' && unread > 0")
  })

  it("la feuille se ferme à Échap, au bouton retour et à la navigation", () => {
    // Échap et retour : hérités de MobileSheet (useDialogue + historiqueDesFeuilles),
    // vérifiés au navigateur par e2e/barreDuBas.spec.ts.
    expect(nav).toMatch(/<MobileSheet open=\{moreOpen\}[\s\S]{0,200}?onFermer=\{fermerPlus\}/)
    expect(nav).toContain("useEffect(() => { setMoreOpen(false) }, [pathname])")
  })

  it("la grille suit le nombre d'onglets (l'invité en a 4, pas 5)", () => {
    expect(nav).toContain("gridTemplateColumns: `repeat(${n}, 1fr)`")
    expect(nav).not.toContain("repeat(5, 1fr)")
  })
})
