import { describe, it, expect } from "vitest"
import { THEMES } from "./banque"
import { modele, sceneDuProjet, idsDesElements } from "./modeles"
import { controlesDeScene, type FormatId, type Scene } from "./scene"
import { identiteDeLaPage } from "./identite"
import { jeuDeLaPage } from "./typo"
import { CHAMPS_DE } from "./champs"
import { USAGES_STUDIO } from "./preferences"
import { concerneLAlcool, textesALire } from "./projets"
import { accentPossible, couleurPropre, couleursAvecAccent, jeuChoisi, nuancesProposees, policesDuTitre, rangerLesLibertes, NUANCES } from "./libertes"
import type { Usage } from "./changements"
import { CREUX_V529, signe } from "./annoncesDEssai.test-aide"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const ID = { nom: "Le Comptoir", adresse: "3 rue du Port" }
const LISTE = (n: number, cle: (i: number) => Record<string, string>) => Object.assign({ nombre: String(n) }, ...Array.from({ length: n }, (_, i) => cle(i + 1)))
const FAITS: Record<Usage, Record<string, string>> = {
  fermeture: { ...ID, surtitre: "Fermeture annuelle", debut: "2026-12-24", fin: "2027-01-02", reouverture: "2027-01-03", message: "Bonnes fêtes à tous." },
  soiree: { ...ID, titre: "Soirée années 80", date: "2026-12-12", heure: "21h", description: "Le DJ de la maison aux platines.", prix: "5 €", statut: "prevue" },
  plat: { ...ID, surtitre: "Plat du jour", titre: "Blanquette de veau", description: "Riz pilaf, carottes fondantes.", prix: "14 €", quand: "Ce midi" },
  cocktail: { ...ID, surtitre: "Nouveauté", titre: "Spritz maison", description: "Agrumes, romarin, eau pétillante.", prix: "9 €" },
  recrutement: { ...ID, surtitre: "On recrute", titre: "Serveur, serveuse", contrat: "CDI · 35 h", debut: "Dès janvier", description: "Service en salle et en terrasse.", contact: "CV au comptoir" },
  programme: { ...ID, titre: "Programme de décembre", ...LISTE(4, i => ({ [`e${i}_date`]: `2026-12-1${i}`, [`e${i}_titre`]: `Soirée numéro ${i}`, [`e${i}_heure`]: "21h" })) },
  ...signe(CREUX_V529, ID),
  horaires: { ...ID, surtitre: "Nos horaires", ...LISTE(3, i => ({ [`h${i}_jours`]: ["Lundi", "Mardi", "Mercredi"][i - 1], [`h${i}_heures`]: "9h–18h" })) },
}
const FORMATS_VUS: FormatId[] = ["story", "post", "a4"]
const bloquants = (s: Scene) => controlesDeScene(s).filter(a => a.niveau === "bloquant").map(a => `${a.element} : ${a.phrase}`)
const partout = (voir: (ctx: string, m: NonNullable<ReturnType<typeof modele>>, f: FormatId, faits: Record<string, string>, t: (typeof THEMES)[number], u: Usage) => void) => {
  for (const t of THEMES) for (const u of USAGES_STUDIO) for (const f of FORMATS_VUS) voir(`${t.id}/${u}/${f}`, modele(`${t.id}-${u}`, u)!, f, FAITS[u], t, u)
}

