// @vitest-environment jsdom
//
// I1 (v635) — dans l'éditeur : les onglets des réglages commandent leur panneau,
// et les formats se parcourent aux flèches comme des onglets.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const actions = vi.hoisted(() => ({ relu: vi.fn(), photoEtQr: vi.fn(async () => null) }))
// next/font n'existe qu'à la compilation Next : une police vide suffit ici.
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {} }) }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => ({
  marquerRelu: actions.relu,
  declarerAlcool: vi.fn(), prevoirLaStory: vi.fn(), enregistrerProjet: vi.fn(), genererExport: vi.fn(), marquerSupport: vi.fn(),
  trancherConflit: vi.fn(), changerModeleDuProjet: vi.fn(), dupliquerProjet: vi.fn(), choisirPhotoEtQr: actions.photoEtQr,
  attesterPhoto: vi.fn(), confirmerLaDate: vi.fn(), trancherLeRetrait: vi.fn(),
}))

import { EditeurStudio } from "./EditeurStudio"
import { ToastProvider } from "@/components/Toast"
import { casDeLEditeur, JOUR_DU_BANC } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
const attendre = async () => { for (let i = 0; i < 12; i++) await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) }) }
const bouton = (nom: string | RegExp) => [...hote.querySelectorAll<HTMLElement>("button, a")].find(b => typeof nom === "string" ? b.textContent?.trim() === nom : nom.test(b.textContent ?? ""))
const cliquer = async (el: HTMLElement | undefined) => { expect(el, "élément introuvable").toBeTruthy(); await act(async () => { el!.click() }); await attendre() }

beforeEach(() => {
  // jsdom : ni mise en page ni requêtes média.
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  if (!(globalThis as { CSS?: { escape?: unknown } }).CSS?.escape) (globalThis as unknown as { CSS: { escape: (s: string) => string } }).CSS = { escape: (s: string) => s.replace(/[":\\]/g, "\\$&") }
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })


async function monter(cas: string) {
  const c = casDeLEditeur(cas)
  await act(async () => {
    racine.render(<ToastProvider><EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} /></ToastProvider>)
  })
  await attendre()
}
const touche = async (cle: string) => { await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: cle, bubbles: true })) }); await attendre() }

describe("les onglets de l'éditeur (I1)", () => {
  it("les réglages : une barre nommée, un panneau lié à l'onglet choisi", async () => {
    await monter("programme")
    const barre = hote.querySelector('[role="tablist"][aria-label="Réglages de l\'annonce"]')!
    expect(barre).toBeTruthy()
    const panneau = hote.querySelector('[role="tabpanel"]')!
    const choisi = barre.querySelector('[aria-selected="true"]')!
    expect(panneau.getAttribute("aria-labelledby")).toBe(choisi.id)
    expect((choisi as HTMLElement).tabIndex).toBe(0)
    ;(choisi as HTMLElement).focus()
    await touche("ArrowRight")
    const suivant = barre.querySelector('[aria-selected="true"]')!
    expect(suivant).not.toBe(choisi)
    expect(document.activeElement).toBe(suivant)
    expect(panneau.getAttribute("aria-labelledby")).toBe(suivant.id)
  })
  it("les formats : un seul arrêt de tabulation, les flèches passent au format voisin", async () => {
    await monter("programme")
    const formats = () => [...hote.querySelectorAll<HTMLElement>('[role="tablist"][aria-label="Format"] [role="tab"]')]
    expect(formats().length).toBeGreaterThan(1)
    expect(formats().filter(f => f.tabIndex === 0)).toHaveLength(1)
    const depart = formats().find(f => f.tabIndex === 0)!
    depart.focus()
    await touche("ArrowRight")
    const i = formats().indexOf(depart)
    expect(document.activeElement?.textContent).toBe(formats()[(i + 1) % formats().length].textContent)
    expect(formats()[(i + 1) % formats().length].getAttribute("aria-selected")).toBe("true")
    await touche("Home")
    expect(formats()[0].getAttribute("aria-selected")).toBe("true")
  })
})

describe("C3 — un premier usage guidé, en trois phrases", () => {
  it("la première fois, le bandeau dit quoi faire ; refermé, il ne revient plus", async () => {
    localStorage.clear()
    await monter("programme")
    const guide = () => hote.querySelector("[data-guide]")
    expect(guide()?.textContent).toMatch(/1\. Vérifiez le texte.*2\. Choisissez un style.*3\. Récupérez vos visuels/)
    await cliquer(bouton("Compris"))
    expect(guide()).toBeNull()
    act(() => racine.unmount()); racine = createRoot(hote)
    await monter("programme")
    expect(guide(), "refermé une fois, il ne revient plus").toBeNull()
    localStorage.clear()
  })
})

describe("C9 — une aide en contexte, par onglet", () => {
  it("le « ? » ouvre trois lignes sur l'onglet ouvert, et suit l'onglet choisi", async () => {
    await monter("programme")
    const aide = () => hote.querySelector<HTMLElement>("[data-aide-onglet] [role=note]")
    const q = () => hote.querySelector<HTMLButtonElement>("[data-aide-onglet] button")!
    expect(aide()).toBeNull()
    expect(q().getAttribute("aria-label")).toBe("Aide : onglet Publier")
    await cliquer(q())
    expect(q().getAttribute("aria-expanded")).toBe("true")
    expect(aide()!.querySelectorAll("li")).toHaveLength(3)
    expect(aide()!.textContent).toMatch(/Télécharger/)
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tablist"][aria-label="Réglages de l\'annonce"] [role="tab"]')].find(b => b.textContent?.trim() === "Style"))
    expect(aide()!.textContent).toMatch(/Échap le lâche/)
  })
})

