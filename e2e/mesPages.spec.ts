import { test, expect } from "@playwright/test"

// QA navigateur de « Mes pages » (audit du 14 novembre, C1/C2), sur le banc
// d'essai à données fictives — l'écran réel exige une session et une base.

test.describe("Mes pages", () => {
  test("liste les projets, actions selon l'état, filtres et recherche", async ({ page }, info) => {
    await page.goto("/e2e-harness/mes-pages")
    await expect(page.getByRole("heading", { level: 1, name: "Mes pages" })).toBeVisible()

    const lignes = page.locator("section[aria-label='Liste de mes pages'] li")
    await expect(lignes).toHaveCount(3)

    // En ligne : Modifier, Ouvrir, Partager, QR, Stats, Imprimer.
    // Téléphone : deux gestes visibles (relevé du 16 nov.) ; ordinateur : quatre
    // (v870). Le reste, dont Stats, sous « Plus », des deux côtés.
    const bar = lignes.filter({ hasText: "Carte du bar (démo)" })
    await expect(bar.getByRole("link", { name: /^Stats — / })).toHaveCount(0)
    await expect(bar.getByRole("link", { name: /^Modifier — / })).toBeVisible()
    await expect(bar.getByRole("link", { name: /^Ouvrir — / })).toBeVisible()
    const plus = bar.getByRole("button", { name: /^Plus d'actions — / })
    await expect(plus).toHaveAttribute("aria-expanded", "false")
    await page.screenshot({ path: `test-results/mes-pages-replie-${info.project.name}.png` })
    await plus.click()
    await expect(bar.getByRole("button", { name: /^Moins d'actions — / })).toHaveAttribute("aria-expanded", "true")
    for (const n of ["Modifier", "Ouvrir", "Partager", "QR", "Stats", "Imprimer"]) {
      await expect(bar.getByRole(n === "Partager" ? "button" : "link", { name: new RegExp(`^${n} — `) })).toBeVisible()
    }
    await expect(bar.getByRole("link", { name: /^Imprimer — / })).toHaveAttribute("href", "/dashboard/print-studio?qr=demo01")
    await expect(bar.getByRole("link", { name: /^Stats — / })).toHaveAttribute("href", "/dashboard/analytics?page=demo-1")

    // Brouillon : Reprendre, et « Plus » qui ne porte que « Supprimer » (v1423 : un
    // brouillon ne se supprimait nulle part depuis Mes pages).
    const brouillon = lignes.filter({ hasText: "Menu du soir" })
    await expect(brouillon.getByRole("link")).toHaveCount(1)
    await expect(brouillon.getByRole("link", { name: /^Reprendre — / })).toBeVisible()
    await expect(brouillon.getByRole("button")).toHaveCount(1)
    await brouillon.getByRole("button", { name: /^Plus d'actions — / }).click()
    await expect(brouillon.getByRole("button", { name: /^Supprimer — / })).toBeVisible()
    await brouillon.getByRole("button", { name: /^Moins d'actions — / }).click()

    // Un seul bouton de création (v868) : la création guidée propose aussi les modèles.
    await expect(page.getByRole("link", { name: "Nouvelle page" })).toHaveAttribute("href", "/dashboard/onboarding")

    // Pas de défilement horizontal.
    const deborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
    expect(deborde).toBe(false)
    await page.screenshot({ path: `test-results/mes-pages-${info.project.name}.png`, fullPage: true })

    // Filtres et recherche.
    await page.getByRole("button", { name: /^Brouillons/ }).click()
    await expect(lignes).toHaveCount(1)
    await page.getByRole("button", { name: /^Toutes/ }).click()
    await expect(lignes).toHaveCount(3)
    // v919 : pas de recherche pour une poignée de pages (elle paraît au-delà de 8).
    // Le filtrage par texte est couvert par filtrerPages (lib/actionsDePage.test.ts).
    await expect(page.getByRole("searchbox", { name: "Rechercher une page" })).toHaveCount(0)
  })

  test("compte vide : une invitation à créer, pas une liste vide", async ({ page }) => {
    await page.goto("/e2e-harness/mes-pages?vide=1")
    await expect(page.getByText("Aucune page pour l'instant")).toBeVisible()
    await expect(page.getByRole("link", { name: "Créer ma première page" })).toHaveAttribute("href", "/dashboard/onboarding")
  })
})

// Le message de mise en pause renvoie à « Mes pages » : la page s'y rallume, et
// s'y arrête, en un geste. La route est simulée (pas de base sur le banc) ; on
// vérifie ce que l'écran fait de l'accord ET du refus du serveur.
test.describe("Mes pages — pause et réactivation", () => {
  test("réactiver une page en pause, puis la remettre en pause", async ({ page }, info) => {
    const appels: string[] = []
    await page.route("**/api/qr-status", async route => {
      const { action } = route.request().postDataJSON() ?? {}
      appels.push(action)
      const status = action === "pause" ? "paused" : "active"
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, status }) })
    })
    await page.goto("/e2e-harness/mes-pages", { waitUntil: "networkidle" })
    const avis = page.locator("section[aria-label='Liste de mes pages'] li").filter({ hasText: "Avis Google (démo)" })
    await expect(avis.getByText("En pause", { exact: true })).toBeVisible()

    // Réactiver est visible d'emblée, même sur téléphone ; pas de confirmation.
    await avis.getByRole("button", { name: /^Réactiver — / }).click()
    await expect(page.getByText("est réactivée")).toBeVisible()
    await expect(avis.getByText("En ligne", { exact: true })).toBeVisible()
    await page.screenshot({ path: `test-results/mes-pages-reactivee-${info.project.name}.png` })

    // Remettre en pause : confirmé, sous « Plus » (téléphone et, depuis v870, ordinateur).
    const plusAvis = avis.getByRole("button", { name: /^Plus d'actions — / })
    if (await plusAvis.count()) await plusAvis.click()
    await avis.getByRole("button", { name: /^Mettre en pause — / }).click()
    await expect(page.getByText("Le code imprimé reste valable")).toBeVisible()
    await page.getByRole("button", { name: "Mettre en pause", exact: true }).click()
    await expect(avis.getByText("En pause", { exact: true })).toBeVisible()
    expect(appels).toEqual(["activate", "pause"])
  })

  test("un refus du serveur (quota) se dit, et l'écran ne fait pas semblant", async ({ page }) => {
    const refus = "Limite de 1 QR actif atteinte sur votre plan. Mettez-en un autre en pause (ou passez à un plan supérieur) pour activer celui-ci."
    await page.route("**/api/qr-status", route => route.fulfill({ status: 403, contentType: "application/json", body: JSON.stringify({ error: refus }) }))
    await page.goto("/e2e-harness/mes-pages", { waitUntil: "networkidle" })
    const avis = page.locator("section[aria-label='Liste de mes pages'] li").filter({ hasText: "Avis Google (démo)" })
    await avis.getByRole("button", { name: /^Réactiver — / }).click()
    await expect(page.getByText(/Limite de 1 QR actif atteinte/)).toBeVisible()
    await expect(avis.getByText("En pause", { exact: true })).toBeVisible()
  })
})
