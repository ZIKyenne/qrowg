// L'argent, de bout en bout : essayer, payer, obtenir ce qu'on a payé, changer de
// formule, rater un paiement, résilier, revenir. Le site, la base et le webhook sont
// les vrais ; seul Stripe est un double (stripe.mjs), qui signe ses événements.
import { test, expect, type Page } from "@playwright/test"
import { BASE } from "./environnement.mjs"
import { enBase, voir, incidents, creerUnCompte, creerLaPage, unClient, passerLeGuide, mettreEnLigne } from "./outils"

type Envoi = { type: string; statut: number; reponse: string }
const leTempsPasse = async (quoi: string, client: string): Promise<Envoi[]> => (await fetch(`${BASE}/banc/stripe/${quoi}/${client}`)).json()

test("s'abonner, changer de formule, résilier, revenir", async ({ page, browser }) => {
  const cotePatron = incidents(page)
  const email = await creerUnCompte(page, "abonne")
  const premiere = await creerLaPage(page, "Le Premier Banc")
  await page.getByRole("link", { name: "Terminer et publier" }).click()
  await passerLeGuide(page)
  await mettreEnLigne(page)

  const compte = async () => (await enBase(`select p.plan, p.stripe_customer_id as client, s.status, s.cancel_at_period_end as finit from profiles p left join subscriptions s on s.user_id = p.id where p.email = '${email}'`))[0]
  const client = await unClient(browser)
  const signature = client.getByText("Créé avec QRowg")
  const scanner = (code: string) => client.goto(`/q/${code}`)
  const choisir = async (nom: string) => {
    await page.goto("/upgrade")
    await page.getByRole("button", { name: new RegExp(`^(Choisir|Passer à) ${nom}$`) }).click()
  }

  await test.step("gratuit : la page porte la mention QRowg", async () => {
    await scanner(premiere.code)
    await expect(signature).toBeVisible()
  })

  await test.step("abandonner le paiement ne change rien", async () => {
    await choisir("Starter")
    await page.getByRole("link", { name: "Revenir" }).click()
    await expect(page.getByText(/rien n'a été prélevé/)).toBeVisible()
    expect((await compte()).plan).toBe("free")
  })

  await test.step("payer Starter : la mention disparaît", async () => {
    await choisir("Starter")
    await voir(page, "a1-caisse")
    await page.getByRole("link", { name: "Payer" }).click()
    await expect(page.getByRole("region", { name: "Votre formule est active" }).or(page.getByLabel("Votre formule est active")).first()).toContainText("Starter")
    await voir(page, "a2-actif")
    expect(await compte()).toMatchObject({ plan: "starter", status: "active", finit: false })
    await expect.poll(async () => { await scanner(premiere.code); return signature.count() }, { timeout: 75_000 }).toBe(0)
  })

  const deuxieme = await test.step("une deuxième page, permise par la formule", async () => {
    await page.goto("/dashboard/onboarding")
    const p = await creerLaPage(page, "Le Second Banc")
    await page.getByRole("link", { name: "Terminer et publier" }).click()
    await mettreEnLigne(page)
    await scanner(p.code)
    await expect(client.getByText("Notre carte", { exact: true })).toBeVisible()
    return p
  })

  await test.step("passer à Établissement", async () => {
    await choisir("Établissement")
    await page.getByRole("link", { name: "Confirmer" }).click()
    await expect(page.getByLabel("Votre formule est active")).toContainText("Établissement")
    await voir(page, "a3-change")
    expect((await compte()).plan).toBe("pro")
  })

  const facturation = async (statut: string) => {
    await page.goto("/dashboard/settings")
    await expect(page.locator(`[data-statut-facturation=${statut}]`)).toBeVisible()
  }

  await test.step("un paiement refusé se dit, et se règle", async () => {
    const { client: cus } = await compte()
    await leTempsPasse("refus", cus)
    await facturation("impaye")
    await voir(page, "a4-impaye")
    await page.goto("/dashboard")
    await expect(page.getByRole("button", { name: "Mettre à jour ma carte" })).toBeVisible()
    await scanner(deuxieme.code)
    await expect(client.getByText("Notre carte", { exact: true }), "la page reste en ligne pendant les relances").toBeVisible()
    await leTempsPasse("regle", cus)
    await facturation("actif")
  })

  await test.step("résilier : tout reste ouvert jusqu'à l'échéance", async () => {
    await page.getByRole("button", { name: "Résilier en fin de période" }).click()
    await page.getByRole("link", { name: "Confirmer" }).click()
    await expect.poll(async () => (await compte()).finit).toBe(true)
    await facturation("fin_programmee")
    await voir(page, "a5-resilie")
    expect((await compte()).plan).toBe("pro")
  })

  await test.step("à l'échéance : une page reste, l'autre est en pause", async () => {
    const envois = await leTempsPasse("fin", (await compte()).client)
    expect(envois.filter(e => e.statut !== 200), "événements refusés par le site").toEqual([])
    expect(await compte()).toMatchObject({ plan: "free", status: "canceled" })
    await expect.poll(async () => { await scanner(premiere.code); return signature.count() }, { timeout: 75_000 }).toBe(1)
    await scanner(deuxieme.code)
    await expect(client.getByText("Notre carte", { exact: true })).toHaveCount(0)
    await voir(client, "a6-pause")
    await page.goto("/dashboard/pages")
    await voir(page, "a7-mes-pages")
    await page.getByRole("button", { name: "Réactiver" }).click()
    await expect(page.getByText(/Limite de 1 QR actif atteinte/), "le refus dit pourquoi, et quoi faire").toBeVisible()
  })

  await test.step("revenir : la page en pause se rallume", async () => {
    await choisir("Starter")
    await page.getByRole("link", { name: "Payer" }).click()
    await expect(page.getByLabel("Votre formule est active")).toContainText("Starter")
    await expect.poll(async () => { await scanner(deuxieme.code); return client.getByText("Notre carte", { exact: true }).count() }).toBe(1)
    expect((await enBase(`select count(*)::int as n from subscriptions s join profiles p on p.id = s.user_id where p.email = '${email}'`))[0].n).toBe(1)
  })

  await test.step("supprimer son compte arrête la facturation", async () => {
    const { client: cus } = await compte()
    await page.goto("/dashboard/settings")
    await page.getByPlaceholder(email).fill(email)
    await page.getByRole("button", { name: "Supprimer définitivement mon compte" }).click()
    await expect(page.getByText("Votre compte est supprimé."), "et on le confirme").toBeVisible()
    await voir(page, "a8-supprime")
    await expect.poll(async () => (await enBase(`select 1 from profiles where email = '${email}'`)).length).toBe(0)
    await expect.poll(async () => (await (await fetch(`${BASE}/banc/stripe/etat/${cus}`)).json()).envois.at(-1).type).toBe("customer.subscription.deleted")
    const { abonnements, envois } = await (await fetch(`${BASE}/banc/stripe/etat/${cus}`)).json()
    expect(abonnements, "plus rien n'est facturé").toEqual(["canceled", "canceled"])
    expect(envois.filter((e: Envoi) => e.statut !== 200), "Stripe rejouerait sans fin").toEqual([])
    expect(await enBase(`select id from pages where id in ('${premiere.id}', '${deuxieme.id}')`)).toEqual([])
    await scanner(premiere.code)
    await expect(client.getByText("Notre carte", { exact: true })).toHaveCount(0)
  })

  // Deux refus attendus : le journal des tâches, réservé aux administrateurs, et la réactivation au-delà du quota.
  expect(cotePatron.filter(i => i !== "403 GET /api/cron/etat" && !/^4\d\d POST \/api\/qr-status$/.test(i)), "incidents côté commerçant").toEqual([])
})
