import { describe, it, expect } from "vitest"
import { textOnSurface, mutedOnSurface } from "./layoutStyle"
import { contraste } from "../../couleurLisible"

// v690 — balayage de contraste au navigateur sur les 127 modèles publiés : la section « Réserver votre séjour » du
// gîte posait un texte brun (#71675A) sur un fond brun (#8A7355), 1,23 : 1. Sur une couleur unie, l'encre de la
// section suit maintenant le fond ; ce que le commerçant a choisi comme couleur de texte reste le sien.
const GITE = { bg_type: "Couleur", bg_color: "#8A7355" }
const TEXTE = "#2B2620", ATTENUE = "#71675A"

describe("l'encre d'une section sur sa couleur (v690)", () => {
  it("le texte et l'atténué deviennent lisibles sur une couleur unie", () => {
    expect(contraste(textOnSurface(GITE, TEXTE)!, "#8A7355")!).toBeGreaterThanOrEqual(4.5)
    expect(contraste(mutedOnSurface(GITE, TEXTE, ATTENUE), "#8A7355")!).toBeGreaterThanOrEqual(4.5)
  })
  it("déjà lisible, rien ne bouge", () => {
    const clair = { bg_type: "Couleur", bg_color: "#F4F1E8" }
    expect(textOnSurface(clair, "#1A1A1A")).toBe("#1A1A1A")
    expect(mutedOnSurface(clair, "#1A1A1A", "#4A4540")).toBe("#4A4540")
  })
  it("sans fond, sur image ou dégradé : comme avant", () => {
    expect(textOnSurface({ bg_type: "Aucun" }, TEXTE)).toBe(TEXTE)
    expect(mutedOnSurface({ bg_type: "Aucun" }, TEXTE, ATTENUE)).toBe(ATTENUE)
    expect(mutedOnSurface(null, TEXTE, ATTENUE)).toBe(ATTENUE)
    expect(textOnSurface({ bg_type: "Image" }, TEXTE)).toBe("#FFFFFF")
    expect(mutedOnSurface({ bg_type: "Dégradé" }, TEXTE, ATTENUE)).toBe("rgba(255,255,255,0.9)")
    // « Couleur » sans couleur valable : le fond est la surface du thème, faite pour son texte.
    expect(textOnSurface({ bg_type: "Couleur", bg_color: "" }, TEXTE)).toBe(TEXTE)
  })
  it("la couleur de texte choisie par le commerçant n'est pas corrigée en douce ; l'atténué, choix du produit, l'est", () => {
    const choisi = { ...GITE, text_color: "#7A6A55" }
    expect(textOnSurface(choisi, TEXTE)).toBe("#7A6A55")
    expect(contraste(mutedOnSurface(choisi, TEXTE, ATTENUE), "#8A7355")!).toBeGreaterThanOrEqual(4.5)
  })
})
