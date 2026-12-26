// @vitest-environment jsdom
//
// E2 — RETROUVER UNE ANNONCE. Au-delà de quelques créations, l'accueil propose une recherche (sans accents ni
// majuscules) et des pastilles par type et par état ; au-delà de 60, « Tout afficher ».

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {}, replace() {} }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/dashboard/studio" }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => new Proxy({}, { get: (_c, k) => (k === "then" ? undefined : vi.fn()) }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => {
  const rien = () => vi.fn(async () => ({ ok: false as const, phrase: "banc" }))
  return { confirmerProposition: rien(), creerManuellement: rien(), preparerDepuisLaPage: rien(), soireesDeMaPage: vi.fn(async () => ({ ok: true as const, soirees: [] })), envoyerLeRecap: rien(), renvoyerConfirmation: rien(), enregistrerPreferences: rien(), delierInstagram: rien() }
})

import { StudioAccueil, type CreationVue } from "./StudioAccueil"
import { ToastProvider } from "@/components/Toast"
import { CREATIONS, IDENTITE, JOUR_DU_BANC, PAGES, PREFERENCES } from "@/app/e2e-harness/studio/fixtures"

const SIX: CreationVue[] = [
  ...CREATIONS,
  { ...CREATIONS[0], id: "p1", etat: "pret", aFaire: [], aConfirmer: [], faits: { ...CREATIONS[0].faits, titre: "Nuit Flamenco" } },
  { ...CREATIONS[1], id: "p2", etat: "ecarte", aFaire: [], aConfirmer: [], faits: { ...CREATIONS[1].faits, titre: "Karaoké géant" } },
]

let racine: Root, hote: HTMLDivElement
beforeEach(() => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove() })

const monter = (creations: CreationVue[], plusAnciennes = false) => act(async () => {
  racine.render(<ToastProvider><StudioAccueil creations={creations} plusAnciennes={plusAnciennes} taches={[]} preferences={PREFERENCES} pages={PAGES} aujourdhui={JOUR_DU_BANC} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={[{ id: PAGES[0].id, titre: PAGES[0].titre, identite: IDENTITE }]} /></ToastProvider>)
})
const champ = () => hote.querySelector<HTMLInputElement>('input[type="search"]')
const taper = (v: string) => act(async () => {
  const c = champ()!
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(c, v)
  c.dispatchEvent(new Event("input", { bubbles: true }))
})
const trouvees = () => [...hote.querySelectorAll<HTMLAnchorElement>("[data-resultats] a[href^='/dashboard/studio/']")].map(a => a.getAttribute("href")!.split("/").pop()).filter(id => !id!.includes("?"))

describe("E2 — retrouver une annonce", () => {
  it("peu de créations : pas de recherche (tout tient sous les yeux)", async () => {
    await monter(CREATIONS)
    expect(champ()).toBeNull()
  }, 60_000)

  it("un mot, sans accent ni majuscule, trouve la création ; « Tout revoir » rend la liste", async () => {
    await monter(SIX)
    await taper("KARAOKE")
    expect(trouvees()).toEqual(["p2"])
    expect(hote.querySelector("[data-resultats] [role='status']")?.textContent).toBe("1 sur 6")
    await taper("introuvable")
    expect(hote.querySelector("[data-resultats]")?.textContent).toMatch(/Aucune annonce ne correspond/)
    const revoir = [...hote.querySelectorAll("button")].find(b => b.textContent === "Tout revoir")!
    await act(async () => { revoir.click() })
    expect(hote.querySelector("[data-resultats]")).toBeNull()
    expect(champ()!.value).toBe("")
  }, 60_000)

  it("les pastilles filtrent par type et par état, et se relâchent d'un second toucher", async () => {
    await monter(SIX)
    const pastille = (texte: RegExp) => [...hote.querySelectorAll<HTMLButtonElement>(".studio-pastille")].find(b => texte.test(b.textContent ?? ""))!
    await act(async () => { pastille(/^Programme · 1$/).click() })
    expect(pastille(/^Programme/).getAttribute("aria-pressed")).toBe("true")
    expect(trouvees()).toEqual(["prog"])
    await act(async () => { pastille(/^Programme/).click() })
    expect(hote.querySelector("[data-resultats]")).toBeNull()
    await act(async () => { pastille(/^Mises de côté · 1$/).click() })
    expect(trouvees()).toEqual(["p2"])
  }, 60_000)

  it("au-delà de 60 : « Tout afficher » mène à la liste entière", async () => {
    await monter(SIX, true)
    const lien = hote.querySelector("[data-plus-anciennes] a")
    expect(lien?.getAttribute("href")).toBe("/dashboard/studio?tout=1")
  }, 60_000)
})

describe("v834 — le prochain geste se lit en clair", () => {
  it("« Prochaine étape » nomme le geste et l'annonce, et mène au même endroit que la première ligne « À faire »", async () => {
    await monter(CREATIONS)
    const lien = hote.querySelector<HTMLAnchorElement>("[data-prochaine-etape]")
    expect(lien?.textContent).toMatch(/^Prochaine étape : .+ · .+ →$/)
    const premiere = hote.querySelector<HTMLAnchorElement>('[aria-labelledby="a-faire"] li a[href]')
    expect(lien?.getAttribute("href")).toBe(premiere?.getAttribute("href"))
  }, 60_000)
})
