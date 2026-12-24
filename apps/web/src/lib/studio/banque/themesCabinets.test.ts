import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_CABINETS } from "./themesCabinets"
import { EXEMPLES } from "./exemples"

// LA COLLECTION CABINETS (v788) : Optotype, Radio, Sourire, Méridien, Vertèbre, Hochet, Cubes, Gyrophare.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const CABINETS = ["optotype", "radio", "sourire", "meridien", "vertebre", "hochet", "cubes", "gyrophare"]

describe("la collection Cabinets (v788)", () => {
  it("deux cent quatre-vingt-huit styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_CABINETS.map(t => t.id)).toEqual(CABINETS)
    expect(THEMES.map(t => t.id).slice(280, 288)).toEqual(CABINETS)
    expect(THEMES.length).toBeGreaterThanOrEqual(288)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of CABINETS) {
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
    expect(premier("Orthoptiste Martin")).toBe("optotype")
    expect(premier("Centre d'imagerie médicale")).toBe("radio")
    expect(premier("Orthodontiste Leroy")).toBe("sourire")
    expect(premier("Acupuncture Lotus")).toBe("meridien")
    expect(premier("Chiropracteur Bernard")).toBe("vertebre")
    expect(premier("Pédiatre du Parc")).toBe("hochet")
    expect(premier("Psychomotricienne Claire")).toBe("cubes")
    expect(premier("Ambulances du Centre")).toBe("gyrophare")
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
    expect(premier("Pompes funèbres Lemoine")).toBe("hommage")
    expect(premier("Friterie du Nord")).toBe("snack")
    expect(premier("Pâtisserie Durand")).not.toBe("cupcake")
    expect(premier("Bar à rhum Kréol")).toBe("tropique")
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
    expect(premier("Cabinet de psychologie Durand")).toBe("divan")
    expect(premier("Agence de voyages Évasion")).toBe("solari")
    expect(premier("Camping des Pins")).toBe("bivouac")
    expect(premier("Laverie du Port")).not.toBe("bouee")
    expect(premier("Auberge de jeunesse du Lac")).toBe("couchette")
    expect(premier("Parking du Centre")).toBe("barriere")
    expect(premier("École de musique Mozart")).toBe("partition")
    expect(premier("Salon de thé Régence")).toBe("regence")
    expect(premier("Lutherie Martin")).toBe("luth")
    expect(premier("Vannerie du Marais")).toBe("panier")
    expect(premier("Épicerie du coin")).toBe("kraft")
    expect(premier("Boulangerie du Moulin")).not.toBe("moulin")
    expect(premier("Domaine viticole des Coteaux")).toBe("cep")
    expect(premier("Poulailler des Prés")).toBe("oeuf")
    expect(premier("Spa Lumière")).not.toBe("sauna")
    expect(premier("Sauna du Lac")).toBe("sauna")
    expect(premier("Piscine municipale")).toBe("piscine")
    expect(premier("Cupcakes de Lily")).toBe("cupcake")
    expect(premier("Le Single Malt, bar à whisky")).toBe("whisky")
    expect(premier("Micro-crèche Les Lutins")).toBe("comptine")
    expect(premier("Auto-école du Centre")).toBe("route")
    expect(premier("Taxi de la Gare")).toBe("route")
    expect(premier("Opticien du Marché")).toBe("bento")
    expect(premier("Magasin de jouets Pirouette")).toBe("toupie")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["optotype", "d_lentille"], ["radio", "d_cliche"], ["sourire", "d_brosse"], ["meridien", "d_enso"], ["vertebre", "d_point_pression0"], ["hochet", "d_tringle"], ["cubes", "d_piece"], ["gyrophare", "d_gyro_tete"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
