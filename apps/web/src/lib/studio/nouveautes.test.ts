import { describe, it, expect } from "vitest"

// v537 — lire la carte : un produit ajouté propose « Nouveau à la carte » ; un
// prix changé ou un produit retiré ne concernent que l'annonce déjà faite.

import { carteDesFaits, comparerCarte, cleDeProduit, NOUVEAUTES_MAX, CARTE_MAX, type PlatDeCarte } from "./nouveautes"
import { comparer } from "./changements"
import { appliquerChangement, faitsDeNouveaute, champsDuSite, MENTION_ALCOOL } from "./projets"
import type { FaitsPublies } from "./faits"
import type { Identite } from "./identite"

const P = (nom: string, prix = "12 €", rubrique = "Plats", desc = ""): PlatDeCarte => ({ cle: cleDeProduit(nom), nom, prix, desc, rubrique })
const CARTE = [P("Burger maison"), P("Salade César", "11 €"), P("Tiramisu", "7 €", "Desserts")]
const genres = (cs: ReturnType<typeof comparerCarte>) => cs.map(c => `${c.genre}:${(c.apres ?? c.avant).nom}`)

describe("la carte que la page montre", () => {
  const section = (id: string, position: number, category: string, items: [string, string, string?][], o: Record<string, unknown> = {}) => ({
    id, type: "menu_section", position, is_visible: true,
    content: { category, ...Object.fromEntries(items.flatMap(([n, p, d], i) => [[`item${i + 1}_name`, n], [`item${i + 1}_price`, p], [`item${i + 1}_desc`, d ?? ""]])) }, ...o,
  })

  it("chaque produit nommé, une fois, avec sa rubrique ; les blocs masqués n'y sont pas", () => {
    const carte = carteDesFaits([
      section("b2", 2, "Desserts", [["Tiramisu", "7 €"], ["Burger maison", "13 €"]]),
      section("b1", 1, "Plats", [["Burger maison", "12 €", "Bœuf, cheddar"], ["  ", "3 €"]]),
      section("b3", 3, "Caché", [["Secret", "1 €"]], { is_visible: false }),
      { id: "x", type: "profile", position: 0, is_visible: true, content: { name: "Chez nous" } },
    ])
    expect(carte).toEqual([
      { cle: "plat-burger maison", nom: "Burger maison", prix: "12 €", desc: "Bœuf, cheddar", rubrique: "Plats" },
      { cle: "plat-tiramisu", nom: "Tiramisu", prix: "7 €", desc: "", rubrique: "Desserts" },
    ])
  })

  it("pas de carte, ou une carte trop longue pour être suivie : null", () => {
    expect(carteDesFaits([])).toBeNull()
    expect(carteDesFaits([{ id: "x", type: "profile", position: 0, content: {} }])).toBeNull()
    expect(CARTE_MAX).toBe(400)
  })

  it("la clé ne dépend ni de la casse ni des espaces", () => {
    expect(cleDeProduit("  Burger   Maison ")).toBe(cleDeProduit("burger maison"))
    expect(cleDeProduit("Burger")).not.toBe(cleDeProduit("Burger maison"))
  })
})

describe("ce qui a changé sur la carte", () => {
  it("un produit ajouté à une carte existante est une nouveauté", () => {
    const cs = comparerCarte(CARTE, [...CARTE, P("Risotto aux cèpes", "16 €", "Plats", "Cèpes frais")])
    expect(cs).toEqual([{ genre: "ajout", avant: null, apres: P("Risotto aux cèpes", "16 €", "Plats", "Cèpes frais"), champs: ["titre", "prix", "description"] }])
  })

  it("trois ajouts au plus : au-delà, c'est une carte qu'on refait, rien n'est proposé", () => {
    expect(NOUVEAUTES_MAX).toBe(3)
    const trois = [P("A"), P("B"), P("C")]
    expect(genres(comparerCarte(CARTE, [...CARTE, ...trois]))).toEqual(["ajout:A", "ajout:B", "ajout:C"])
    expect(comparerCarte(CARTE, [...CARTE, ...trois, P("D")])).toEqual([])
    // Une carte entièrement remplacée : aucun ajout proposé ; les anciens produits sont partis.
    expect(genres(comparerCarte(CARTE, [P("A", "1 €", "X"), P("B", "2 €", "X"), P("C", "3 €", "X"), P("D", "4 €", "X")]))).toEqual(["suppression:Burger maison", "suppression:Salade César", "suppression:Tiramisu"])
  })

  it("une carte qu'on ne tenait pas (ou plus) n'annonce rien — ni la première, ni une carte devenue trop longue", () => {
    expect(comparerCarte(null, CARTE)).toEqual([])
    expect(comparerCarte(undefined, CARTE)).toEqual([])
    expect(comparerCarte(CARTE, null)).toEqual([])
  })

  it("un produit renommé (même rubrique, même prix) n'est ni une nouveauté ni un retrait", () => {
    expect(comparerCarte(CARTE, [P("Burger de la maison"), CARTE[1], CARTE[2]])).toEqual([])
    // Autre prix ou autre rubrique : ce n'est plus le même produit.
    expect(genres(comparerCarte(CARTE, [P("Burger XL", "15 €"), CARTE[1], CARTE[2]]))).toEqual(["ajout:Burger XL", "suppression:Burger maison"])
  })

  it("prix ou description modifiés : une modification, avec ses champs ; la casse et les espaces ne comptent pas", () => {
    expect(comparerCarte(CARTE, [P("Burger maison", "13 €"), CARTE[1], CARTE[2]])).toEqual([{ genre: "modification", avant: CARTE[0], apres: P("Burger maison", "13 €"), champs: ["prix"] }])
    expect(comparerCarte(CARTE, [P("Burger maison", "12 €", "Plats", "Nouveau pain"), CARTE[1], CARTE[2]])[0].champs).toEqual(["description"])
    expect(comparerCarte(CARTE, [P("Burger maison", " 12  € "), CARTE[1], CARTE[2]])).toEqual([])
    expect(comparerCarte(CARTE, [{ ...CARTE[0], nom: "BURGER MAISON" }, CARTE[1], CARTE[2]])).toEqual([])
    // Changer de rubrique seulement : rien à dire aux clients.
    expect(comparerCarte(CARTE, [{ ...CARTE[0], rubrique: "Burgers" }, CARTE[1], CARTE[2]])).toEqual([])
  })

  it("un produit retiré : une suppression", () => {
    expect(comparerCarte(CARTE, CARTE.slice(0, 2))).toEqual([{ genre: "suppression", avant: CARTE[2], apres: null, champs: [] }])
  })
})

