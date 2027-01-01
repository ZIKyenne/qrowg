// v693 — la sonde de contraste passée au navigateur sur les 47 vues du relevé
// mobile (pages publiques + écrans connectés en banc) a trouvé quatre textes
// sous 4,5:1 : sous-titre des QR du studio « zéro » (3,69), sa liste vide,
// « Vous préférez partir d'un modèle ? » de l'accueil guidé (3,6) et le bouton
// inactif Simple/Avancé des réglages de bloc (4,42). Ce garde empêche leur retour.

import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { readdirSync, statSync } from "node:fs"
import { join } from "node:path"

const lire = (p: string) => readFileSync(join(__dirname, p), "utf8")

describe("contraste du tableau de bord (relevé v693)", () => {
  it("QR studio zéro : FAINT ne sert plus qu'aux icônes, jamais à du texte", () => {
    const src = lire("qr-codes/QRStudioZero.tsx")
    expect(src).not.toMatch(/<(span|p)[^>]*color: FAINT/)
  })

  it("accueil guidé : le renvoi vers la galerie n'est plus en #6E685E", () => {
    expect(lire("onboarding/OnboardingClient.tsx")).not.toContain('color: "#6E685E"')
  })

  it("fiche A5 du kit : plus de sur-titre (v1006), l'or clair reste au décor", () => {
    const src = lire("kit/KitClient.tsx")
    expect(src).not.toContain('textTransform: "uppercase"')
    expect(src).not.toContain("OR_TEXTE")
    // L'or clair (3,2:1 sur blanc) ne porte qu'un point décoratif, jamais une phrase.
    const enOr = [...src.matchAll(/color: OR \}\}>([^<]*)</g)].map(m => m[1])
    expect(enOr.length).toBeGreaterThan(0)
    expect(enOr.filter(t => !/^[.●]$/.test(t))).toEqual([])
  })

  it("réglages de bloc : le mode inactif est lu en --muted", () => {
    expect(lire("builder/BlockSettingsPanel.tsx")).toContain('color: mode === m ? "var(--ink)" : "var(--muted)"')
  })

  // v1530 — le gris #6E685E (3,6:1 sur le fond) portait encore une vingtaine
  // de textes (statistiques des QR, import, réglages…). Le jeton --faint
  // (#80847D, AA) le remplace ; ce garde parcourt tout le tableau de bord.
  it("plus aucun texte en #6E685E dans le tableau de bord (hors Studio)", () => {
    const fautifs: string[] = []
    const parcourir = (dossier: string) => {
      for (const nom of readdirSync(dossier).sort()) {
        const chemin = join(dossier, nom)
        if (statSync(chemin).isDirectory()) { if (nom !== "studio") parcourir(chemin); continue }
        if (!nom.endsWith(".tsx") || nom.includes(".test.")) continue
        if (/#6E685E/i.test(readFileSync(chemin, "utf8"))) fautifs.push(chemin)
      }
    }
    parcourir(__dirname)
    expect(fautifs).toEqual([])
  })
})
