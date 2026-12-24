import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_SOINS } from "./themesSoins"
import { EXEMPLES } from "./exemples"

// LA COLLECTION SOINS (v774) : Divan, Spirale, Empreinte, Assiette, Berceau, Bulle, Pastel, Galet.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const SOINS = ["divan", "spirale", "empreinte", "assiette", "berceau", "bulle", "pastel", "galet"]

describe("la collection Soins doux (v774)", () => {
  it("deux cent trente-deux styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_SOINS.map(t => t.id)).toEqual(SOINS)
    expect(THEMES.map(t => t.id).slice(224, 232)).toEqual(SOINS)
    expect(THEMES.length).toBeGreaterThanOrEqual(232)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of SOINS) {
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
    expect(premier("Cabinet de psychologie Durand")).toBe("divan")
    expect(premier("Hypnose Sérénité")).toBe("spirale")
    expect(premier("Réflexologie plantaire Anna")).toBe("empreinte")
    expect(premier("Diététicienne nutritionniste Claire")).toBe("assiette")
    expect(premier("Sage-femme libérale Julie")).toBe("berceau")
    expect(premier("Cabinet d'orthophonie")).toBe("bulle")
    expect(premier("Atelier d'art-thérapie")).toBe("pastel")
    expect(premier("Médiation familiale Accord")).toBe("galet")
    // Les voisins gardent leur conseil.
    expect(premier("Bar à cocktails")).toBe("palace")
    expect(premier("Rooftop 21")).toBe("soleil")
    expect(premier("Le Flipper Club")).toBe("memphis")
    expect(premier("Bar des Sports")).toBe("tribune")
    expect(premier("Bar de la place")).toBe("ardoise")
    expect(premier("Concert au Comptoir")).toBe("billet")
    expect(premier("Le Bar à jeux")).toBe("arcade")
    expect(premier("Galerie Nord")).toBe("bauhaus")
    expect(premier("Crêperie Ty Breizh")).toBe("breizh")
    expect(premier("Le Shaker, mixologie")).toBe("shaker")
    expect(premier("Ferme-auberge du Pré")).toBe("vichy")
    expect(premier("Fêtes d'enfants Arc-en-ciel")).toBe("ballons")
    expect(premier("Golf des Étangs")).toBe("green")
    expect(premier("Club de pêche La Gaule")).toBe("flotteur")
    expect(premier("Cirque Pinder sous chapiteau")).toBe("chapiteau")
    expect(premier("Plombier chauffagiste Dubois")).toBe("bleu-de-travail")
    expect(premier("Peintre en bâtiment Roux")).toBe("echantillon")
    expect(premier("Retouches et menuiserie")).toBe("metre")
    expect(premier("Fleuriste Pivoine")).toBe("petale")
    expect(premier("Pressing du Marché")).toBe("hublot")
    expect(premier("Restaurant Le Jardin")).not.toBe("haie")
    expect(premier("Toitures Lemaire, couvreur")).toBe("tuile")
    expect(premier("Quincaillerie Moderne")).toBe("boulon")
    expect(premier("Bijouterie Lambert")).toBe("marbre")
    expect(premier("Retouches express")).toBe("metre")
    expect(premier("Laverie du Port")).toBe("hublot")
    expect(premier("Espace bien-être Lumen")).toBe("aurore")
    expect(premier("Médiathèque François Mitterrand")).toBe("rayonnage")
    expect(premier("Cabinet de kinésithérapie")).toBe("pouls")
    expect(premier("Audition Conseil")).toBe("onde")
    expect(premier("Horlogerie Duval")).toBe("cadran")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["divan", "d_pense2"], ["spirale", "d_pendule"], ["empreinte", "d_point0"], ["assiette", "d_tilleul0"], ["berceau", "d_coeur"], ["bulle", "d_lettre0"], ["pastel", "d_pinceau"], ["galet", "d_anneau_g"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
