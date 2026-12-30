// @vitest-environment jsdom
//
// L1 — dans l'éditeur : « Voir tous les visuels » montre chaque format à la même hauteur ; toucher un visuel l'ouvre en grand.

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
  attesterPhoto: vi.fn(), confirmerLaDate: vi.fn(), trancherLeRetrait: vi.fn(), lienDeRelecture: vi.fn(),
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

describe("L1 — tous les visuels d'un coup", () => {
  it("la planche montre chaque format de l'annonce, à la même hauteur ; toucher l'affiche l'ouvre en grand", async () => {
    await monter("programme")
    const formats = [...hote.querySelectorAll<HTMLElement>('[role="tablist"][aria-label="Format"] [role="tab"]')].map(f => f.textContent)
    await cliquer(bouton("Voir tous les visuels"))
    const cases = [...document.querySelectorAll<HTMLElement>("[data-planche] [data-planche-format]")]
    expect(cases.map(c => c.nextElementSibling?.textContent?.split(" · ")[0])).toEqual(formats)
    // Même hauteur dans chaque rangée (à l'arrondi près) : les rendus portent leur taille en style.
    for (const rangee of document.querySelectorAll("[data-planche] > div")) {
      const h = [...rangee.querySelectorAll<HTMLElement>("[data-planche-format] > div")].map(d => parseFloat(d.style.height))
      expect(Math.max(...h) - Math.min(...h)).toBeLessThanOrEqual(2)
    }
    const affiche = cases.find(c => c.getAttribute("data-planche-format") === "a4")
    if (affiche) {
      await cliquer(affiche)
      expect(document.querySelector("[data-planche]")).toBeNull()
      expect(document.querySelector('[role="dialog"]')?.textContent).toMatch(/Affiche/)
      expect(hote.querySelector('[role="tablist"][aria-label="Format"] [aria-selected="true"]')?.textContent).toBe("Affiche")
    }
  })
})

describe("L2 et L6 — l'aperçu agrandi", () => {
  it("« Voir en situation » pose la story dans un téléphone ; le zoom 2× double la largeur dans une vue qui défile", async () => {
    await monter("pret")
    await cliquer(bouton("Agrandir l'aperçu"))
    await cliquer(document.querySelector<HTMLElement>("[data-zoom='2']")!)
    const vue = document.querySelector<HTMLElement>("[data-zoom-vue]")!
    expect(vue).toBeTruthy()
    expect(parseFloat((vue.firstElementChild as HTMLElement).style.width)).toBeCloseTo(parseFloat(vue.style.width) * 2, 0)
    await cliquer(document.querySelector<HTMLElement>("[data-en-situation]")!)
    expect(document.querySelector("[data-zoom-vue]")).toBeNull()
    expect(document.querySelector("[data-situation]")?.getAttribute("data-situation")).toBe("telephone")
    expect(document.querySelector("[data-situation]")?.textContent).toMatch(/Envoyer un message/)
  })
  it("le fichier prêt se télécharge depuis la fenêtre ; une annonce à relire n'y offre rien", async () => {
    await monter("pret")
    await cliquer(bouton("Agrandir l'aperçu"))
    expect(document.querySelector<HTMLAnchorElement>("[data-agrandi-telecharger]")?.getAttribute("href")).toMatch(/\/api\/studio\/fichier\?projet=.*&format=story/)
    act(() => racine.unmount()); racine = createRoot(hote)
    await monter("alcool")
    await cliquer(bouton("Agrandir l'aperçu"))
    expect(document.querySelector("[data-agrandi-telecharger]")).toBeNull()
  })
})

describe("L3 — comparer deux styles", () => {
  it("pendant l'essai, « Comparer avec l'actuel » montre les deux côte à côte, à la même taille ; « Garder l'actuel » clôt l'essai", async () => {
    await monter("pret")
    expect(bouton("Comparer avec l'actuel"), "rien à comparer hors essai").toBeFalsy()
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent?.trim() === "Style"))
    await cliquer(bouton("Changer de style"))
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="radio"]')].find(b => b.getAttribute("aria-checked") === "false"))
    await cliquer(bouton("Comparer avec l'actuel"))
    const figures = [...document.querySelectorAll<HTMLElement>("[data-comparaison] [data-compare]")]
    expect(figures.map(f => f.getAttribute("data-compare"))).toEqual(["actuel", "essai"])
    const [a, e] = figures.map(f => f.querySelector<HTMLElement>("figure > div > div")!)
    expect(a.style.width).toBe(e.style.width)
    expect(figures[0].textContent).not.toBe(figures[1].textContent)
    await cliquer([...document.querySelectorAll<HTMLElement>('[role="dialog"] button')].find(b => b.textContent?.trim() === "Garder l'actuel"))
    expect(document.querySelector("[data-comparaison]")).toBeNull()
    expect(bouton("Comparer avec l'actuel")).toBeFalsy()
  })
})

