// @vitest-environment jsdom
// I2 (v636) — la primitive « choix unique » : un seul arrêt de tabulation, les
// flèches (les quatre pour une grille), Début et Fin ; le choix suit le focus.
import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { act, useState } from "react"
import { createRoot, type Root } from "react-dom/client"
import { arretDuChoix, auClavierDuChoix, toucheDuChoix } from "./choixUnique"
import { toucheDOnglet } from "./Tabs"

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const ids = ["a", "b", "c"]

describe("toucheDuChoix", () => {
  it("dans une grille, bas et droite avancent, haut et gauche reculent ; tout tourne aux deux bouts", () => {
    expect(toucheDuChoix(ids, "a", "ArrowDown")).toBe("b")
    expect(toucheDuChoix(ids, "a", "ArrowRight")).toBe("b")
    expect(toucheDuChoix(ids, "a", "ArrowUp")).toBe("c")
    expect(toucheDuChoix(ids, "c", "ArrowDown")).toBe("a")
    expect(toucheDuChoix(ids, "b", "Home")).toBe("a")
    expect(toucheDuChoix(ids, "b", "End")).toBe("c")
  })
  it("une barre horizontale (les onglets) laisse haut et bas à la page", () => {
    expect(toucheDuChoix(ids, "a", "ArrowDown", "horizontal")).toBeNull()
    expect(toucheDOnglet(ids, "a", "ArrowDown")).toBeNull()
    expect(toucheDOnglet(ids, "a", "ArrowRight")).toBe("b")
  })
  it("un choix absent de la liste (une option désactivée, un filtre qui l'a écartée) : on entre par un bout", () => {
    expect(toucheDuChoix(ids, "z", "ArrowRight")).toBe("a")
    expect(toucheDuChoix(ids, "z", "ArrowLeft")).toBe("c")
    expect(toucheDuChoix(ids, "a", "Enter")).toBeNull()
  })
})

describe("arretDuChoix", () => {
  it("un seul arrêt : le choix courant, sinon le premier", () => {
    expect(ids.map(i => arretDuChoix(ids, "b", i))).toEqual([-1, 0, -1])
    expect(ids.map(i => arretDuChoix(ids, "z", i))).toEqual([0, -1, -1])
  })
})

let racine: Root, hote: HTMLDivElement
beforeEach(() => { hote = document.createElement("div"); document.body.appendChild(hote); racine = createRoot(hote) })
afterEach(() => { act(() => racine.unmount()); hote.remove() })

function Groupe() {
  const [v, setV] = useState("b")
  return (
    <div role="radiogroup" aria-label="Essai" onKeyDown={auClavierDuChoix(ids, v, setV)}>
      {ids.map(i => <button key={i} type="button" role="radio" aria-checked={v === i} data-choix-id={i} tabIndex={arretDuChoix(ids, v, i)}>{i}</button>)}
    </div>
  )
}
const options = () => [...hote.querySelectorAll<HTMLElement>('[role="radio"]')]
const touche = async (cle: string) => { await act(async () => { document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: cle, bubbles: true })) }) }

describe("un groupe monté", () => {
  it("les flèches choisissent le voisin, y mettent le focus, et l'arrêt de tabulation suit", async () => {
    await act(async () => { racine.render(<Groupe />) })
    options()[1].focus()
    await touche("ArrowDown")
    expect(document.activeElement).toBe(options()[2])
    expect(options()[2].getAttribute("aria-checked")).toBe("true")
    expect(options().map(o => o.tabIndex)).toEqual([-1, -1, 0])
    await touche("Home")
    expect(document.activeElement).toBe(options()[0])
    expect(options()[0].getAttribute("aria-checked")).toBe("true")
  })
})
