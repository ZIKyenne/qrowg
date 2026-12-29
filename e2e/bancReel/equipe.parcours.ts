// L'équipe, à plusieurs comptes sur la même base : inviter, rejoindre depuis
// l'e-mail, travailler sur la page d'un autre, et ne plus rien pouvoir une fois parti.
// Les droits sont ceux de la base (RLS) : c'est elle qui est jouée ici.
import { test, expect, type Browser, type Page } from "@playwright/test"
import { BASE, SITE } from "./environnement.mjs"
import { enBase, voir, incidents, courrierDe, creerUnCompte, creerLaPage, unClient, passerLeGuide, mettreEnLigne, IPHONE } from "./outils"

const unAppareil = async (browser: Browser) =>
  (await browser.newContext({ baseURL: SITE, userAgent: IPHONE, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, bypassCSP: true })).newPage()
const lienDInvitation = async (adresse: string) => {
  await expect.poll(async () => (await courrierDe(adresse)).filter(m => m.subject.startsWith("Invitation")).length).toBeGreaterThan(0)
  const m = (await courrierDe(adresse)).filter(m => m.subject.startsWith("Invitation")).at(-1)!
  return /href="([^"]*\/dashboard\/team\/accept\?token=[^"]+)"/.exec(m.html)![1].replace(/&amp;/g, "&")
}
const inviter = async (patron: Page, adresse: string, role?: string) => {
  await patron.goto("/dashboard/team")
  await patron.getByPlaceholder("adresse@email.com").fill(adresse)
  if (role) await patron.getByLabel("Rôle de la personne invitée").selectOption({ label: role })
  await patron.getByRole("button", { name: "Inviter", exact: true }).click()
  await expect(patron.getByText("Invitation envoyée à " + adresse)).toBeVisible()
}

