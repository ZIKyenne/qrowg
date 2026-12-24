// @vitest-environment jsdom
//
// L4 — REFAIRE UNE ANNONCE POUR UNE AUTRE DATE, d'un toucher depuis la liste : la soirée passée revient au même jour de la semaine qui vient.
//

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const nav = vi.hoisted(() => ({ push: vi.fn() }))
const actes = vi.hoisted(() => ({ dupliquer: vi.fn(async (_id: string, _d?: string) => ({ ok: true as const, id: "copie-1" })) }))
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push: nav.push, replace() {} }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/dashboard/studio" }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => ({ dupliquerProjet: actes.dupliquer, mettreDeCote: vi.fn(), renommerProjet: vi.fn(), revenirALaVersion: vi.fn(), supprimerProjet: vi.fn(), versionsDuProjet: vi.fn() }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => {
  const rien = () => vi.fn(async () => ({ ok: false as const, phrase: "banc" }))
  return { confirmerProposition: rien(), creerManuellement: rien(), preparerDepuisLaPage: rien(), soireesDeMaPage: vi.fn(async () => ({ ok: true as const, soirees: [] })), envoyerLeRecap: rien(), renvoyerConfirmation: rien(), enregistrerPreferences: rien(), delierInstagram: rien() }
})

import { StudioAccueil, type CreationVue } from "./StudioAccueil"
import { ToastProvider } from "@/components/Toast"
import { CREATIONS, IDENTITE, JOUR_DU_BANC, PAGES, PREFERENCES } from "@/app/e2e-harness/studio/fixtures"
import { memeJourApres } from "@/lib/studio/gestion"

describe("L4 — memeJourApres", () => {
  it("le même jour de la semaine, le premier après aujourd'hui", () => {
    expect(memeJourApres("2026-12-05", "2026-12-09")).toBe("2026-12-12") // samedi → samedi qui vient
    expect(memeJourApres("2026-11-14", "2026-12-09")).toBe("2026-12-12") // trois semaines plus tôt : pas un samedi passé
    expect(memeJourApres("2026-12-09", "2026-12-09")).toBe("2026-12-16") // le jour même : la semaine d'après
    expect(memeJourApres("2026-12-26", "2026-12-24")).toBe("2026-12-26") // encore à venir : la même date
    expect(memeJourApres("2026-12-05", "")).toBe("2026-12-12")
    expect(memeJourApres("2026-02-30", "2026-12-09")).toBeNull()
  })
})

let racine: Root, hote: HTMLDivElement
beforeEach(() => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

const soiree = CREATIONS.find(c => c.usage === "soiree")!
const PASSEE: CreationVue = { ...soiree, id: "passee-1", etat: "pret", aFaire: [], aConfirmer: [], faits: { ...soiree.faits, titre: "Nuit Flamenco", date: "2026-12-05" } }

describe("L4 — refaire depuis la liste", () => {
  it("une soirée passée porte « Refaire » pour le samedi qui vient : un toucher crée la copie datée et l'ouvre", async () => {
    await act(async () => {
      racine.render(<ToastProvider><StudioAccueil creations={[...CREATIONS, PASSEE]} taches={[]} preferences={PREFERENCES} pages={PAGES} aujourdhui={JOUR_DU_BANC} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={[{ id: PAGES[0].id, titre: PAGES[0].titre, identite: IDENTITE }]} /></ToastProvider>)
    })
    const b = hote.querySelector<HTMLButtonElement>('[data-refaire="passee-1"]')!
    expect(b.getAttribute("aria-label")).toMatch(/Nuit Flamenco.*samedi 12 décembre/i)
    // Une annonce à venir n'a rien à refaire.
    expect(hote.querySelectorAll("[data-refaire]")).toHaveLength(1)
    await act(async () => { b.click() }); await act(async () => {})
    expect(actes.dupliquer).toHaveBeenCalledWith("passee-1", "2026-12-12")
    for (let i = 0; i < 50 && !nav.push.mock.calls.length; i++) await act(async () => { await new Promise(r => setTimeout(r, 20)) })
    expect(nav.push).toHaveBeenCalledWith("/dashboard/studio/copie-1")
  }, 60_000)
})
