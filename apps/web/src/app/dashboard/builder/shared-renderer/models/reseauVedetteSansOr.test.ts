import { describe, it, expect } from "vitest"
import { reseauVedette } from "./chaines"

// 1er janv. : un réseau sans couleur de marque (site web, blog, portfolio,
// réseau inconnu) ne porte plus l'or de QRowg — couleur vide, le rendu prend
// celle du thème du commerçant. Les vraies marques gardent la leur.
describe("réseau mis en avant sans l'or de QRowg", () => {
  it("site web : pas de couleur imposée", () => {
    expect(reseauVedette({ network: "website", url: "https://exemple.fr" })?.couleur).toBe("")
  })
  it("Instagram garde sa couleur de marque", () => {
    const c = reseauVedette({ network: "instagram", url: "https://instagram.com/x" })?.couleur ?? ""
    expect(c).not.toBe("")
    expect(c.toUpperCase()).not.toBe("#C9A84C")
  })
})
