// @vitest-environment jsdom
//
// L9 — LES FAVORIS DE LA GALERIE : garder ses cinq styles. Le module pur, puis la galerie et le choix du style montés.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {}, replace() {} }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/dashboard/studio" }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => ({ enregistrerPreferences: vi.fn(), renvoyerConfirmation: vi.fn(), delierInstagram: vi.fn() }))

import { ToastProvider } from "@/components/Toast"
import { GalerieDesStyles, ChoixDuStyle } from "./GalerieDesStyles"
import { IDENTITE } from "@/app/e2e-harness/studio/fixtures"
import { COLLECTIONS } from "@/lib/studio/modeles"
import { CLE_FAVORIS, FAVORIS_MAX, basculerFavori, favorisDevant, favorisLus } from "@/lib/studio/favoris"

const IDS = COLLECTIONS.map(c => c.id)

describe("L9 — le module pur", () => {
  it("la lecture ne garde que des styles connus, sans doublon, cinq au plus", () => {
    expect(favorisLus("pas une liste", IDS)).toEqual([])
    expect(favorisLus([IDS[0], 3, "inconnu", IDS[0], IDS[1]], IDS)).toEqual([IDS[0], IDS[1]])
    expect(favorisLus(IDS.slice(0, 9), IDS)).toHaveLength(FAVORIS_MAX)
  })
  it("basculer marque, retire, et refuse le sixième sans en oublier un", () => {
    expect(basculerFavori([], "a")).toEqual({ favoris: ["a"], plein: false })
    expect(basculerFavori(["a", "b"], "a")).toEqual({ favoris: ["b"], plein: false })
    expect(basculerFavori(["a", "b", "c", "d", "e"], "f")).toEqual({ favoris: ["a", "b", "c", "d", "e"], plein: true })
  })
  it("les favoris passent devant, dans l'ordre marqué ; le reste garde le sien", () => {
    expect(favorisDevant(["a", "b", "c", "d"], x => x, ["d", "b"])).toEqual(["d", "b", "a", "c"])
  })
})

let racine: Root, hote: HTMLDivElement
beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove() })
const monter = (n: ReactNode) => act(async () => { racine.render(<ToastProvider>{n}</ToastProvider>) })
const cliquer = async (b: Element | null | undefined) => { expect(b, "introuvable").toBeTruthy(); await act(async () => { (b as HTMLElement).click() }); await act(async () => {}) }
const filtres = () => [...hote.querySelectorAll('[aria-label="Filtrer par ambiance"] [role="radio"]')].map(b => b.textContent)
const cartes = () => [...hote.querySelectorAll("li strong")].map(s => s.textContent)

describe("L9 — la galerie", () => {
  it("l'étoile garde un style, le filtre « Favoris » apparaît et ne montre que lui, et c'est retenu", async () => {
    await monter(<GalerieDesStyles identite={IDENTITE} peutChoisir />)
    expect(filtres().some(f => f?.startsWith("Favoris"))).toBe(false)
    const c = COLLECTIONS[3]
    await cliquer(hote.querySelector(`[data-favori="${c.id}"]`))
    expect(hote.querySelector(`[data-favori="${c.id}"]`)?.getAttribute("aria-pressed")).toBe("true")
    expect(JSON.parse(localStorage.getItem(CLE_FAVORIS)!)).toEqual([c.id])
    expect(filtres()).toContain("Favoris 1")
    await cliquer([...hote.querySelectorAll('[role="radio"]')].find(b => b.textContent === "Favoris 1"))
    expect(cartes()).toEqual([c.nom])
    // Le dernier favori retiré : la grille revient à tous les styles plutôt que de rester vide.
    await cliquer(hote.querySelector(`[data-favori="${c.id}"]`))
    expect(filtres().some(f => f?.startsWith("Favoris"))).toBe(false)
    // v841 : une page de 24, puis « Voir plus ».
    expect(cartes()).toHaveLength(Math.min(24, COLLECTIONS.length))
    expect(hote.querySelector("[data-voir-plus-styles]")?.textContent).toMatch(new RegExp(`24 styles sur ${COLLECTIONS.length}`))
  }, 60000)

  it("un sixième favori est refusé, en le disant", async () => {
    localStorage.setItem(CLE_FAVORIS, JSON.stringify(IDS.slice(0, 5)))
    await monter(<GalerieDesStyles identite={IDENTITE} peutChoisir />)
    await cliquer(hote.querySelector(`[data-favori="${IDS[6]}"]`))
    expect(hote.querySelector(`[data-favori="${IDS[6]}"]`)?.getAttribute("aria-pressed")).toBe("false")
    expect(document.body.textContent).toMatch(/Cinq favoris au plus/)
    expect(JSON.parse(localStorage.getItem(CLE_FAVORIS)!)).toHaveLength(5)
  }, 60000)

  it("le choix du style d'une annonce met les favoris devant", async () => {
    const derniers = [IDS[IDS.length - 1], IDS[IDS.length - 2]]
    localStorage.setItem(CLE_FAVORIS, JSON.stringify(derniers))
    await monter(<ChoixDuStyle usage="soiree" valeur="" onChange={() => {}} identite={IDENTITE} limite={6} />)
    const ids = [...hote.querySelectorAll('[role="radio"]')].map(b => b.getAttribute("data-choix-id"))
    expect(ids.slice(0, 2)).toEqual(derniers.map(t => `${t}-soiree`))
  }, 60000)
})

describe("v853 — « Pour vous » d'abord, le catalogue à un geste", () => {
  it("une vraie page avec assez de conseils ouvre sa sélection ; « Voir tout le catalogue » montre tout", async () => {
    const { stylesConseilles } = await import("@/lib/studio/banque/conseil")
    const identite = { ...IDENTITE, nom: "Pizzeria da Marco" }
    const n = stylesConseilles(identite, [], 12).length
    await monter(<GalerieDesStyles identite={identite} peutChoisir conseiller />)
    if (n < 4) { expect(filtres()[0]?.startsWith("Tous")).toBe(true); return }
    expect(filtres()[0]).toMatch(/^Pour vous/)
    expect(hote.querySelector('[aria-label="Filtrer par ambiance"] [aria-checked="true"]')?.textContent).toMatch(/^Pour vous/)
    expect(cartes().length).toBeLessThanOrEqual(14)
    await cliquer([...hote.querySelectorAll("button")].find(b => /Voir tout le catalogue/.test(b.textContent ?? "")))
    expect(hote.querySelector('[aria-label="Filtrer par ambiance"] [aria-checked="true"]')?.textContent).toMatch(/^Tous/)
    expect(cartes()).toHaveLength(24)
  })
  it("la démo (sans conseil) garde tout le catalogue, sans filtre « Pour vous »", async () => {
    await monter(<GalerieDesStyles identite={IDENTITE} peutChoisir />)
    expect(filtres().some(f => f?.startsWith("Pour vous"))).toBe(false)
  })
})
