import { expect, test, type Page } from "@playwright/test"
import { connecter } from "./sessionSimulee"

// v499 — les erreurs qu'aucun écran d'erreur ne voit, sur la VRAIE coquille du
// tableau de bord : un script étranger ne part pas, notre code part une fois.
// La balise est relevée dans la page : rien n'atteint /api/erreurs.

// sendBeacon échappe à page.route sous Chromium : on le relève dans la page même.
async function ecouter(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __balises: string[] }
    w.__balises = []
    const lire = (b: unknown) => (b instanceof Blob ? b.text() : Promise.resolve(String(b)))
    navigator.sendBeacon = (url: string | URL, data?: BodyInit | null) => {
      if (String(url).endsWith("/api/erreurs")) void lire(data).then(t => w.__balises.push(t))
      return true
    }
  })
  return () => page.evaluate(() => (window as unknown as { __balises: string[] }).__balises)
}

test.setTimeout(240_000)

test("tableau de bord : seules les erreurs de notre code partent, une fois chacune", async ({ page }) => {
  await connecter(page, "free")
  const corps = await ecouter(page)
  await page.goto("/dashboard/templates", { waitUntil: "networkidle", timeout: 180_000 })
  await expect(page).toHaveURL(/\/dashboard\/templates/)

  // Script injecté (hors /_next/) : ni l'erreur ni la promesse rejetée ne partent.
  await page.evaluate(() => { setTimeout(() => { throw new Error("banc-tiers") }); void Promise.reject(new Error("banc-rejet-tiers")) })
  await page.waitForTimeout(600)
  expect(await corps()).toEqual([])

  // Une erreur dont le fichier est le nôtre : part, une seule fois.
  await page.evaluate(() => {
    for (let i = 0; i < 3; i++) window.dispatchEvent(new ErrorEvent("error", {
      message: "banc-notre", filename: location.origin + "/_next/static/chunks/x.js", error: new TypeError("banc-notre"),
    }))
  })
  await expect.poll(async () => (await corps()).length).toBe(1)
  await page.waitForTimeout(300)
  expect(await corps()).toHaveLength(1)
  const envoye = JSON.parse((await corps())[0])
  expect(envoye).toEqual({ message: "TypeError: banc-notre", lieu: "/dashboard/templates", genre: "non-rattrapee" })
})
