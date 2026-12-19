import { describe, it, expect } from "vitest"

// Les éléments graphiques (v516) : un dessin ne vient que de la bibliothèque,
// et le pictogramme d'une annonce se choisit sur ses mots à elle.

import { dessinDe, pictoPour, pictoDeLigne, PICTO_IDS } from "./dessins"
import { composer } from "./scene"
import { identiteDeLaPage } from "./identite"

const ID = identiteDeLaPage({ title: "Le Café des Sports", theme: { bg: "#101010", text: "#FFFFFF", primary: "#E2361C", accent: "#E2361C", muted: "#BBBBBB" } }, [])

describe("dessins", () => {
  it("chaque pictogramme a un tracé au trait, fait des seules commandes d'un chemin", () => {
    expect(PICTO_IDS.length).toBeGreaterThanOrEqual(12)
    for (const id of PICTO_IDS) {
      const d = dessinDe(`picto:${id}`)!
      expect(d.plein, id).toBe(false)
      expect(d.chemin, id).toMatch(/^[MmLlHhVvCcSsQqTtAaZz0-9 .,-]+$/)
    }
  })

  it("une désignation inconnue ne dessine rien — pas même une propriété héritée", () => {
    for (const x of [undefined, "", "picto:inconnu", "picto:constructor", "picto:__proto__", "forme:toString", "image:https://exemple.test/a.svg", "picto"]) expect(dessinDe(x), String(x)).toBeNull()
  })

  it("les motifs calculés restent bornés, quoi qu'on demande", () => {
    expect(dessinDe("eclat:99999")!.chemin.split("L").length).toBeLessThanOrEqual(64)
    expect(dessinDe("eclat:abc")!.chemin.length).toBeGreaterThan(10)
    const p = dessinDe("points:8x4")!
    expect([p.vbW, p.vbH]).toEqual([80, 40])
    expect(p.chemin.split("M").length - 1).toBe(32)
    expect(dessinDe("points:9999x9999")!.chemin.split("M").length - 1).toBe(256)
    expect(dessinDe("vague:3")!.plein).toBe(false)
  })

  it("la scène : un dessin connu est posé avec son tracé, un inconnu est ignoré", () => {
    const s = composer("post", [
      { id: "a", libelle: "A", genre: "dessin", dessin: "picto:verre", couleur: "primaire", x: 0.1, y: 0.1, w: 0.1, h: 0.08 },
      { id: "b", libelle: "B", genre: "dessin", dessin: "picto:nimporte", couleur: "primaire", x: 0.3, y: 0.1, w: 0.1, h: 0.08 },
    ], {}, ID)
    expect(s.elements.map(e => e.id)).toEqual(["a"])
    expect(s.elements[0].dessin?.chemin).toBe(dessinDe("picto:verre")!.chemin)
    expect(s.elements[0].couleur.toUpperCase()).toBe("#E2361C")
    expect(s.elements[0].fond).toBeNull()
  })
})

describe("le pictogramme d'une annonce", () => {
  it("se choisit sur les mots de l'annonce", () => {
    expect(pictoPour("soiree", { titre: "Karaoké géant" })).toBe("micro")
    expect(pictoPour("soiree", { titre: "Années 80-90", description: "Le DJ de la maison aux platines." })).toBe("note")
    expect(pictoPour("soiree", { titre: "Finale : le match sur grand écran" })).toBe("ballon")
    expect(pictoPour("soiree", { titre: "Dégustation de vins nature" })).toBe("vin")
    expect(pictoPour("cocktail", { titre: "Spritz rouge" })).toBe("verre")
    expect(pictoPour("cocktail", { titre: "La pinte du mois" })).toBe("biere")
    expect(pictoPour("plat", { titre: "Burger maison, frites" })).toBe("burger")
    expect(pictoPour("plat", { titre: "Brunch du dimanche" })).toBe("cafe")
  })

  it("sans mot reconnu, celui du genre ; jamais un verre pour une nouveauté qui n'en est pas un", () => {
    expect(pictoPour("plat", { titre: "Blanquette de veau" })).toBe("couverts")
    expect(pictoPour("cocktail", { titre: "Tarte aux pralines", surtitre: "Nouveauté" })).toBe("etoile")
    expect(pictoPour("soiree", { titre: "Vernissage" })).toBe("etoile")
    expect(pictoPour("soiree", undefined)).toBe("etoile")
    expect(pictoPour("horaires", { surtitre: "Nos horaires du café" })).toBe("horloge")
    expect(pictoPour("fermeture", { message: "Concert reporté" })).toBe("lune")
    expect(pictoPour("recrutement", { titre: "Barman cocktails" })).toBe("equipe")
    expect(pictoPour("programme", { titre: "Programme des concerts" })).toBe("calendrier")
  })

  it("un mot se lit en entier, et le nom du commerce n'est pas lu", () => {
    expect(pictoPour("soiree", { titre: "Un moment divin" })).toBe("etoile")
    expect(pictoPour("soiree", { titre: "Soirée des habitués", nom: "Le Café des Sports", signature: "Le Café des Sports" })).toBe("etoile")
    expect(pictoPour("plat", { titre: "Pizzaïolo d'un soir" })).toBe("couverts")
  })
})

