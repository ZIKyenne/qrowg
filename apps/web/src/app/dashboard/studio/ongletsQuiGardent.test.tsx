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
vi.mock("@/app/dashboard/studio/actions", () => new Proxy({}, { get: (_c, k) => (k === "then" ? undefined : vi.fn()) }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => {
  const rien = () => vi.fn(async () => ({ ok: false as const, phrase: "banc" }))
  return { creerManuellement: rien(), confirmerProposition: rien(), preparerDepuisLaPage: rien(), soireesDeMaPage: vi.fn(async () => ({ ok: true as const, soirees: [] })), envoyerLeRecap: rien(), renvoyerConfirmation: rien(), enregistrerPreferences: rien(), delierInstagram: rien() }
})

import { StudioAccueil } from "./StudioAccueil"
import * as compte from "@/app/dashboard/studio/actionsDuCompte"
import { phraseDeToutesLesSoirees } from "./CreerUneAnnonce"
import { ToastProvider } from "@/components/Toast"
import { CREATIONS, IDENTITE, IDENTITES_DEUX, JOUR_DU_BANC, PAGES, PAGES_DEUX, PREFERENCES } from "@/app/e2e-harness/studio/fixtures"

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

/** Attend qu'une condition soit vraie (2 s au plus). */
async function attendre(cond: () => boolean) { for (let i = 0; i < 100 && !cond(); i++) await act(async () => { await new Promise(r => setTimeout(r, 20)) }) }
const boutonDe = (id: string, texte: string) => [...zone(id)!.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent?.trim() === texte)
const SOIREES = [1, 2, 3].map(i => ({ cle: `s${i}`, titre: `Soirée ${i}`, date: "2026-12-2" + (5 + i), projetId: i === 1 ? "deja" : null }))

describe("« Depuis ma page » dit ce qu'elle a trouvé (v619, F1)", () => {
  it("aucune soirée datée : la phrase et « Saisir l'annonce » remplacent le bouton qui échouait", async () => {
    vi.mocked(compte.soireesDeMaPage).mockResolvedValueOnce({ ok: true, soirees: [] })
    await monter()
    await onglet("Créer")
    await attendre(() => !!zone("creer")!.querySelector("[data-aucune-soiree]"))
    expect(zone("creer")!.querySelector("[data-aucune-soiree]")?.textContent).toMatch(/Aucune soirée datée/)
    expect(boutonDe("creer", "Préparer depuis ma page"), "plus de bouton voué à l'échec").toBeUndefined()
    await act(async () => { zone("creer")!.querySelector<HTMLButtonElement>("[data-aucune-soiree] button")!.click() })
    expect(zone("creer")!.querySelector("form"), "la saisie à la main s'ouvre").toBeTruthy()
  }, 30000)

  it("une lecture ratée est dite, et « Relire » relit", async () => {
    vi.mocked(compte.soireesDeMaPage).mockRejectedValueOnce(new Error("Failed to fetch")).mockResolvedValueOnce({ ok: true, soirees: SOIREES })
    await monter()
    await onglet("Créer")
    await attendre(() => !!zone("creer")!.querySelector("[data-lecture-ratee]"))
    expect(zone("creer")!.querySelector("[data-lecture-ratee]")?.textContent).toMatch(/n'a pas abouti/)
    await act(async () => { boutonDe("creer", "Relire")!.click() })
    await attendre(() => !zone("creer")!.querySelector("[data-lecture-ratee]") && !!boutonDe("creer", "Préparer toutes les soirées"))
    expect(compte.soireesDeMaPage).toHaveBeenCalledTimes(2)
  }, 30000)
})

describe("« Préparer toutes les soirées » annonce ce qu'elle va faire (v619, F2)", () => {
  it("le premier toucher dit le nombre ; « Annuler » ne prépare rien ; la confirmation prépare, puis la liste est relue", async () => {
    vi.mocked(compte.soireesDeMaPage).mockResolvedValue({ ok: true, soirees: SOIREES })
    vi.mocked(compte.preparerDepuisLaPage).mockResolvedValueOnce({ ok: true, projets: ["a", "b", "c"] })
    await monter()
    await onglet("Créer")
    await attendre(() => !!boutonDe("creer", "Préparer toutes les soirées"))
    await act(async () => { boutonDe("creer", "Préparer toutes les soirées")!.click() })
    expect(compte.preparerDepuisLaPage, "rien au premier toucher").not.toHaveBeenCalled()
    expect(zone("creer")!.querySelector("[data-toutes-les-soirees]")?.textContent).toContain(phraseDeToutesLesSoirees(3, 1))
    await act(async () => { boutonDe("creer", "Annuler")!.click() })
    expect(zone("creer")!.querySelector("[data-toutes-les-soirees]")).toBeNull()
    await act(async () => { boutonDe("creer", "Préparer toutes les soirées")!.click() })
    const lectures = vi.mocked(compte.soireesDeMaPage).mock.calls.length
    await act(async () => { boutonDe("creer", "Préparer les 3 soirées")!.click() })
    await attendre(() => vi.mocked(compte.soireesDeMaPage).mock.calls.length > lectures)
    expect(compte.preparerDepuisLaPage).toHaveBeenCalledTimes(1)
    expect(vi.mocked(compte.soireesDeMaPage).mock.calls.length, "la liste est relue").toBeGreaterThan(lectures)
  }, 30000)

  it("la phrase : le nombre, ce qui est déjà préparé, et le programme", () => {
    expect(phraseDeToutesLesSoirees(5, 0)).toBe("Le Studio va préparer une annonce pour chacune des 5 soirées de votre page, et le programme du mois quand un mois en compte plusieurs.")
    expect(phraseDeToutesLesSoirees(5, 1)).toContain("(dont 1 déjà préparée)")
    expect(phraseDeToutesLesSoirees(5, 2)).toContain("(dont 2 déjà préparées)")
    expect(phraseDeToutesLesSoirees(2, 2)).toContain("(toutes ont déjà leur création)")
  })
})

describe("sans page publiée, les annonces « depuis votre page » mènent quelque part (v620, F3)", () => {
  it("leurs tuiles sont grisées avec la raison ; en choisir une montre « Aller à Mes pages »", async () => {
    await monter([])
    await onglet("Créer")
    const grises = [...zone("creer")!.querySelectorAll<HTMLButtonElement>("[data-sans-page]")]
    expect(grises.length, "au moins une tuile qui ne vit que de la page").toBeGreaterThan(0)
    expect(grises[0].textContent).toMatch(/Demande une page publiée/)
    expect(zone("creer")!.textContent).toMatch(/une page publiée d'abord/)
    await act(async () => { grises[0].click() })
    expect(zone("creer")!.querySelector('a[href="/dashboard/pages"]')?.textContent).toMatch(/Mes pages/)
  }, 30000)

  it("avec une page, rien n'est grisé", async () => {
    await monter()
    await onglet("Créer")
    expect(zone("creer")!.querySelectorAll("[data-sans-page]")).toHaveLength(0)
  }, 30000)

describe("un seul sélecteur de page (E5)", () => {
  it("« Créer » suit la page de l'en-tête ; à la main, « Aux couleurs de » change aussi l'en-tête", async () => {
    await act(async () => {
      racine.render(<ToastProvider><StudioAccueil creations={CREATIONS} taches={[]} preferences={PREFERENCES} pages={PAGES_DEUX} aujourdhui={JOUR_DU_BANC} pageDeReference={{ identite: IDENTITE, titre: PAGES[0].titre }} identitesDesPages={IDENTITES_DEUX} /></ToastProvider>)
    })
    await onglet("Créer")
    const enTete = hote.querySelector<HTMLSelectElement>('select[aria-label="Page"]')!
    expect(enTete.value).toBe("page-essai")
    // Depuis la page : pas de second sélecteur, la page est dite.
    expect(zone("creer")!.querySelector("select")).toBeNull()
    expect(zone("creer")!.querySelector("[data-page-lue]")!.textContent).toMatch(/Le Comptoir d'essai/)
    // L'en-tête change : « Créer » suit, et relit les soirées de cette page-là.
    await act(async () => { enTete.value = "page-cave"; enTete.dispatchEvent(new Event("change", { bubbles: true })) })
    await attendre(() => vi.mocked(compte.soireesDeMaPage).mock.calls.some(c => c[0] === "page-cave"))
    expect(vi.mocked(compte.soireesDeMaPage).mock.calls.map(c => c[0])).toContain("page-cave")
    expect(zone("creer")!.querySelector("[data-page-lue]")!.textContent).toMatch(/La Cave d'essai/)
    // À la main : « Aux couleurs de », sur la même page ; le changer change l'en-tête.
    const main = [...zone("creer")!.querySelectorAll<HTMLElement>('[role="radio"]')].find(b => b.textContent === "Saisir l'annonce")!
    await act(async () => { main.click() })
    const couleurs = zone("creer")!.querySelector<HTMLSelectElement>("select")!
    expect(couleurs.value).toBe("page-cave")
    await act(async () => { couleurs.value = "page-essai"; couleurs.dispatchEvent(new Event("change", { bubbles: true })) })
    expect(hote.querySelector<HTMLSelectElement>('select[aria-label="Page"]')!.value).toBe("page-essai")
    // « Aucune page » reste propre à la saisie : l'en-tête garde sa page.
    await act(async () => { couleurs.value = ""; couleurs.dispatchEvent(new Event("change", { bubbles: true })) })
    expect(zone("creer")!.querySelector<HTMLSelectElement>("select")!.value).toBe("")
    expect(hote.querySelector<HTMLSelectElement>('select[aria-label="Page"]')!.value).toBe("page-essai")
  }, 30000)
})
})
