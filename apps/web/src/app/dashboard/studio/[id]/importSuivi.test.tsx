// @vitest-environment jsdom
//
// G7 : l'import d'une photo dit où il en est (« Préparation de la photo… »,
// puis « Envoi de la photo… ») et s'annule. Annulé, il ne propose rien et ne
// dit pas d'erreur — même si l'envoi finit après coup.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

import { ChoixDeLaPhoto } from "./ChoixDeLaPhoto"
import type { ImportDePhoto, ResultatImport, SuiviDImport } from "./importerPhoto"

let racine: Root, hote: HTMLDivElement
beforeEach(() => { hote = document.createElement("div"); document.body.appendChild(hote); racine = createRoot(hote) })
afterEach(() => { act(() => racine.unmount()); hote.remove() })

/** Un import piloté par le test : il dit ses étapes quand on le lui demande, et finit quand on le décide. */
function importPilote() {
  const appels: { suivi: SuiviDImport; finir: (r: ResultatImport) => void }[] = []
  const double: ImportDePhoto = {
    importer: (_f, suivi = {}) => new Promise<ResultatImport>(finir => { suivi.etape?.("preparation"); appels.push({ suivi, finir }) }),
    precedentes: async () => [],
  }
  return { double, appels }
}

async function monter(double: ImportDePhoto, onProposee = vi.fn()) {
  await act(async () => {
    racine.render(<ChoixDeLaPhoto page={null} faits={{}} fige={false} enCours={false} proposee={null} onProposee={onProposee} choisir={vi.fn()}
      places={[]} placeDuStyle={null} effetDuStyle={null} importDePhoto={double} />)
  })
  return onProposee
}
async function choisirUnFichier() {
  const champ = hote.querySelector<HTMLInputElement>('input[type="file"]')!
  Object.defineProperty(champ, "files", { configurable: true, value: [new File(["x"], "plat.jpg", { type: "image/jpeg" })] })
  await act(async () => { champ.dispatchEvent(new Event("change", { bubbles: true })) })
}
const etape = () => hote.querySelector("[data-etape-import]")
const annuler = () => [...hote.querySelectorAll("button")].find(b => b.textContent === "Annuler")

describe("l'import de photo montre où il en est (G7)", () => {
  it("préparation, puis envoi, puis la photo proposée", async () => {
    const { double, appels } = importPilote()
    const onProposee = await monter(double)
    await choisirUnFichier()
    expect(etape()?.textContent).toMatch(/Préparation de la photo/)
    await act(async () => { appels[0].suivi.etape?.("envoi") })
    expect(etape()?.textContent).toMatch(/Envoi de la photo/)
    await act(async () => { appels[0].finir({ ok: true, url: "https://stock.test/studio-1.jpg" }) })
    expect(etape()).toBeNull()
    expect(onProposee).toHaveBeenCalledWith("https://stock.test/studio-1.jpg")
  })

  it("annulé : plus d'étape, aucune erreur, rien de proposé — même si l'envoi finit après", async () => {
    const { double, appels } = importPilote()
    const onProposee = await monter(double)
    await choisirUnFichier()
    await act(async () => { appels[0].suivi.etape?.("envoi") })
    await act(async () => { annuler()!.click() })
    expect(appels[0].suivi.signal?.aborted).toBe(true)
    expect(etape()).toBeNull()
    await act(async () => { appels[0].finir({ ok: true, url: "https://stock.test/tard.jpg" }) })
    expect(onProposee).not.toHaveBeenCalled()
    expect(hote.querySelector('[role="alert"]')).toBeNull()
  })

  it("annulé puis relancé : la fin tardive du premier n'efface pas le second", async () => {
    const { double, appels } = importPilote()
    const onProposee = await monter(double)
    await choisirUnFichier()
    await act(async () => { annuler()!.click() })
    await choisirUnFichier()
    expect(appels).toHaveLength(2)
    await act(async () => { appels[0].finir({ ok: false, phrase: "", annule: true }) })
    expect(etape()?.textContent, "le second est toujours en cours").toMatch(/Préparation/)
    await act(async () => { appels[1].finir({ ok: true, url: "https://stock.test/second.jpg" }) })
    expect(onProposee).toHaveBeenCalledWith("https://stock.test/second.jpg")
    expect(onProposee).toHaveBeenCalledTimes(1)
  })
})

describe("retirer une photo importée de la liste (G7)", () => {
  const PHOTO = "https://stock.test/alice/studio-1765000000000-a1b2c3.jpg"
  async function monterAvec(retirer: ImportDePhoto["retirer"], onProposee = vi.fn()) {
    const double: ImportDePhoto = { importer: async () => ({ ok: false, phrase: "" }), precedentes: async () => [PHOTO], retirer }
    await act(async () => {
      racine.render(<ChoixDeLaPhoto page={null} faits={{}} fige={false} enCours={false} proposee={PHOTO} onProposee={onProposee} choisir={vi.fn()}
        places={[]} placeDuStyle={null} effetDuStyle={null} importDePhoto={double} />)
    })
    await act(async () => { await Promise.resolve() })
    return onProposee
  }
  const bouton = () => hote.querySelector<HTMLButtonElement>("[data-retirer-photo]")

  it("retirée : elle quitte la liste et n'est plus proposée", async () => {
    const retirer = vi.fn(async () => ({ ok: true as const }))
    const onProposee = await monterAvec(retirer)
    await act(async () => { bouton()!.click() })
    expect(retirer).toHaveBeenCalledWith(PHOTO)
    expect(onProposee).toHaveBeenCalledWith(null)
    expect(hote.querySelector('[aria-label="Photo importée 1"]'), "plus dans la liste").toBeNull()
  })

  it("refusée par le serveur (une création la porte) : la phrase s'affiche, la photo reste", async () => {
    const onProposee = await monterAvec(async () => ({ ok: false, phrase: "Cette photo sert encore à une création." }))
    await act(async () => { bouton()!.click() })
    expect(hote.querySelector('[role="alert"]')?.textContent).toContain("sert encore à une création")
    expect(onProposee).not.toHaveBeenCalled()
    expect(hote.querySelector('[aria-label="Photo importée 1"]')).not.toBeNull()
  })
})
