import { describe, it, expect } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { ConsommationDuPlan } from "./ConsommationDuPlan"
import { getPlan } from "@/lib/plans"

// La carte « Consommation » du profil, jouée sur les vraies formules (v507).
// Elle comptait toutes les pages contre le plafond des QR ACTIFS, appelait « ce
// mois » un total depuis toujours et affichait « 1 » membre d'équipe en dur.

const texte = (p: { plan: string; qrActifs: number; pages: number; vues: number }) =>
  renderToStaticMarkup(<ConsommationDuPlan {...p} />).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")

describe("la consommation du plan", () => {
  it("des pages en plus, sans QR actif en plus : aucune place prise de trop", () => {
    const places = getPlan("starter").limits.pages as number
    const t = texte({ plan: "starter", qrActifs: places - 1, pages: 40, vues: 10 })
    expect(t).toContain(`${places - 1} sur ${places}`)
    expect(t).toContain("Pages créées 40")
    expect(t).not.toContain("places sont prises")
  })

  it("toutes les places prises : le geste gratuit d'abord, puis la formule suivante et son prix", () => {
    const t = texte({ plan: "free", qrActifs: 1, pages: 1, vues: 0 })
    expect(t).toContain("mettez-en un en pause")
    expect(t).toContain(getPlan("starter").label)
    expect(t).toContain("4,90")
    expect(t).toContain("Voir les formules")
  })

  it("les vues : un total, sans plafond, jamais « ce mois »", () => {
    for (const plan of ["free", "starter", "pro", "business"]) {
      const t = texte({ plan, qrActifs: 0, pages: 0, vues: 1234 })
      expect(t, plan).toContain("Vues depuis le début")
      expect(t, plan).toContain("illimitées")
      expect(t, plan).not.toContain("ce mois")
    }
  })

  it("la formule sans plafond : pas de jauge à remplir, rien à vendre ; l'équipe dit sa capacité, pas un compte inventé", () => {
    const t = texte({ plan: "business", qrActifs: 80, pages: 90, vues: 0 })
    expect(t).toContain("80 · illimités")
    expect(t).not.toContain("Voir les formules")
    expect(t).toContain(`jusqu'à ${getPlan("business").limits.team} membres`.replace("'", "&#x27;"))
    expect(texte({ plan: "pro", qrActifs: 0, pages: 0, vues: 0 })).not.toContain("Équipe")
  })
})