describe("C2 — les trois temps d'un visuel", () => {
  it("le module pur : préparé, téléchargé, publié, dans l'ordre", async () => {
    const { tempsDuVisuel } = await import("@/lib/studio/parcours")
    expect(tempsDuVisuel({ prepare: false, recupere: false, publie: false })).toEqual({ faits: 0, phrase: "Étape 1 sur 3 : à préparer" })
    expect(tempsDuVisuel({ prepare: true, recupere: false, publie: false })).toEqual({ faits: 1, phrase: "Étape 2 sur 3 : à télécharger" })
    expect(tempsDuVisuel({ prepare: true, recupere: true, publie: false })).toEqual({ faits: 2, phrase: "Étape 3 sur 3 : à publier" })
    expect(tempsDuVisuel({ prepare: false, recupere: false, publie: true }).faits).toBe(3)
  })
  it("dans l'onglet Publier : un fichier prêt mais pas récupéré est à l'étape 2", async () => {
    await monter("pret")
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent?.trim() === "Publier"))
    const temps = [...hote.querySelectorAll<HTMLElement>("[data-temps]")]
    expect(temps.length).toBeGreaterThan(0)
    expect(temps[0].getAttribute("data-temps")).toBe("1")
    expect(temps[0].getAttribute("aria-label")).toBe("Étape 2 sur 3 : à télécharger")
    expect(temps[0].textContent).toBe("PréparéTéléchargéPublié")
    // v1383 : coche (fait) et rond (à faire) en icônes, plus en caractères tapés.
    const icones = [...temps[0].querySelectorAll("svg")].map(s => s.getAttribute("class") ?? "")
    expect(icones.map(c => /lucide-check/.test(c) ? "fait" : /lucide-circle/.test(c) ? "à faire" : c)).toEqual(["fait", "à faire", "à faire"])
  })
})

describe("v857 — Publier : les formats à publier d'abord, les autres repliés", () => {
  it("les formats suivis sont dehors ; carré, écran, affiche sous « Autres formats », replié, avec le bouton des facultatifs", async () => {
    await monter("pret")
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent?.trim() === "Publier"))
    const repli = hote.querySelector<HTMLDetailsElement>("[data-autres-formats]")
    expect(repli, "un repli pour les formats facultatifs").toBeTruthy()
    expect(repli!.open, "replié tant qu'on regarde un format suivi").toBe(false)
    expect(repli!.querySelector("summary")?.textContent).toMatch(/Autres formats.*facultatif/)
    const dehors = [...hote.querySelectorAll("li[data-cible]")].filter(li => !li.closest("[data-autres-formats]")).map(li => li.getAttribute("data-cible"))
    expect(dehors.length).toBeGreaterThan(0)
    expect(dehors.some(c => /a4|carre|ecran/.test(c ?? "")), "aucun format facultatif hors du repli").toBe(false)
  })
})

describe("L11 — retirer une annonce de l'écran de la salle", () => {
  it("sur la ligne « Écran de la salle » : « Retirer de l'écran de la salle » écarte ce visuel", async () => {
    const actions = vi.mocked(await import("@/app/dashboard/studio/actions"))
    actions.marquerSupport.mockResolvedValue({ ok: true })
    await monter("pret")
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent?.trim() === "Publier"))
    const lien = hote.querySelector('[data-ecran-pause="non"] button, [data-ecran-pause="non"] a') as HTMLElement | null
    expect(lien?.textContent).toMatch(/Ne pas l.y montrer/)
    expect(hote.querySelector('[data-ecran-pause="non"]')?.textContent, "v849 : l'état est dit avant le geste").toMatch(/Passe sur l.écran de la salle/)
    await cliquer(lien!)
    expect(actions.marquerSupport).toHaveBeenCalledWith("s2", "ecran", "ecarte", undefined)
  })
})

describe("L10 — envoyer à relire", () => {
  it("depuis la planche : le lien est demandé au serveur puis copié ; sans copie possible, il s'affiche à sélectionner", async () => {
    const actions = vi.mocked(await import("@/app/dashboard/studio/actions"))
    actions.lienDeRelecture.mockResolvedValue({ ok: true, lien: "https://qrowg.test/auth/apercu?p=x&e=1&j=y", jours: 7 })
    const copie = vi.fn(async () => {})
    Object.defineProperty(navigator, "clipboard", { value: { writeText: copie }, configurable: true })
    await monter("pret")
    await cliquer(bouton("Voir tous les visuels"))
    await cliquer(document.querySelector<HTMLElement>("[data-envoyer-a-relire]")!)
    expect(actions.lienDeRelecture).toHaveBeenCalledWith("s2")
    expect(copie).toHaveBeenCalledWith("https://qrowg.test/auth/apercu?p=x&e=1&j=y")
    copie.mockRejectedValueOnce(new Error("refus"))
    await cliquer(document.querySelector<HTMLElement>("[data-envoyer-a-relire]")!)
    expect(document.querySelector<HTMLInputElement>("[data-lien-a-relire]")?.value).toBe("https://qrowg.test/auth/apercu?p=x&e=1&j=y")
  })
})
