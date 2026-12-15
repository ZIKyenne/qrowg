// @vitest-environment jsdom
//
// Étape 2, point 1 — toucher l'image, joué dans l'éditeur monté : un glisser à
// la souris déplace l'élément, et tout le geste tient en UN cran d'annulation.
// Les calculs (repères, bornes, recadrage) sont testés dans lib/studio/geste.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {} }) }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => ({
  marquerRelu: vi.fn(), declarerAlcool: vi.fn(), prevoirLaStory: vi.fn(), enregistrerProjet: vi.fn(), genererExport: vi.fn(), marquerSupport: vi.fn(),
  trancherConflit: vi.fn(), changerModeleDuProjet: vi.fn(), dupliquerProjet: vi.fn(), choisirPhotoEtQr: vi.fn(),
  attesterPhoto: vi.fn(), confirmerLaDate: vi.fn(), trancherLeRetrait: vi.fn(),
}))

import { EditeurStudio } from "./EditeurStudio"
import { ToastProvider } from "@/components/Toast"
import { casDeLEditeur, JOUR_DU_BANC } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
const attendre = async () => { for (let i = 0; i < 6; i++) await act(async () => { await new Promise(r => requestAnimationFrame(() => r(null))) }) }
const SANS_IMPORT = { importer: async () => ({ ok: false as const, phrase: "" }), precedentes: async () => [] }

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.setPointerCapture = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

async function monter(cas: string) {
  const c = casDeLEditeur(cas)
  await act(async () => { racine.render(<ToastProvider><EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} importDePhoto={SANS_IMPORT} /></ToastProvider>) })
  await attendre()
}

/** Un événement de pointeur, tel que React l'écoute (jsdom n'a pas toujours PointerEvent). */
async function pointeur(el: Element, type: string, x: number, y: number, pointerType = "mouse", pointerId = 1) {
  const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 })
  Object.defineProperties(ev, { pointerId: { value: pointerId }, pointerType: { value: pointerType } })
  await act(async () => { el.dispatchEvent(ev) })
}
const element = (id: string) => hote.querySelector<HTMLElement>(`[data-apercu-studio] [data-element="${id}"]`)!
const place = (id: string) => ({ left: parseFloat(element(id).style.left), top: parseFloat(element(id).style.top) })
// « Annuler » n'existe à l'écran que s'il y a quelque chose à défaire.
const annuler = () => [...hote.querySelectorAll<HTMLButtonElement>("button")].find(b => b.getAttribute("aria-label") === "Annuler la dernière modification")

describe("toucher l'image", () => {
  it("à la souris, on attrape un élément et on le glisse ; « Annuler » défait le geste entier d'un seul coup", async () => {
    await monter("pret")
    const depart = place("titre")
    expect(annuler(), "rien à défaire au départ").toBeUndefined()

    await pointeur(element("titre"), "pointerdown", 100, 100)
    // Le geste se poursuit sur l'aperçu (le pointeur y est capturé), en plusieurs mouvements.
    for (const y of [120, 150, 190]) { await pointeur(element("titre"), "pointermove", 100, y); await attendre() }
    await pointeur(element("titre"), "pointerup", 100, 190)
    await attendre()

    const apres = place("titre")
    expect(apres.top, "l'élément a suivi vers le bas").toBeGreaterThan(depart.top + 40)
    expect(hote.querySelector("[data-prise]")?.getAttribute("data-prise"), "l'élément attrapé est choisi").toBe("titre")
    expect(annuler()!.disabled).toBe(false)

    await act(async () => { annuler()!.click() }); await attendre()
    expect(place("titre"), "un seul cran d'annulation pour tout le geste").toEqual(depart)
    expect(annuler()!.disabled, "plus rien à défaire : le geste ne faisait qu'un cran").toBe(true)
  })

  it("un simple appui, sans mouvement, ne modifie rien", async () => {
    await monter("pret")
    const depart = place("titre")
    await pointeur(element("titre"), "pointerdown", 100, 100)
    await pointeur(element("titre"), "pointermove", 102, 101)
    await pointeur(element("titre"), "pointerup", 102, 101)
    await attendre()
    expect(place("titre")).toEqual(depart)
    expect(annuler()).toBeUndefined()
  })

  it("au doigt, un élément qui n'est pas encore choisi ne se déplace pas : la page doit pouvoir défiler", async () => {
    await monter("pret")
    const depart = place("titre")
    await pointeur(element("titre"), "pointerdown", 100, 100, "touch")
    await pointeur(element("titre"), "pointermove", 100, 180, "touch")
    await pointeur(element("titre"), "pointerup", 100, 180, "touch")
    await attendre()
    expect(place("titre")).toEqual(depart)
  })

  it("la photo choisie se recadre en glissant sur sa prise, sans se déplacer", async () => {
    await monter("photo")
    await act(async () => { element("photo").click() }); await attendre()
    const prise = hote.querySelector<HTMLElement>('[data-prise="photo"]')!
    expect(prise, "la photo choisie offre sa prise").toBeTruthy()
    expect(prise.querySelector("[data-poignee]"), "pas de poignée sur la photo : on la zoome à deux doigts").toBeNull()
    const depart = place("photo")
    const image = () => element("photo").querySelector<HTMLImageElement>("img")!.style.objectPosition
    expect(image()).toBe("50% 50%")
    await pointeur(prise, "pointerdown", 200, 200, "touch")
    await pointeur(prise, "pointermove", 215, 200, "touch"); await attendre()
    await pointeur(prise, "pointerup", 215, 200, "touch"); await attendre()
    expect(place("photo")).toEqual(depart)
    expect(parseFloat(image()), "glisser à droite montre la gauche de la photo").toBeLessThan(50)
  })
})
