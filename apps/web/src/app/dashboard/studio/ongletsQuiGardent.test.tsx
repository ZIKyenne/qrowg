// @vitest-environment jsdom
//
// LES ONGLETS DE L'ACCUEIL GARDENT LEUR ÉTAT (v605). Chaque onglet se montait sous condition : passer de « Créer »
// à « Modèles » pour regarder un style, puis revenir, vidait le formulaire ; « Changer de style » depuis les
// Réglages jetait les réglages non enregistrés.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {}, replace() {} }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/dashboard/studio" }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("./actions", () => new Proxy({}, { get: (_c, k) => (k === "then" ? undefined : vi.fn()) }))
vi.mock("./actionsDuCompte", () => {
  const rien = () => vi.fn(async () => ({ ok: false as const, phrase: "banc" }))
  return { creerManuellement: rien(), confirmerProposition: rien(), preparerDepuisLaPage: rien(), soireesDeMaPage: vi.fn(async () => ({ ok: true as const, soirees: [] })), envoyerLeRecap: rien(), renvoyerConfirmation: rien(), enregistrerPreferences: rien(), delierInstagram: rien() }
})

import { StudioAccueil } from "./StudioAccueil"
import { ToastProvider } from "@/components/Toast"
import { CREATIONS, IDENTITE, JOUR_DU_BANC, PAGES, PREFERENCES } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

const monter = (pages = PAGES) => act(async () => {
  racine.render(<ToastProvider><StudioAccueil creations={CREATIONS} taches={[]} preferences={PREFERENCES} pages={pages} aujourdhui={JOUR_DU_BANC} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={[{ id: PAGES[0].id, titre: PAGES[0].titre, identite: IDENTITE }]} /></ToastProvider>)
})
const onglet = async (nom: string) => {
  const t = [...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(b => b.textContent?.trim() === nom)
  expect(t, `onglet « ${nom} »`).toBeTruthy()
  await act(async () => { t!.click() })
}
const saisir = async (el: HTMLInputElement | HTMLTextAreaElement, v: string) => {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  await act(async () => { Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })) })
}
const zone = (id: string) => hote.querySelector<HTMLElement>(`[data-onglet="${id}"]`)
const champTexte = (id: string) => [...zone(id)!.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[type="text"], input:not([type]), textarea')].find(e => !e.disabled && !e.readOnly)!

describe("les onglets de l'accueil gardent leur état (v605)", () => {
  it("rien n'est monté avant la première visite ; une saisie dans « Créer » survit à un détour par « Modèles »", async () => {
    await monter([]) // sans page : « Créer » ouvre la saisie à la main
    expect(zone("creer"), "pas monté tant qu'on n'y est pas allé").toBeNull()
    expect(zone("identite")).toBeNull()
    await onglet("Créer")
    const champ = champTexte("creer")
    expect(champ, "un champ de texte dans « Créer »").toBeTruthy()
    await saisir(champ, "Soirée du banc v605")
    expect(champTexte("creer").value).toBe("Soirée du banc v605")
    await onglet("Modèles")
    expect(zone("creer")!.hidden, "masqué, pas démonté").toBe(true)
    await onglet("Créer")
    expect(zone("creer")!.hidden).toBe(false)
    expect(champTexte("creer").value).toBe("Soirée du banc v605")
  }, 30000)

  it("les réglages non enregistrés survivent à « Modèles » et retour", async () => {
    await monter()
    await onglet("Réglages")
    const champ = champTexte("identite")
    expect(champ, "un champ de texte dans « Réglages »").toBeTruthy()
    await saisir(champ, "banc-v605")
    await onglet("Modèles")
    await onglet("Réglages")
    expect(champTexte("identite").value).toBe("banc-v605")
  }, 30000)
})

describe("une date passée prévient avant de créer (v618)", () => {
  it("une date d'avant le jour du commerce : l'avertissement paraît ; une date à venir : il s'efface", async () => {
    await monter([])
    await onglet("Créer")
    const date = zone("creer")!.querySelector<HTMLInputElement>('input[type="date"]')
    expect(date, "un champ de date").toBeTruthy()
    const decale = (n: number) => { const d = new Date(`${JOUR_DU_BANC}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
    await saisir(date!, decale(-1))
    expect(zone("creer")!.querySelector("[data-date-passee]")?.textContent).toMatch(/déjà passée/)
    await saisir(date!, decale(3))
    expect(zone("creer")!.querySelector("[data-date-passee]")).toBeNull()
  }, 30000)
})