describe("le texte libre", () => {
  it("chaque annonce a son champ, facultatif ; vide, rien n'est posé", () => {
    for (const u of USAGES_STUDIO) expect(CHAMPS_DE[u].find(c => c.id === "libre"), u).toMatchObject({ facultatif: true, type: "texte" })
    partout((ctx, m, f, faits) => expect(sceneDuProjet(m, f, faits, RF).elements.some(e => e.id === "libre"), ctx).toBe(false))
  }, 120_000)
  it("écrit, il est posé dans tous les styles, entier, dans le cadre — et il se retouche comme un autre élément", () => {
    partout((ctx, m, f, faits) => {
      const s = sceneDuProjet(m, f, { ...faits, libre: "Entrée libre · sur réservation" }, RF)
      const e = s.elements.find(x => x.id === "libre")
      expect(e, ctx).toBeTruthy()
      expect(e!.genre === "texte" && e!.lignes.join(" "), ctx).toMatch(/Entrée libre/i)
      expect(bloquants(s), ctx).toEqual(bloquants(sceneDuProjet(m, f, faits, RF)))
      expect(idsDesElements(m, f), ctx).toContain("libre")
    })
  }, 180_000)
  it("il compte dans le repérage de l'alcool", () => {
    for (const u of USAGES_STUDIO) expect(concerneLAlcool(...textesALire(u, { ...FAITS[u], libre: "Happy hour : la pinte de bière à 4 €" })), u).toBe(true)
  })
  it("J13 : la légende du gérant compte aussi, pour tous les usages", () => {
    for (const u of USAGES_STUDIO) {
      expect(concerneLAlcool(...textesALire(u, { ...FAITS[u], legende: "On trinque au spritz ce soir" })), u).toBe(true)
      expect(concerneLAlcool(...textesALire(u, { ...FAITS[u], legende: "À ce soir, mocktails maison" })), u).toBe(concerneLAlcool(...textesALire(u, FAITS[u])))
    }
  })
})

describe("la police du titre", () => {
  it("le choix : la police du style, puis ses autres voix, sans doublon ; un jeu à une voix n'offre rien", () => {
    expect(policesDuTitre({ titre: "pacifico", corps: "dmsans", accent: "unbounded" }).map(p => [p.voix, p.police])).toEqual([["", "pacifico"], ["corps", "dmsans"], ["accent", "unbounded"]])
    expect(policesDuTitre({ titre: "caveat", corps: "dmsans", accent: "caveat" }).map(p => p.voix)).toEqual(["", "corps"])
    expect(policesDuTitre(jeuDeLaPage("sans"))).toHaveLength(1)
    for (const t of THEMES) if (t.polices !== "page") expect(policesDuTitre(t.polices).length, t.id).toBeGreaterThan(1)
  })
  it("un choix inconnu ne change rien", () => {
    const jeu = { titre: "pacifico", corps: "dmsans", accent: "unbounded" } as const
    for (const v of ["titre", "comic", "", undefined, 3, "__proto__"]) expect(jeuChoisi(jeu, v)).toBe(jeu)
    expect(jeuChoisi(jeu, "accent").titre).toBe("unbounded")
  })
  it("dans tous les styles, le titre prend la voix choisie et tient toujours : mesuré avec elle", () => {
    let changes = 0
    partout((ctx, m, f, faits, t) => {
      const jeu = t.polices === "page" ? jeuDeLaPage(RF.police) : t.polices
      const avant = sceneDuProjet(m, f, faits, RF)
      for (const p of policesDuTitre(jeu).slice(1)) {
        const s = sceneDuProjet(m, f, { ...faits, police_titre: p.voix }, RF)
        expect(s.polices.titre, ctx).toBe(p.police)
        expect(bloquants(s), `${ctx}/${p.voix}`).toEqual(bloquants(avant))
        for (const e of s.elements) if (e.genre === "texte") expect(e.deborde, `${ctx}/${p.voix}/${e.id}`).toBe(avant.elements.find(x => x.id === e.id && x.genre === "texte" && x.deborde) ? true : false)
        if (JSON.stringify(s.elements) !== JSON.stringify(avant.elements)) changes++
      }
    })
    expect(changes).toBeGreaterThan(200)
  }, 180_000)
})

