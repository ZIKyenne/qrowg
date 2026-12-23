import { describe, expect, it } from "vitest"
import { ajuster, composer, conseilsDeLisibilite, controlesDeScene, corpsLu, ECART_DES_VOISINES, type Scene } from "./scene"
import { couleursDuModele, modele, textesDesFaits } from "./modeles"
import { identiteDeLaPage } from "./identite"
import { jeuChoisi } from "./libertes"
import { jeuDeLaPage } from "./typo"
import { PLAT_TRONQUE } from "./banque/composition"

// H4 (décision du 23 déc.) : un nom de plat très long n'est plus écrit plus petit que ses voisins. Il garde
// au moins 85 % de leur corps et se coupe à ses lignes ; l'éditeur le dit (le nom entier y reste), sans bloquer.
const LONG = "Filet de bar sauvage rôti sur sa peau, écrasé de pommes de terre à l'huile d'olive, sauce vierge aux agrumes et herbes du jardin"

describe("H4 — le plat au nom très long, coupé au corps de ses voisins", () => {
  it("le seuil est celui où une ligne se voit plus petite", () => {
    expect(PLAT_TRONQUE).toBe(ECART_DES_VOISINES)
  })

  it("ajuster : avec un seuil, le texte coupe au lieu de rétrécir — et ce n'est pas un débordement", () => {
    const libre = ajuster(LONG, 400, Infinity, 40, 2, "dmsans", false)
    const coupe = ajuster(LONG, 400, Infinity, 40, 2, "dmsans", false, 0, 1.14, 600, { reduction: PLAT_TRONQUE })
    expect(coupe.taille).toBeGreaterThanOrEqual(40 * PLAT_TRONQUE * 0.92)
    expect(coupe.taille).toBeGreaterThan(libre.taille)
    expect(coupe.lignes).toHaveLength(2)
    expect(coupe.lignes[1].endsWith("…")).toBe(true)
    expect(coupe.deborde).toBe(false)
    expect(coupe.tronque).toBe(true)
  })

  it("dans une vraie affiche : le plat coupé reste près de ses voisins, un conseil le dit, rien ne bloque", () => {
    const rf = identiteDeLaPage({ title: "Le Comptoir", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
    const fx = { surtitre: "Menu du jour", quand: "Ce midi", p1_nom: "Velouté de potimarron", p1_prix: "7 €", p2_nom: LONG, p2_prix: "24 €", p3_nom: "Tarte aux pommes", p3_prix: "6 €", nom: "Le Comptoir", adresse: "" }
    for (const id of ["palace", "suisse", "art-deco"]) {
      const m = modele(`${id}-menu`, "menu")!
      const textes = textesDesFaits("menu", fx)
      const s: Scene = composer("post", m.disposition("post", undefined, { textes, police: rf.police }), textes, couleursDuModele(m, fx, rf), {}, jeuChoisi(m.polices ?? jeuDeLaPage(rf.police), undefined))
      const plats = s.elements.filter(e => /^Ligne \d+ — plat$/.test(e.libelle) && e.lignes.length)
      const long = plats.find(e => e.id === "p2_nom")!
      const grand = Math.max(...plats.map(e => corpsLu(e, 1080)))
      expect(corpsLu(long, 1080), id).toBeGreaterThanOrEqual(grand * PLAT_TRONQUE - 1)
      expect(long.tronque, id).toBe(true)
      expect(long.lignes.at(-1)!.endsWith("…"), id).toBe(true)
      expect(controlesDeScene(s).filter(a => a.niveau === "bloquant").map(a => a.element), id).not.toContain("p2_nom")
      expect(conseilsDeLisibilite(s).find(c => c.element === "p2_nom")?.phrase, id).toMatch(/est coupé sur l'image/)
    }
  })
})
