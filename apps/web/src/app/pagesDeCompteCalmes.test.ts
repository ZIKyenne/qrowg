import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"

// 9 septembre — les pages « autour du compte » (offres, connexion, inscription,
// mot de passe) suivent la coquille : aplat --bg sans particules ni halo, cartes
// sur --surface + filet, un seul accent (l'or) — le bouton d'abonnement garde
// sa séquence de scan mais sa face au repos est plate.

const lire = (p: string) => readFileSync(join(__dirname, p), "utf8")

describe("/upgrade", () => {
  const src = lire("upgrade/page.tsx")
  it("aplat --bg, sans particules ni halo radial", () => {
    expect(src).not.toContain("Particles")
    expect(src).not.toContain("radial-gradient")
    expect(src).toContain('background: "var(--bg)"')
  })
  it("en-tête calme (titre seul ≤ 32 px, sans Fraunces) et cartes plates", () => {
    // Le sur-titre est un `<div>` calme, pas un titre : c'est l'intention, et
    // elle ne dépend pas de l'indentation. La forme épinglée ici comptait ses
    // espaces ; le lot v158 a posé un `<main>` autour du contenu et décalé la
    // page de deux colonnes, ce qui suffisait à la faire échouer.
    // 29 déc. : plus de surtitre « Tarifs » au-dessus du titre ; le titre suffit.
    expect(src).not.toContain('"Votre abonnement" : "Tarifs"')
    expect(src).toContain("Choisissez votre formule")
    expect(src).not.toContain("Fraunces")
    expect(src).not.toMatch(/transform: plan\.highlight \? "scale\(1\.04\)"/)
    // v1397 : la formule conseillée se distingue en encre, plus en or (le bouton doré suffit).
    expect(src).toContain('background: "var(--surface)", border: "1px solid " + (plan.highlight ? "color-mix(in srgb, var(--ink) 30%, transparent)"')
  })
  it("un seul accent : le bouton d'abonnement est or, pas de la couleur du plan", () => {
    expect(src).toContain('accent="#D4AF45"')
    expect(src).not.toContain("accent={pc}")
    expect(src).not.toContain("linear-gradient(90deg,var(--action),#818CF8)")
  })
})

describe("SubscribeButton", () => {
  const src = readFileSync(join(__dirname, "../components/SubscribeButton.tsx"), "utf8")
  it("à plat, sans halo ni relief, et sans attente artificielle avant le paiement", () => {
    expect(src).toContain("{ background: accent }")
    expect(src).toContain('boxShadow: "none",')
    expect(src).not.toContain("0 20px 42px")
    // v957 : la séquence « scan » imposait plus de trois secondes avant le paiement.
    expect(src).not.toContain("minScanMs")
    expect(src).not.toContain("setTimeout")
    expect(src).toContain('accent = "#D4AF45"')
  })
})

describe("pages d'authentification", () => {
  for (const f of ["auth/login/page.tsx", "auth/signup/page.tsx", "auth/forgot-password/page.tsx", "auth/reset-password/page.tsx"]) {
    it(`${f} : sans particules ni halo, carte sur jetons`, () => {
      const s = lire(f)
      expect(s).not.toContain("Particles")
      expect(s).not.toContain("radial-gradient(ellipse 60% 50%")
      expect(s).toContain("background: 'var(--bg)'")
      expect(s).toContain("background: 'var(--surface)', border: '1px solid var(--line-strong)'")
    })
  }
})
