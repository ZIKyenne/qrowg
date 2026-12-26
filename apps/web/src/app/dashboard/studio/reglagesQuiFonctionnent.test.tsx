// @vitest-environment jsdom
//
// C8 (v664) — LES RÉGLAGES NE PROPOSENT QUE CE QUI FONCTIONNE. « Préparer à la publication » n'agit que pour le pilote :
// ailleurs il se dit « bientôt » et ne se choisit pas ; un format décoché n'a plus l'air d'une erreur.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const compte = vi.hoisted(() => ({ preferences: vi.fn() }))
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {}, replace() {} }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/dashboard/studio" }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => ({ enregistrerPreferences: compte.preferences, renvoyerConfirmation: vi.fn(), delierInstagram: vi.fn() }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))

import { ToastProvider } from "@/components/Toast"
import { ReglagesDuStudio } from "./ReglagesDuStudio"
import { IDENTITE, PREFERENCES } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

const monter = (n: ReactNode) => act(async () => { racine.render(<ToastProvider>{n}</ToastProvider>) })

const mode = () => hote.querySelector<HTMLSelectElement>("select[aria-label^='Quand vous publiez']")!
const auto = () => [...mode().options].find(o => o.value === "auto")!
const regler = (o: { autoOuvert?: boolean; modes?: Record<string, string> } = {}) =>
  monter(<ReglagesDuStudio preferences={{ ...PREFERENCES, modes: { ...PREFERENCES.modes, ...(o.modes ?? {}) } } as typeof PREFERENCES} destinataireBrut="" emailDuCompte="" envoiDisponible={false} autoOuvert={o.autoOuvert} identite={IDENTITE} onVoirStyles={() => {}} />)

describe("C8 — les réglages ne proposent que ce qui fonctionne", () => {
  it("hors du pilote : « Préparer à la publication » se dit « bientôt » et ne se choisit pas ; la légende ne le décrit pas", async () => {
    await regler({ modes: { fermeture: "proposer" } })
    expect(auto().textContent).toBe("Préparer à la publication (bientôt)")
    expect(auto().disabled).toBe(true)
    // v841 : la légende ne décrit plus un mode qui n'existe pas encore ; seul le menu le dit « bientôt ».
    expect(hote.textContent).not.toMatch(/d'ici là, le Studio vous propose/)
  })
  it("un choix « auto » déjà enregistré reste lisible ; au pilote, le mode s'ouvre sans « bientôt »", async () => {
    await regler({ modes: { fermeture: "auto" } })
    expect(auto().disabled, "le choix déjà fait reste affiché").toBe(false)
    await act(async () => racine.unmount()); racine = createRoot(hote)
    await regler({ autoOuvert: true, modes: { fermeture: "proposer" } })
    expect(auto().textContent).toBe("Préparer à la publication")
    expect(auto().disabled).toBe(false)
  })
  it("un format décoché n'est ni barré ni en pointillés", async () => {
    await regler()
    const decoche = [...hote.querySelectorAll<HTMLButtonElement>('button[aria-pressed="false"]')][0]
    expect(decoche, "un format décoché au départ").toBeTruthy()
    expect(decoche.style.textDecoration).not.toMatch(/line-through/)
    expect(decoche.style.border).not.toMatch(/dashed/)
  })
})

describe("L7 — votre marque, en un réglage", () => {
  const enregistrer = async () => {
    const f = hote.querySelector("form")!
    await act(async () => { f.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })) }); await act(async () => {})
  }
  it("v845 : un choix exclusif — « Ma couleur » puis une nuance part à l'enregistrement, « Celles de ma page » efface la couleur ; sans changement, rien ne part", async () => {
    compte.preferences.mockResolvedValue({ ok: true, destinataireConfirme: false })
    await regler()
    await enregistrer()
    expect(compte.preferences.mock.calls[0][0]).not.toHaveProperty("marque")
    const source = (v: string) => hote.querySelector<HTMLButtonElement>(`[data-marque] [data-marque-source="${v}"]`)!
    expect(source("style").getAttribute("aria-checked")).toBe("true")
    expect(hote.querySelector('[data-marque] [data-marque-accent^="#"]'), "les nuances attendent « Ma couleur »").toBeNull()
    await act(async () => { source("mienne").click() })
    const pastille = [...hote.querySelectorAll<HTMLButtonElement>('[data-marque] [data-marque-accent^="#"]')][1]
    await act(async () => { pastille.click() })
    expect(pastille.getAttribute("aria-pressed")).toBe("true")
    await enregistrer()
    expect(compte.preferences.mock.calls[1][0].marque).toEqual({ accent: pastille.getAttribute("data-marque-accent"), couleurs: "" })
    await act(async () => { source("page").click() })
    expect(source("page").getAttribute("aria-checked")).toBe("true")
    await enregistrer()
    expect(compte.preferences.mock.calls[2][0].marque).toEqual({ accent: "", couleurs: "page" })
  })
})

describe("L11 — la durée de chaque annonce sur l'écran de la salle", () => {
  it("20 s choisies partent à l'enregistrement ; sans changement, la durée ne part pas", async () => {
    compte.preferences.mockResolvedValue({ ok: true, destinataireConfirme: false })
    await monter(<ReglagesDuStudio preferences={PREFERENCES} destinataireBrut="" emailDuCompte="" envoiDisponible={false} ecran="https://qrowg.test/auth/ecran?u=x&j=y" identite={IDENTITE} onVoirStyles={() => {}} />)
    const f = () => hote.querySelector("form")!
    await act(async () => { f().dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })) }); await act(async () => {})
    expect(compte.preferences.mock.calls[0][0]).not.toHaveProperty("ecranSecondes")
    const vingt = hote.querySelector<HTMLButtonElement>('[data-ecran-duree] [data-duree="20"]')!
    expect(hote.querySelector('[data-ecran-duree] [aria-checked="true"]')?.textContent).toBe("12 s")
    await act(async () => { vingt.click() })
    await act(async () => { f().dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })) }); await act(async () => {})
    expect(compte.preferences.mock.calls[1][0].ecranSecondes).toBe(20)
  })
})

describe("v833 — le sommaire des réglages", () => {
  it("chaque lien mène à une section qui existe, et seulement aux sections ouvertes", async () => {
    await monter(<ReglagesDuStudio preferences={PREFERENCES} destinataireBrut="" emailDuCompte="" envoiDisponible={false} ecran="https://qrowg.test/auth/ecran?u=x&j=y" identite={IDENTITE} onVoirStyles={() => {}} />)
    const liens = [...document.querySelectorAll<HTMLAnchorElement>("[data-sommaire-reglages] a")]
    expect(liens.map(a => a.textContent)).toContain("Écran de la salle")
    expect(liens.map(a => a.textContent)).not.toContain("Récapitulatif par e-mail")
    for (const a of liens) expect(document.getElementById(a.getAttribute("href")!.slice(1)), a.textContent!).toBeTruthy()
  })
})
