// Captures comparatives du Studio sur le banc d'essai (données fictives fixes).
// Usage : node scripts/captures-studio.mjs <dossier> [port]
import { chromium } from "@playwright/test"
import { mkdirSync } from "node:fs"

const dossier = process.argv[2] ?? "captures"
const port = process.argv[3] ?? "3123"
const base = `http://localhost:${port}`
mkdirSync(dossier, { recursive: true })

const LARGEURS = [320, 360, 390, 768, 1440]
const ECRANS = [
  { nom: "accueil", url: "/e2e-harness/studio" },
  { nom: "accueil-taches", url: "/e2e-harness/studio?taches=1" },
  { nom: "accueil-2pages", url: "/e2e-harness/studio?pages=2" },
  { nom: "accueil-vide", url: "/e2e-harness/studio?vide=1" },
  { nom: "creer", url: "/e2e-harness/studio", onglet: "Créer" },
  { nom: "modeles", url: "/e2e-harness/studio", onglet: "Modèles" },
  { nom: "reglages", url: "/e2e-harness/studio", onglet: "Réglages" },
  { nom: "editeur-confirmer", url: "/e2e-harness/studio/creation?cas=confirmer" },
  { nom: "editeur-pret", url: "/e2e-harness/studio/creation?cas=pret" },
  { nom: "editeur-programme", url: "/e2e-harness/studio/creation?cas=programme" },
  { nom: "editeur-alcool", url: "/e2e-harness/studio/creation?cas=alcool" },
  { nom: "editeur-perime", url: "/e2e-harness/studio/creation?cas=perime" },
  { nom: "editeur-conflit", url: "/e2e-harness/studio/creation?cas=conflit" },
  { nom: "editeur-retiree", url: "/e2e-harness/studio/creation?cas=retiree" },
  // Cahier du 11 déc. : Style d'un format non imprimé, et la saisie d'un plat.
  { nom: "editeur-pret-style", url: "/e2e-harness/studio/creation?cas=pret", onglet: "Style" },
  { nom: "editeur-alcool-style", url: "/e2e-harness/studio/creation?cas=alcool", onglet: "Style" },
  { nom: "creer-plat", url: "/e2e-harness/studio", onglet: "Créer", radio: /^Plat du jour/ },
]

const navigateur = await chromium.launch()
const rapport = []
for (const l of LARGEURS) {
  const ctx = await navigateur.newContext({ viewport: { width: l, height: l < 800 ? 780 : 900 }, deviceScaleFactor: 1, hasTouch: l < 800 })
  const page = await ctx.newPage()
  for (const e of ECRANS) {
    await page.goto(base + e.url, { waitUntil: "networkidle" })
    if (e.onglet) await page.getByRole("tab", { name: e.onglet, exact: true }).click()
    if (e.radio) await page.getByRole("radio", { name: e.radio }).first().click()
    await page.waitForTimeout(400)
    // Défilement horizontal = défaut (critère du cahier).
    const deborde = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    rapport.push({ largeur: l, ecran: e.nom, debordementPx: deborde })
    await page.screenshot({ path: `${dossier}/${e.nom}-${l}.png`, fullPage: true })
  }
  await ctx.close()
}
await navigateur.close()
console.log(JSON.stringify(rapport.filter(r => r.debordementPx > 0)))
console.log(`${rapport.length} captures dans ${dossier}`)
