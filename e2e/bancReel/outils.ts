import { expect, type Browser, type Page } from "@playwright/test"
import { BASE, SITE } from "./environnement.mjs"

export const CARTE = ["COCKTAILS", "Mojito 9 €", "Spritz 8 €", "", "BIÈRES", "Blonde pression 5 €"].join("\n")
// Le navigateur de test se déclare « Headless » : la mesure le tient pour un robot.
export const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"

export async function enBase<T = Record<string, any>>(sql: string): Promise<T[]> {
  const r = await fetch(`${BASE}/banc/sql`, { method: "POST", body: sql })
  const lignes = await r.json()
  if (!r.ok) throw new Error(lignes.message)
  return lignes
}
/** Les e-mails reçus par cette adresse, dans l'ordre. */
export const courrierDe = async (adresse: string): Promise<{ subject: string; html: string }[]> => (await fetch(`${BASE}/banc/courrier/${encodeURIComponent(adresse)}`)).json()
export const voir = (page: Page, nom: string) => page.screenshot({ path: `test-results/parcours-${nom}.png` })

/** Ce que la page dit de travers en chemin : exception, appel refusé. */
export function incidents(page: Page) {
  const vus: string[] = []
  page.on("pageerror", e => vus.push(`exception : ${e.message}`))
  page.on("response", r => {
    // Le script de mesure de Vercel n'existe que chez Vercel.
    if (r.status() >= 400 && !r.url().includes("/_vercel/")) vus.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`)
  })
  return vus
}

/** Un compte neuf, jusqu'à l'onboarding. */
export async function creerUnCompte(page: Page, prefixe = "resto") {
  const email = `${prefixe}-${Date.now()}@banc.test`
  await page.goto("/auth/signup")
  await page.getByLabel("E-mail").fill(email)
  await page.getByLabel("Mot de passe", { exact: true }).fill(`Comptoir-${Date.now()}`)
  await page.getByRole("button", { name: /Créer mon compte/ }).click()
  await page.waitForURL(/\/dashboard\/onboarding/)
  return email
}

/** La page née de l'onboarding, avec sa carte collée. Arrive sur Ma carte. */
export async function creerLaPage(page: Page, nom: string) {
  await page.getByRole("button", { name: /Présenter un menu/ }).click()
  await page.getByRole("button", { name: /Collez-la/ }).click()
  await page.locator("textarea").first().fill(CARTE)
  await expect(page.getByText("2 sections · 3 produits.")).toBeVisible()
  await page.getByLabel("Nom de votre commerce").fill(nom)
  await page.getByRole("button", { name: /Bar · Cocktails/ }).click()
  await page.waitForURL(/\/carte$/)
  const id = /pages\/([0-9a-f-]{36})/.exec(page.url())![1]
  const [{ short_code: code }] = await enBase(`select short_code from qr_codes where page_id = '${id}'`)
  return { id, code: code as string }
}

/** Un client : un autre appareil, sans session. */
export async function unClient(browser: Browser) {
  const telephone = await browser.newContext({ baseURL: SITE, userAgent: IPHONE, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, bypassCSP: true })
  return telephone.newPage()
}

/** Ferme le guide de l'éditeur (première visite), après avoir vérifié qu'il nomme ce qui existe. */
export async function passerLeGuide(page: Page) {
  const guide = page.getByRole("dialog", { name: "Bienvenue dans votre éditeur" })
  await expect(guide).toBeVisible()
  const nommes = (await guide.locator("li strong").allInnerTexts()).slice(1)
  expect(nommes.length).toBeGreaterThan(0)
  await voir(page, "2-guide")
  await guide.getByRole("button", { name: "J'ai compris" }).click()
  await expect(guide).toHaveCount(0)
  for (const nom of nommes) await expect(page.getByRole("button", { name: nom, exact: true }), `le guide nomme « ${nom} »`).toBeVisible()
}

/** Le bouton de la barre du haut : met en ligne tout de suite, et le dit. */
export async function mettreEnLigne(page: Page) {
  await page.getByRole("button", { name: "Publier", exact: true }).click()
  await expect(page.getByRole("heading", { name: "Votre page est en ligne" })).toBeVisible()
}
