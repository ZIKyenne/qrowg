import { describe, it, expect } from "vitest"
import { commandeDe, estUnChamp, memeGeste, retoucheApres, PAS, GRAND_PAS, CRAN, SUITE_MS } from "./raccourcis"

const STORY = { w: 1080, h: 1920 }

describe("raccourcis de l'éditeur — une touche, une commande", () => {
  it("enregistrer, annuler, rétablir : Ctrl ou Cmd, majuscule ou non", () => {
    for (const mod of [{ ctrl: true }, { meta: true }]) {
      expect(commandeDe({ key: "s", ...mod })).toEqual({ quoi: "enregistrer" })
      expect(commandeDe({ key: "S", ...mod })).toEqual({ quoi: "enregistrer" })
      expect(commandeDe({ key: "z", ...mod })).toEqual({ quoi: "annuler" })
      expect(commandeDe({ key: "Z", shift: true, ...mod })).toEqual({ quoi: "retablir" })
      expect(commandeDe({ key: "y", ...mod })).toEqual({ quoi: "retablir" })
    }
    // Sans Ctrl, ces lettres ne font rien ; avec Alt (AltGr sur un clavier français), non plus.
    for (const key of ["s", "z", "y"]) expect(commandeDe({ key, selection: true })).toBeNull()
    expect(commandeDe({ key: "z", ctrl: true, alt: true })).toBeNull()
  })

  it("dans un champ, les touches sont au champ : son annulation, ses flèches, son Échap — seul « enregistrer » passe", () => {
    const champ = { dansUnChamp: true, selection: true }
    expect(commandeDe({ key: "z", ctrl: true, ...champ })).toBeNull()
    expect(commandeDe({ key: "y", ctrl: true, ...champ })).toBeNull()
    for (const key of ["ArrowLeft", "ArrowUp", "+", "-", "Escape"]) expect(commandeDe({ key, ...champ }), key).toBeNull()
    expect(commandeDe({ key: "s", ctrl: true, ...champ })).toEqual({ quoi: "enregistrer" })
  })

  it("une fenêtre ouverte garde tout le clavier", () => {
    for (const t of [{ key: "s", ctrl: true }, { key: "z", ctrl: true }, { key: "ArrowLeft", selection: true }, { key: "Escape", selection: true }])
      expect(commandeDe({ ...t, fenetreOuverte: true })).toBeNull()
  })

  it("les touches d'un élément ne valent que s'il y en a un de choisi", () => {
    for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "=", "-", "Escape"]) {
      expect(commandeDe({ key }), key).toBeNull()
      expect(commandeDe({ key, selection: true }), key).not.toBeNull()
    }
    expect(commandeDe({ key: "ArrowLeft", selection: true })).toEqual({ quoi: "deplacer", fx: -PAS, fy: 0 })
    expect(commandeDe({ key: "ArrowDown", selection: true, shift: true })).toEqual({ quoi: "deplacer", fx: 0, fy: GRAND_PAS })
    expect(commandeDe({ key: "+", selection: true })).toEqual({ quoi: "agrandir", rapport: CRAN })
    expect(commandeDe({ key: "-", selection: true })).toEqual({ quoi: "agrandir", rapport: 1 / CRAN })
    expect(commandeDe({ key: "Escape", selection: true })).toEqual({ quoi: "lacher" })
    // Ctrl + flèche reste au navigateur.
    expect(commandeDe({ key: "ArrowLeft", ctrl: true, selection: true })).toBeNull()
    for (const key of ["a", "Enter", "Tab", " ", "Delete"]) expect(commandeDe({ key, selection: true }), key).toBeNull()
  })
})

