import { describe, it, expect } from "vitest"
import { agrandir, aimanter, deplacer, recadrer, zoomer } from "./geste"

const F = { w: 1080, h: 1920 }

describe("glisser un élément", () => {
  it("le déplacement part de la retouche du début : rejouer le même geste ne dérive pas", () => {
    const depart = { dx: 0.1, echelle: 1.2 }
    const une = deplacer(depart, 108, -192, F)
    expect(une).toEqual({ dx: 0.2, dy: -0.1, echelle: 1.2 })
    expect(deplacer(depart, 108, -192, F)).toEqual(une)
  })
  it("reste dans les bornes que le serveur accepte (± la moitié de l'image)", () => {
    expect(deplacer({}, 5000, -9000, F)).toEqual({ dx: 0.5, dy: -0.5 })
  })
  it("garde le masque, l'alignement et le cadrage déjà posés", () => {
    expect(deplacer({ align: "left", cadrage: { x: 0.2, y: 0.3 } }, 54, 0, F)).toEqual({ align: "left", cadrage: { x: 0.2, y: 0.3 }, dx: 0.05, dy: 0 })
  })
})

describe("les repères qui aimantent", () => {
  const boite = { x: 100, y: 300, w: 400, h: 100 } // milieu x = 300, milieu y = 350
  it("près du milieu de l'image, l'élément s'y centre et le repère s'allume", () => {
    // Milieu de l'image : 540. Déplacé de 234, le milieu tombe à 534 — à 6 du centre.
    const r = aimanter(boite, [], F, 234, 0, 10)
    expect(r.dx).toBe(240)
    expect(r.reperes).toEqual([{ axe: "x", pos: 540 }])
  })
  it("loin de tout, rien ne bouge et aucun repère", () => {
    expect(aimanter(boite, [], F, 50, 40, 10)).toEqual({ dx: 50, dy: 40, reperes: [] })
  })
  it("le bord gauche s'aligne sur le bord gauche d'un autre élément, le haut sur son haut", () => {
    const autre = { x: 160, y: 700, w: 300, h: 80 }
    const r = aimanter(boite, [autre], F, 55, 396, 10)
    expect(r.dx).toBe(60)   // 100 + 60 = 160
    expect(r.dy).toBe(400)  // 300 + 400 = 700
    expect(r.reperes).toEqual([{ axe: "x", pos: 160 }, { axe: "y", pos: 700 }])
  })
  it("entre deux repères possibles, le plus proche gagne", () => {
    const r = aimanter(boite, [{ x: 108, y: 0, w: 10, h: 10 }, { x: 103, y: 0, w: 10, h: 10 }], F, 0, 900, 10)
    expect(r.dx).toBe(3)
  })
  it("au-delà du seuil, pas d'aimant : on peut toujours poser l'élément où l'on veut", () => {
    expect(aimanter(boite, [], F, 225, 0, 10).reperes).toEqual([]) // milieu à 525 : 15 du centre
  })
})

describe("agrandir", () => {
  it("multiplie la taille du début du geste, bornée de 0,5 à 1,8", () => {
    expect(agrandir({ echelle: 1.2 }, 1.25)).toEqual({ echelle: 1.5 })
    expect(agrandir({}, 5)).toEqual({ echelle: 1.8 })
    expect(agrandir({}, 0.1)).toEqual({ echelle: 0.5 })
  })
  it("un rapport absurde ne change rien", () => {
    expect(agrandir({ echelle: 1.2 }, 0)).toEqual({ echelle: 1.2 })
    expect(agrandir({ echelle: 1.2 }, NaN)).toEqual({ echelle: 1.2 })
  })
})

describe("recadrer la photo du doigt", () => {
  const cadre = { w: 800, h: 600 }
  it("l'image suit le doigt : glisser à droite montre ce qui est plus à gauche", () => {
    const r = recadrer({}, 200, 0, cadre)
    expect(r.cadrage!.x).toBe(0.25) // un quart de cadre glissé, un quart de course
    expect(r.cadrage!.y).toBe(0.5)
    expect(recadrer({}, 0, -150, cadre).cadrage!.y).toBeGreaterThan(0.5)
  })
  it("zoomée deux fois, la photo suit exactement le doigt (le cadre de marge = un cadre de course)", () => {
    expect(recadrer({ cadrage: { x: 0.5, y: 0.5, zoom: 2 } }, 80, 60, cadre).cadrage).toEqual({ x: 0.4, y: 0.4, zoom: 2 })
  })
  it("le point reste dans la photo, et le zoom n'est pas perdu", () => {
    expect(recadrer({ cadrage: { x: 0.9, y: 0.1, zoom: 1.5 } }, -5000, 5000, cadre).cadrage).toEqual({ x: 1, y: 0, zoom: 1.5 })
  })
  it("zoomer : de 1 à 3, et revenir à 1 retire le zoom", () => {
    expect(zoomer({}, 1.5).cadrage).toEqual({ x: 0.5, y: 0.5, zoom: 1.5 })
    expect(zoomer({ cadrage: { x: 0.2, y: 0.8, zoom: 2 } }, 4).cadrage).toEqual({ x: 0.2, y: 0.8, zoom: 3 })
    expect(zoomer({ cadrage: { x: 0.2, y: 0.8, zoom: 2 } }, 0.3).cadrage).toEqual({ x: 0.2, y: 0.8 })
    expect(zoomer({ dx: 0.1 }, 2)).toEqual({ dx: 0.1, cadrage: { x: 0.5, y: 0.5, zoom: 2 } })
  })
})
