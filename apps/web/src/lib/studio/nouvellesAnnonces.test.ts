// Les sept annonces de la v529 : promotion, menu du jour, match retransmis, avis
// client, jeu concours, privatisation, annonce libre. Toutes écrites à la main,
// dans tous les styles. Ce banc tient ce qui leur est propre ; le passage de
// chacune dans chaque style et chaque format (rien de coupé, rien hors cadre)
// est tenu par banque.test.ts, carte.test.ts et libertes.test.ts, qui bouclent
// sur `USAGES_STUDIO`.

import { describe, it, expect } from "vitest"
import { CHAMPS_DE, LIGNES_DE_MENU, rangees } from "./champs"
import { MODELES, MODELE_PAR_DEFAUT, entreGuillemets, legende, modele, sceneDuProjet, textesDesFaits } from "./modeles"
import { THEMES } from "./banque"
import { LIBELLE_USAGE, USAGES_ACTIFS, USAGES_A_LA_MAIN, USAGES_STUDIO, declenchement, preferencesLues } from "./preferences"
import { baseDuNom, concerneLAlcool, textesALire } from "./projets"
import { titreDuProjet } from "./titres"
import { dernierJour, estPassee } from "./parcours"
import { pictoPour } from "./dessins"
import { variantes, motsDiese } from "./legendePerso"
import { identiteDeLaPage } from "./identite"
import type { Usage } from "./changements"
import type { FormatId } from "./scene"
import { DENSE_V529, CREUX_V529, signe, type Nouvelle } from "./annoncesDEssai.test-aide"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const NOUVELLES = Object.keys(DENSE_V529) as Nouvelle[]
const SIGNE = { nom: "Le Comptoir", adresse: "3 rue du Port", instagram: "@lecomptoir" }
const DENSE = signe(DENSE_V529, SIGNE), CREUX = signe(CREUX_V529, SIGNE)
const FORMATS: FormatId[] = ["post", "story", "a4"]
const textesPoses = (u: Usage, style: string, f: FormatId, faits: Record<string, string>) => sceneDuProjet(modele(`${style}-${u}`, u)!, f, faits, RF).elements
const SIGNATURE = new Set(["nom", "adresse", "instagram", "mention", "libre"])

