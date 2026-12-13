import { test, expect } from "@playwright/test"
import { ouvrir, PAGE } from "./editeurSurBaseSimulee"

// D1-B — le brouillon séparé, joué dans Chromium (v504). Sur une page EN LIGNE
// qui a sa version publiée : à l'ouverture, rien à publier (« Publié ») ; une
// frappe arrive dans le brouillon, la version publiée n'est pas touchée, et le
// bouton devient « Mettre à jour la page ». Une page lue en direct (sans version)
// garde le comportement d'avant.

test.beforeEach(({}, info) => { test.skip(info.project.name === "mobile", "barre d'outils de bureau") })

const enLigneAvec = (titre: string) => (base: any) => {
  const t = base.tables()
  const p = t.pages.find((x: any) => x.id === PAGE)
  p.status = "published"
  // La version telle que la base la fige : les mêmes lignes, rangs et dates compris.
  p.version_publiee = { title: titre, theme: p.theme, blocks: JSON.parse(JSON.stringify(t.blocks)) }
}

test("page en ligne : une frappe va au brouillon, pas chez les clients, et « Mettre à jour la page » s'allume", async ({ page }) => {
  const { base, nom } = await ouvrir(page, enLigneAvec("Le Comptoir"))
  const barre = page.getByRole("button", { name: /Publié|Mettre à jour la page/ }).first()
  await expect(barre, "rien à publier à l'ouverture").toHaveText(/Publié/)
  expect(base.ecritures, "ouvrir n'écrit rien").toEqual([])

  await nom.fill("Le Comptoir du marché")
  await expect.poll(() => base.tables().pages[0].title, { timeout: 10_000 }).toBe("Le Comptoir du marché")
  expect(base.tables().pages[0].version_publiee.title, "la version publiée n'a pas bougé").toBe("Le Comptoir")
  await expect(barre).toHaveText(/Mettre à jour la page/)

  // Revenir au titre publié : plus rien à publier.
  await nom.fill("Le Comptoir")
  await expect(barre).toHaveText(/Publié/)
})

test("page en ligne SANS version (migration à venir) : lue en direct, jamais « Mettre à jour la page »", async ({ page }) => {
  const { nom } = await ouvrir(page, (base: any) => { base.tables().pages[0].status = "published" })
  const barre = page.getByRole("button", { name: /Publié|Mettre à jour la page/ }).first()
  await nom.fill("Le Comptoir du marché")
  await page.waitForTimeout(1500)
  await expect(barre).toHaveText(/Publié/)
})
