import { test, expect } from "@playwright/test"

// Studio QRowg au navigateur (banc à données fictives : e2e-harness/studio).
// On ne clique aucune action serveur : on vérifie ce que le gérant LIT et l'ordre
// dans lequel on le lui propose.
const sansDefilementHorizontal = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)

// Au téléphone simulé (serveur de développement), un clic arrivé avant l'hydratation se perd :
// on rejoue le clic jusqu'à ce que l'onglet soit sélectionné.
const ouvrirOnglet = async (page: import("@playwright/test").Page, nom: string) => {
  const onglet = page.getByRole("tab", { name: nom, exact: true }).first()
  await expect(async () => {
    await onglet.click()
    await expect(onglet).toHaveAttribute("aria-selected", "true", { timeout: 1000 })
  }).toPass({ timeout: 30000 })
}

// Même chose pour le choix de page : rejoué jusqu'à ce que les annonces suivent.
const choisirLaCave = async (page: import("@playwright/test").Page) => {
  await expect(async () => {
    await page.getByLabel("Page", { exact: true }).selectOption({ label: "La Cave d'essai" })
    await expect(page.getByRole("note").filter({ hasText: "Créations de « La Cave d'essai » seulement" })).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 30000 })
}

test.describe("Studio", () => {
  test("l'accueil propose d'abord ce qui bloque, dans l'ordre des dates", async ({ page }, info) => {
    await page.goto("/e2e-harness/studio")
    await expect(page.getByRole("heading", { level: 1, name: "Studio" })).toBeVisible()
    // P2 : la semaine en une ligne.
    await expect(page.getByText(/^Cette semaine · \d+ soirées?/)).toBeVisible()
    // v893 : les dates lues sur la page se confirment EN GROUPE, avant tout le reste,
    // dans l'ordre des dates ; chacune s'ouvre dans l'éditeur sur le champ date.
    const dates = page.getByRole("group", { name: "3 dates trouvées sur votre page" })
    await expect(dates).toBeVisible()
    await expect(dates.getByRole("link")).toHaveText(["vendredi 11 décembre", "samedi 12 décembre", "samedi 19 décembre"])
    await expect(dates.getByRole("link").first()).toHaveAttribute("href", /\?ouvrir=date&depuis=afaire$/)
    await expect(dates.getByRole("button", { name: "Confirmer les 3 dates" })).toBeVisible()
    // Ce qui reste à faire ensuite : une raison courte et le geste qui la règle.
    const region = page.getByRole("region", { name: /À faire/ })
    await expect(region.getByRole("heading", { name: "À faire · 1" })).toBeVisible()
    await expect(region.getByText("Mention alcool à relire")).toBeVisible()
    // P1.1 : « Relire l'annonce » ouvre la création SUR la relecture.
    await expect(region.getByRole("link", { name: "Relire l'annonce" }).first()).toHaveAttribute("href", /\?ouvrir=alcool&depuis=afaire$/)
    // Jamais « Ouvrir la story » sur une date non confirmée ; plus de « Corriger » redondant (P1.7).
    await expect(page.getByRole("link", { name: /^Ouvrir la story/ })).toHaveCount(0)
    await expect(region.getByRole("link", { name: "Corriger" })).toHaveCount(0)
    // Les dates à confirmer passent avant « À faire », qui passe avant le calendrier.
    const ordre = await page.evaluate(() => {
      const g = document.querySelector('[role="group"]'), f = document.getElementById("a-faire"), c = [...document.querySelectorAll("h2")].find(h => h.textContent?.startsWith("Calendrier"))
      return !!(g && f && c) && !!(g.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(f.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING)
    })
    expect(ordre).toBe(true)
    // Le calendrier marque les jours à vérifier.
    await expect(page.getByRole("button", { name: "Vendredi 11 décembre : 1 élément, à vérifier" })).toBeVisible()
    expect(await sansDefilementHorizontal(page)).toBe(false)
    await page.screenshot({ path: `test-results/studio-accueil-${info.project.name}.png`, fullPage: true })
  })

  test("créer : on choisit l'annonce, la source, et l'aperçu suit ce qu'on écrit", async ({ page }) => {
    await page.goto("/e2e-harness/studio")
    await ouvrirOnglet(page, "Créer")
    await expect(page.getByRole("heading", { name: "Que voulez-vous annoncer ?" })).toBeVisible()
    // Les horaires ne s'écrivent pas à la main : seule la page les donne.
    await page.getByRole("radio", { name: /^Horaires/ }).click()
    await expect(page.getByRole("radio", { name: "J'écris moi-même" })).toHaveCount(0)
    await expect(page.getByRole("button", { name: "Préparer depuis ma page" })).toBeVisible()
    // Une soirée s'écrit aussi à la main ; l'aperçu reprend le nom tapé.
    await page.getByRole("radio", { name: /^Soirée/ }).click()
    await page.getByRole("radio", { name: "J'écris moi-même" }).click()
    await page.getByLabel("Nom de la soirée").fill("Nuit du jazz")
    await expect(page.locator("[data-element]").filter({ hasText: /Nuit\s*du\s*jazz/ }).first()).toBeVisible()
    await expect(page.getByRole("button", { name: "Créer l'annonce" })).toBeVisible()
    expect(await sansDefilementHorizontal(page)).toBe(false)
  })

  test("cahier §4 : un plat se tape d'abord, le style vient après ; changer de type ne perd rien", async ({ page }) => {
    await page.goto("/e2e-harness/studio")
    await ouvrirOnglet(page, "Créer")
    await page.getByRole("radio", { name: /^Plat du jour/ }).click()
    const nom = page.getByLabel("Nom du plat ou de la formule")
    const style = page.getByRole("button", { name: "Changer de style" })
    // Le nom du plat avant le choix du style ; les styles repliés derrière celui par défaut.
    expect(await nom.evaluate((champ, b) => !!(champ.compareDocumentPosition(b!) & Node.DOCUMENT_POSITION_FOLLOWING), await style.elementHandle())).toBe(true)
    await expect(page.getByRole("radiogroup", { name: "Style", exact: true })).toHaveCount(0)
    await expect(page.getByText(/^Style :/)).toBeVisible()
    await nom.fill("Blanquette de veau")
    // Un détour par un autre type, puis retour : la saisie est là.
    await page.getByRole("radio", { name: /^Cocktail/ }).click()
    await expect(page.getByLabel("Nom du plat ou de la formule")).toHaveCount(0)
    await page.getByRole("radio", { name: /^Plat du jour/ }).click()
    await expect(page.getByLabel("Nom du plat ou de la formule")).toHaveValue("Blanquette de veau")
    await style.click()
    await expect(page.getByRole("button", { name: "Fermer les styles" })).toHaveAttribute("aria-expanded", "true")
    await expect(page.getByRole("radiogroup", { name: "Style", exact: true })).toBeVisible()
    await expect(page.getByLabel("Nom du plat ou de la formule")).toHaveValue("Blanquette de veau")
    // Plus de pastilles 1 et 2 devant les sections.
    await expect(page.getByRole("heading", { name: "Que voulez-vous annoncer ?" })).toHaveText("Que voulez-vous annoncer ?")
    expect(await sansDefilementHorizontal(page)).toBe(false)
  })

  test("sans création : rien d'inventé, on propose de créer", async ({ page }) => {
    await page.goto("/e2e-harness/studio?vide=1")
    await expect(page.getByText("À faire ·")).toHaveCount(0)
    await expect(page.getByRole("tab", { name: "Créer" })).toBeVisible()
  })

  test("les onglets s'ouvrent sans défilement horizontal", async ({ page }) => {
    await page.goto("/e2e-harness/studio")
    for (const nom of ["Créer", "Styles", "Réglages"]) {
      await ouvrirOnglet(page, nom)
      expect(await sansDefilementHorizontal(page), nom).toBe(false)
    }
  })

  test("démonstration : on essaie Créer sur un commerce fictif, sans rien enregistrer", async ({ page }) => {
    await page.goto("/e2e-harness/studio?demo=1")
    // La démonstration s'ouvre sur Créer (onglets : Créer, Styles).
    await expect(page.getByRole("tab", { name: "Créer" })).toHaveAttribute("aria-selected", "true")
    await page.getByLabel("Nom de la soirée").fill("Nuit du jazz")
    await expect(page.locator("[data-element]").filter({ hasText: /Nuit\s*du\s*jazz/ }).first()).toBeVisible()
    await expect(page.getByRole("button", { name: "Créer l'annonce" })).toHaveCount(0)
    await expect(page.getByRole("link", { name: "Enregistrer et publier : formule Multi-sites" })).toHaveAttribute("href", "/upgrade?reason=studio")
    // Horaires : lus sur la page, jamais un formulaire à la main.
    await page.getByRole("radio", { name: /^Horaires/ }).click()
    await expect(page.getByLabel("Nom de la soirée")).toHaveCount(0)
    expect(await sansDefilementHorizontal(page)).toBe(false)
  })

  test("éditeur : une date lue bloque la publication ET le téléchargement, pas l'aperçu (P0.1)", async ({ page }, info) => {
    await page.goto("/e2e-harness/studio/creation?cas=confirmer")
    await expect(page.getByRole("heading", { name: "Avant de publier" })).toBeVisible()
    // Tant que la date n'est pas vérifiée, aucun format ne se marque publié : chacun propose le geste qui débloque.
    await expect(page.getByRole("button", { name: "Marquer comme publié" })).toHaveCount(0)
    // Aucun fichier ne sort tant que la date n'est pas confirmée : pas de lien, pas de .zip ; à la place
    // de « Télécharger », le geste qui débloque (cahier du 11 déc., §1).
    await expect(page.getByRole("link", { name: /Télécharger/ })).toHaveCount(0)
    await expect(page.getByRole("button", { name: /^Télécharger$/ })).toHaveCount(0)
    const verifier = page.getByRole("status").filter({ hasText: "Les fichiers s'ouvrent après cette vérification." }).getByRole("button", { name: "Vérifier la date" })
    await expect(verifier).toBeVisible()
    // Plus de « Réglez d'abord… en haut » : le bouton mène au point, focus sur la confirmation.
    await expect(page.getByText(/Réglez d.abord/)).toHaveCount(0)
    // Rejoué tant que la page n'est pas hydratée (téléphone simulé, serveur de développement).
    await expect(async () => {
      await verifier.click()
      await expect(page.getByRole("button", { name: /^Confirmer le / })).toBeFocused({ timeout: 1000 })
    }).toPass({ timeout: 30000 })
    expect(await sansDefilementHorizontal(page)).toBe(false)
    await page.screenshot({ path: `test-results/studio-editeur-${info.project.name}.png`, fullPage: true })
  })

  test("éditeur : « Avant de publier » replié dit ce qui reste, « Corriger » mène au champ date", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=confirmer")
    const volet = page.locator("details").filter({ has: page.getByRole("heading", { name: "Avant de publier" }) })
    await expect(volet).toContainText("confirmer la date")
    await expect(volet.getByRole("button", { name: /^Confirmer le / })).toBeHidden()
    await volet.locator("summary").click()
    await volet.getByRole("button", { name: "Corriger" }).click()
    await expect(page.getByRole("tab", { name: "Texte" })).toHaveAttribute("aria-selected", "true")
    await expect(page.locator('input[type="date"]:focus')).toHaveCount(1)
    // Les bandes recouvertes par Instagram se montrent à la demande.
    await ouvrirOnglet(page, "Story")
    await page.getByRole("button", { name: /^(Où Instagram cache|Zones cachées par Instagram)/ }).click()
    await expect(page.getByText("Barre de réponse")).toBeVisible()
  })

  test("UX §3 : au retour, l'onglet et la page choisie sont retrouvés", async ({ page }) => {
    await page.goto("/e2e-harness/studio?pages=2")
    await choisirLaCave(page)
    await ouvrirOnglet(page, "Styles")
    await page.reload()
    await expect(page.getByRole("tab", { name: "Styles" })).toHaveAttribute("aria-selected", "true")
    await expect(page.getByLabel("Page", { exact: true })).toHaveValue(/.+/)
    expect(await page.getByLabel("Page", { exact: true }).evaluate((x: HTMLSelectElement) => x.options[x.selectedIndex].text)).toBe("La Cave d'essai")
  })

  test("UX §3 : un lien ?page= posé après une publication l'emporte sur la page et l'onglet retenus", async ({ page }) => {
    await page.goto("/e2e-harness/studio?pages=2")
    const choix = page.getByLabel("Page", { exact: true })
    await expect(async () => {
      await choix.selectOption({ label: "La Cave d'essai" })
      await ouvrirOnglet(page, "Styles")
      expect(await page.evaluate(() => sessionStorage.getItem("studio:onglet"))).toBe("modeles")
    }).toPass()
    // Le gérant publie « Le Comptoir d'essai » et suit le lien du Studio.
    await page.goto("/e2e-harness/studio?pages=2&page=page-essai")
    await expect(page.getByRole("tab", { name: "Annonces" })).toHaveAttribute("aria-selected", "true")
    await expect.poll(() => choix.evaluate((x: HTMLSelectElement) => x.options[x.selectedIndex].text)).toBe("Le Comptoir d'essai")
    // Et c'est désormais ce qui est retenu.
    await page.reload()
    await expect.poll(() => choix.evaluate((x: HTMLSelectElement) => x.options[x.selectedIndex].text)).toBe("Le Comptoir d'essai")
  })

  test("deux commerces publiés : listés tous les deux, les aperçus suivent celui choisi", async ({ page }) => {
    await page.goto("/e2e-harness/studio?pages=2")
    await ouvrirOnglet(page, "Réglages")
    await expect(page.getByRole("heading", { name: "Vos pages (2)" })).toBeVisible()
    await expect(page.getByRole("region", { name: "Vos pages (2)" }).getByText("La Cave d'essai", { exact: true })).toBeVisible()
    await page.getByLabel("Page", { exact: true }).selectOption({ label: "La Cave d'essai" })
    expect(await sansDefilementHorizontal(page)).toBe(false)
  })

  test("cahier §5 : le choix « Page » trie aussi les annonces, et dit où sont les autres", async ({ page }) => {
    await page.goto("/e2e-harness/studio?pages=2")
    const choix = page.getByLabel("Page", { exact: true })
    await expect(page.getByText("3 dates trouvées sur votre page")).toBeVisible()
    await choisirLaCave(page)
    // Les annonces du Comptoir ne se lisent plus sous le nom de la Cave ; elles sont nommées, à un geste.
    await expect(page.getByText("3 dates trouvées sur votre page")).toHaveCount(0)
    const note = page.getByRole("note").filter({ hasText: "Créations de « La Cave d'essai » seulement" })
    await expect(note).toBeVisible()
    await note.getByRole("button", { name: /^Le Comptoir d'essai · \d+$/ }).click()
    await expect.poll(() => choix.evaluate((x: HTMLSelectElement) => x.options[x.selectedIndex].text)).toBe("Le Comptoir d'essai")
    await expect(page.getByText("3 dates trouvées sur votre page")).toBeVisible()
    expect(await sansDefilementHorizontal(page)).toBe(false)
  })

  test("P1.1 : ?ouvrir=date ouvre « Avant de publier » et met le focus sur la confirmation", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=confirmer&ouvrir=date")
    const bouton = page.getByRole("button", { name: /^Confirmer le / })
    await expect(bouton).toBeVisible()
    await expect(bouton).toBeFocused()
  })

  test("P1.1 : ?ouvrir=format:rappel montre le rappel dans l'aperçu", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=pret&ouvrir=format%3Arappel")
    // Lexique : le format « rappel » se nomme « Story du jour J ».
    await expect(page.getByRole("tab", { name: "Story du jour J" })).toHaveAttribute("aria-selected", "true")
  })

  test("mesure : arrivé par « À faire », les téléchargements le disent ; sinon non", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=pret&depuis=afaire")
    await expect(page.locator('a[href*="/api/studio/"]').first()).toHaveAttribute("href", /depuis=afaire/)
    await page.goto("/e2e-harness/studio/creation?cas=pret")
    await expect(page.locator('a[href*="/api/studio/"]').first()).not.toHaveAttribute("href", /depuis=/)
  })

  test("UX §4 : une seule action dorée dans Publier, sur le support actif ; les gestes groupés à part", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=pret")
    const panneau = page.locator("[data-panneau-studio]")
    await expect(panneau.locator(".da-btn-primary")).toHaveCount(1)
    // Le support actif (la story) porte l'action dorée.
    await expect(panneau.locator('[data-cible="format:story"] .da-btn-primary')).toHaveCount(1)
    // Changer de format déplace l'action dorée (re-cliquer tant que la page s'hydrate).
    await expect(async () => {
      await ouvrirOnglet(page, "Post")
      await expect(panneau.locator('[data-cible="format:post"] .da-btn-primary')).toHaveCount(1, { timeout: 1000 })
    }).toPass()
    await expect(panneau.locator(".da-btn-primary")).toHaveCount(1)
    await expect(page.getByRole("group", { name: "Tous les fichiers" })).toBeVisible()
  })

  test("UX §4 : « Agrandir l'aperçu » montre le visuel entier et rend le focus à la fermeture", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=pret")
    const bouton = page.getByRole("button", { name: "Agrandir l'aperçu" })
    const fenetre = page.getByRole("dialog")
    // Ne reclique que si la fenêtre n'est pas déjà ouverte (serveur froid : elle peut tarder plus d'une seconde).
    await expect(async () => { if (!(await fenetre.isVisible())) await bouton.click(); await expect(fenetre).toBeVisible({ timeout: 1000 }) }).toPass()
    await fenetre.getByRole("button", { name: "Fermer", exact: true }).click()
    await expect(fenetre).toBeHidden()
    await expect(bouton).toBeFocused()
    expect(await sansDefilementHorizontal(page)).toBe(false)
  })

  test("UX §4 : sur téléphone, le premier geste de publication est dans le premier écran", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "disposition téléphone")
    await page.goto("/e2e-harness/studio/creation?cas=pret")
    // Le premier geste de publication : « Tout télécharger » (groupé, en tête depuis v837) s'il existe, sinon l'action dorée du format.
    const geste = page.locator('[data-panneau-studio] [aria-labelledby="tous-les-fichiers"] a, [data-panneau-studio] .da-btn-primary').first()
    // Mesuré une fois la page hydratée (le rendu serveur ne connaît pas l'écran).
    await expect.poll(async () => { const b = await geste.boundingBox(); return b ? b.y + b.height : Infinity }).toBeLessThanOrEqual(page.viewportSize()!.height)
  })

  test("UX §5 Créer : deux familles ; sur téléphone, le formulaire avant l'aperçu", async ({ page }, info) => {
    await page.goto("/e2e-harness/studio")
    await ouvrirOnglet(page, "Créer")
    const types = page.getByRole("radiogroup", { name: "Annonce" })
    await expect(types.getByText(/^Préparées depuis votre page/)).toBeVisible()
    await expect(types.getByText(/^À écrire vous-même/)).toBeVisible()
    await expect(page.getByRole("heading", { name: /^Qui remplit \? · Soirée/ })).toBeVisible()
    if (info.project.name === "mobile") {
      await expect(page.getByRole("button", { name: "Voir l'aperçu" })).toBeVisible()
      const ordre = await page.evaluate(() => {
        const etape = [...document.querySelectorAll("h2")].find(h => h.textContent?.includes("Qui remplit"))!
        return !!(etape.compareDocumentPosition(document.getElementById("apercu-creer")!) & Node.DOCUMENT_POSITION_FOLLOWING)
      })
      expect(ordre).toBe(true)
    }
    expect(await sansDefilementHorizontal(page)).toBe(false)
  })

  test("UX §5 Modèles : le filtre survit ; sur téléphone, un format à la fois dans le détail", async ({ page }, info) => {
    await page.goto("/e2e-harness/studio")
    await ouvrirOnglet(page, "Styles")
    await page.getByRole("radio", { name: /^Festif/ }).click()
    await ouvrirOnglet(page, "Annonces")
    await ouvrirOnglet(page, "Styles")
    await expect(page.getByRole("radio", { name: /^Festif/ })).toBeChecked()
    if (info.project.name === "mobile") {
      await page.getByRole("button", { name: /^Voir le style / }).first().click()
      const detail = page.getByRole("dialog")
      await expect(detail.getByRole("group", { name: "Format" })).toBeVisible()
      await expect(detail.getByRole("button", { name: "Post", exact: true })).toBeVisible()
    }
  })

  test("UX §5 Réglages : un résumé par annonce sur téléphone, un tableau sur bureau ; la barre n'apparaît qu'en cas de modification", async ({ page }, info) => {
    await page.goto("/e2e-harness/studio")
    await ouvrirOnglet(page, "Réglages")
    await expect(page.getByRole("heading", { name: "Style par défaut" })).toBeVisible()
    await expect(page.getByText("Modifications non enregistrées")).toHaveCount(0)
    if (info.project.name === "mobile") {
      // Cahier §5 : la ligne se reconnaît comme dépliable (chevron) et se touche entière (≥ 44 px).
      const soiree = page.locator("summary").filter({ hasText: /^Soirée/ })
      await expect(soiree).toContainText("formats")
      await expect(soiree.locator(".studio-depliable__chevron")).toBeVisible()
      expect((await soiree.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await soiree.click()
      await expect(soiree.locator("xpath=..")).toHaveAttribute("open", "")
      await page.getByLabel("Quand vous publiez · Soirée").selectOption({ label: "Préparer sur demande" })
    } else {
      await expect(page.getByRole("columnheader", { name: "Formats préparés" })).toBeVisible()
      await page.getByLabel("Quand vous publiez · Soirée").selectOption({ label: "Préparer sur demande" })
    }
    expect(await sansDefilementHorizontal(page)).toBe(false)
  })

  test("P2.2 : « Prévoir pour… » propose un jour entre aujourd'hui et la soirée", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=pret")
    await page.getByRole("button", { name: "Choisir le jour de publication…" }).click()
    const jour = page.getByLabel("Prévoir pour le")
    await expect(jour).toBeVisible()
    await expect(jour).toHaveAttribute("max", /^\d{4}-\d{2}-\d{2}$/)
    expect(await jour.inputValue()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    await page.getByRole("group", { name: "Prévoir la story d'annonce" }).getByRole("button", { name: "Annuler" }).click()
    await expect(jour).toHaveCount(0)
  })

  // UX §6.2 : chaque état de l'éditeur dit son geste, et « À faire » y mène directement (?ouvrir=…).
  test("UX §6.2 relecture alcool : les fichiers restent fermés, on regarde les visuels avant de dire « relu »", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=alcool&ouvrir=alcool")
    const relu = page.getByRole("button", { name: "J'ai relu la version 1" })
    await expect(relu).toBeVisible()
    // Le focus va à « Voir les visuels » : regarder d'abord, et regarder ne vaut pas relecture.
    const voir = page.getByRole("button", { name: "Voir les visuels" })
    await expect(voir).toBeFocused()
    await voir.click()
    const fenetre = page.getByRole("dialog")
    // La visionneuse commune : titrée par le format affiché.
    await expect(fenetre.getByRole("heading", { name: "Story" })).toBeVisible()
    const formats = fenetre.getByRole("group", { name: "Visuel affiché" })
    await formats.getByRole("button", { name: "Post", exact: true }).click()
    await expect(formats.getByRole("button", { name: "Post", exact: true })).toHaveAttribute("aria-pressed", "true")
    await page.keyboard.press("Escape")
    await expect(relu).toBeEnabled()
    await expect(page.getByRole("status").filter({ hasText: "Les fichiers s'ouvrent après cette vérification." }).getByRole("button", { name: "Relire la version 1" })).toBeVisible()
    await expect(page.locator("a, button").filter({ hasText: /^Télécharger$/ }).and(page.locator(":not([disabled])"))).toHaveCount(0)
  })

  test("UX §6.2 version devenue ancienne : le changement d'abord, puis la déclaration de la nouvelle version", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=perime&ouvrir=format:story")
    await expect(page.getByText("Publié · ancienne version")).toBeVisible()
    await expect(page.getByText("Date changée : sam. 12 déc. → dim. 13 déc.")).toBeVisible()
    await expect(page.getByRole("button", { name: "J'ai publié la nouvelle version" })).toBeVisible()
  })

  test("UX §6.2 conflit : deux choix nommés, le focus sur le premier, la publication attend", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=conflit&ouvrir=conflit")
    await expect(page.getByRole("button", { name: "Garder le texte de la page" })).toBeFocused()
    await expect(page.getByRole("button", { name: "Garder ma correction" })).toBeVisible()
    await expect(page.getByRole("status").filter({ hasText: "Les fichiers s'ouvrent après cette vérification." }).getByRole("button", { name: "Choisir quel texte garder" })).toBeVisible()
  })

  test("UX §6.2 annonce retirée : on dit ce qui reste à retirer et on propose d'annoncer", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=retiree&ouvrir=retrait")
    await expect(page.getByText("Cette soirée n'est plus sur votre page.")).toBeVisible()
    await expect(page.getByRole("button", { name: "Annoncer l'annulation" })).toBeFocused()
    await expect(page.getByText("Les visuels déjà diffusés restent à retirer.")).toBeVisible()
    // Le support diffusé est désigné ; plus rien ne se prépare pour une soirée qui n'est plus annoncée.
    await expect(page.getByText("Publié · à retirer")).toBeVisible()
    await expect(page.getByRole("button", { name: /^Préparer/ })).toHaveCount(0)
  })

  test("UX §6.3 clavier : Échap ferme l'aperçu agrandi et rend le focus au bouton", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=pret")
    const agrandir = page.getByRole("button", { name: "Agrandir l'aperçu" })
    // Au clavier seul ; répété tant que la page n'est pas hydratée.
    await expect(async () => { if (!(await page.getByRole("dialog").isVisible())) { await agrandir.focus(); await page.keyboard.press("Enter") } await expect(page.getByRole("dialog")).toBeVisible({ timeout: 1000 }) }).toPass()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await expect(agrandir).toBeFocused()
  })

  test("éditeur : les fichiers en échec se relancent d'un geste", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=programme")
    await expect(page.getByRole("button", { name: /Réessayer les 2 fichiers en échec/ })).toBeVisible()
  })

  test("éditeur : une annonce prête se publie", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=pret")
    await expect(page.getByRole("button", { name: "Marquer comme publié" }).first()).toBeEnabled()
    await expect(page.getByRole("heading", { name: "Avant de publier" })).toHaveCount(0)
    // L'affiche A4 et les autres formats sont facultatifs : rangés à part, ils ne bloquent rien.
    await expect(page.getByText(/Autres formats · .*Affiche \(facultatif\)/)).toBeVisible()
    // Le rappel du jour J s'ajoute à l'agenda : un fichier .ics, fait dans le navigateur.
    const [ics] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Me le rappeler" }).click()])
    expect(ics.suggestedFilename()).toBe("rappel-2026-12-12.ics")
  })

  test("après une publication : chaque préparation dit où elle en est et quoi faire", async ({ page }) => {
    await page.goto("/e2e-harness/studio?taches=1")
    await expect(page.getByRole("heading", { name: "Votre page a changé" })).toBeVisible()
    // Ce qui se règle d'un geste passe devant le suivi d'arrière-plan ; un seul bouton doré pour les préparations.
    const ordre = await page.evaluate(() => [...document.querySelectorAll("#a-faire, #apres-publication")].map(x => x.id))
    expect(ordre).toEqual(["a-faire", "apres-publication"])
    await expect(page.getByText("rien ne se fait sans votre accord", { exact: false })).toBeVisible()
    await expect(page.getByText("Les visuels n'ont pas pu être préparés", { exact: false })).toBeVisible()
    await expect(page.getByRole("button", { name: "Actualiser" })).toHaveCount(0)
    expect(await sansDefilementHorizontal(page)).toBe(false)
  })
})

