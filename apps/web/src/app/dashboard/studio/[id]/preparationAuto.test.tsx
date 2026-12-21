// @vitest-environment jsdom
//
// Étape 2, point 3 — les fichiers se préparent tout seuls, joué dans l'éditeur
// monté. Le cas « pret » du banc a trois fichiers prêts et l'affiche A4 jamais
// préparée : c'est elle qui manque.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const actions = vi.hoisted(() => ({ exporter: vi.fn(), enregistrer: vi.fn(), fin: vi.fn(async () => ({ ok: true })) }))
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {} }) }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => ({
  genererExport: actions.exporter, fichiersPrepares: actions.fin, enregistrerProjet: actions.enregistrer, restaurerEtat: vi.fn(), changerModeleDuProjet: vi.fn(),
  marquerRelu: vi.fn(), declarerAlcool: vi.fn(), prevoirLaStory: vi.fn(), marquerSupport: vi.fn(),
  trancherConflit: vi.fn(), dupliquerProjet: vi.fn(), choisirPhotoEtQr: vi.fn(), attesterPhoto: vi.fn(), confirmerLaDate: vi.fn(), trancherLeRetrait: vi.fn(),
}))

import { EditeurStudio } from "./EditeurStudio"
import { DELAI_PREPARATION, bilanDeLaPreparation } from "./useFichiers"
import { ToastProvider } from "@/components/Toast"
import { casDeLEditeur, JOUR_DU_BANC } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
const images = async (n = 4) => { for (let i = 0; i < n; i++) await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) }) }
const patienter = async (ms: number) => { await act(async () => { await new Promise(r => setTimeout(r, ms)) }); await images() }
const SANS_IMPORT = { importer: async () => ({ ok: false as const, phrase: "" }), precedentes: async () => [] }
const PRET = { ok: true, export: { format: "a4", ecran: 1, statut: "pret", fichier: "x-a4.pdf" } }

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

async function monter(cas = "pret") {
  const c = casDeLEditeur(cas)
  await act(async () => { racine.render(<ToastProvider><EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} importDePhoto={SANS_IMPORT} /></ToastProvider>) })
  await images()
  return c
}
const texte = () => hote.textContent ?? ""
const lienA4 = () => [...hote.querySelectorAll<HTMLAnchorElement>("a")].find(a => /format=a4/.test(a.getAttribute("href") ?? ""))
const bouton = (nom: string) => [...hote.querySelectorAll<HTMLElement>('button, [role="tab"]')].find(b => b.textContent?.trim() === nom)

