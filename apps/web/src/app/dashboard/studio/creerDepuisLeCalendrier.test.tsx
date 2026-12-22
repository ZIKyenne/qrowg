// @vitest-environment jsdom
//
// E3 — LE CALENDRIER SERT À CRÉER. Un rendez-vous (« Noël ») ouvre « Créer » avec son nom, sa date et son style,
// posés UNE fois ; l'adresse est ensuite nettoyée, et le type choisi après reprend son style habituel.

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
import { ToastProvider } from "@/components/Toast"
import { modelesDeLUsage } from "@/lib/studio/modeles"
import { lienVersCreer } from "@/lib/studio/depuisLeCalendrier"
import { CREATIONS, IDENTITE, JOUR_DU_BANC, PAGES, PREFERENCES, TACHES_EXEMPLE } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
beforeEach(() => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks(); nav.params = new URLSearchParams() })

const monter = (lien: string) => {
  nav.params = new URLSearchParams(lien.split("?")[1])
  return act(async () => {
    racine.render(<ToastProvider><StudioAccueil creations={CREATIONS} taches={TACHES_EXEMPLE} preferences={PREFERENCES} pages={PAGES} aujourdhui={JOUR_DU_BANC} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={[{ id: PAGES[0].id, titre: PAGES[0].titre, identite: IDENTITE }]} /></ToastProvider>)
  })
}
const valeurs = () => [...hote.querySelectorAll("input")].map(i => i.value)
const styleAffiche = () => [...hote.querySelectorAll("strong")].map(s => s.textContent).find(t => t && modelesDeLUsage("soiree").concat(modelesDeLUsage("promo")).some(m => m.nom === t))

describe("E3 — le calendrier sert à créer", () => {
  it("un rendez-vous préremplit nom, date et style, puis l'adresse est nettoyée ; le type suivant reprend son style habituel", async () => {
    const noel = modelesDeLUsage("soiree").find(m => m.theme === "noel")
    expect(noel, "le style de Noël existe pour une soirée").toBeTruthy()
    await monter(lienVersCreer({ date: "2026-12-25", nom: "Noël", style: "noel" }))
    expect(valeurs()).toContain("Noël")
    expect(valeurs()).toContain("2026-12-25")
    expect(styleAffiche()).toBe(noel!.nom)
    expect(nav.routeur.replace).toHaveBeenCalledWith("/dashboard/studio?onglet=creer", { scroll: false })
    // Le paramètre consommé : un autre type ne prend pas le style de la fête.
    const promo = hote.querySelector<HTMLButtonElement>('[role="radio"][data-choix-id="promo"]')!
    await act(async () => { promo.click() })
    expect(styleAffiche()).not.toBe(modelesDeLUsage("promo").find(m => m.theme === "noel")?.nom ?? "—")
  }, 60_000)

  it("un jour libre passé ou inventé n'impose rien : le formulaire reste vierge", async () => {
    await monter(lienVersCreer({ date: "2026-12-01" }))
    expect(valeurs()).not.toContain("2026-12-01")
  }, 60_000)
})
