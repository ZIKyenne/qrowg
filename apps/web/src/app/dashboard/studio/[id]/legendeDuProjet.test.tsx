// @vitest-environment jsdom
//
// Étape 2, point 4 — la légende modifiable, jouée dans son composant monté :
// ce que le gérant tape devient un fait de la création (donc enregistré et
// annulable comme le reste), et ce qui est copié est ce qui partira.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, useState } from "react"
import { createRoot, type Root } from "react-dom/client"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

import { LegendeDuProjet } from "./LegendeDuProjet"
import { ToastProvider } from "@/components/Toast"
import { legende } from "@/lib/studio/modeles"

const SOIREE = { titre: "Soirée années 80", date: "2026-12-12", heure: "21h", description: "Le DJ de la maison aux platines.", nom: "Le Comptoir", adresse: "3 rue du Port", statut: "prevue" }
let racine: Root, hote: HTMLDivElement
let faits: Record<string, string>
const copie = vi.fn(async (_: string) => {})

function Banc({ depart, modifiable = true, alcool = false }: { depart: Record<string, string>; modifiable?: boolean; alcool?: boolean }) {
  const [f, setF] = useState(depart)
  faits = f
  return <ToastProvider><LegendeDuProjet usage="soiree" faits={f} aConfirmer={[]} alcool={alcool} modifiable={modifiable} onChange={setF} /></ToastProvider>
}
const monter = async (depart: Record<string, string> = SOIREE, o: { modifiable?: boolean; alcool?: boolean } = {}) => { await act(async () => { racine.render(<Banc depart={depart} {...o} />) }) }
const zone = () => hote.querySelector("textarea")!
const region = () => hote.querySelector("[data-legende]")!.getAttribute("data-legende")
const bouton = (texte: string) => [...hote.querySelectorAll("button")].find(b => b.textContent === texte)!
const cliquer = async (b: Element) => { await act(async () => { (b as HTMLElement).click() }) }
async function taper(texte: string) {
  const pose = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!
  await act(async () => { pose.call(zone(), texte); zone().dispatchEvent(new Event("input", { bubbles: true })) })
}

beforeEach(() => {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: copie } })
  hote = document.createElement("div"); document.body.appendChild(hote)
  racine = createRoot(hote)
})
afterEach(() => { act(() => racine.unmount()); hote.remove(); vi.clearAllMocks() })

