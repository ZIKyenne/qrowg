// @vitest-environment jsdom
//
// G8 : un brouillon retrouvé (autre onglet, enregistrement refusé) dit ce qui diffère
// de l'écran, et ce que « Les reprendre » en fait.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const actions = vi.hoisted(() => ({ relu: vi.fn() }))
// next/font n'existe qu'à la compilation Next : une police vide suffit ici.
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {} }) }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => ({
  marquerRelu: actions.relu,
  declarerAlcool: vi.fn(), prevoirLaStory: vi.fn(), enregistrerProjet: vi.fn(), genererExport: vi.fn(), marquerSupport: vi.fn(),
  trancherConflit: vi.fn(), changerModeleDuProjet: vi.fn(), dupliquerProjet: vi.fn(), choisirPhotoEtQr: vi.fn(),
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

async function monter(cas: string, brouillon?: (c: ReturnType<typeof casDeLEditeur>) => unknown) {
  const c = casDeLEditeur(cas)
  if (brouillon) localStorage.setItem(`qrowg-studio-brouillon-${c.projet.id}`, JSON.stringify(brouillon(c)))
  await act(async () => {
    racine.render(<ToastProvider><EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} /></ToastProvider>)
  })
  await attendre()
  return c
}

describe("le brouillon retrouvé (G8)", () => {
  afterEach(() => localStorage.clear())
  it("le bandeau nomme ce qui diffère ; « Les reprendre » remet le brouillon à l'écran", async () => {
    await monter("perime", c => ({ faits: { ...c.projet.faits, titre: "Blind test" }, retouches: c.projet.retouches, modele_id: c.projet.modele_id }))
    const bandeau = hote.querySelector("[data-brouillon]")
    expect(bandeau?.textContent).toMatch(/: « Nom de la soirée »\. « Les reprendre » remplace ce qui est à l'écran\./)
    expect(hote.textContent, "avant : l'écran garde son texte").not.toMatch(/blind test/i)
    await cliquer(bouton("Les reprendre"))
    expect(hote.querySelector("[data-brouillon]")).toBeNull()
    // L'aperçu montre maintenant le texte du brouillon.
    expect(hote.textContent).toMatch(/blind test/i)
  })
})