describe("C6 — le QR périmé se met à jour d'un geste", () => {
  it("« Mettre à jour le QR » redemande le QR de la page, sans passer par le désactiver", async () => {
    const c = casDeLEditeur("pret")
    const projet = { ...c.projet, faits: { ...c.projet.faits, qr: "https://qrowg.com/ancienne-adresse" } }
    await act(async () => {
      racine.render(<ToastProvider><EditeurStudio projet={projet} exports={c.exports} supports={c.supports} page={{ ...c.page, qrAJour: false }} aujourdhui={JOUR_DU_BANC} /></ToastProvider>)
    })
    await attendre()
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tablist"][aria-label="Réglages de l\'annonce"] [role="tab"]')].find(b => b.textContent?.trim() === "Style"))
    await cliquer(bouton("Régler l'affiche A4 (fond, QR)"))
    const alerte = hote.querySelector("[data-qr-perime]")
    expect(alerte?.textContent).toMatch(/ne mène plus/)
    await cliquer(bouton("Mettre à jour le QR"))
    expect(actions.photoEtQr).toHaveBeenCalledWith(c.projet.id, expect.any(Number), { qr: true })
  })
})

describe("D2 — toucher l'aperçu ne fait plus sauter la page", () => {
  const apercu = () => hote.querySelector<HTMLElement>("[data-geste-apercu]")!
  const onglet = () => hote.querySelector('[role="tablist"][aria-label="Réglages de l\'annonce"] [aria-selected="true"]')!.textContent
  it("depuis Publier, un toucher agrandit — on reste sur Publier", async () => {
    await monter("programme")
    const avant = onglet()
    expect(apercu().dataset.gesteApercu).toBe("agrandir")
    await cliquer(apercu().querySelector<HTMLElement>("[data-element]") ?? apercu())
    expect(onglet()).toBe(avant)
    expect(document.querySelector('[role="dialog"]')).toBeTruthy()
  })
  it("depuis Texte, toucher un texte met le curseur dans son champ, sans changer d'onglet", async () => {
    await monter("programme")
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tablist"][aria-label="Réglages de l\'annonce"] [role="tab"]')].find(b => /texte/i.test(b.textContent ?? "")))
    expect(apercu().dataset.gesteApercu).toBe("aller-au-champ")
    const champs = [...hote.querySelectorAll<HTMLElement>("[data-panneau-studio] [data-champ]")].map(c => c.dataset.champ)
    const texte = [...apercu().querySelectorAll<HTMLElement>("[data-element]")].find(e => champs.includes(e.dataset.element))
    expect(texte, "un texte de l'aperçu qui a son champ").toBeTruthy()
    const avant = onglet()
    await cliquer(texte)
    expect(onglet()).toBe(avant)
    expect((document.activeElement as HTMLElement | null)?.dataset.champ).toBe(texte!.dataset.element)
  })
})

describe("v831-832 — l'onglet Style montre d'abord l'essentiel, et chaque onglet mène au suivant", () => {
  const onglet = (nom: string) => [...hote.querySelectorAll<HTMLElement>('[role="tablist"][aria-label="Réglages de l\'annonce"] [role="tab"]')].find(b => b.textContent?.trim() === nom)
  it("les onglets suivent l'ordre des étapes, et « Étape suivante » mène de Texte à Style puis à Publier", async () => {
    await monter("pret")
    expect([...hote.querySelectorAll('[role="tablist"][aria-label="Réglages de l\'annonce"] [role="tab"]')].map(t => t.textContent?.trim())).toEqual(["Texte", "Style", "Publier"])
    await cliquer(onglet("Texte"))
    expect(hote.querySelector("[data-sert-onglet]")?.textContent).toMatch(/Ce que dit l'annonce/)
    await cliquer(bouton(/Étape suivante : le style/))
    expect(onglet("Style")?.getAttribute("aria-selected")).toBe("true")
    await cliquer(bouton(/Étape suivante : publier/))
    expect(onglet("Publier")?.getAttribute("aria-selected")).toBe("true")
    expect(hote.querySelector("[data-etape-suivante]"), "Publier est la dernière étape").toBeNull()
  })
  it("police, nom et couleur principale se replient sous « Plus de réglages », qui dit ce qui a été changé", async () => {
    const c = casDeLEditeur("pret")
    const projet = { ...c.projet, faits: { ...c.projet.faits, accent: "#C8102E" } }
    await act(async () => { racine.render(<ToastProvider><EditeurStudio projet={projet} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} /></ToastProvider>) })
    await attendre()
    await cliquer(onglet("Style"))
    expect(hote.querySelector('[data-liberte="police"]')).toBeNull()
    expect(hote.querySelector("#mp-plus-titre")?.textContent).toMatch(/1 modifié/)
    await cliquer(hote.querySelector<HTMLElement>("[data-plus-de-reglages]")!)
    expect(hote.querySelector('[data-liberte="police"]')).toBeTruthy()
  })
})
