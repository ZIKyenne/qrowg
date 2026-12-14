// La semaine d'un restaurateur dont la page est en ligne : un produit épuisé,
// l'ardoise, un texte changé, un message reçu, le QR en pause, la page supprimée.
// À chaque geste, deux questions : le client le voit-il ? est-ce en base ?
import { test, expect } from "@playwright/test"
import { enBase, voir, incidents, creerUnCompte, creerLaPage, unClient, passerLeGuide, mettreEnLigne } from "./outils"

test("la semaine d'un restaurateur", async ({ page, browser }) => {
  const cotePatron = incidents(page)
  await creerUnCompte(page, "semaine")
  const { id, code } = await creerLaPage(page, "La Table du Banc")
  await page.getByRole("link", { name: "Terminer et publier" }).click()
  await passerLeGuide(page)
  await mettreEnLigne(page)

  const client = await unClient(browser)
  const coteClient = incidents(client)
  const chezLeClient = async () => { await client.goto(`/q/${code}`); await expect(client.getByText("Notre carte", { exact: true })).toBeVisible() }

  await test.step("plus de mojito ce soir", async () => {
    await page.goto(`/dashboard/pages/${id}/carte`)
    await page.getByRole("switch", { name: /Mojito/ }).click()
    await expect.poll(async () => { await chezLeClient(); return client.getByText(/épuisé/i).count() }).toBe(1)
    await voir(client, "q1-epuise")
  })

  await test.step("l'ardoise du jour", async () => {
    const ardoise = page.getByRole("region", { name: "L'ardoise du jour" })
    await ardoise.getByRole("button", { name: "Écrire l'ardoise du jour" }).click()
    const form = page.getByRole("form", { name: "Écrire l'ardoise du jour" })
    await form.getByLabel("Plat 1", { exact: true }).fill("Blanquette de veau")
    await form.getByLabel("Prix").first().fill("14")
    await form.getByRole("button", { name: "Mettre en ligne" }).click()
    await expect(ardoise.getByRole("status")).toContainText("En ligne aujourd'hui")
    await chezLeClient()
    await expect(client.getByText("Blanquette de veau")).toBeVisible()
    await voir(client, "q2-ardoise")
  })

  // La barre du haut ouvre la feuille, la feuille publie.
  const mettreAJour = async () => {
    await page.getByRole("button", { name: "Publier", exact: true }).click()
    const feuille = page.getByRole("dialog")
    await expect(feuille.getByText("Blanquette de veau"), "son plat n'est pas un exemple").toHaveCount(0)
    await feuille.getByRole("button", { name: "Mettre à jour la page" }).click()
    await expect(feuille.getByText(/Page à jour/)).toBeVisible()
    await voir(page, "q3-mise-a-jour")
  }

  await test.step("un nom changé dans l'éditeur attend d'être publié", async () => {
    await page.goto(`/dashboard/builder/${id}`)
    await page.getByText("La Table du Banc", { exact: true }).last().click()
    await page.getByLabel("Accroche").fill("Ouvert tout l'hiver")
    await expect(page.getByRole("button", { name: "Publier", exact: true })).toBeVisible()
    await voir(page, "q3-barre")
    const nom = await page.getByLabel("Nom de la page").boundingBox()
    expect(nom!.x, "le nom de la page reste à l'écran").toBeGreaterThanOrEqual(0)
    expect(nom!.width, "et se lit").toBeGreaterThan(45)
    await chezLeClient()
    await expect(client.getByText("Ouvert tout l'hiver"), "le brouillon ne part pas tout seul").toHaveCount(0)
    await mettreAJour()
    await expect.poll(async () => { await chezLeClient(); return client.getByText("Ouvert tout l'hiver").count() }).toBe(1)
    // Le geste du soir n'a pas été défait par la mise à jour.
    await expect(client.getByText(/épuisé/i)).toHaveCount(1)
    await expect(client.getByText("Blanquette de veau")).toBeVisible()
  })

  await test.step("des horaires et un formulaire ajoutés", async () => {
    await page.goto(`/dashboard/builder/${id}`)
    await page.getByText("Saisissez vos horaires").click()
    await page.getByLabel("Lundi — Vendredi").fill("9h - 23h")
    await page.getByLabel("Samedi").fill("9h - 23h")
    await page.getByLabel("Dimanche").fill("9h - 23h")
    await voir(page, "q4-horaires")
    await page.getByRole("button", { name: "Blocs", exact: true }).click()
    await page.getByPlaceholder(/cherch/i).filter({ visible: true }).first().fill("contact")
    await voir(page, "q4-blocs")
    // Le bouton de repli recouvrait cette croix : elle doit se laisser toucher.
    await page.getByRole("button", { name: "Effacer", exact: true }).click({ trial: true })
    await page.getByText("Formulaire contact", { exact: true }).filter({ visible: true }).first().click()
    await voir(page, "q5-formulaire")
    await mettreAJour()
    await chezLeClient()
    await expect(client.getByText("Contactez-moi")).toBeVisible()
  })

  await test.step("un client écrit, le commerçant lit", async () => {
    await client.getByLabel("Nom", { exact: false }).first().fill("Camille Test")
    await client.getByLabel(/mail/i).first().fill("camille@banc.test")
    await client.getByLabel(/message/i).first().fill("Une table pour six samedi ?")
    await client.getByRole("button", { name: "Envoyer" }).click()
    await expect.poll(async () => (await enBase(`select message from leads where page_id = '${id}'`)).length).toBe(1)
    await voir(client, "q6-envoye")
    await page.goto("/dashboard/leads")
    await expect(page.getByText("Une table pour six samedi ?").filter({ visible: true }), "le message se lit une fois").toHaveCount(1)
    await voir(page, "q7-messages")
  })

  await test.step("fermé aujourd'hui, puis rouvert", async () => {
    await page.goto(`/dashboard/pages/${id}/carte`)
    await page.getByRole("button", { name: "Fermé aujourd'hui" }).click()
    await expect(page.locator("[data-fermeture-etat=pendant]")).toBeVisible()
    await chezLeClient()
    const bandeau = client.locator("[data-bandeau-fermeture]")
    await expect(bandeau).toHaveCount(1)
    await expect(bandeau, "visible sans faire défiler").toBeInViewport()
    await expect(bandeau).toContainText(/^Fermé · réouverture le /)
    await voir(client, "q8-ferme")
    await page.getByRole("button", { name: "Rouvrir maintenant" }).click()
    await expect(page.locator("[data-fermeture-etat=aucune]")).toBeVisible()
    await chezLeClient()
    await expect(bandeau).toHaveCount(0)
  })

  await test.step("le QR en pause, puis réactivé", async () => {
    await page.goto("/dashboard/pages")
    await page.getByRole("button", { name: /^Plus/ }).first().click()
    await page.getByRole("button", { name: "Mettre en pause" }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Mettre en pause" }).click()
    await expect.poll(async () => (await enBase(`select status from qr_codes where short_code = '${code}'`))[0].status).toBe("paused")
    await client.goto(`/q/${code}`)
    await expect(client.getByText(/en pause/i).first()).toBeVisible()
    await voir(client, "q9-pause")
    await page.getByRole("button", { name: "Réactiver" }).click()
    await expect.poll(async () => (await enBase(`select status from qr_codes where short_code = '${code}'`))[0].status).toBe("active")
    await chezLeClient()
  })

  await test.step("la page supprimée, après avoir écrit son nom", async () => {
    await page.goto("/dashboard")
    await page.getByRole("button", { name: /Autres actions pour/ }).click()
    await page.getByRole("menuitem", { name: "Supprimer" }).click()
    const avis = page.getByRole("dialog", { name: /Supprimer cette page/ })
    await expect(avis.getByRole("button", { name: "Supprimer définitivement" })).toBeDisabled()
    await avis.locator("#conf-suppr").fill("La Table du Banc")
    await voir(page, "q10-suppression")
    await avis.getByRole("button", { name: "Supprimer définitivement" }).click()
    await expect.poll(async () => (await enBase(`select id from pages where id = '${id}'`)).length).toBe(0)
    await client.goto(`/q/${code}`)
    await expect(client.getByText("Notre carte", { exact: true })).toHaveCount(0)
    await voir(client, "q11-supprimee")
  })

  expect(cotePatron, "incidents côté commerçant").toEqual([])
  // Les deux seuls refus attendus : le QR en pause, puis la page supprimée.
  expect(coteClient, "incidents côté client").toEqual([`503 GET /q/${code}`, `404 GET /q/${code}`])
})
