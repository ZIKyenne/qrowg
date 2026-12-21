// @vitest-environment jsdom
//
// G1 : un fichier en échec dit sa cause, en clair, sous sa ligne (elle était
// chargée, jamais montrée) ; G2 : la photo illisible a sa phrase.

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
import { CAUSE_INCONNUE, PHOTO_ILLISIBLE } from "@/lib/studio/causeDEchec"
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

async function monter(cas: string, erreurs: Record<string, string | null>) {
  const c = casDeLEditeur(cas)
  c.exports = c.exports.map(x => (x.format in erreurs ? { ...x, erreur: erreurs[x.format] } : x))
  await act(async () => {
    racine.render(<ToastProvider><EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} /></ToastProvider>)
  })
  await attendre()
  return c
}

describe("la cause d'un échec de fichier", () => {
  it("sous la ligne en échec : la photo illisible a sa phrase, un message technique est traduit", async () => {
    await monter("programme", { story: PHOTO_ILLISIBLE, post: "TypeError: Cannot read properties of undefined" })
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent === "Story"))
    let causes = [...hote.querySelectorAll('[data-cause-echec]')].map(x => x.textContent)
    expect(causes).toContain(PHOTO_ILLISIBLE)
    await cliquer([...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent === "Post"))
    causes = [...hote.querySelectorAll('[data-cause-echec]')].map(x => x.textContent)
    expect(causes).toContain(CAUSE_INCONNUE)
    expect(hote.textContent).not.toMatch(/TypeError/)
  })
})
