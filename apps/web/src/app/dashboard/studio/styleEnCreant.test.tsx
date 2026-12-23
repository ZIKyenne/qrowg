// @vitest-environment jsdom
//
// F5 (v721) — CHOISIR LE STYLE EN CRÉANT : six styles conseillés visibles sous l'annonce, derrière un drapeau.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const nav = vi.hoisted(() => ({ params: new URLSearchParams(), routeur: { refresh: vi.fn(), push: vi.fn(), replace: vi.fn() } }))
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => nav.routeur, useSearchParams: () => nav.params, usePathname: () => "/dashboard/studio" }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => new Proxy({}, { get: (_c, k) => (k === "then" ? undefined : vi.fn()) }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => {
  const rien = () => vi.fn(async () => ({ ok: false as const, phrase: "banc" }))
  return { confirmerProposition: rien(), creerManuellement: rien(), preparerDepuisLaPage: rien(), soireesDeMaPage: vi.fn(async () => ({ ok: true as const, soirees: [] })), envoyerLeRecap: rien(), renvoyerConfirmation: rien(), enregistrerPreferences: rien(), delierInstagram: rien() }
})

import { StudioAccueil } from "./StudioAccueil"
import { premiersConseilles } from "./GalerieDesStyles"
import { ToastProvider } from "@/components/Toast"
import { CREATIONS, IDENTITE, JOUR_DU_BANC, PAGES, PREFERENCES, TACHES_EXEMPLE } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
const attendre = async () => { for (let i = 0; i < 6; i++) await act(async () => { await new Promise(r => setTimeout(r, 0)) }) }
beforeEach(() => {
  // Un téléphone : toutes les requêtes « max-width » répondent oui.
  window.matchMedia = ((q: string) => ({ matches: q.includes("max-width"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  Element.prototype.scrollIntoView = () => {}
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks(); nav.params = new URLSearchParams() })

const rendre = async (styleEnCreant: boolean) => {
  nav.params = new URLSearchParams("onglet=creer")
  await act(async () => {
    racine.render(<ToastProvider><StudioAccueil styleEnCreant={styleEnCreant} creations={CREATIONS} taches={TACHES_EXEMPLE} preferences={PREFERENCES} pages={PAGES} aujourdhui={JOUR_DU_BANC} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={[{ id: PAGES[0].id, titre: PAGES[0].titre, identite: IDENTITE }]} /></ToastProvider>)
  })
  await attendre()
  // « Plat du jour » s'écrit à la main : le formulaire et son style sont là.
  await act(async () => { hote.querySelector<HTMLButtonElement>('[role="radiogroup"][aria-label="Annonce"] [data-choix-id="plat"]')!.click() })
  await attendre()
}

describe("F5 — le style se choisit en créant", () => {
  it("premiersConseilles garde l'ordre et y laisse le style en cours", () => {
    const l = ["a", "b", "c", "d", "e", "f", "g", "h"].map(id => ({ id }))
    expect(premiersConseilles(l, "b", 6).map(m => m.id)).toEqual(["a", "b", "c", "d", "e", "f"])
    expect(premiersConseilles(l, "h", 6).map(m => m.id)).toEqual(["a", "b", "c", "d", "e", "h"])
    expect(premiersConseilles(l, "inconnu", 3).map(m => m.id)).toEqual(["a", "b", "c"])
  })

  it("drapeau allumé : six vignettes conseillées, un toucher change le style", async () => {
    await rendre(true)
    const rangee = hote.querySelector("[data-styles-conseilles]")
    expect(rangee).not.toBeNull()
    const choix = [...rangee!.querySelectorAll<HTMLButtonElement>('[role="radio"]')]
    expect(choix.length).toBe(6)
    expect(choix.filter(b => b.getAttribute("aria-checked") === "true")).toHaveLength(1)
    const autre = choix.find(b => b.getAttribute("aria-checked") !== "true")!
    await act(async () => { autre.click() })
    expect(autre.getAttribute("aria-checked")).toBe("true")
    expect(hote.textContent).toContain("Tous les styles")
  })

  it("drapeau éteint : rien ne change", async () => {
    await rendre(false)
    expect(hote.querySelector("[data-styles-conseilles]")).toBeNull()
    expect(hote.textContent).toContain("Changer de style")
  })
})
