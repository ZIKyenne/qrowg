import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { PLANS, getPlan, PLAN_ORDER } from "./plans"

// Revue du 9 septembre (P0) — la grille publique dit Gratuit · Établissement ·
// Multi-sites, mais la galerie de modèles, l'aperçu, la puce de la coquille,
// l'accueil connecté et le profil disaient encore « Starter » et « Pro ».
// Désormais : un seul endroit écrit les noms (lib/plans.ts), les autres lisent.

const APP = join(__dirname, "../app")
const lire = (p: string) => readFileSync(join(APP, p), "utf8")

describe("lib/plans.ts, source des noms", () => {
  it("nomme quatre plans : Gratuit · Starter · Établissement · Multi-sites", () => {
    expect(PLAN_ORDER.map(id => PLANS[id].label)).toEqual(["Gratuit", "Starter", "Établissement", "Multi-sites"])
  })

  // ⚠️ Le registre de ces noms n'est PAS homogène, et c'est une dette assumée,
  // pas un oubli : « Starter » est un mot anglais posé entre deux noms français
  // qui décrivent une situation de commerce — un établissement, plusieurs
  // sites. Renommer les deux autres touche une vingtaine d'endroits, dont des
  // tests, la FAQ, la description SEO et des gabarits d'impression où le mot
  // est DESSINÉ sur le visuel exporté. C'est un lot à part, pas un détail à
  // régler en passant.
  it("chaque plan porte un nom, et deux plans n'en partagent pas", () => {
    const noms = PLAN_ORDER.map(id => PLANS[id].label)
    for (const n of noms) expect(n.trim().length, "un plan sans nom").toBeGreaterThan(0)
    expect(new Set(noms).size, "deux plans portent le même nom").toBe(noms.length)
  })

  it("« starter » n'est plus replié sur Établissement", () => {
    // Il l'était tant qu'il n'était plus vendu, pour qu'une ligne héritée ne
    // retombe pas au gratuit. Depuis le 11 novembre 2026 c'est un palier à part
    // entière : le replier donnerait à un client à 4,90 € ce qu'un client à
    // 12,90 € paie.
    expect(getPlan("starter").id).toBe("starter")
    expect(getPlan("starter").label).toBe("Starter")
    expect(getPlan(undefined).label).toBe("Gratuit")
  })
})

// Écrans qui affichent un nom de plan : ils ne doivent plus en écrire un seul en dur.
const ECRANS = [
  "dashboard/templates/page.tsx",
  "dashboard/templates/TemplatePreviewModal.tsx",
  "dashboard/DashboardShell.tsx",
  "dashboard/DashboardClient.tsx",
  "dashboard/profile/page.tsx",
  "dashboard/qr-codes/QRStudioZero.tsx",
  "dashboard/settings/page.tsx",
  "dashboard/domains/MultiBrandDomainsPanel.tsx",
]
const EN_DUR = [
  /["'`]Starter["'`]/,
  /["'`]Plan Pro["'`]/,
  /["'`]Passer au Pro["'`]/,
  /label:\s*"Pro"/,
  /label:\s*"Free"/,
  /label:\s*"Business"/,
  /Passer à Starter/,
  /Passez à Starter/,
  /\?\s*"Business"\s*:\s*[^?]*\?\s*"Pro"/,
  /\{profile\?\.plan \|\| "free"\}/,
  /plan\?\.toUpperCase\(\)\} —/,
]

describe("les écrans lisent les noms dans lib/plans.ts", () => {
  for (const f of ECRANS) {
    it(`${f} : aucun nom de plan écrit en dur`, () => {
      // Les contenus de modèles (blocs « tarifs » d'exemple, JSON sur une ligne) ne sont pas de l'interface.
      const s = lire(f).split("\n").filter(l => !l.includes('"type":"pricing"') && !l.trim().startsWith("//")).join("\n")
      for (const re of EN_DUR) expect(s, String(re)).not.toMatch(re)
      expect(s).toMatch(/getPlan\(|PLANS\./)
    })
  }
  it("galerie : filtres et badges dérivent de PLANS/getPlan ; tout modèle payant s'ouvre dès Starter", () => {
    const s = lire("dashboard/templates/page.tsx")
    // 17 nov. : l'offre vend « Tous les modèles » dès Starter ; le filtre sépare gratuit et payant.
    expect(s).toContain('["free", PLANS.free.label], ["payant", "Formules payantes"]')
    expect(s).toContain("const planConfig = (plan: string) => { const p = getPlan(plan); return { label: p.label")
    expect(s).toContain('const PLAN_DES_MODELES_PAYANTS = "starter"')
    expect(s).not.toContain('["starter", "Starter')
  })
  it("aperçu de modèle : « Formule … requise » vient de getPlan", () => {
    expect(lire("dashboard/templates/TemplatePreviewModal.tsx")).toContain("Formule {getPlan(template.plan).label} requise")
  })
  it("coquille : l'en-tête nomme le plan via getPlan, sans le déguiser en invitation", () => {
    // L'en-tête disait « Passer à Établissement » à un compte gratuit : le nom du
    // forfait réel n'y figurait pas. Depuis la refonte du 28 septembre il est écrit
    // tel quel, et l'invitation vit là où elle a une raison — la carte d'offre du
    // tableau de bord (offreUtile.ts) et « Voir les offres » dans le menu de compte.
    const shell = lire("dashboard/DashboardShell.tsx")
    expect(shell).toContain("const planLabel = `Plan ${getPlan(plan).label}`")
    expect(shell).toContain('aria-label="Voir les offres"')
  })
  it("accueil connecté : l'invitation cite le plan Établissement et ne promet plus un quota de vues (illimitées)", () => {
    const s = lire("dashboard/DashboardClient.tsx")
    // Depuis le lot v69, l'invitation ne commence plus par « Passez à … » : elle dit
    // d'abord POURQUOI elle apparaît, et sa liste d'avantages est calculée sur
    // plans.ts au lieu d'être écrite à la main (elle promettait « vues illimitées »,
    // que le plan gratuit a déjà).
    expect(s).toContain('{getPlan("pro").label}, {fmtPrice(getPlan("pro").priceMonthly)}€/mois')
    expect(s).toContain('avantagesEnPlus("free", "pro")')
    expect(s).not.toContain('limits.views!.toLocaleString')
    // hors commentaire : le code ne l'écrit plus nulle part
    const code = s.split("\n").filter(l => !l.trim().startsWith("//")).join("\n")
    expect(code).not.toContain("vues illimitées")
  })
  it("profil : la formule se nomme par lib/plans, jamais « Starter ou Pro »", () => {
    // Fusion du 17 nov. : l'abonnement se gère dans Paramètres ; le Profil nomme la formule.
    const s = lire("dashboard/profile/page.tsx")
    expect(s).toContain("Formule {getPlan(currentPlan).label}")
    expect(s).not.toContain("Starter ou Pro")
  })
})
