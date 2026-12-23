import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// LES PAGES PUBLIQUES AU POUCE ET À L'ŒIL (v686, v688). Relevé mobile du banc des blocs puis des 127 modèles de la
// galerie montés comme une vraie page publiée (/e2e-harness/public-page?t=…, 320 et 390 px) : ce qui restait sous 44 px
// de haut, sous 8 px d'écart entre deux cibles, ou sous 13 px pour une mention due au client. Ce banc garde les valeurs
// corrigées : un relevé dit où ça casse, ce banc empêche d'y revenir sans le voir.

const APP = join(__dirname)
const R = "dashboard/builder/shared-renderer/"
const lire = (p: string) => readFileSync(join(APP, p), "utf8")

describe("pages publiques : cibles et mentions (v686, v688)", () => {
  it("« Signaler ce contenu », présent sur chaque page, fait 44 px de haut", () => {
    expect(lire("[slug]/PublicPageClient.tsx")).toContain('rel="nofollow" style={{ display: "inline-flex", alignItems: "center", minHeight: 44,')
  })
  it("les mentions dues au client (allergènes, alcool, avertissement) s'écrivent en 13 px", () => {
    expect(lire(R + "blocks/carte_illustree/PublicCarteIllustree.tsx")).toMatch(/fontSize: px\(u, 13\), fontFamily: u\.FONT_B, textAlign: "center" \}\}>\s*\{L\.mention\}/)
    expect(lire(R + "blocks/carte_boissons/index.tsx")).toContain('fontSize: s(13), fontFamily: u.FONT_B, textAlign: "center" }}>{c.note}')
    expect(lire(R + "blocks/announcement/index.tsx")).toContain("fontSize: sz(u, 13), textAlign: \"center\", fontFamily: u.FONT_B }}>⚠︎ {mention}")
    for (const f of ["forms/FormulairesEnLigne.tsx", "forms/SharedLeadFormView.tsx"]) expect(lire(R + f), f).not.toMatch(/fontSize: 11\.5/)
  })
  it("les onglets du menu, les champs et les boutons d'envoi des formulaires font 44 px ; 8 px entre deux onglets", () => {
    const tabs = lire(R + "blocks/menu_tabs/PublicMenuTabs.tsx")
    expect(tabs).toContain('role="tablist" style={{ display: "flex", gap: 8,')
    expect(tabs).toContain("flexShrink: 0, minHeight: 44, display: \"inline-flex\"")
    const f = lire(R + "forms/FormulairesEnLigne.tsx")
    expect(f.match(/borderRadius: 9, minHeight: 44, padding: "11px 13px"/g) ?? []).toHaveLength(2)
  })
  it("8 px entre les ancres et entre les pastilles de rubrique de la carte illustrée", () => {
    expect(lire(R + "blocks/anchor_nav/index.tsx")).toContain("Math.round(8 * u.scale)")
    expect(lire(R + "blocks/carte_illustree/PublicCarteIllustree.tsx")).toContain("gap: px(u, 8)")
  })
})