describe("la couleur d'accent", () => {
  it("une couleur : six chiffres hexadécimaux, rien d'autre", () => {
    expect(couleurPropre(" #d7263d ")).toBe("#D7263D")
    for (const v of ["#fff", "red", "url(https://piege.test)", "#12345G", "", null, 12, "#D7263D;background:url(x)"]) expect(couleurPropre(v), String(v)).toBeNull()
  })
  it("elle remplace la couleur vive du style ; trop proche du fond, elle est ignorée", () => {
    const c = { fond: "#FFFFFF", surface: "#F2F2F2", texte: "#0E0E0E", primaire: "#E8341C", accent: "#0E0E0E", discret: "#5E5E5E" }
    expect(couleursAvecAccent(c, "#1f6feb")).toEqual({ ...c, primaire: "#1F6FEB" })
    expect(couleursAvecAccent(c, "#FFFFFF")).toBe(c)
    expect(couleursAvecAccent(c, "#F4C95D")).toBe(c)
    expect(couleursAvecAccent(c, "url(x)")).toBe(c)
    // Un style qui n'a qu'une couleur vive pour les deux rôles : les deux suivent.
    const palace = { ...c, fond: "#0F1E1A", primaire: "#CDAA63", accent: "#CDAA63" }
    expect(couleursAvecAccent(palace, "#F4C95D")).toMatchObject({ primaire: "#F4C95D", accent: "#F4C95D" })
  })
  it("les couleurs proposées se détachent toutes du fond, celles de la page en tête", () => {
    for (const t of THEMES) {
      const fond = t.palette?.fond ?? RF.couleurs.fond
      const n = nuancesProposees(fond, RF.couleurs)
      expect(n.length, t.id).toBeGreaterThanOrEqual(5)
      for (const c of n) expect(accentPossible(c, fond), `${t.id} ${c}`).toBe(true)
      expect(new Set(n).size).toBe(n.length)
    }
    expect(nuancesProposees("#FFFFFF", RF.couleurs)[0]).toBe("#C8102E")
    expect(nuancesProposees("#FFFFFF")).not.toContain("#FFFFFF")
    expect(NUANCES).toHaveLength(16)
  })
  it("dans tous les styles, avec chaque couleur proposée : rien ne déborde, et chaque texte sur aplat garde son contraste", () => {
    let changes = 0
    partout((ctx, m, f, faits, t) => {
      const avant = sceneDuProjet(m, f, faits, RF)
      const fond = t.palette?.fond ?? RF.couleurs.fond
      for (const accent of nuancesProposees(fond, RF.couleurs).slice(0, 4)) {
        const s = sceneDuProjet(m, f, { ...faits, accent }, RF)
        expect(bloquants(s), `${ctx}/${accent}`).toEqual(bloquants(avant))
        expect(s.fond, ctx).toBe(avant.fond)
        if (JSON.stringify(s.elements) !== JSON.stringify(avant.elements)) changes++
      }
      // La couleur du fond lui-même, ou n'importe quoi : la scène est celle du style.
      for (const accent of [fond, "url(https://piege.test)", "#12"]) expect(sceneDuProjet(m, f, { ...faits, accent }, RF), `${ctx}/${accent}`).toEqual(avant)
    })
    expect(changes).toBeGreaterThan(800)
    // Cinquante styles (v564) : 12 s seul, plus de 30 s quand toute la suite tourne à côté.
  }, 180_000)
})

describe("les libertés rangées par le serveur", () => {
  const F = { titre: "Soirée", police_titre: "accent", accent: "#1F6FEB" }
  it("ce que l'éditeur renvoie tel quel est gardé ; une clé absente revient au style", () => {
    expect(rangerLesLibertes(F, F, "#FFFFFF")).toEqual(F)
    expect(rangerLesLibertes(F, { titre: "Soirée" }, "#FFFFFF")).toEqual({ titre: "Soirée" })
    expect(rangerLesLibertes(F, { ...F, police_titre: "", accent: "" }, "#FFFFFF")).toEqual({ titre: "Soirée" })
    expect(rangerLesLibertes({ titre: "Soirée" }, { police_titre: "corps", accent: "#d7263d" }, "#FFFFFF")).toEqual({ titre: "Soirée", police_titre: "corps", accent: "#D7263D" })
  })
  it("une police hors du style, une valeur qui n'est pas une couleur, une couleur qui se confond avec le fond : refus", () => {
    for (const d of [{ police_titre: "titre" }, { police_titre: "comic" }, { police_titre: 3 }, { accent: "red" }, { accent: "url(https://piege.test)" }, { accent: {} }, { accent: "#FFFFFF" }, { accent: "#F4C95D" }])
      expect(rangerLesLibertes({}, d, "#FFFFFF"), JSON.stringify(d)).toHaveProperty("refus")
  })
  it("une couleur déjà rangée reste quand le fond change sous elle (le rendu l'ignore) : changer de style ne bloque pas l'enregistrement", () => {
    expect(rangerLesLibertes(F, F, "#1F6FEB")).toEqual(F)
  })
})
