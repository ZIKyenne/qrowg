// @vitest-environment jsdom
//
// C3 (v667) — L'ACCUEIL VIDE COMMENCE PAR CE QUE LA PAGE ANNONCE DÉJÀ : ses soirées sans visuel passent avant l'explication.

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
import { CREATIONS, IDENTITE, JOUR_DU_BANC, MANQUES_DU_MOIS, PAGES, PREFERENCES } from "@/app/e2e-harness/studio/fixtures"
import { ToastProvider } from "@/components/Toast"

let racine: Root, hote: HTMLDivElement
const attendre = async () => { for (let i = 0; i < 6; i++) await act(async () => { await new Promise(r => setTimeout(r, 0)) }) }
beforeEach(() => {
  // Un écran large.
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})

const monter = (manques: typeof MANQUES_DU_MOIS, creations = [] as typeof CREATIONS) => act(async () => {
  racine.render(<ToastProvider><StudioAccueil creations={creations} manques={manques} preferences={PREFERENCES} pages={PAGES} aujourdhui={JOUR_DU_BANC} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={[{ id: PAGES[0].id, titre: PAGES[0].titre, identite: IDENTITE }]} /></ToastProvider>)
})

describe("C3 — l'accueil vide propose d'abord les soirées de la page", () => {
  it("des soirées sans annonce : elles sont nommées, avec un geste pour les préparer", async () => {
    const soirees = MANQUES_DU_MOIS.filter(m => m.quoi === "soirees")
    expect(soirees.length, "le banc a des soirées sans annonce").toBeGreaterThan(0)
    await monter(MANQUES_DU_MOIS)
    const note = hote.querySelector("[data-soirees-de-la-page]")
    expect(note?.textContent).toContain(soirees[0].titre)
    expect(note?.querySelector("button")?.textContent).toMatch(/^Préparer (son|leurs) annonces?$/)
  })
  it("sans soirée en attente, ou avec des annonces déjà faites : rien de plus", async () => {
    await monter([])
    expect(hote.querySelector("[data-soirees-de-la-page]")).toBeNull()
    await monter(MANQUES_DU_MOIS, CREATIONS)
    expect(hote.querySelector("[data-soirees-de-la-page]")).toBeNull()
  })
})
