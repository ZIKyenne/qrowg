// @vitest-environment jsdom
//
// D7 — « CRÉER » SUR TÉLÉPHONE : l'aperçu est sous tout le formulaire ; une vignette collante le montre et s'ouvre en feuille.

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
import { CREATIONS, IDENTITE, JOUR_DU_BANC, PAGES, PREFERENCES, TACHES_EXEMPLE } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
const attendre = async () => { for (let i = 0; i < 6; i++) await act(async () => { await new Promise(r => setTimeout(r, 0)) }) }
beforeEach(() => {
  // Un téléphone : toutes les requêtes « max-width » répondent oui.
  window.matchMedia = ((q: string) => ({ matches: q.includes("max-width"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks(); nav.params = new URLSearchParams() })

describe("D7 — l'aperçu de « Créer » à portée de doigt", () => {
  it("une vignette collante montre l'aperçu et s'ouvre en feuille ; l'aperçu de la page garde seul son identifiant", async () => {
    nav.params = new URLSearchParams("onglet=creer")
    await act(async () => {
      racine.render(<ToastProvider><StudioAccueil creations={CREATIONS} taches={TACHES_EXEMPLE} preferences={PREFERENCES} pages={PAGES} aujourdhui={JOUR_DU_BANC} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={[{ id: PAGES[0].id, titre: PAGES[0].titre, identite: IDENTITE }]} /></ToastProvider>)
    })
    await attendre()
    const vignette = hote.querySelector<HTMLButtonElement>("[data-vignette-apercu]")
    expect(vignette, "la vignette est là sur téléphone").toBeTruthy()
    expect(vignette!.getAttribute("aria-label")).toBe("Agrandir l'aperçu")
    expect(vignette!.querySelector("[data-element]"), "elle montre l'image").toBeTruthy()
    await act(async () => { vignette!.click() })
    await attendre()
    const feuille = document.querySelector('[role="dialog"]')
    expect(feuille, "la feuille s'ouvre").toBeTruthy()
    expect(feuille!.querySelector("[data-element]"), "avec l'aperçu en grand").toBeTruthy()
    expect(document.querySelectorAll("#apercu-creer")).toHaveLength(1)
    expect(hote.querySelector("[data-vignette-apercu]"), "la vignette s'efface pendant que la feuille est ouverte").toBeNull()
  }, 60_000)
})