describe("la légende modifiable (étape 2, point 4)", () => {
  it("au départ : la légende proposée, modifiable ; rien n'est rangé tant qu'il n'y touche pas", async () => {
    await monter()
    expect(zone().value).toBe(legende("soiree", SOIREE))
    expect(zone().readOnly).toBe(false)
    expect(region()).toBe("proposee")
    expect(faits).toEqual(SOIREE)
  })
  it("le compteur se lit en phrase (I6) : « 12 signes sur 2200 », jamais « 12 barre oblique 2200 »", async () => {
    await monter()
    await taper("Ce soir, DJ")
    const lu = hote.querySelector(".sr-only")!
    expect(lu.textContent).toMatch(/^11 signes sur \d+$/)
    expect(lu.previousElementSibling!.getAttribute("aria-hidden")).toBe("true")
  })
  it("ce qu'il tape devient un fait de la création, et c'est ce qui est copié", async () => {
    await monter()
    await taper("Ce samedi, on ressort les vinyles.")
    expect(faits.legende).toBe("Ce samedi, on ressort les vinyles.")
    expect(faits.legende_source).toBe(legende("soiree", SOIREE))
    expect(region()).toBe("perso")
    await cliquer(bouton("Copier la légende"))
    expect(copie).toHaveBeenLastCalledWith("Ce samedi, on ressort les vinyles.")
  })
  it("un mot-dièse s'ajoute d'un toucher et se retire d'un second ; une variante remplace le texte", async () => {
    await monter()
    await taper("Ce samedi.")
    await cliquer(hote.querySelector('[data-mot="#soirée"]')!)
    expect(zone().value).toBe("Ce samedi.\n\n#soirée")
    expect(hote.querySelector('[data-mot="#soirée"]')!.getAttribute("aria-pressed")).toBe("true")
    await cliquer(hote.querySelector('[data-mot="#soirée"]')!)
    expect(zone().value).toBe("Ce samedi.")
    await cliquer(hote.querySelector('[data-variante="invitation"]')!)
    expect(zone().value).toMatch(/On vous attend\./)
    // Revenir à « Complète » : c'est la proposée, plus rien n'est rangé.
    await cliquer(hote.querySelector('[data-variante="complete"]')!)
    expect(faits).toEqual(SOIREE)
    expect(region()).toBe("proposee")
  })
  it("l'annonce a changé depuis : c'est dit, la proposée est copiée, et il choisit", async () => {
    const perimee = { ...SOIREE, statut: "annulee", legende: "Ce samedi, on ressort les vinyles.", legende_source: legende("soiree", SOIREE) }
    await monter(perimee)
    expect(region()).toBe("perimee")
    expect(hote.querySelector('[role="status"]')!.textContent).toMatch(/L'annonce a changé/)
    await cliquer(bouton("Copier la légende"))
    expect(copie.mock.calls[0][0]).toMatch(/^ANNULÉ/)
    // Pas de phrase d'invitation sur une soirée annulée.
    expect(hote.querySelector('[data-variante="invitation"]')).toBeNull()
    await cliquer(bouton("Prendre la légende proposée"))
    expect(faits.legende).toBeUndefined()
    expect(region()).toBe("proposee")
  })
  it("une légende écrite à la main remplacée d'un toucher se retrouve par « Annuler » (v615) ; la proposée, elle, se remplace sans rien dire", async () => {
    await monter()
    const annulerDuToast = () => [...document.querySelectorAll("button")].find(b => b.textContent === "Annuler")
    await cliquer(hote.querySelector('[data-variante="invitation"]')!)
    expect(annulerDuToast(), "rien à retrouver : c'était la proposée").toBeUndefined()
    await taper("Ce samedi, on ressort les vinyles.")
    await cliquer(hote.querySelector('[data-variante="complete"]')!)
    expect(region()).toBe("proposee")
    expect(document.body.textContent).toMatch(/Légende remplacée/)
    await cliquer(annulerDuToast()!)
    expect(zone().value).toBe("Ce samedi, on ressort les vinyles.")
    expect(region()).toBe("perso")
  })
  it("« Ma légende est toujours juste » la remet en service", async () => {
    await monter({ ...SOIREE, heure: "22h", legende: "On ressort les vinyles.", legende_source: legende("soiree", SOIREE) })
    await cliquer(bouton("Ma légende est toujours juste"))
    expect(region()).toBe("perso")
    await cliquer(bouton("Copier la légende"))
    expect(copie).toHaveBeenLastCalledWith("On ressort les vinyles.")
  })
  it("alcool : pas de phrase d'invitation, et la mention sanitaire part avec sa légende", async () => {
    const MENTION = "L'abus d'alcool est dangereux pour la santé. À consommer avec modération."
    await monter({ ...SOIREE, mention: MENTION }, { alcool: true })
    expect(hote.querySelector('[data-variante="invitation"]')).toBeNull()
    await taper("Soirée dégustation.")
    expect(hote.textContent).toMatch(/La mention sanitaire est ajoutée à la fin/)
    await cliquer(bouton("Copier la légende"))
    expect(copie).toHaveBeenLastCalledWith(`Soirée dégustation.\n\n${MENTION}`)
  })
  it("annonce passée ou formule inactive : elle se lit et se copie, sans plus", async () => {
    await monter(SOIREE, { modifiable: false })
    expect(zone().readOnly).toBe(true)
    expect(hote.querySelector("[data-mot]")).toBeNull()
    expect(hote.querySelector("[data-variante]")).toBeNull()
  })
})
