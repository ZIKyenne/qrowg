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
import { placeDeLaPoignee } from "./ApercuTactile"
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
  // D2 (v658) : la retouche au doigt appartient à l'onglet Style — ailleurs, toucher l'aperçu agrandit ou mène au champ.
  await act(async () => { [...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent?.trim() === "Style")!.click() })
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

// Étape 2, point 7 — le clavier, dans l'éditeur monté. La table des touches est
// testée dans lib/studio/raccourcis ; ici, ce que l'éditeur en fait.
describe("le clavier", () => {
  const touche = async (key: string, o: KeyboardEventInit = {}, cible: EventTarget = document.body) => {
    const ev = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...o })
    await act(async () => { cible.dispatchEvent(ev) }); await attendre()
    return ev
  }
  const choisir = async (id: string) => { await act(async () => { element(id).click() }); await attendre() }

  it("sans élément choisi, les flèches restent à la page ; avec, elles le déplacent — et plusieurs appuis font UN cran d'annulation", async () => {
    await monter("pret")
    const depart = place("titre")
    expect((await touche("ArrowDown")).defaultPrevented, "la page garde ses flèches").toBe(false)
    expect(place("titre")).toEqual(depart)
    await choisir("titre")
    expect(hote.querySelector("[data-aide-clavier]"), "l'aide du clavier se montre avec l'élément choisi").toBeTruthy()
    const ev = await touche("ArrowDown")
    expect(ev.defaultPrevented, "la page ne défile pas pendant qu'on déplace").toBe(true)
    await touche("ArrowDown"); await touche("ArrowDown", { shiftKey: true })
    expect(place("titre").top).toBeGreaterThan(depart.top)
    expect(place("titre").left).toBe(depart.left)
    await touche("z", { ctrlKey: true })
    expect(place("titre"), "Ctrl+Z défait les trois appuis d'un coup").toEqual(depart)
    expect(annuler()!.disabled).toBe(true)
    await touche("z", { ctrlKey: true, shiftKey: true })
    expect(place("titre").top, "Ctrl+Maj+Z rétablit").toBeGreaterThan(depart.top)
  })

  it("I7 : changer d'onglet lâche l'élément — les flèches ne déplacent plus ce qu'on ne voit pas", async () => {
    await monter("pret")
    await choisir("titre")
    expect(hote.querySelector("[data-prise]")).toBeTruthy()
    const depart = place("titre")
    const onglet = (nom: string) => [...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent?.trim() === nom)!
    await act(async () => { onglet("Texte").click() }); await attendre()
    expect(hote.querySelector("[data-prise]"), "plus rien de choisi").toBeNull()
    const ev = await touche("ArrowDown")
    expect(ev.defaultPrevented, "la page garde ses flèches").toBe(false)
    expect(place("titre"), "le titre n'a pas bougé").toEqual(depart)
  })

  it("Échap lâche l'élément, un toucher à côté aussi ; + agrandit", async () => {
    await monter("pret")
    await choisir("titre")
    expect(hote.querySelector("[data-prise]")).toBeTruthy()
    const taille = () => { const p = hote.querySelector<HTMLElement>("[data-prise]")!; return parseFloat(p.style.width) * parseFloat(p.style.height) }
    const avant = taille()
    await touche("+")
    expect(taille()).toBeGreaterThan(avant)
    await touche("Escape")
    expect(hote.querySelector("[data-prise]"), "Échap lâche").toBeNull()
    await choisir("titre")
    expect(hote.querySelector("[data-prise]")).toBeTruthy()
    // Un clic sur l'aperçu, hors de tout élément modifiable.
    await act(async () => { hote.querySelector<HTMLElement>("[data-apercu-studio] [aria-label^='Aperçu']")!.click() }); await attendre()
    expect(hote.querySelector("[data-prise]"), "toucher à côté lâche").toBeNull()
  })

  it("dans un champ de saisie, les flèches et Ctrl+Z restent au champ", async () => {
    await monter("pret")
    await choisir("titre")
    const depart = place("titre")
    const champ = document.createElement("input"); hote.appendChild(champ); champ.focus()
    expect((await touche("ArrowDown", {}, champ)).defaultPrevented).toBe(false)
    expect((await touche("z", { ctrlKey: true }, champ)).defaultPrevented).toBe(false)
    expect(place("titre")).toEqual(depart)
    // Ctrl+S, lui, n'ouvre jamais « Enregistrer la page » du navigateur.
    expect((await touche("s", { ctrlKey: true }, champ)).defaultPrevented).toBe(true)
  })
})

describe("D3 — une sortie visible quand un élément est choisi", () => {
  it("la poignée déborde du bloc, sauf au bord de l'aperçu", () => {
    expect(placeDeLaPoignee({ x: 10, y: 10, w: 100, h: 50 }, 1, 300, 500)).toEqual({ right: -22, bottom: -22 })
    expect(placeDeLaPoignee({ x: 200, y: 10, w: 100, h: 50 }, 1, 300, 500), "bloc au bord droit").toEqual({ right: 0, bottom: -22 })
    expect(placeDeLaPoignee({ x: 0, y: 0, w: 1080, h: 1920 }, 0.3, 324, 576), "photo de fond : tout le cadre").toEqual({ right: 0, bottom: 0 })
  })

  it("« Terminé » apparaît avec l'élément choisi et le lâche", async () => {
    await monter("pret")
    expect(hote.querySelector("[data-terminer]"), "rien de choisi : pas de bouton").toBeNull()
    await pointeur(element("titre"), "pointerdown", 100, 100)
    await pointeur(element("titre"), "pointerup", 100, 100)
    await attendre()
    expect(hote.querySelector("[data-prise]")?.getAttribute("data-prise")).toBe("titre")
    const t = hote.querySelector<HTMLButtonElement>("[data-terminer]")!
    expect(t.textContent).toContain("Terminé")
    await act(async () => { t.click() }); await attendre()
    expect(hote.querySelector("[data-prise]"), "l'élément est lâché").toBeNull()
    expect(hote.querySelector("[data-terminer]")).toBeNull()
  })
})
