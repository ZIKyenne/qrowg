// Le premier quart d'heure d'un restaurateur, au téléphone, sans rien de simulé
// dans le navigateur : il s'inscrit, colle sa carte, publie ; un client scanne, lit,
// touche ; le commerçant change un prix. Chaque étape est relue EN BASE, pas
// seulement à l'écran : un succès affiché ne prouve pas une écriture.
import { test, expect } from "@playwright/test"
import { CARTE, IPHONE, enBase, voir, incidents, creerUnCompte, creerLaPage, unClient, passerLeGuide, mettreEnLigne } from "./outils"

test("s'inscrire, coller sa carte, publier, être scanné, changer un prix", async ({ page, browser }) => {
  const cotePatron = incidents(page)

  await test.step("le compte", async () => {
    const email = await creerUnCompte(page)
    expect(await enBase(`select plan from profiles where email = '${email}'`)).toEqual([{ plan: "free" }])
  })

  const { id: idPage, code } = await test.step("la page, née avec sa carte", async () => {
    const nee = await creerLaPage(page, "Le Comptoir du Banc")
    await expect(page.getByText("Mojito")).toBeVisible()
    // Rien n'est en ligne : l'écran ne doit pas promettre le contraire.
    await expect(page.getByText("Vos clients le voient aussitôt")).toHaveCount(0)
    await voir(page, "1-ma-carte")
    return nee
  })

  await test.step("un scan avant la publication : le mur, pas la page", async () => {
    const avant = await page.request.get(`/q/${code}`, { maxRedirects: 0, headers: { "user-agent": IPHONE } })
    expect(avant.headers().location).toBeUndefined()
    expect(await avant.text()).toContain("Le Comptoir du Banc")
  })

  await test.step("le guide, puis la publication", async () => {
    await page.getByRole("link", { name: "Terminer et publier" }).click()
    await passerLeGuide(page)
    await expect(page.getByText("Blonde pression").or(page.getByText("Mojito")).first()).toBeVisible()
    await mettreEnLigne(page)
    await voir(page, "3-en-ligne")
    const [p] = await enBase(`select status, version_publiee is not null as figee from pages where id = '${idPage}'`)
    expect(p).toEqual({ status: "published", figee: true })
  })

  // Le client : un autre appareil, sans session.
  const client = await unClient(browser)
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
  await client.context().close()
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
    await page.getByRole("button", { name: "Publier", exact: true }).click()
    await page.getByRole("button", { name: /Créer mon compte et publier/ }).click()
    await page.waitForURL(/\/auth\/signup/)
    await voir(page, "8-inscription-invite")
    await page.getByLabel("E-mail").fill(email)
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
