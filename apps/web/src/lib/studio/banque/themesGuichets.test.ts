import { describe, it, expect } from "vitest"
import { THEMES, themeDe } from "./index"
import { stylesConseilles } from "./conseil"
import { THEMES_GUICHETS } from "./themesGuichets"
import { EXEMPLES } from "./exemples"

// LA COLLECTION GUICHETS (v794) : Pancarte, Trousseau, Talon, Coffre, Mousse, Badge, Chevalet, Loupe.
// Lisibilité, contrastes, photos et tenue par format : banque.test.ts, plancherLisible.test.ts, prixDuMenu.test.ts,
// cleDeListe.test.ts, qui parcourent toute la banque ; ici, ce qui les distingue.
const GUICHETS = ["pancarte", "trousseau", "talon", "coffre", "mousse", "badge", "chevalet", "loupe"]

describe("la collection Guichets (v794)", () => {
  it("trois cent douze styles jusqu'à elle, chacun avec sa palette, son public, son exemple et un nom unique", () => {
    expect(THEMES_GUICHETS.map(t => t.id)).toEqual(GUICHETS)
    expect(THEMES.map(t => t.id).slice(304, 312)).toEqual(GUICHETS)
    expect(THEMES.length).toBeGreaterThanOrEqual(312)
    expect(new Set(THEMES.map(t => t.nom)).size).toBe(THEMES.length)
    for (const id of GUICHETS) {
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
    expect(premier("Agence immobilière du Centre")).toBe("pancarte")
    expect(premier("Clés Minute Express")).toBe("trousseau")
    expect(premier("Cordonnerie du Marché")).toBe("talon")
    expect(premier("Banque Populaire du Nord")).toBe("coffre")
    expect(premier("Station de lavage Éclat")).toBe("mousse")
    expect(premier("Intérim Plus")).toBe("badge")
    expect(premier("Centre de formation Avenir")).toBe("chevalet")
    expect(premier("Généalogie et Patrimoine")).toBe("loupe")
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
    expect(premier("Orthoptiste Martin")).toBe("optotype")
    expect(premier("Ambulances du Centre")).toBe("gyrophare")
    expect(premier("Club de tennis du Parc")).toBe("terre-battue")
    expect(premier("Randonnée des Crêtes")).toBe("relief")
    expect(premier("Piscine des Remparts")).toBe("piscine")
    expect(premier("Le Dancing du Lac")).toBe("disco")
    expect(premier("Dojo du Centre")).toBe("ring")
    expect(premier("École de danse Pavlova")).toBe("chausson")
    expect(premier("Volley Club de la Plage")).toBe("filet")
    expect(premier("Clinique vétérinaire des Tilleuls")).toBe("patte")
    expect(premier("Centre équestre du Val")).toBe("haras")
    expect(premier("Pédicure-podologue Martin")).toBe("pouls")
    expect(premier("Animalerie du Parc")).toBe("gamelle")
    expect(premier("Diagnostic immobilier Dupont")).toBe("diagnostic")
    expect(premier("Assurances Martin")).toBe("parapluie")
    expect(premier("Garage du Centre")).toBe("garage")
    expect(premier("Murder party au Manoir")).toBe("enquete")
    expect(premier("Notaire Maître Dubois")).toBe("etude")
  })

  it("le décor laisse sa place à la photo : rien en tête quand une photo est posée", () => {
    const ids = (id: string, photo: boolean) => themeDe(id)!.decor!("post", { photo, zone: { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }, haut: 0.1, bas: 0.9 }).map(e => e.id)
    for (const [id, tete] of [["pancarte", "d_cle_anneau"], ["trousseau", "d_anse"], ["talon", "d_clou0"], ["coffre", "d_piece_tete"], ["mousse", "d_goutte"], ["badge", "d_cv"], ["chevalet", "d_globe"], ["loupe", "d_empreinte0"]] as const) {
      expect(ids(id, false), id).toContain(tete)
      expect(ids(id, true), id).not.toContain(tete)
    }
  })
})
