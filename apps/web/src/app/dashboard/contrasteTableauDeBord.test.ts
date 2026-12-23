// v693 — la sonde de contraste passée au navigateur sur les 47 vues du relevé
// mobile (pages publiques + écrans connectés en banc) a trouvé quatre textes
// sous 4,5:1 : sous-titre des QR du studio « zéro » (3,69), sa liste vide,
// « Vous préférez partir d'un modèle ? » de l'accueil guidé (3,6) et le bouton
// inactif Simple/Avancé des réglages de bloc (4,42). Ce garde empêche leur retour.

import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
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

  it("fiche A5 du kit (v694) : le sur-titre est en or foncé, l'or clair reste au décor", () => {
    const src = lire("kit/KitClient.tsx")
    expect(src).toContain('color: OR_TEXTE }}>Bars & restaurants')
    expect(src).toContain('const OR_TEXTE = "#8C6C22"')
  })

  it("réglages de bloc : le mode inactif est lu en --muted", () => {
    expect(lire("builder/BlockSettingsPanel.tsx")).toContain('color: mode === m ? "var(--ink-on-accent)" : "var(--muted)"')
  })
})
