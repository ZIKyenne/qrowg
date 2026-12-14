import { defineConfig } from "@playwright/test"
import { BASE, SITE } from "./e2e/bancReel/environnement.mjs"

// Le parcours complet, sans rien de simulé dans le navigateur : vrai serveur Next,
// vraie base Postgres (en mémoire, migrations du dépôt rejouées). `pnpm test:parcours`.
// Les fichiers s'appellent `*.parcours.ts` : la config principale ne les prend pas.
export default defineConfig({
  testDir: "./e2e/bancReel",
  testMatch: "*.parcours.ts",
  outputDir: "./test-results/parcours",
  workers: 1,
  reporter: [["list"]],
  timeout: 240_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: SITE, browserName: "chromium", trace: "retain-on-failure", screenshot: "only-on-failure",
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
    bypassCSP: true, // `connect-src` n'autorise que *.supabase.co : la base du banc est locale
  },
  webServer: [
    { command: "node e2e/bancReel/serveur.mjs", url: `${BASE}/banc/pret`, reuseExistingServer: !process.env.CI, timeout: 120_000, stderr: "pipe" },
    { command: "node e2e/bancReel/site.mjs", url: `${SITE}/auth/login`, reuseExistingServer: !process.env.CI, timeout: 240_000, stderr: "pipe" },
  ],
})
