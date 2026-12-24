// @vitest-environment jsdom
//
// F6 (v749) — « Partir d'une photo » : dans « Créer », la photo prise avec le téléphone va sur l'annonce dès
// sa création. Elle ne part pas sans l'attestation des droits ; le serveur vérifie le reste (bancAccesStudio).

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {}, replace() {} }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/dashboard/studio" }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actions", () => ({ retirerPhotoImportee: vi.fn() }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => ({
  creerManuellement: vi.fn(async () => ({ ok: true as const, id: "nouvelle" })),
  preparerDepuisLaPage: vi.fn(), soireesDeMaPage: vi.fn(async () => ({ ok: true as const, soirees: [] })),
}))

import { Creer } from "./CreerUneAnnonce"
import * as compte from "@/app/dashboard/studio/actionsDuCompte"
import { ToastProvider } from "@/components/Toast"
import { IDENTITE } from "@/app/e2e-harness/studio/fixtures"
import type { ImportDePhoto } from "./[id]/importerPhoto"

const PHOTO = "https://base.supabase.test/storage/v1/object/public/page-assets/alice/studio-1797346800000-k3j9x2ab.jpg"
let racine: Root, hote: HTMLDivElement
let importer: ReturnType<typeof vi.fn>
beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
  importer = vi.fn(async () => ({ ok: true as const, url: PHOTO }))
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

const monter = () => act(async () => {
  const double: ImportDePhoto = { importer: importer as unknown as ImportDePhoto["importer"], precedentes: async () => [] }
  racine.render(<ToastProvider><Creer pages={[]} pageSuivie={null} identite={IDENTITE} importDePhoto={double} /></ToastProvider>)
})
const q = <T extends Element = HTMLElement>(s: string) => hote.querySelector<T>(s)
const choisirUnFichier = async () => {
  const champ = q<HTMLInputElement>("[data-partir-photo] input[type=file]")!
  Object.defineProperty(champ, "files", { value: [new File(["x"], "plat.jpg", { type: "image/jpeg" })], configurable: true })
  await act(async () => { champ.dispatchEvent(new Event("change", { bubbles: true })) })
}
const envoyer = async () => { await act(async () => { q<HTMLFormElement>("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })) }) }

describe("F6 — partir d'une photo", () => {
  it("la photo importée s'affiche ; sans les droits rien ne part ; avec, elle part avec l'annonce", async () => {
    await monter()
    expect(q("[data-partir-d-une-photo]"), "le geste est proposé pour une soirée").toBeTruthy()
    await choisirUnFichier()
    expect(importer).toHaveBeenCalledTimes(1)
    expect(q("[data-partir-photo] img")?.getAttribute("src")).toBe(PHOTO)
    await envoyer()
    expect(compte.creerManuellement).not.toHaveBeenCalled()
    expect(hote.textContent).toMatch(/Confirmez vos droits sur la photo/)
    await act(async () => { q<HTMLElement>('[data-partir-photo] [role="switch"]')!.click() })
    await envoyer()
    expect(compte.creerManuellement).toHaveBeenCalledTimes(1)
    expect(vi.mocked(compte.creerManuellement).mock.calls[0][3]).toMatchObject({ photo: PHOTO, attestation: true })
  }, 30000)

  it("un import refusé dit sa raison ; « Retirer la photo » la retire, et l'annonce part sans elle", async () => {
    importer.mockResolvedValueOnce({ ok: false, phrase: "Cette photo n'a pas pu être lue." })
    await monter()
    await choisirUnFichier()
    expect(q("[data-partir-photo] [role=alert]")?.textContent).toBe("Cette photo n'a pas pu être lue.")
    await choisirUnFichier()
    await act(async () => { q<HTMLElement>("[data-retirer-la-photo]")!.click() })
    expect(q("[data-partir-photo] img")).toBeNull()
    await envoyer()
    expect(vi.mocked(compte.creerManuellement).mock.calls[0][3]).not.toHaveProperty("photo")
  }, 30000)
})
