import { test, expect } from "@playwright/test"
import { connecter } from "./sessionSimulee"

// v1340 : à 768 px, « Paramètres » se lisait « Paramètr… » à côté de son chevron.
// Les modules à venir (planning, pointeuse…) ajouteront des noms dans la colonne :
// aucun libellé de la navigation ne doit être coupé, à aucune largeur où la colonne
// s'affiche (621 px : plus petite colonne étroite ; 860 : sa plus grande ; 1280 : bureau).
// Si un nom ne tient plus, raccourcir le NOM (sectionsDuProduit.ts) avant d'élargir.

for (const largeur of [621, 768, 860, 1280]) {
  test(`colonne de navigation à ${largeur} px : aucun libellé coupé`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "mesure faite une fois, à largeur imposée")
    await page.setViewportSize({ width: largeur, height: 900 })
    await connecter(page, "pro")
    await page.goto("/dashboard/settings", { waitUntil: "networkidle" })
    // Déplier tous les groupes : leurs sous-entrées comptent aussi.
    const ferme = page.locator("button.qd-nav-link[aria-expanded='false']:visible")
    for (let i = 0; i < 12 && (await ferme.count()) > 0; i++) await ferme.first().click()
    const coupes = await page.evaluate(() =>
      [...document.querySelectorAll(".qd-nav-libelle, .qd-nav-sous span")]
        .filter(e => e.scrollWidth - e.clientWidth > 0)
        .map(e => e.textContent))
    expect(coupes).toEqual([])
  })
}