test("inviter, travailler à plusieurs, retirer un accès", async ({ page, browser }) => {
  const cotePatron = incidents(page)
  const emailPatron = await creerUnCompte(page, "patron")
  const { id, code } = await creerLaPage(page, "Le Banc des Amis")
  await page.getByRole("link", { name: "Terminer et publier" }).click()
  await passerLeGuide(page)
  await mettreEnLigne(page)
  const client = await unClient(browser)
  const prixDuMojito = async () => { await client.goto(`/q/${code}`); await expect(client.getByText("Mojito")).toBeVisible(); return client.locator("body").innerText() }

  await test.step("sans la formule, l'équipe se propose mais n'invite pas", async () => {
    await page.goto("/dashboard/team")
    await expect(page.getByRole("link", { name: /Passer à Multi-sites/ })).toBeVisible()
    await expect(page.getByPlaceholder("adresse@email.com")).toHaveCount(0)
    await page.goto("/upgrade")
    await page.getByRole("button", { name: "Choisir Multi-sites" }).click()
    await page.getByRole("link", { name: "Payer" }).click()
    await expect(page.getByLabel("Votre formule est active")).toContainText("Multi-sites")
  })

  const serveuse = await unAppareil(browser), coteServeuse = incidents(serveuse)
  const emailServeuse = `serveuse-${Date.now()}@banc.test`

  await test.step("une personne sans compte rejoint l'équipe depuis l'e-mail", async () => {
    await inviter(page, emailServeuse)
    await voir(page, "e1-invitee")
    await serveuse.goto(await lienDInvitation(emailServeuse))
    await expect(serveuse.getByRole("heading", { name: "Rejoindre l'équipe" })).toBeVisible()
    await voir(serveuse, "e2-porte")
    await serveuse.getByRole("link", { name: "Créer mon compte" }).click()
    await serveuse.getByLabel("E-mail").fill(emailServeuse)
    await serveuse.getByLabel("Mot de passe", { exact: true }).fill(`Comptoir-${Date.now()}`)
    await serveuse.getByRole("button", { name: /Créer mon compte/ }).click()
    await expect(serveuse.getByRole("heading", { name: "Vous avez rejoint l'équipe" }), "sans rouvrir l'e-mail").toBeVisible()
    await voir(serveuse, "e3-bienvenue")
  })

  await test.step("elle change un prix, le client le voit", async () => {
    await serveuse.getByRole("link", { name: "Voir les pages de l'équipe" }).click()
    await expect(serveuse.getByText("Le Banc des Amis").filter({ visible: true }).first()).toBeVisible()
    await voir(serveuse, "e4-accueil")
    await serveuse.goto(`/dashboard/pages/${id}/carte`)
    await serveuse.getByRole("switch", { name: /Mojito/ }).click()
    await expect.poll(async () => /épuisé/i.test(await prixDuMojito())).toBe(true)
  })

  await test.step("elle ne peut pas supprimer la page, et on le lui dit", async () => {
    await serveuse.goto("/dashboard")
    await serveuse.getByRole("button", { name: /Autres actions pour/ }).click()
    await voir(serveuse, "e5-menu")
    const supprimer = serveuse.getByRole("menuitem", { name: "Supprimer" })
    if (await supprimer.count()) {
      await supprimer.click()
      await serveuse.locator("#conf-suppr").fill("Le Banc des Amis")
      await serveuse.getByRole("button", { name: "Supprimer définitivement" }).click()
      await serveuse.waitForTimeout(1500)
      await voir(serveuse, "e6-refus")
      await expect(serveuse.getByText(/propriétaire/i).first(), "le refus dit pourquoi").toBeVisible()
    }
    expect(await enBase(`select status from pages where id = '${id}'`)).toEqual([{ status: "published" }])
    expect((await enBase(`select 1 from qr_codes where short_code = '${code}'`)).length).toBe(1)
  })

  await test.step("le lien ne sert ni deux fois, ni à quelqu'un d'autre", async () => {
    const emailAutre = `cuisinier-${Date.now()}@banc.test`
    await inviter(page, emailAutre)
    await serveuse.goto(await lienDInvitation(emailAutre))
    await expect(serveuse.getByText("Cette invitation vise une autre adresse e-mail.")).toBeVisible()
    await page.reload()
    await page.getByRole("button", { name: "Annuler", exact: true }).click()
    await expect(page.getByText("Invitation annulée")).toBeVisible()
    await serveuse.goto(await lienDInvitation(emailAutre))
    await expect(serveuse.getByText("Invitation introuvable ou expirée.")).toBeVisible()
  })

  const gerant = await unAppareil(browser)
  const emailGerant = await creerUnCompte(gerant, "gerant")

  await test.step("quelqu'un qui avait déjà son compte voit l'équipe rejointe", async () => {
    await gerant.goto("/dashboard/team")
    await expect(gerant.getByText("Aucun membre pour l'instant", { exact: false })).toBeVisible()
    await inviter(page, emailGerant, "Administrateur")
    await gerant.goto(await lienDInvitation(emailGerant))
    await expect(gerant.getByRole("heading", { name: "Vous avez rejoint l'équipe" })).toBeVisible()
    await gerant.goto("/dashboard/team")
    await expect(gerant.getByText(emailServeuse).first(), "il gère les membres de l'équipe rejointe").toBeVisible()
    await voir(gerant, "e7-gerant")
    await gerant.getByRole("button", { name: "Quitter l'équipe" }).click()
    await gerant.getByRole("dialog").or(gerant.getByRole("alertdialog")).getByRole("button", { name: "Quitter", exact: true }).click()
    await gerant.waitForURL(/\/dashboard$/)
    await expect.poll(async () => (await enBase(`select 1 from team_members m join profiles p on p.id = m.user_id where p.email = '${emailGerant}'`)).length).toBe(0)
  })

  await test.step("retirée de l'équipe, elle n'a plus accès à rien", async () => {
    await page.goto("/dashboard/team")
    await page.getByRole("button", { name: `Retirer ${emailServeuse}` }).click()
    await page.getByRole("dialog").or(page.getByRole("alertdialog")).getByRole("button", { name: "Retirer", exact: true }).click()
    await expect(page.getByText("Membre retiré")).toBeVisible()
    await serveuse.goto("/dashboard")
    await serveuse.waitForURL(/\/dashboard\/onboarding/)   // plus aucune page : on lui propose d'en créer une
    await expect(serveuse.getByText("Le Banc des Amis")).toHaveCount(0)
    await serveuse.goto(`/dashboard/pages/${id}/carte`)
    await expect(serveuse.getByRole("switch", { name: /Mojito/ })).toHaveCount(0)
    await voir(serveuse, "e8-dehors")
    await expect.poll(async () => /épuisé/i.test(await prixDuMojito()), "la page, elle, reste en ligne").toBe(true)
  })

  await test.step("la formule s'arrête : l'équipe se ferme, rien n'est effacé", async () => {
    await inviter(page, emailGerant)
    await gerant.goto(await lienDInvitation(emailGerant))
    await gerant.getByRole("link", { name: "Voir les pages de l'équipe" }).click()
    await expect(gerant.getByText("Le Banc des Amis").filter({ visible: true }).first()).toBeVisible()
    const [{ client: cus }] = await enBase(`select stripe_customer_id as client from profiles where email = '${emailPatron}'`)
    await fetch(`${BASE}/banc/stripe/fin/${cus}`)
    await gerant.goto("/dashboard/pages")
    await expect(gerant.getByText("Le Banc des Amis")).toHaveCount(0)
    await gerant.goto(`/dashboard/pages/${id}/carte`)
    await expect(gerant.getByRole("switch", { name: /Mojito/ })).toHaveCount(0)
    expect((await enBase(`select 1 from team_members m join profiles p on p.id = m.user_id where p.email = '${emailGerant}'`)).length, "il retrouvera sa place si la formule revient").toBe(1)
    await page.goto("/dashboard/team")
    await expect(page.getByRole("link", { name: /Passer à Multi-sites/ })).toBeVisible()
    await expect(page.getByText(emailGerant).first(), "le propriétaire voit toujours qui en fait partie").toBeVisible()
    await voir(page, "e9-fermee")
  })

  expect(cotePatron.filter(i => i !== "403 GET /api/cron/etat"), "incidents côté patron").toEqual([])
  // 401 : la porte, avant d'avoir un compte. 403 et 404 : le lien d'un autre, puis le lien annulé.
  expect(coteServeuse, "incidents côté serveuse").toEqual(["401 POST /api/team/accept", "403 POST /api/team/accept", "404 POST /api/team/accept"])
})
