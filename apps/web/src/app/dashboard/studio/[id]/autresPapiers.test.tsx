// @vitest-environment jsdom
//
// LES PAPIERS SE TÉLÉCHARGENT COMME LE RESTE (v617, G9). Le PDF d'un autre papier partait par
// `window.location.assign` : sur téléphone, il s'ouvrait à la place de l'éditeur. C'est désormais
// un lien de téléchargement, cliqué sur place : la page reste où elle est.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const actions = vi.hoisted(() => ({ generer: vi.fn() }))
vi.mock("@/app/dashboard/studio/actions", () => ({ genererExport: actions.generer }))

import { AutresPapiers } from "./AutresPapiers"

let racine: Root, hote: HTMLDivElement
const cliques: string[] = []
const clicDOrigine = HTMLAnchorElement.prototype.click
beforeEach(() => {
  cliques.length = 0
  HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) { cliques.push(`${this.getAttribute("href")}|${this.hasAttribute("download")}`) }
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); HTMLAnchorElement.prototype.click = clicDOrigine; vi.clearAllMocks() })

/** Attend qu'une condition soit vraie (2 s au plus) : sous charge, la suite d'un clic arrive après plusieurs tours. */
async function attendre(cond: () => boolean) { for (let i = 0; i < 100 && !cond(); i++) await act(async () => { await new Promise(r => setTimeout(r, 20)) }) }

describe("un autre papier se télécharge sans quitter l'éditeur (v617)", () => {
  it("le fichier prêt part par un lien de téléchargement ; l'adresse de la page ne change pas", async () => {
    actions.generer.mockResolvedValue({ ok: true, export: { statut: "pret" } })
    const avant = window.location.href
    await act(async () => { racine.render(<AutresPapiers projetId="p-1" version={3} depuis="" ferme={false} />) })
    const a5 = [...hote.querySelectorAll<HTMLElement>("button, a")].find(b => b.getAttribute("aria-label")?.includes("A5"))
    expect(a5, "le geste A5").toBeTruthy()
    await act(async () => { a5!.click() })
    await attendre(() => cliques.length > 0)
    expect(actions.generer).toHaveBeenCalledWith("p-1", expect.stringMatching(/a5/))
    expect(cliques).toHaveLength(1)
    expect(cliques[0]).toMatch(/^\/api\/studio\/fichier\?projet=p-1&format=a5[^|]*&version=3\|true$/)
    expect(window.location.href).toBe(avant)
    expect(hote.querySelectorAll("a[download]"), "le lien ne reste pas dans la page").toHaveLength(0)
  })
})

describe("C4 — le fichier d'imprimeur sans jargon", () => {
  const geste = (nom: string) => [...hote.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent?.trim() === nom)
  it("une question d'abord (« Qui imprime ? »), puis le papier ; la phrase avant le clic, le détail replié", async () => {
    await act(async () => { racine.render(<AutresPapiers projetId="p-1" version={3} depuis="" ferme={false} />) })
    expect(hote.querySelector("[data-qui-imprime]")?.textContent).toMatch(/^Qui imprime \?/)
    expect(geste("Moi")?.getAttribute("aria-pressed")).toBe("true")
    expect(hote.querySelector("[data-autres-papiers]"), "Moi : les autres papiers").toBeTruthy()
    expect(hote.querySelector("[data-pour-l-imprimeur]"), "pas deux rangées aux mêmes libellés").toBeNull()
    await act(async () => { geste("Un imprimeur")!.click() })
    expect(hote.querySelector("[data-autres-papiers]")).toBeNull()
    expect(hote.querySelector("[data-pour-l-imprimeur]")).toBeTruthy()
    expect(hote.textContent).toContain("Fichier à envoyer tel quel à votre imprimeur.")
    const detail = hote.querySelector<HTMLDetailsElement>("[data-contenu-imprimeur]")!
    expect(detail.open, "le détail technique est replié").toBe(false)
    expect(detail.textContent).toMatch(/Ce que contient ce fichier[^]*300 points par pouce[^]*CMJN/)
  })
  it("en essai, « Un imprimeur » dit que le fichier reste à la formule", async () => {
    await act(async () => { racine.render(<AutresPapiers projetId="p-1" version={3} depuis="" ferme={false} essai />) })
    await act(async () => { geste("Un imprimeur")!.click() })
    expect(hote.querySelector("[data-imprimeur-en-essai]")).toBeTruthy()
    expect(hote.querySelector("[data-pour-l-imprimeur]")).toBeNull()
  })
})
