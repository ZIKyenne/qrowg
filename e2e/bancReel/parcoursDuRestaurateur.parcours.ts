// Le premier quart d'heure d'un restaurateur, au téléphone, sans rien de simulé
// dans le navigateur : il s'inscrit, colle sa carte, publie ; un client scanne, lit,
// touche ; le commerçant change un prix. Chaque étape est relue EN BASE, pas
// seulement à l'écran : un succès affiché ne prouve pas une écriture.
import { test, expect, type Page } from "@playwright/test"
import { BASE } from "./environnement.mjs"

const CARTE = ["COCKTAILS", "Mojito 9 €", "Spritz 8 €", "", "BIÈRES", "Blonde pression 5 €"].join("\n")
// Le navigateur de test se déclare « Headless » : la mesure le tient pour un robot.
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"

async function enBase<T = Record<string, any>>(sql: string): Promise<T[]> {
  const r = await fetch(`${BASE}/banc/sql`, { method: "POST", body: sql })
  const lignes = await r.json()
  if (!r.ok) throw new Error(lignes.message)
  return lignes
}
const voir = (page: Page, nom: string) => page.screenshot({ path: `test-results/parcours-${nom}.png` })

/** Ce que la page dit de travers en chemin : exception, appel refusé. */
function incidents(page: Page) {
  const vus: string[] = []
  page.on("pageerror", e => vus.push(`exception : ${e.message}`))
  page.on("response", r => {
    // Le script de mesure de Vercel n'existe que chez Vercel.
    if (r.status() >= 400 && !r.url().includes("/_vercel/")) vus.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`)
  })
  return vus
}

test("s'inscrire, coller sa carte, publier, être scanné, changer un prix", async ({ page, browser, baseURL }) => {
  const email = `resto-${Date.now()}@banc.test`
  const cotePatron = incidents(page)

  await test.step("le compte", async () => {
    await page.goto("/auth/signup")
    await page.getByLabel("Email").fill(email)
    await page.getByLabel("Mot de passe", { exact: true }).fill(`Comptoir-${Date.now()}`)
    await page.getByRole("button", { name: /Créer mon compte/ }).click()
    await page.waitForURL(/\/dashboard\/onboarding/)
    expect(await enBase(`select plan from profiles where email = '${email}'`)).toEqual([{ plan: "free" }])
  })

  await test.step("la page, née avec sa carte", async () => {
    await page.getByRole("button", { name: /Présenter un menu/ }).click()
    await page.getByRole("button", { name: /Collez-la/ }).click()
    await page.locator("textarea").first().fill(CARTE)
    await expect(page.getByText("2 sections · 3 produits.")).toBeVisible()
    await page.getByLabel("Nom de votre commerce").fill("Le Comptoir du Banc")
    await page.getByRole("button", { name: /Bar · Cocktails/ }).click()
    await page.waitForURL(/\/carte$/)
    await expect(page.getByText("Mojito")).toBeVisible()
    // Rien n'est en ligne : l'écran ne doit pas promettre le contraire.
    await expect(page.getByText("Vos clients le voient aussitôt")).toHaveCount(0)
    await voir(page, "1-ma-carte")
  })

  const idPage = /pages\/([0-9a-f-]{36})/.exec(page.url())![1]
  const [{ short_code: code }] = await enBase(`select short_code from qr_codes where page_id = '${idPage}'`)

  await test.step("un scan avant la publication : le mur, pas la page", async () => {
    const avant = await page.request.get(`/q/${code}`, { maxRedirects: 0, headers: { "user-agent": IPHONE } })
    expect(avant.headers().location).toBeUndefined()
    expect(await avant.text()).toContain("Le Comptoir du Banc")
  })

  await test.step("le guide, puis la publication", async () => {
    await page.getByRole("link", { name: "Terminer et publier" }).click()
    const guide = page.getByRole("dialog", { name: "Bienvenue dans votre éditeur" })
    await expect(guide).toBeVisible()
    await voir(page, "2-guide")
    await guide.getByRole("button", { name: "J'ai compris" }).click()
    await expect(guide).toHaveCount(0)
    await expect(page.getByText("Blonde pression").or(page.getByText("Mojito")).first()).toBeVisible()
    // Les gestes que le guide nomme existent dans la barre du bas.
    for (const onglet of ["Ajouter", "Publier"]) await expect(page.getByRole("tab", { name: onglet })).toBeVisible()
    await page.getByRole("tab", { name: "Publier" }).click()
    await page.getByRole("button", { name: "Publier maintenant" }).click()
    await expect(page.getByRole("dialog", { name: /en ligne/ }).or(page.getByRole("heading", { name: "Votre page est en ligne" })).first()).toBeVisible()
    await voir(page, "3-en-ligne")
    const [p] = await enBase(`select status, version_publiee is not null as figee from pages where id = '${idPage}'`)
    expect(p).toEqual({ status: "published", figee: true })
  })

  // Le client : un autre appareil, sans session.
  const telephone = await browser.newContext({ baseURL, userAgent: IPHONE, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, bypassCSP: true })
  const client = await telephone.newPage()
  const coteClient = incidents(client)

  await test.step("un client scanne et lit la carte", async () => {
    await client.goto(`/q/${code}`)
    await expect(client).toHaveURL(new RegExp(`[?&]s=${code}`))
    await expect(client.getByText("Le Comptoir du Banc").first()).toBeVisible()
    await expect(client.getByText("Mojito")).toBeVisible()
    await expect(client.getByText(/9(,00)?\s€/).first()).toBeVisible()
    // Ce qui est vide dans l'éditeur ne paraît pas ici.
    await expect(client.getByText(/Saisissez vos horaires|Ajoutez une adresse/)).toHaveCount(0)
    await voir(client, "4-client")
    await expect.poll(() => enBase(`select count(*)::int n from scans where page_id = '${idPage}'`)).toEqual([{ n: 1 }])
    await expect.poll(() => enBase(`select source, qr_source from page_views where page_id = '${idPage}'`)).toEqual([{ source: "qr_scan", qr_source: code }])
    expect(await enBase(`select total_scans from qr_codes where short_code = '${code}'`)).toEqual([{ total_scans: 1 }])
  })

  await test.step("le clic sur la signature est compté", async () => {
    const signature = client.getByRole("link", { name: /Créez votre page/ })
    await signature.scrollIntoViewIfNeeded()
    await signature.evaluate(a => a.addEventListener("click", e => e.preventDefault()))
    await signature.click()
    await expect.poll(() => enBase(`select kind from page_events where page_id = '${idPage}' and kind = 'badge'`)).toEqual([{ kind: "badge" }])
  })

  await test.step("un prix changé dans Ma carte arrive chez le client sans republier", async () => {
    await page.goto(`/dashboard/pages/${idPage}/carte`)
    await page.getByRole("button", { name: "Prix", exact: true }).click()
    const prix = page.getByLabel("Prix de Mojito")
    await prix.fill("11")
    await prix.press("Enter")
    await expect(page.getByText(/11\s?€/).or(page.locator('input[value*="11"]')).first()).toBeVisible()
    await expect.poll(async () => { await client.reload(); return client.getByText(/11(,00)?\s€/).count() }).toBeGreaterThan(0)
    await voir(client, "5-nouveau-prix")
    // Le client a rechargé : c'est toujours la même visite.
    expect(await enBase(`select count(*)::int n from page_views where page_id = '${idPage}'`)).toEqual([{ n: 1 }])
  })

  await test.step("le commerçant voit son scan", async () => {
    await page.goto("/dashboard?vue=1")
    await page.waitForLoadState("networkidle")
    await expect(page.getByText("1 vue", { exact: true })).toBeVisible()
    await voir(page, "6-tableau-de-bord")
    await page.goto("/dashboard/analytics")
    await page.waitForLoadState("networkidle")
    await expect(page.getByText(/1 scan et 1 vue /)).toBeVisible()
    await voir(page, "7-statistiques")
  })

  expect(cotePatron, "incidents côté commerçant").toEqual([])
  expect(coteClient, "incidents côté client").toEqual([])
  await telephone.close()
})

test("composer sans compte, s'inscrire pour publier : la page suit", async ({ page }) => {
  const email = `invite-${Date.now()}@banc.test`
  const vus = incidents(page)

  await test.step("un modèle, un nom, une carte — sans compte", async () => {
    await page.goto("/creer")
    await expect(page.locator('[data-galerie="prete"]')).toBeAttached()
    await page.getByRole("button", { name: "Utiliser", exact: true }).first().click()
    const fenetre = page.getByRole("dialog")
    await fenetre.getByLabel("Nom affiché sur la page").fill("Chez l'Invité")
    await fenetre.getByRole("button", { name: /Vous avez déjà une carte/ }).click()
    await fenetre.locator("textarea").first().fill(CARTE)
    await fenetre.getByRole("button", { name: /Composer ma page/ }).click()
    await page.waitForURL(/\/dashboard\/builder/)
    await expect(page.getByText("Mojito").first()).toBeVisible()
  })

  await test.step("publier demande un compte, et le brouillon revient après", async () => {
    await page.getByRole("tab", { name: "Publier" }).click()
    await page.getByRole("dialog", { name: "Publier la page" }).getByRole("button", { name: /compte|Publier/ }).last().click()
    await page.waitForURL(/\/auth\/signup/)
    await voir(page, "8-inscription-invite")
    await page.getByLabel("Email").fill(email)
    await page.getByLabel("Mot de passe", { exact: true }).fill(`Comptoir-${Date.now()}`)
    await page.getByRole("button", { name: /Créer mon compte/ }).click()
    await page.waitForURL(/\/dashboard\/builder/)
    await expect.poll(() => enBase(`select p.title, p.status from pages p join profiles u on u.id = p.user_id where u.email = '${email}'`))
      .toEqual([{ title: "Chez l'Invité", status: "published" }])
    await voir(page, "9-publiee-apres-inscription")
  })

  await test.step("la carte composée avant le compte est en ligne", async () => {
    const [{ slug, n }] = await enBase(`select p.slug, (select count(*)::int from qr_codes q where q.page_id = p.id) n from pages p join profiles u on u.id = p.user_id where u.email = '${email}'`)
    expect(n).toBe(1)
    await page.goto(`/${slug}`)
    await expect(page.getByText("Mojito").first()).toBeVisible()
    await voir(page, "10-page-de-l-invite")
  })
  expect(vus, "incidents").toEqual([])
})
