// @vitest-environment jsdom
//
// LES GESTES QUI EFFACENT SE RATTRAPENT (v615, B6). Un geste qu'on peut défaire offre « Annuler » ;
// un geste qu'on ne peut pas défaire demande confirmation, sur place. Joués dans les composants montés.
// (La légende remplacée est jouée dans [id]/legendeDuProjet.test.tsx.)

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const compte = vi.hoisted(() => ({ preferences: vi.fn() }))
vi.mock("next/font/local", () => ({ default: () => ({ style: { fontFamily: "serif" }, className: "", variable: "" }) }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {}, push() {}, replace() {} }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/dashboard/studio" }))
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: ReactNode }) => <a href={href} {...p}>{children}</a> }))
vi.mock("@/app/dashboard/studio/actionsDuCompte", () => ({ enregistrerPreferences: compte.preferences, renvoyerConfirmation: vi.fn(), delierInstagram: vi.fn() }))

import { ToastProvider } from "@/components/Toast"
import { ReglagesDuStudio } from "./ReglagesDuStudio"
import { GalerieDesStyles } from "./GalerieDesStyles"
import { ChoixDeLaPhoto } from "./[id]/ChoixDeLaPhoto"
import { IDENTITE, PREFERENCES } from "@/app/e2e-harness/studio/fixtures"

let racine: Root, hote: HTMLDivElement
beforeEach(() => {
  Element.prototype.scrollIntoView = () => {}
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia
  localStorage.clear(); sessionStorage.clear()
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

const monter = (n: ReactNode) => act(async () => { racine.render(<ToastProvider>{n}</ToastProvider>) })
const bouton = (texte: string) => [...document.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent?.trim() === texte)
/** Attend qu'une condition soit vraie (2 s au plus) : sous charge, la suite d'un clic arrive après plusieurs tours. */
async function attendre(cond: () => boolean) { for (let i = 0; i < 100 && !cond(); i++) await act(async () => { await new Promise(r => setTimeout(r, 20)) }) }
const cliquer = async (b: HTMLElement | undefined) => { expect(b, "bouton introuvable").toBeTruthy(); await act(async () => { b!.click() }); await act(async () => {}) }

describe("retirer le compte Instagram demande confirmation (v615)", () => {
  it("le premier toucher explique ; « Garder le compte » ne retire rien ; « Oui, retirer le compte » retire une fois", async () => {
    const delier = vi.fn(async () => ({ ok: true as const }))
    await monter(<ReglagesDuStudio preferences={PREFERENCES} destinataireBrut="" emailDuCompte="" envoiDisponible={false} identite={IDENTITE} onVoirStyles={() => {}}
      instagram={{ compte: { nom: "lecomptoir", expireLe: "2027-02-01", expire: false } }} delier={delier} />)
    await cliquer(bouton("Retirer ce compte"))
    expect(delier, "rien au premier toucher").not.toHaveBeenCalled()
    expect(hote.querySelector("[data-retrait-demande]")?.textContent).toMatch(/relier de nouveau/)
    await cliquer(bouton("Garder le compte"))
    expect(hote.querySelector("[data-retrait-demande]")).toBeNull()
    expect(delier).not.toHaveBeenCalled()
    await cliquer(bouton("Retirer ce compte"))
    await cliquer(bouton("Oui, retirer le compte"))
    expect(delier).toHaveBeenCalledTimes(1)
  }, 30000)
})

describe("refuser une photo proposée garde celle qui est en place (v615)", () => {
  it("« Garder la photo actuelle » lâche la proposition sans rien écrire ; sans photo en place, le bouton dit « Utiliser sans photo »", async () => {
    const choisir = vi.fn(), onProposee = vi.fn()
    const SANS_IMPORT = { importer: async () => ({ ok: false as const, phrase: "" }), precedentes: async () => [] }
    const photo = (faits: Record<string, string>) => <ChoixDeLaPhoto page={null} faits={faits} fige={false} enCours={false} proposee="https://exemple.test/nouvelle.jpg" onProposee={onProposee} choisir={choisir}
      places={[]} placeDuStyle={null} effetDuStyle={null} importDePhoto={SANS_IMPORT} />
    await monter(photo({ photo: "https://exemple.test/actuelle.jpg" }))
    await cliquer(bouton("Garder la photo actuelle"))
    expect(onProposee).toHaveBeenCalledWith(null)
    expect(choisir, "la photo en place n'est pas retirée").not.toHaveBeenCalled()
    await monter(photo({}))
    expect(bouton("Utiliser sans photo")).toBeTruthy()
  }, 30000)
})

describe("choisir un style pour toutes les annonces se rattrape (v615)", () => {
  it("le toast offre « Annuler », qui remet les styles d'avant, annonce par annonce", async () => {
    compte.preferences.mockResolvedValue({ ok: true, destinataireConfirme: false })
    const avant = PREFERENCES.modeles
    expect(Object.keys(avant).length, "des styles choisis avant").toBeGreaterThan(0)
    await monter(<GalerieDesStyles identite={IDENTITE} modelesActuels={avant} peutChoisir />)
    await attendre(() => !!bouton("Choisir"))
    await cliquer(bouton("Choisir"))
    await attendre(() => compte.preferences.mock.calls.length > 0 && !!bouton("Annuler"))
    expect(compte.preferences).toHaveBeenCalledTimes(1)
    await cliquer(bouton("Annuler"))
    await attendre(() => compte.preferences.mock.calls.length > 1)
    expect(compte.preferences).toHaveBeenCalledTimes(2)
    expect(compte.preferences.mock.calls[1][0]).toEqual({ modeles: avant })
  }, 30000)
})