describe("raccourcis de l'éditeur — l'effet sur l'élément", () => {
  it("une flèche déplace d'un demi pour cent, Maj de cinq ; les bornes sont celles du doigt", () => {
    const d = (key: string, shift = false) => commandeDe({ key, shift, selection: true })!
    expect(retoucheApres({}, d("ArrowRight"), STORY)).toEqual({ dx: 0.005, dy: 0 })
    expect(retoucheApres({ dx: 0.1, echelle: 1.2 }, d("ArrowUp", true), STORY)).toEqual({ dx: 0.1, dy: -0.05, echelle: 1.2 })
    let r = {}
    for (let i = 0; i < 30; i++) r = retoucheApres(r, d("ArrowLeft", true), STORY)
    expect(r).toMatchObject({ dx: -0.5 })
  })

  it("plus et moins changent la taille, bornée ; aller puis retour revient au départ", () => {
    const plus = commandeDe({ key: "+", selection: true })!, moins = commandeDe({ key: "-", selection: true })!
    expect(retoucheApres({}, plus, STORY).echelle).toBe(1.05)
    expect(retoucheApres(retoucheApres({}, plus, STORY), moins, STORY).echelle).toBe(1)
    let r = {}
    for (let i = 0; i < 40; i++) r = retoucheApres(r, plus, STORY)
    expect((r as { echelle: number }).echelle).toBe(1.8)
    for (let i = 0; i < 80; i++) r = retoucheApres(r, moins, STORY)
    expect((r as { echelle: number }).echelle).toBe(0.5)
    // Une commande qui ne touche pas l'élément le rend tel quel.
    const depart = { dx: 0.1 }
    expect(retoucheApres(depart, { quoi: "annuler" }, STORY)).toBe(depart)
  })

  it("la photo : les flèches la recadrent dans son cadre, plus et moins la zooment — elle ne quitte pas sa place", () => {
    const cadre = { w: 1080, h: 600 }
    const zoomee = retoucheApres({}, commandeDe({ key: "+", selection: true })!, STORY, cadre)
    expect(zoomee).toEqual({ cadrage: { x: 0.5, y: 0.5, zoom: 1.05 } })
    const glissee = retoucheApres(zoomee, commandeDe({ key: "ArrowRight", selection: true })!, STORY, cadre)
    expect(glissee.dx).toBeUndefined()
    expect(glissee.cadrage!.x).toBeLessThan(0.5)
    expect(glissee.cadrage!.y).toBe(0.5)
    expect(retoucheApres(zoomee, commandeDe({ key: "-", selection: true })!, STORY, cadre).cadrage).toEqual({ x: 0.5, y: 0.5 })
  })

  it("un champ où l'on écrit, et rien d'autre", () => {
    const el = (tagName: string, type?: string) => ({ tagName, getAttribute: (n: string) => (n === "type" ? type ?? null : null) })
    for (const e of [el("INPUT"), el("input", "date"), el("INPUT", "color"), el("TEXTAREA"), el("SELECT"), { tagName: "DIV", isContentEditable: true }]) expect(estUnChamp(e)).toBe(true)
    for (const e of [el("BUTTON"), el("A"), el("DIV"), el("INPUT", "checkbox"), el("INPUT", "radio"), el("INPUT", "file"), null, undefined]) expect(estUnChamp(e)).toBe(false)
  })

  it("des touches rapprochées sur le même élément font un seul cran d'« Annuler »", () => {
    expect(memeGeste(null, "titre", "deplacer", 1000)).toBe(false)
    const avant = { id: "titre", quoi: "deplacer", t: 1000 }
    expect(memeGeste(avant, "titre", "deplacer", 1000 + SUITE_MS - 1)).toBe(true)
    expect(memeGeste(avant, "titre", "deplacer", 1000 + SUITE_MS)).toBe(false)
    expect(memeGeste(avant, "date", "deplacer", 1100)).toBe(false)
    expect(memeGeste(avant, "titre", "agrandir", 1100)).toBe(false)
  })
})

import { memeSaisie, SAISIE_MS } from "./raccourcis"

describe("les frappes d'un même champ font un seul cran d'« Annuler » (v610)", () => {
  it("même champ et sans pause : la même saisie ; autre champ, ou une pause : une nouvelle", () => {
    expect(memeSaisie(null, "titre", 1000)).toBe(false)
    const avant = { id: "titre", t: 1000 }
    expect(memeSaisie(avant, "titre", 1000 + SAISIE_MS - 1)).toBe(true)
    expect(memeSaisie(avant, "titre", 1000 + SAISIE_MS)).toBe(false)
    expect(memeSaisie(avant, "info", 1100)).toBe(false)
  })
})