describe("les fichiers se préparent tout seuls", () => {
  it("à l'ouverture, les fichiers manquants sont préparés sans rien demander, l'un après l'autre, avec une progression, puis ils se téléchargent", async () => {
    let rendre: () => void = () => {}
    actions.exporter.mockImplementation(() => new Promise(r => { rendre = () => r(PRET) }))
    const c = await monter()
    expect(actions.exporter, "pas avant le court calme").not.toHaveBeenCalled()
    expect(lienA4()).toBeUndefined()
    await patienter(DELAI_PREPARATION + 300)
    // Trois fichiers manquent depuis la v530 : le carré, l'écran 16:9 et l'affiche — dans l'ordre de l'éditeur, un seul à la fois.
    expect(actions.exporter).toHaveBeenCalledTimes(1)
    expect(actions.exporter.mock.calls[0]).toEqual([c.projet.id, "carre", false, 1, true, false]) // `true` : le plafond des préparations automatiques ; `false` : pas de rechargement par fichier (J3)
    expect(hote.querySelector("[data-preparation]")?.textContent).toMatch(/0 sur 3/)
    expect(texte()).toMatch(/En cours…/)
    await act(async () => { rendre() }); await images()
    expect(actions.exporter.mock.calls[1]).toEqual([c.projet.id, "paysage", false, 1, true, false])
    expect(hote.querySelector("[data-preparation]")?.textContent).toMatch(/1 sur 3/)
    await act(async () => { rendre() }); await images()
    expect(actions.exporter.mock.calls[2]).toEqual([c.projet.id, "a4", false, 1, true, false])
    expect(lienA4(), "pas encore").toBeUndefined()
    await act(async () => { rendre() }); await images()
    expect(hote.querySelector("[data-preparation]"), "la progression s'efface une fois fini").toBeNull()
    expect(lienA4(), "l'affiche se télécharge, sans avoir rafraîchi la page").toBeTruthy()
    await patienter(DELAI_PREPARATION + 500)
    expect(actions.exporter, "rien à refaire").toHaveBeenCalledTimes(3)
    // J3 : un seul rechargement pour le lot, à la fin.
    expect(actions.fin).toHaveBeenCalledTimes(1)
    expect(actions.fin).toHaveBeenCalledWith(c.projet.id)
  }, 30000)

  it("un échec ne boucle pas et ne dit rien : une seule tentative par version, le bouton reste pour réessayer", async () => {
    actions.exporter.mockResolvedValue({ ok: false, phrase: "Beaucoup de demandes en peu de temps. Réessayez dans quelques minutes." })
    await monter()
    await patienter(DELAI_PREPARATION + 300)
    expect(actions.exporter).toHaveBeenCalledTimes(1)
    await patienter(DELAI_PREPARATION * 2 + 500)
    expect(actions.exporter, "pas de nouvelle tentative automatique").toHaveBeenCalledTimes(1)
    expect(texte(), "aucun message pour un geste que personne n'a fait").not.toMatch(/Beaucoup de demandes/)
    expect(hote.querySelector("[data-pause]"), "un refus ordinaire n'est pas une pause").toBeNull()
    expect(bouton("Préparer le fichier"), "le geste manuel reste offert").toBeTruthy()
    // À la main, la demande part sans le drapeau automatique, et son refus, lui, se dit.
    await act(async () => { bouton("Préparer le fichier")!.click() }); await images()
    expect(actions.exporter).toHaveBeenCalledTimes(2)
    expect(actions.exporter.mock.calls[1][4] ?? false).toBe(false)
    expect(texte()).toMatch(/Beaucoup de demandes/)
  }, 30000)

  it("rien ne se prépare tant qu'on n'est pas sur l'onglet « Publier » ; y revenir lance la préparation", async () => {
    actions.exporter.mockResolvedValue(PRET)
    await monter()
    await act(async () => { bouton("Texte")!.click() }); await images()
    await patienter(DELAI_PREPARATION + 600)
    expect(actions.exporter).not.toHaveBeenCalled()
    await act(async () => { bouton("Publier")!.click() }); await images()
    await patienter(DELAI_PREPARATION + 300)
    // Le carré, l'écran 16:9 et l'affiche.
    expect(actions.exporter).toHaveBeenCalledTimes(3)
  }, 30000)

  it("une annonce retirée de la page ne prépare rien", async () => {
    actions.exporter.mockResolvedValue(PRET)
    await monter("retiree")
    await patienter(DELAI_PREPARATION + 600)
    expect(actions.exporter).not.toHaveBeenCalled()
  }, 30000)
})

describe("« en cours ailleurs » n'est pas un échec (v601)", () => {
  it("le bilan d'une préparation : l'échec d'abord, puis ce qui se rend encore, sinon « tout est prêt »", () => {
    expect(bilanDeLaPreparation(0, 0, false)).toEqual({ ton: "success", phrase: "Tous les fichiers sont prêts" })
    expect(bilanDeLaPreparation(0, 1, false)).toEqual({ ton: "success", phrase: "1 fichier est encore en préparation : il arrive d'ici quelques minutes." })
    expect(bilanDeLaPreparation(0, 3, true).phrase).toBe("3 fichiers sont encore en préparation : ils arrivent d'ici quelques minutes.")
    expect(bilanDeLaPreparation(1, 2, false)).toEqual({ ton: "error", phrase: "1 fichier n'a pas pu être préparé. Réessayez dans un instant." })
    expect(bilanDeLaPreparation(2, 0, true).phrase).toBe("2 fichiers n'ont pas pu être produits. Réessayez dans un instant.")
  })
})

describe("le plafond de préparation se dit (v607)", () => {
  it("refusée par le plafond horaire, la préparation automatique l'écrit sous les fichiers ; une préparation réussie l'efface", async () => {
    actions.exporter.mockResolvedValue({ ok: false, phrase: "Beaucoup de demandes en peu de temps. Réessayez dans quelques minutes.", pause: true })
    await monter()
    await patienter(DELAI_PREPARATION + 300)
    expect(hote.querySelector("[data-pause]")?.textContent).toMatch(/en pause.*reprend dans l'heure/)
    actions.exporter.mockResolvedValue(PRET)
    await act(async () => { bouton("Préparer le fichier")!.click() }); await images()
    await patienter(300)
    expect(hote.querySelector("[data-pause]")).toBeNull()
  }, 30000)
})
