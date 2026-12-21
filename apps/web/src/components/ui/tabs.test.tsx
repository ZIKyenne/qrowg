// @vitest-environment jsdom
// I1 (v635) — les onglets complets : un seul arrêt de tabulation, les flèches, Début
// et Fin, et un panneau lié. La primitive sert toute l'application.
import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { act, useState } from "react"
import { createRoot, type Root } from "react-dom/client"
import { Tabs, toucheDOnglet, proprietesDuPanneau, idDOnglet } from "./Tabs"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

describe("toucheDOnglet", () => {
  const ids = ["a", "b", "c"]
  it("les flèches avancent et reculent en tournant aux deux bouts ; Début et Fin vont aux extrémités", () => {
    expect(toucheDOnglet(ids, "a", "ArrowRight")).toBe("b")
    expect(toucheDOnglet(ids, "c", "ArrowRight")).toBe("a")
    expect(toucheDOnglet(ids, "a", "ArrowLeft")).toBe("c")
    expect(toucheDOnglet(ids, "b", "Home")).toBe("a")
    expect(toucheDOnglet(ids, "b", "End")).toBe("c")
  })
  it("une autre touche ne déplace rien ; une barre vide non plus", () => {
    expect(toucheDOnglet(ids, "a", "Enter")).toBeNull()
    expect(toucheDOnglet(ids, "a", "ArrowDown")).toBeNull()
    expect(toucheDOnglet([], "a", "ArrowRight")).toBeNull()
  })
})

let racine: Root, hote: HTMLDivElement
beforeEach(() => { hote = document.createElement("div"); document.body.appendChild(hote); racine = createRoot(hote) })
afterEach(() => { act(() => racine.unmount()); hote.remove() })

function Banc() {
  const [v, setV] = useState("deux")
  return <>
    <Tabs label="Essai" panneau="p" items={[{ id: "un", label: "Un" }, { id: "deux", label: "Deux" }, { id: "trois", label: "Trois" }]} value={v} onChange={setV} />
    <div {...proprietesDuPanneau("p", v)}>contenu {v}</div>
  </>
}
const onglets = () => [...hote.querySelectorAll<HTMLElement>('[role="tab"]')]
const touche = async (cle: string) => { await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: cle, bubbles: true })) }) }

describe("la barre d'onglets au clavier (I1)", () => {
  it("un seul arrêt de tabulation : l'onglet choisi ; la barre est nommée", async () => {
    await act(async () => { racine.render(<Banc />) })
    expect(hote.querySelector('[role="tablist"]')!.getAttribute("aria-label")).toBe("Essai")
    expect(onglets().map(t => t.tabIndex)).toEqual([-1, 0, -1])
  })
  it("les flèches choisissent l'onglet voisin et y mettent le focus ; Début et Fin aussi", async () => {
    await act(async () => { racine.render(<Banc />) })
    onglets()[1].focus()
    await touche("ArrowRight")
    expect(document.activeElement).toBe(onglets()[2])
    expect(onglets()[2].getAttribute("aria-selected")).toBe("true")
    expect(onglets().map(t => t.tabIndex)).toEqual([-1, -1, 0])
    await touche("ArrowRight")
    expect(document.activeElement, "tourne au bout").toBe(onglets()[0])
    await touche("End")
    expect(document.activeElement).toBe(onglets()[2])
    await touche("Home")
    expect(document.activeElement).toBe(onglets()[0])
    await touche("ArrowLeft")
    expect(document.activeElement).toBe(onglets()[2])
  })
  it("le panneau est lié : chaque onglet le commande, il est nommé par l'onglet choisi", async () => {
    await act(async () => { racine.render(<Banc />) })
    const panneau = hote.querySelector('[role="tabpanel"]')!
    expect(onglets().every(t => t.getAttribute("aria-controls") === "p")).toBe(true)
    expect(panneau.getAttribute("aria-labelledby")).toBe(idDOnglet("p", "deux"))
    expect(document.getElementById(idDOnglet("p", "deux"))!.textContent).toBe("Deux")
    onglets()[1].focus()
    await touche("ArrowLeft")
    expect(panneau.getAttribute("aria-labelledby")).toBe(idDOnglet("p", "un"))
    expect(panneau.textContent).toBe("contenu un")
  })
  it("sans panneau nommé, rien ne pointe dans le vide", async () => {
    await act(async () => { racine.render(<Tabs items={[{ id: "x", label: "X" }]} value="x" onChange={() => {}} />) })
    expect(onglets()[0].hasAttribute("aria-controls")).toBe(false)
  })
})