describe("dans la comparaison d'une publication", () => {
  const faits = (carte?: PlatDeCarte[] | null): FaitsPublies => ({ v: 1, fuseau: "Europe/Paris", fermeture: null, horaires: null, soirees: [], ardoise: null, ...(carte === undefined ? {} : { carte }) })

  it("une photo prise avant la v537 (sans carte) : la première lecture n'annonce rien, et la carte est retenue", () => {
    const r = comparer(faits(), faits([...CARTE, P("Risotto")]), 5, "2026-12-17")
    expect(r.changements).toEqual([])
    expect(r.faits.carte).toHaveLength(4)
  })

  it("ensuite, un ajout devient un changement d'usage « plat », à la clé du produit", () => {
    const r = comparer(faits(CARTE), faits([...CARTE, P("Risotto", "16 €")]), 6, "2026-12-17")
    expect(r.changements).toMatchObject([{ usage: "plat", cle: "plat-risotto", genre: "ajout", apres: { nom: "Risotto", prix: "16 €" } }])
  })
})

describe("l'annonce « Nouveau à la carte »", () => {
  const identite = { nom: "Chez nous", adresse: "1 rue d'Essai", instagram: "cheznous", logo: "" } as unknown as Identite
  const modele = { id: "encadree-plat", version: 1 }
  const ajout = (p: PlatDeCarte) => ({ usage: "plat" as const, cle: `page-1:${p.cle}`, genre: "ajout" as const, avant: null, apres: p, champs: [] })

  it("porte le nom, la description et le prix du produit ; l'étiquette dit « Nouveau à la carte »", () => {
    expect(faitsDeNouveaute(P("Risotto", "16 €", "Plats", "Cèpes frais"), identite)).toMatchObject({ surtitre: "Nouveau à la carte", titre: "Risotto", description: "Cèpes frais", prix: "16 €", quand: "", nom: "Chez nous" })
    expect(champsDuSite("plat").slice(0, 3)).toEqual(["titre", "description", "prix"])
    const d = appliquerChangement(null, ajout(P("Risotto", "16 €")), 6, identite, modele)
    expect(d).toMatchObject({ action: "creer", projet: { usage: "plat", source_type: "page", source_cle: "page-1:plat-risotto", etat: "pret", alcool: false } })
  })

  it("un produit alcoolisé porte la mention sanitaire et attend une relecture", () => {
    const d = appliquerChangement(null, ajout(P("Spritz maison", "9 €", "Cocktails", "Prosecco, Aperol")), 6, identite, modele)
    expect(d.action === "creer" && d.projet).toMatchObject({ alcool: true, etat: "a_relire", faits: { mention: MENTION_ALCOOL } })
  })

  it("le prix change : la même annonce passe en version 2 ; un prix corrigé au Studio devient un désaccord à trancher", () => {
    const cree = appliquerChangement(null, ajout(P("Risotto", "16 €")), 6, identite, modele)
    if (cree.action !== "creer") throw new Error("création attendue")
    const projet = { ...cree.projet, id: "p1" }
    const modif = { usage: "plat" as const, cle: "page-1:plat-risotto", genre: "modification" as const, avant: P("Risotto", "16 €"), apres: P("Risotto", "17 €"), champs: ["prix"] }
    const d = appliquerChangement(projet as never, modif, 7, identite, modele)
    expect(d).toMatchObject({ action: "maj", faitsChanges: ["prix"], projet: { version: 2, faits: { prix: "17 €", surtitre: "Nouveau à la carte" } } })
    const corrige = { ...projet, faits: { ...projet.faits, prix: "15 € ce midi" } }
    const d2 = appliquerChangement(corrige as never, modif, 7, identite, modele)
    expect(d2).toMatchObject({ action: "maj", nouveauxConflits: [{ champ: "prix", studio: "15 € ce midi", site: "17 €" }], projet: { etat: "conflit" } })
  })

  it("le produit quitte la carte : l'annonce le dit et attend une décision, rien n'est supprimé", () => {
    const cree = appliquerChangement(null, ajout(P("Risotto", "16 €")), 6, identite, modele)
    if (cree.action !== "creer") throw new Error("création attendue")
    const d = appliquerChangement({ ...cree.projet, id: "p1" } as never, { usage: "plat", cle: "page-1:plat-risotto", genre: "suppression", avant: P("Risotto", "16 €"), apres: null, champs: [] }, 7, identite, modele)
    expect(d).toMatchObject({ action: "maj", projet: { etat: "source_annulee" } })
    expect(d.action === "maj" && d.projet.alertes.join(" ")).toMatch(/n'est plus sur votre carte/)
  })
})