test.describe("Studio : le lendemain d'une soirée", () => {
  test("une soirée passée quitte « À faire » pour le tiroir des passées", async ({ page }) => {
    await page.goto("/e2e-harness/studio?jour=2026-12-12")
    // Cocktails (11/12) est passée ; années 80/90 (12/12) se tient aujourd'hui.
    // Elle ne se confirme plus : il reste deux dates à vérifier, sans elle.
    const dates = page.getByRole("group", { name: "2 dates trouvées sur votre page" })
    await expect(dates).toBeVisible()
    await expect(dates).not.toContainText("Cocktails hivernaux")
    const tiroir = page.locator("details", { hasText: "Passées" })
    await expect(tiroir.locator("summary")).toContainText("· 1")
    await tiroir.locator("summary").click()
    await expect(tiroir.getByText("Passée", { exact: true })).toBeVisible()
  })

  test("l'éditeur d'une soirée passée : rien à publier ni à confirmer ; jamais validée, ses fichiers restent fermés", async ({ page }) => {
    await page.goto("/e2e-harness/studio/creation?cas=confirmer&jour=2026-12-12")
    await expect(page.getByText(/Cette soirée est passée/)).toBeVisible()
    await expect(page.getByRole("heading", { name: "Avant de publier" })).toHaveCount(0)
    await expect(page.getByRole("button", { name: "Marquer comme publié" })).toHaveCount(0)
    // P0.1 : la date n'a jamais été confirmée — le serveur refuse le fichier, l'écran le dit.
    await expect(page.getByText(/jamais été validés/)).toBeVisible()
    await expect(page.getByRole("link", { name: /Télécharger/ })).toHaveCount(0)
  })
})
