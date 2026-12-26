// @vitest-environment jsdom
//
// UNE PRÉPARATION QUI DURE LE DIT (v598). Après une publication, l'accueil se relit seul toutes les cinq secondes,
// deux minutes au plus. Passé ce délai il s'arrêtait sans rien dire : « En cours… » restait affiché, sans bouton.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const routeur = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }))
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => routeur, useSearchParams: () => new URLSearchParams(), usePathname: () => "/dashboard/studio" }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => new Proxy({}, { get: (_c, k) => (k === "then" ? undefined : vi.fn()) }))
const compteDouble = vi.hoisted(() => ({ confirmerProposition: vi.fn() }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => {
  const rien = () => vi.fn(async () => ({ ok: false as const, phrase: "banc" }))
  return { confirmerProposition: compteDouble.confirmerProposition, creerManuellement: rien(), preparerDepuisLaPage: rien(), soireesDeMaPage: vi.fn(async () => ({ ok: true as const, soirees: [] })), envoyerLeRecap: rien(), renvoyerConfirmation: rien(), enregistrerPreferences: rien(), delierInstagram: rien() }
})

import { StudioAccueil } from "./StudioAccueil"
import { ToastProvider } from "@/components/Toast"
import { CAUSE_INCONNUE } from "@/lib/studio/causeDEchec"
import { CREATIONS, IDENTITE, JOUR_DU_BANC, PAGES, PREFERENCES, TACHES_EXEMPLE } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
beforeEach(() => {
  vi.useFakeTimers()
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.useRealTimers(); vi.clearAllMocks() })

const monter = (taches = TACHES_EXEMPLE) => act(async () => {
  racine.render(<ToastProvider><StudioAccueil creations={CREATIONS} taches={taches} preferences={PREFERENCES} pages={PAGES} aujourdhui={JOUR_DU_BANC} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={[{ id: PAGES[0].id, titre: PAGES[0].titre, identite: IDENTITE }]} /></ToastProvider>)
})
const avancer = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
const message = () => hote.querySelector("[data-trop-long]")

describe("une préparation qui dure le dit (v598)", () => {
  it("vingt-quatre relectures, puis l'écran rend la main : le message, et « Actualiser »", async () => {
    await monter()
    expect(message()).toBeNull()
    await avancer(24 * 5000)
    expect(routeur.refresh).toHaveBeenCalledTimes(24)
    expect(message(), "pas encore : la dernière relecture vient de partir").toBeNull()
    await avancer(5000)
    expect(routeur.refresh, "la relecture s'est arrêtée").toHaveBeenCalledTimes(24)
    expect(message()?.textContent).toMatch(/plus long que prévu/i)
    expect(message()?.textContent).toMatch(/rien n.est perdu/i)
    // « Actualiser » relit, et le message s'efface.
    const bouton = [...message()!.querySelectorAll("button")].find(b => /Actualiser/.test(b.textContent ?? ""))!
    await act(async () => { bouton.click() })
    expect(routeur.refresh).toHaveBeenCalledTimes(25)
    expect(message()).toBeNull()
    // … et la relecture automatique repart pour deux minutes.
    await avancer(5000)
    expect(routeur.refresh).toHaveBeenCalledTimes(26)
  })

  it("rien ne tourne : ni relecture, ni message", async () => {
    await monter(TACHES_EXEMPLE.filter(t => t.statut !== "en_cours" && t.statut !== "en_file"))
    await avancer(30 * 5000)
    expect(routeur.refresh).not.toHaveBeenCalled()
    expect(message()).toBeNull()
  })
})

describe("un échec de préparation dit sa cause, et ouvre une issue s'il revient (E6)", () => {
  it("la cause en clair sous l'échec ; relancé et toujours en échec : « Écrivez-nous »", async () => {
    // TACHES_EXEMPLE porte une préparation en échec, au message brut « Rendu interrompu ».
    await monter()
    expect(hote.textContent).toContain("Les visuels n'ont pas pu être préparés (rien n'a été envoyé). Réessayez ; si cela se reproduit, écrivez-nous.")
    expect(hote.textContent).not.toContain(CAUSE_INCONNUE)
    expect(hote.textContent).not.toMatch(/Rendu interrompu/)
    expect(hote.querySelector("[data-ecrivez-nous]"), "pas au premier échec").toBeNull()
    compteDouble.confirmerProposition.mockResolvedValue({ ok: true })
    const relancer = [...hote.querySelectorAll("button")].find(b => b.textContent === "Réessayer")!
    await act(async () => { relancer.click() })
    expect(compteDouble.confirmerProposition).toHaveBeenCalledWith("t3")
    // La relecture rend la même tâche, toujours en échec : une issue s'ajoute au bouton.
    const lien = hote.querySelector<HTMLAnchorElement>("[data-ecrivez-nous]")
    expect(lien?.getAttribute("href")).toBe("/contact")
    expect(lien?.textContent).toMatch(/Écrivez-nous/)
  })
})

describe("les annonces d'état (I4)", () => {
  it("une seule annonce pour toute la liste, qui compte ; aucune ligne ne parle seule", async () => {
    await monter()
    const liste = hote.querySelector('[aria-labelledby="apres-publication"]')!
    expect(liste.querySelectorAll('li [role="status"]')).toHaveLength(0)
    const resume = liste.querySelector('[data-resume-taches]')!
    expect(resume.getAttribute("role")).toBe("status")
    expect(resume.textContent).toMatch(/\d en préparation/)
    expect(resume.textContent).toMatch(/\d en échec/)
  })
})
