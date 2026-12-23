// @vitest-environment jsdom
//
// D4 — « Partager » fonctionne sur iPhone : la feuille de partage n'accepte que l'autorisation d'un toucher
// récent. Le fichier du format affiché est pris d'avance (sans être compté) ; le toucher appelle le partage
// tout de suite, puis le partage est noté à part.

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
const attendre = async () => { for (let i = 0; i < 6; i++) await act(async () => { await new Promise(r => setTimeout(r, 0)) }) }
const SANS_IMPORT = { importer: async () => ({ ok: false as const, phrase: "" }), precedentes: async () => [] }
const appels: string[] = []
const partage = vi.fn(async () => {})

beforeEach(() => {
  appels.length = 0; partage.mockClear()
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  vi.stubGlobal("fetch", vi.fn(async (u: string) => { appels.push(String(u)); return new Response(new Blob(["PNG"], { type: "image/png" }), { status: String(u).includes("noter=1") ? 204 : 200 }) }))
  Object.defineProperty(navigator, "canShare", { configurable: true, value: () => true })
  Object.defineProperty(navigator, "share", { configurable: true, value: partage })
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.unstubAllGlobals(); vi.clearAllMocks() })

describe("D4 — « Partager » sans attendre", () => {
  it("le fichier est pris d'avance sans être compté ; le toucher partage sans retélécharger, puis note le partage", async () => {
    const c = casDeLEditeur("pret")
    await act(async () => { racine.render(<ToastProvider><EditeurStudio projet={c.projet} exports={c.exports} supports={c.supports} page={c.page} aujourdhui={JOUR_DU_BANC} importDePhoto={SANS_IMPORT} /></ToastProvider>) })
    await act(async () => { [...hote.querySelectorAll<HTMLElement>('[role="tab"]')].find(t => t.textContent?.trim() === "Publier")!.click() })
    await attendre()
    const avance = appels.filter(u => u.includes("precharge=1"))
    expect(avance.length, "le format affiché est pris d'avance").toBeGreaterThan(0)
    expect(appels.filter(u => !u.includes("precharge=1")), "rien d'autre n'est demandé avant le toucher").toEqual([])

    const bouton = [...hote.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent?.trim() === "Partager")!
    expect(bouton, "« Partager » est proposé").toBeTruthy()
    await act(async () => { bouton.click() })
    await attendre()
    expect(partage).toHaveBeenCalledTimes(1)
    const [{ files }] = partage.mock.calls[0] as unknown as [{ files: File[] }]
    expect(files[0]).toBeInstanceOf(File)
    const apres = appels.filter(u => !u.includes("precharge=1"))
    expect(apres, "le partage est noté, sans retélécharger le fichier").toHaveLength(1)
    expect(apres[0]).toContain("noter=1")
    expect(apres[0]).toContain("via=partage")
  })
})
