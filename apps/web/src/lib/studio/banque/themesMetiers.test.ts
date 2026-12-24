import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_METIERS } from "./themesMetiers"
import { EXEMPLES } from "./exemples"

// LA COLLECTION MÉTIERS (v756) : Miel, Bleu de travail, Rayonnage, Flotteur, Quadri, Pouls, Argile, Souffle.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const METIERS = ["miel", "bleu-de-travail", "rayonnage", "flotteur", "quadri", "pouls", "argile", "souffle"]

describe("la collection Métiers (v756)", () => {
  it("cent soixante-huit styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_METIERS.map(t => t.id)).toEqual(METIERS)
    expect(THEMES.map(t => t.id).slice(160, 168)).toEqual(METIERS)
    expect(THEMES.length).toBeGreaterThanOrEqual(168)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of METIERS) {
      const t = themeDe(id)!
      expect(t.pourQui.length, id).toBeGreaterThan(10)
      expect(t.description.length, id).toBeGreaterThan(30)
      expect(EXEMPLES[id], id).toBeTruthy()
      expect(THEMES.filter(x => x.palette?.fond === t.palette!.fond).map(x => x.id), id).toEqual([id])
      expect(t.decorEcran, id).toBe(true)
    }
  })

  it("chacun est le premier conseil d'au moins un métier, sans déplacer les voisins", () => {
    const COULEURS = { fond: "#FFFFFF", surface: "#F2F2F2", texte: "#111111", primaire: "#777777", accent: "#777777", discret: "#666666" }
    const premier = (nom: string) => stylesConseilles({ nom, couleurs: COULEURS, photo: "" }, [])[0]?.id
    expect(premier("Miellerie des Coteaux")).toBe("miel")
    expect(premier("Plomberie Lefèvre")).toBe("bleu-de-travail")
    expect(premier("Médiathèque Jean Falala")).toBe("rayonnage")
    expect(premier("Club de pêche La Gaule")).toBe("flotteur")
    expect(premier("Imprimerie du Centre")).toBe("quadri")
    expect(premier("Cabinet de kinésithérapie")).toBe("pouls")
    expect(premier("Atelier de poterie Terre et Feu")).toBe("argile")
    expect(premier("Qi gong au parc")).toBe("souffle")
    // Les voisins gardent leur conseil.
    expect(premier("Magasin de peinture Couleurs")).toBe("echantillon")
    expect(premier("Boucherie Martin")).toBe("boucher")
    expect(premier("Bar à fléchettes Le 180")).toBe("flechettes")
    expect(premier("Karting de la Vallée")).toBe("paddock")
    expect(premier("Concert au Comptoir")).toBe("billet")
    expect(premier("Pharmacie du Centre")).toBe("officine")
    expect(premier("Supérette du Marché")).toBe("recu")
    expect(premier("Studio de yoga")).toBe("tonus")
    expect(premier("Patinoire municipale")).toBe("patinoire")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["miel", "d_nappe"], ["bleu-de-travail", "d_sH0"], ["rayonnage", "d_mp"], ["quadri", "d_rHG_h"], ["pouls", "d_coeur"], ["argile", "d_em"], ["souffle", "d_r0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