describe("sept annonces de plus", () => {
  it("elles existent dans tous les styles, en post, story et affiche, et s'écrivent à la main", () => {
    expect(NOUVELLES).toEqual(["promo", "menu", "match", "avis", "concours", "privatisation", "annonce"])
    for (const u of NOUVELLES) {
      expect(USAGES_A_LA_MAIN, u).toContain(u)
      // Le menu est aussi tiré de l'ardoise du jour (v534) : il est des deux listes.
      if (u === "menu") expect(USAGES_ACTIFS).toContain(u); else expect(USAGES_ACTIFS, u).not.toContain(u)
      expect(LIBELLE_USAGE[u], u).toBeTruthy()
      expect(MODELES.filter(m => m.usage === u).map(m => m.id), u).toEqual(THEMES.map(t => `${t.id}-${u}`))
      expect(modele(MODELE_PAR_DEFAUT[u], u)?.formats, u).toEqual(["post", "story", "a4", "carre", "paysage"])
      // Jamais préparée par une publication de la page : rien ne la décrit sur la page — sauf le menu, que l'ardoise décrit.
      expect(declenchement(preferencesLues({ modes: { [u]: "auto" } }), u, true), u).toBe(u === "menu" ? "preparer" : "rien")
      expect(preferencesLues({}).formats[u]!.length, u).toBeGreaterThan(0)
    }
    expect(USAGES_STUDIO).toHaveLength(14)
  })

  it("les sept d'origine gardent leur place : un identifiant enregistré désigne toujours le même modèle", () => {
    const origine = ["fermeture", "soiree", "programme", "horaires", "plat", "cocktail", "recrutement"]
    expect(MODELES.slice(0, 7).map(m => m.id)).toEqual(origine.map(u => `${THEMES[0].id}-${u}`))
  })

  it("chaque champ a un nom, une longueur bornée, et un identifiant unique dans son annonce", () => {
    for (const u of NOUVELLES) {
      const ids = CHAMPS_DE[u].map(c => c.id)
      expect(new Set(ids).size, u).toBe(ids.length)
      for (const c of CHAMPS_DE[u]) { expect(c.libelle, `${u}/${c.id}`).toBeTruthy(); expect(c.max, `${u}/${c.id}`).toBeGreaterThan(0) }
      expect(ids.slice(-3), u).toEqual(["nom", "adresse", "instagram"])
    }
  })

  it("un fait facultatif laissé vide n'est pas posé ; rempli, il l'est — champ par champ, dans trois styles", () => {
    for (const u of NOUVELLES) for (const c of CHAMPS_DE[u].filter(c => c.facultatif && !SIGNATURE.has(c.id) && !/^p\d_/.test(c.id))) {
      for (const style of ["encadree", "affiche", "neon"]) for (const f of FORMATS) {
        const ctx = `${style}-${u}/${f}/${c.id}`
        // Un match sans date garde son heure : la ligne « date » n'est vide que si les deux le sont.
        const id = u === "match" && c.id === "heure" ? "date_phrase" : c.id
        expect(textesPoses(u, style, f, DENSE[u]).some(e => e.id === id), `${ctx} rempli`).toBe(true)
        if (id === c.id) expect(textesPoses(u, style, f, { ...DENSE[u], [c.id]: "" }).some(e => e.id === c.id), `${ctx} vide`).toBe(false)
      }
    }
  })

  it("le strict nécessaire suffit : aucun texte d'exemple, ni « undefined », ne se glisse dans l'image", () => {
    for (const u of NOUVELLES) for (const t of THEMES) for (const f of FORMATS) {
      const lu = textesPoses(u, t.id, f, CREUX[u]).flatMap(e => e.lignes ?? []).join(" ")
      expect(lu, `${t.id}-${u}/${f}`).not.toMatch(/undefined|null|Texte d'exemple|Nom de la soirée|Ven\. 12/)
    }
  }, 600_000)
})

describe("le menu du jour", () => {
  const poses = (faits: Record<string, string>, style = "encadree", f: FormatId = "post") => textesPoses("menu", style, f, { ...SIGNE, surtitre: "Menu du jour", ...faits })
  it(`porte jusqu'à ${LIGNES_DE_MENU} lignes, la première seule obligatoire`, () => {
    const lignes = CHAMPS_DE.menu.filter(c => /^p\d_nom$/.test(c.id))
    expect(lignes).toHaveLength(LIGNES_DE_MENU)
    expect(lignes.map(c => !!c.facultatif)).toEqual([false, true, true, true, true, true])
    expect(CHAMPS_DE.menu.filter(c => /^p\d_prix$/.test(c.id)).every(c => c.facultatif)).toBe(true)
  })
  it("le plat à gauche, son prix à droite sur la même ligne, dans tous les styles", () => {
    for (const t of THEMES) for (const f of FORMATS) {
      const els = textesPoses("menu", t.id, f, DENSE.menu)
      for (let i = 1; i <= LIGNES_DE_MENU; i++) {
        const nom = els.find(e => e.id === `p${i}_nom`)!, prix = els.find(e => e.id === `p${i}_prix`)!
        const ctx = `${t.id}/${f}/ligne ${i}`
        expect(nom && prix, ctx).toBeTruthy()
        expect(prix.x, ctx).toBeGreaterThanOrEqual(nom.x + nom.w - 1)
        expect(Math.abs(prix.y - nom.y), ctx).toBeLessThan(2)
        expect(prix.align, ctx).toBe("right")
        expect(nom.deborde || prix.deborde, ctx).toBe(false)
      }
    }
  })
  it("une ligne vide n'existe pas, même au milieu : les autres restent, dans l'ordre, sans trou", () => {
    const els = poses({ p1_nom: "Velouté", p1_prix: "6 €", p2_nom: "", p2_prix: "9 €", p3_nom: "Blanquette", p3_prix: "", p5_nom: "Tarte" })
    const ids = els.map(e => e.id).filter(id => /^p\d_/.test(id))
    // Le prix d'une ligne sans plat ne s'affiche pas ; un plat sans prix reste seul sur sa ligne.
    expect(ids).toEqual(["p1_nom", "p1_prix", "p3_nom", "p5_nom"])
    const y = ["p1_nom", "p3_nom", "p5_nom"].map(id => els.find(e => e.id === id)!.y)
    expect(y[1] - y[0]).toBeGreaterThan(0)
    expect(Math.abs((y[2] - y[1]) - (y[1] - y[0]))).toBeLessThan(2)
    expect(els.filter(e => /^sep/.test(e.id)).length).toBeLessThanOrEqual(2)
  })
  it("la formule vient après la liste ; la légende reprend les lignes telles quelles", () => {
    const els = textesPoses("menu", "encadree", "post", DENSE.menu)
    expect(els.find(e => e.id === "formule")!.y).toBeGreaterThan(els.find(e => e.id === "p6_nom")!.y)
    expect(els.find(e => e.id === "quand")!.y).toBeLessThan(els.find(e => e.id === "p1_nom")!.y)
    expect(legende("menu", { ...SIGNE, surtitre: "Menu du jour", quand: "Ce midi", p1_nom: "Velouté", p1_prix: "6 €", p3_nom: "Tarte", formule: "Les deux : 10 €" }))
      .toBe("Menu du jour — Ce midi\n\nVelouté · 6 €\nTarte\n\nLes deux : 10 €\n\nLe Comptoir · 3 rue du Port")
    // Un menu EST sa liste : pas de version courte de la légende.
    expect(variantes("menu", DENSE.menu).map(v => v.id)).not.toContain("courte")
  })
})

describe("le match retransmis", () => {
  it("la date s'écrit en toutes lettres avec l'heure ; sans heure, rien n'est inventé", () => {
    expect(textesDesFaits("match", { date: "2026-12-19", heure: "21h" }).date_phrase).toBe("Samedi 19 décembre  ·  21h")
    expect(textesDesFaits("match", { date: "2026-12-19" }).date_phrase).toBe("Samedi 19 décembre")
    expect(CHAMPS_DE.match.find(c => c.id === "date")).toMatchObject({ type: "date" })
    expect(CHAMPS_DE.match.find(c => c.id === "date")?.facultatif).toBeFalsy()
  })
  it("il passe comme une soirée : encore utile le jour même, plus le lendemain", () => {
    expect(dernierJour("match", { date: "2026-12-19" })).toBe("2026-12-19")
    expect(estPassee("match", { date: "2026-12-19" }, "2026-12-19")).toBe(false)
    expect(estPassee("match", { date: "2026-12-19" }, "2026-12-20")).toBe(true)
    for (const u of NOUVELLES.filter(u => u !== "match")) expect(dernierJour(u, DENSE[u]), u).toBeNull()
  })
  it("porte le ballon, quel que soit le titre", () => {
    expect(pictoPour("match", { titre: "La finale" })).toBe("ballon")
    expect(pictoPour("menu", { surtitre: "Menu du jour, pizza" })).toBe("couverts")
    expect(pictoPour("promo", { titre: "La pinte à 5 €" })).toBe("biere")
  })
})

describe("l'avis client", () => {
  it("est cité entre guillemets, posés une seule fois", () => {
    expect(entreGuillemets("Parfait.")).toBe("« Parfait. »")
    expect(entreGuillemets("« Parfait. »")).toBe("« Parfait. »")
    expect(entreGuillemets("\"Parfait.\"")).toBe("\"Parfait.\"")
    expect(entreGuillemets("  ")).toBe("")
    const els = textesPoses("avis", "encadree", "post", CREUX.avis)
    expect(els.find(e => e.id === "citation")!.lignes.join(" ")).toBe("« Parfait. »")
    expect(els.some(e => e.id === "auteur" || e.id === "source")).toBe(false)
  })
  it("le Studio n'en propose aucun : le champ est vide au départ et dit d'où l'avis doit venir", () => {
    const c = CHAMPS_DE.avis.find(x => x.id === "titre")!
    expect(c.facultatif).toBeFalsy()
    expect(c.aide).toMatch(/réellement reçu/)
    expect(c.aide).toMatch(/accord/)
  })
  it("la légende le signe quand il l'est", () => {
    expect(legende("avis", { ...SIGNE, titre: "Parfait.", auteur: "Camille", source: "Avis Google" })).toBe("« Parfait. »\n— Camille, Avis Google\n\nLe Comptoir · 3 rue du Port")
    expect(legende("avis", { ...SIGNE, titre: "Parfait." })).toBe("« Parfait. »\n\nLe Comptoir · 3 rue du Port")
  })
})

describe("ce qui les nomme et les range", () => {
  it("la légende ne dit que les faits saisis, dans l'ordre de l'image", () => {
    expect(legende("promo", { ...SIGNE, surtitre: "Happy hour", titre: "La pinte à 5 €", quand: "17h – 19h", mention: "À consommer avec modération." }))
      .toBe("Happy hour — La pinte à 5 €\n17h – 19h\n\nÀ consommer avec modération.\n\nLe Comptoir · 3 rue du Port")
    expect(legende("match", { ...SIGNE, surtitre: "Match en direct", titre: "La finale", date: "2026-12-19", heure: "21h" })).toMatch(/^Match en direct — La finale\nSamedi 19 décembre {2}· {2}21h\n/)
    expect(legende("concours", { ...SIGNE, surtitre: "Jeu concours", titre: "Un dîner pour deux", description: "Aimez ce post.", fin: "Jusqu'au 31 décembre" }))
      .toBe("Jeu concours — Un dîner pour deux\nAimez ce post.\nJusqu'au 31 décembre\n\nLe Comptoir · 3 rue du Port")
    expect(legende("privatisation", { ...SIGNE, surtitre: "Privatisation", titre: "La salle", contact: "Au comptoir" })).toBe("Privatisation — La salle\nAu comptoir\n\nLe Comptoir · 3 rue du Port")
    expect(legende("annonce", { ...SIGNE, surtitre: "Information", titre: "Ouvert", important: "Dès lundi" })).toBe("Information — Ouvert\nDès lundi\n\nLe Comptoir · 3 rue du Port")
    for (const u of NOUVELLES) for (const jeu of [DENSE, CREUX]) expect(legende(u, jeu[u]), u).not.toMatch(/undefined|null|\n{3,}/)
    for (const u of NOUVELLES) expect(motsDiese(u, SIGNE).length, u).toBeGreaterThan(1)
  })
  it("le titre de l'annonce et le nom du fichier", () => {
    expect(titreDuProjet({ usage: "promo", faits: { surtitre: "Happy hour", titre: "La pinte à 5 €" } })).toBe("Happy hour · La pinte à 5 €")
    expect(titreDuProjet({ usage: "menu", faits: { surtitre: "Menu du jour", quand: "Ce midi" } })).toBe("Menu du jour · Ce midi")
    expect(titreDuProjet({ usage: "match", faits: { titre: "La finale", date: "2026-12-19" } })).toBe("La finale · samedi 19 décembre")
    // L'avis ne sert pas de titre : il serait coupé au milieu d'une phrase.
    expect(titreDuProjet({ usage: "avis", faits: { titre: "Un accueil comme on n'en fait plus.", auteur: "Camille" } })).toBe("Avis client · Camille")
    expect(titreDuProjet({ usage: "annonce", faits: {} })).toBe("Annonce libre")
    expect(titreDuProjet({ usage: "concours", faits: { titre: "Un dîner", intitule: "Le jeu de Noël" } })).toBe("Le jeu de Noël")
    expect(baseDuNom({ usage: "avis", faits: { titre: "Un accueil comme on n'en fait plus.", auteur: "Camille" } })).toBe("avis-Camille")
    expect(baseDuNom({ usage: "menu", faits: { surtitre: "Menu du jour" } })).toBe("Menu du jour")
    expect(baseDuNom({ usage: "match", faits: { titre: "La finale" } })).toBe("match-La finale")
  })
  it("alcool : tout ce que le gérant a écrit est lu, la signature non", () => {
    expect(concerneLAlcool(...textesALire("promo", { surtitre: "Happy hour", titre: "La pinte à 5 €" }))).toBe(true)
    expect(concerneLAlcool(...textesALire("menu", { surtitre: "Menu du jour", p4_nom: "Coq au vin" }))).toBe(true)
    expect(concerneLAlcool(...textesALire("concours", { titre: "Un dîner", reglement: "Une bouteille de champagne à gagner" }))).toBe(true)
    expect(concerneLAlcool(...textesALire("privatisation", { titre: "La salle", capacite: "60 personnes" }))).toBe(false)
    expect(concerneLAlcool(...textesALire("annonce", { titre: "Ouvert", nom: "La Cave à Vin", instagram: "@biere" }))).toBe(false)
    // Là où l'alcool est plausible, l'annonce a une place pour la mention sanitaire.
    for (const u of ["promo", "menu", "match", "concours", "privatisation", "annonce"] as const) expect(CHAMPS_DE[u].some(c => c.id === "mention"), u).toBe(true)
  })
})

describe("le formulaire", () => {
  it("un plat et son prix vont sur la même rangée ; les autres champs restent seuls, dans l'ordre", () => {
    const r = rangees(CHAMPS_DE.menu)
    const paires = r.filter(Array.isArray) as [{ id: string }, { id: string }][]
    expect(paires.map(p => p.map(c => c.id))).toEqual(Array.from({ length: LIGNES_DE_MENU }, (_, i) => [`p${i + 1}_nom`, `p${i + 1}_prix`]))
    expect(r.flat().map(c => c.id)).toEqual(CHAMPS_DE.menu.map(c => c.id))
    for (const u of NOUVELLES.filter(u => u !== "menu")) expect(rangees(CHAMPS_DE[u]).some(Array.isArray), u).toBe(false)
    // Un prix sans son plat juste avant reste un champ seul.
    expect(rangees(CHAMPS_DE.menu.filter(c => c.id !== "p2_nom")).filter(Array.isArray)).toHaveLength(LIGNES_DE_MENU - 1)
  })
})
