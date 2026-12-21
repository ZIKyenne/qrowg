import { describe, it, expect } from "vitest"
import { aUneDate, dateValide, faitsDeLaCopie, dateDeVersion, faitsDeLaVersion, faitsRenommes, nettoyerIntitule, nomDeLaCopie, resumeDeVersion, INTITULE_MAX } from "./gestion"
import { titreDuProjet } from "./titres"

const FAITS = { surtitre: "Fermeture exceptionnelle", debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", message: "", nom: "The Red Fish", adresse: "", instagram: "" }

describe("gérer ses créations — le nom", () => {
  it("une ligne propre, bornée ; ce qui n'est pas un texte est refusé", () => {
    expect(nettoyerIntitule("  Noël\n\t2026  ")).toBe("Noël 2026")
    expect(nettoyerIntitule("")).toBe("")
    expect(nettoyerIntitule("x".repeat(INTITULE_MAX))).toHaveLength(INTITULE_MAX)
    expect(nettoyerIntitule("x".repeat(INTITULE_MAX + 1))).toBeNull()
    for (const v of [null, undefined, 3, {}, ["a"]]) expect(nettoyerIntitule(v)).toBeNull()
  })

  it("le nom donné passe avant le nom automatique, partout où un titre se lit ; vide, l'automatique revient", () => {
    const auto = titreDuProjet({ usage: "fermeture", faits: FAITS })
    expect(auto).toMatch(/^Fermeture/)
    const nommes = faitsRenommes(FAITS, "Noël 2026")
    expect(titreDuProjet({ usage: "fermeture", faits: nommes })).toBe("Noël 2026")
    expect(titreDuProjet({ usage: "fermeture", faits: { ...FAITS, intitule: "   " } })).toBe(auto)
    const rendus = faitsRenommes(nommes, "")
    expect("intitule" in rendus).toBe(false)
    expect(rendus).toEqual(FAITS)
    // L'original n'est pas modifié.
    expect("intitule" in FAITS).toBe(false)
  })

  it("le nom d'une copie tient dans la limite et ne s'empile pas", () => {
    expect(nomDeLaCopie("Soirée jazz")).toBe("Soirée jazz (copie)")
    expect(nomDeLaCopie("Soirée jazz (copie)")).toBe("Soirée jazz (copie)")
    const long = nomDeLaCopie("x".repeat(80))
    expect(long.length).toBeLessThanOrEqual(INTITULE_MAX)
    expect(long.endsWith("… (copie)")).toBe(true)
    expect(nettoyerIntitule(long)).toBe(long)
  })
})

describe("gérer ses créations — les versions", () => {
  const actuelle = { modele_id: "directe-fermeture", faits: { ...FAITS, message: "À très vite" }, retouches: {} }

  it("le résumé dit le style puis les textes tels qu'ils étaient ; trois lignes au plus", () => {
    expect(resumeDeVersion("fermeture", { modele_id: "encadree-fermeture", faits: { ...FAITS, debut: "2026-12-23" } }, actuelle)).toEqual([
      "Style : Encadrée", expect.stringMatching(/^Premier jour.* : .*23 décembre/), expect.stringMatching(/ : vide$/),
    ])
    const tout = resumeDeVersion("fermeture", { modele_id: "encadree-fermeture", faits: { ...FAITS, debut: "2026-12-23", fin: "2026-12-25", reouverture: "2026-12-28", nom: "Autre" } }, actuelle)
    expect(tout).toHaveLength(3)
    expect(tout[2]).toMatch(/^et \d+ autres différences$/)
  })

  it("même image : rien à dire ; seul l'habillage a changé : une ligne le dit ; le nom et la légende ne comptent pas", () => {
    expect(resumeDeVersion("fermeture", { ...actuelle, faits: { ...actuelle.faits, intitule: "Ancien nom", legende: "Autre légende" } }, actuelle)).toEqual([])
    expect(resumeDeVersion("fermeture", { ...actuelle, faits: { ...actuelle.faits, accent: "#FFE39A" } }, actuelle)).toEqual([expect.stringMatching(/^Mise en page différente/)])
    expect(resumeDeVersion("fermeture", { ...actuelle, retouches: { story: { surtitre: { dy: 0.05 } } } }, actuelle)).toEqual([expect.stringMatching(/^Mise en page différente/)])
    // Un style retiré de la banque depuis : il se lit sous le nom de celui qui le remplace.
    expect(resumeDeVersion("fermeture", { ...actuelle, modele_id: "disparu-fermeture" }, actuelle)[0]).toMatch(/^Style : \S/)
  })

  it("reprendre une version vide les textes facultatifs ajoutés depuis, et ne ramène pas l'ancien nom", () => {
    const f = faitsDeLaVersion("fermeture", "encadree-fermeture", { ...FAITS, intitule: "Ancien nom" })
    expect(f.libre).toBe("")
    expect("intitule" in f).toBe(false)
    expect(f.debut).toBe("2026-12-24")
    // Un champ obligatoire absent n'est pas inventé : la validation le refusera.
    const { nom: _n, ...sansNom } = FAITS
    expect("nom" in faitsDeLaVersion("fermeture", "encadree-fermeture", sansNom)).toBe(false)
  })

  it("la date d'une version se lit à l'heure du commerce", () => {
    expect(dateDeVersion("2026-12-12T17:04:00Z")).toBe("12 déc. à 18 h 04")
    expect(dateDeVersion("n'importe quoi")).toBe("")
  })
})

describe("gérer ses créations — dupliquer pour une autre date (E7)", () => {
  it("seules les annonces à date unique (soirée, match) la proposent", () => {
    expect(aUneDate("soiree")).toBe(true)
    expect(aUneDate("match")).toBe(true)
    for (const u of ["fermeture", "programme", "horaires", "plat", "menu"] as const) expect(aUneDate(u), u).toBe(false)
  })

  it("une date du calendrier, qui existe", () => {
    expect(dateValide("2027-01-09")).toBe(true)
    expect(dateValide("2028-02-29")).toBe(true)
    for (const v of ["2027-02-29", "2027-13-01", "09/01/2027", "2027-1-9", "", null, 20270109]) expect(dateValide(v), String(v)).toBe(false)
  })

  it("la copie datée prend la date et laisse ce qui appartenait à l'ancienne", () => {
    const faits = { titre: "Quiz", date: "2026-12-05", heure: "21h", statut: "annulee", date_initiale: "2026-11-28", date_source: "samedi" }
    const c = faitsDeLaCopie("soiree", faits, "2027-01-09")!
    expect(c).toEqual({ titre: "Quiz", date: "2027-01-09", heure: "21h" })
    // Le nom automatique porte la nouvelle date : pas de « (copie) ».
    expect(titreDuProjet({ usage: "soiree", faits: c })).toBe("Quiz · " + titreDuProjet({ usage: "soiree", faits: { date: "2027-01-09" } }).split(" · ")[1])
    // Un nom donné à la main : la copie le garde, marqué « (copie) ».
    expect(faitsDeLaCopie("soiree", { ...faits, intitule: "Quiz du mois" }, "2027-01-09")!.intitule).toBe("Quiz du mois (copie)")
    expect(faits.date).toBe("2026-12-05")
  })

  it("sans date : la copie de toujours ; date invalide ou annonce sans date : refus", () => {
    expect(faitsDeLaCopie("fermeture", { debut: "2026-12-24" })!.intitule).toMatch(/\(copie\)$/)
    expect(faitsDeLaCopie("fermeture", { debut: "2026-12-24" }, "2027-01-09")).toBeNull()
    expect(faitsDeLaCopie("soiree", { titre: "Quiz" }, "2027-02-30")).toBeNull()
  })
})