describe("le pictogramme d'une ligne de programme (v550)", () => {
  it("se lit dans le nom de la soirée ; aucun mot reconnu, aucun pictogramme", () => {
    expect(pictoDeLigne("Concert acoustique")).toBe("note")
    expect(pictoDeLigne("Soirée KARAOKÉ")).toBe("micro")
    expect(pictoDeLigne("Match : la finale")).toBe("ballon")
    expect(pictoDeLigne("Dégustation de vins")).toBe("vin")
    expect(pictoDeLigne("Soirée années 80-90")).toBeNull()
    // Un mot entier, pas un morceau de mot.
    expect(pictoDeLigne("Soirée divine")).toBeNull()
    expect(pictoDeLigne("")).toBeNull()
    expect(pictoDeLigne(undefined)).toBeNull()
  })
})

describe("les huit pictogrammes de plus (v554)", () => {
  it("chacun répond à ses mots, sans prendre ceux des premiers", () => {
    expect(pictoDeLigne("Grand quiz du jeudi")).toBe("trophee")
    expect(pictoDeLigne("Loto de Noël")).toBe("trophee")
    expect(pictoDeLigne("Tournoi de fléchettes")).toBe("trophee")
    expect(pictoDeLigne("Soirée fléchettes")).toBe("cible")
    expect(pictoDeLigne("Soirée jeux de société")).toBe("de")
    expect(pictoDeLigne("Anniversaire du bar")).toBe("gateau")
    expect(pictoDeLigne("Dîner de la Saint-Valentin")).toBe("coeur")
    expect(pictoDeLigne("Arrivage d'huîtres")).toBe("poisson")
    expect(pictoDeLigne("Menu végétarien")).toBe("feuille")
    expect(pictoDeLigne("Marché de Noël")).toBe("sapin")
    // Les premiers gardent la main : la musique et le vin passent avant.
    expect(pictoDeLigne("Quiz musical")).toBe("note")
    expect(pictoDeLigne("Soirée champagne et huîtres")).toBe("vin")
    // Un jeu concours sans autre mot prend le trophée de son genre.
    expect(pictoPour("concours", { titre: "Un dîner pour deux" })).toBe("trophee")
  })
})

describe("les sept pictogrammes de plus (v560)", () => {
  it("chacun répond à ses mots", () => {
    expect(pictoDeLigne("Soirée sushis")).toBe("bol")
    expect(pictoDeLigne("Ramen du jeudi")).toBe("bol")
    expect(pictoDeLigne("Saint-Patrick")).toBe("trefle")
    expect(pictoDeLigne("Nouvelles glaces artisanales")).toBe("glace")
    expect(pictoDeLigne("Grande tombola")).toBe("cadeau")
    expect(pictoDeLigne("Soirée Halloween")).toBe("fantome")
    expect(pictoDeLigne("Réveillon du Nouvel An")).toBe("feu")
    expect(pictoDeLigne("Bal du 14 juillet")).toBe("feu")
    expect(pictoDeLigne("Ouverture de la terrasse")).toBe("soleil")
    expect(pictoDeLigne("Soirée d'été")).toBe("soleil")
  })
  it("les premiers gardent la main, et un mot voisin ne suffit pas", () => {
    expect(pictoDeLigne("Concert en terrasse")).toBe("note")
    expect(pictoDeLigne("Loto de la Saint-Patrick")).toBe("trophee")
    expect(pictoDeLigne("Réveillon de Noël")).toBe("sapin")
    // « a été », « glacée » : ni le soleil ni la glace.
    expect(pictoDeLigne("La salle a été rénovée")).toBeNull()
    expect(pictoDeLigne("Citronnade glacée")).toBeNull()
  })
  it("une annonce de plat ou de soirée prend le sien d'après son titre", () => {
    expect(pictoPour("plat", { titre: "Ramen au miso" })).toBe("bol")
    expect(pictoPour("soiree", { titre: "Halloween au comptoir" })).toBe("fantome")
    expect(pictoPour("annonce", { titre: "La terrasse est ouverte" })).toBe("soleil")
  })

  // UNE LISTE QUI NE SE MANGE PAS (v580) : l'annonce « menu » sert aussi de grille de tarifs.
  it("le menu garde ses couverts tant que son titre parle de table ; sinon le mot reconnu, sinon une étoile", () => {
    expect(pictoPour("menu", undefined)).toBe("couverts")
    expect(pictoPour("menu", {})).toBe("couverts")
    expect(pictoPour("menu", { surtitre: "Menu du jour" })).toBe("couverts")
    expect(pictoPour("menu", { surtitre: "La carte du midi" })).toBe("couverts")
    expect(pictoPour("menu", { surtitre: "Menu du réveillon" })).toBe("couverts")
    expect(pictoPour("menu", { surtitre: "L'étal du jour" })).toBe("couverts")
    expect(pictoPour("menu", { surtitre: "Nos tarifs" })).toBe("etoile")
    expect(pictoPour("menu", { surtitre: "Nos bouquets" })).toBe("etoile")
    expect(pictoPour("menu", { surtitre: "Nos glaces" })).toBe("glace")
    // Seul le titre décide : un plat de la liste ne change pas le pictogramme de l'annonce.
    expect(pictoPour("menu", { surtitre: "Nos tarifs", p1_nom: "Burger" })).toBe("etoile")
  })
})
