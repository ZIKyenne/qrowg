import { describe, it, expect } from "vitest"
import { couperALaLargeur, largeurDe, lierLesEspaces, MARGE_DE_MESURE } from "./chasse"
import { METRIQUES } from "./metriques"
import { POLICES, POLICE_IDS } from "./typo"
import { ajuster } from "./scene"

const NBSP = String.fromCharCode(0xa0)

describe("la largeur réelle du texte (v514)", () => {
  it("chaque police du Studio a ses chasses, alphabet français compris", () => {
    for (const id of POLICE_IDS) {
      const m = METRIQUES[POLICES[id].fichier as keyof typeof METRIQUES]
      expect(m, id).toBeTruthy()
      expect(m.signes.length, id).toBe(m.largeurs.length)
      for (const s of "aeiouAEIOUéèàçùâêîôûÉÈÀÇœ0123456789 .,;:!?'’«»€-–·@") expect(m.signes.includes(s), `${id} « ${s} »`).toBe(true)
      expect(m.largeurs.every(l => l >= 0 && l < 2500), id).toBe(true)
    }
  })

  it("la largeur suit les signes : « iii » est plus étroit que « MMM », et tout est proportionnel au corps", () => {
    for (const id of POLICE_IDS.filter(p => p !== "spacemono")) expect(largeurDe("iii", id, 400, 100), id).toBeLessThan(largeurDe("MMM", id, 400, 100))
    expect(largeurDe("iii", "spacemono", 700, 100)).toBeCloseTo(largeurDe("MMM", "spacemono", 700, 100), 5)
    expect(largeurDe("Soirée", "cormorant", 600, 200)).toBeCloseTo(2 * largeurDe("Soirée", "cormorant", 600, 100), 5)
    // L'interlettrage s'ajoute après chaque signe.
    expect(largeurDe("abc", "dmsans", 400, 100, 10) - largeurDe("abc", "dmsans", 400, 100)).toBeCloseTo(30, 5)
    // DM Sans : la graisse demandée choisit le fichier mesuré.
    expect(largeurDe("Programme", "dmsans", 600, 100)).not.toBe(largeurDe("Programme", "dmsans", 400, 100))
    // Un signe que la police ne dessine pas est compté au plus large, jamais à zéro.
    expect(largeurDe("漢", "anton", 400, 100)).toBeCloseTo((METRIQUES["Anton-400.woff"].defaut / 10) * MARGE_DE_MESURE, 5)
  })

  it("un titre en Cormorant tient là où l'ancienne estimation (0,5 corps par signe) le réduisait", () => {
    const titre = "Soirée années 80-90"
    const reelle = largeurDe(titre, "cormorant", 600, 100)
    expect(reelle).toBeLessThan(titre.length * 100 * 0.5 * 0.9)
    // Donc, dans une boîte taillée à sa largeur réelle, il reste sur UNE ligne au corps demandé.
    const r = ajuster(titre, reelle + 1, 400, 100, 1, "cormorant", false, 0, 1.14, 600)
    expect(r).toMatchObject({ lignes: [titre], taille: 100, deborde: false })
  })

  it("les lignes sont équilibrées : pas un mot seul en dernière ligne", () => {
    const mesure = (l: string) => largeurDe(l, "dmsans", 400, 40)
    const texte = "Toute l'équipe vous souhaite de très belles fêtes de fin d'année"
    const large = mesure("Toute l'équipe vous souhaite de très belles fêtes de fin")
    const c = couperALaLargeur(texte, large + 2, mesure)
    expect(c.lignes.length).toBe(2)
    const [a, b] = c.lignes.map(mesure)
    expect(Math.min(a, b) / Math.max(a, b)).toBeGreaterThan(0.6)
    expect(c.lignes.join(" ")).toBe(texte)
    expect(c.tient).toBe(true)
  })

  it("les espaces que le français interdit de couper ne se coupent pas", () => {
    expect(lierLesEspaces("Ouvert ?")).toBe(`Ouvert${NBSP}?`)
    expect(lierLesEspaces("dès 21 h")).toBe(`dès 21${NBSP}h`)
    expect(lierLesEspaces("14,50 €")).toBe(`14,50${NBSP}€`)
    expect(lierLesEspaces("samedi 26 décembre")).toBe(`samedi 26${NBSP}décembre`)
    expect(lierLesEspaces("« Quiz »")).toBe(`«${NBSP}Quiz${NBSP}»`)
    // Les lignes rendues n'en portent aucune : elles ne servent qu'à la coupe.
    const mesure = (l: string) => largeurDe(l, "dmsans", 400, 40)
    for (const w of [120, 200, 300, 420]) {
      const c = couperALaLargeur("Du jeudi 24 au samedi 26 décembre à 21 h : entrée 5 €", w, mesure)
      expect(c.lignes.join("|")).not.toContain(NBSP)
      expect(c.lignes.some(l => /(^| )26$/.test(l) || /^(décembre|h|€|:)( |$)/.test(l)), `${w} : ${c.lignes.join(" / ")}`).toBe(false)
    }
  })

  it("un séparateur ne commence ni ne finit une ligne", () => {
    const mesure = (l: string) => largeurDe(l, "dmsans", 600, 40)
    const c = couperALaLargeur("Le Comptoir d'essai · @lecomptoirdessai", mesure("Le Comptoir d'essai ·") + 4, mesure)
    expect(c.lignes).toEqual(["Le Comptoir d'essai", "@lecomptoirdessai"])
  })

  it("un texte trop long est coupé par des points de suspension qui tiennent dans la boîte", () => {
    const r = ajuster("Blanquette de veau à l'ancienne ".repeat(12), 400, 100, 60, 2, "dmsans", false)
    expect(r.deborde).toBe(true)
    expect(r.lignes.at(-1)!.endsWith("…")).toBe(true)
    for (const l of r.lignes) expect(largeurDe(l, "dmsans", 400, r.taille)).toBeLessThanOrEqual(400.5)
  })
})

describe("un accent ne touche pas la ligne du dessus (v728)", () => {
  it("chaque police du Studio a le haut de ses capitales accentuées", async () => {
    const { hautDesAccents } = await import("./chasse")
    for (const id of POLICE_IDS) {
      const m = hautDesAccents(id, 600)
      expect(m, id).not.toBeNull()
      expect(m![0], id).toBeGreaterThan(0.7)
    }
  })
  it("une capitale accentuée sur une ligne après la première l'écarte, et elle seule", () => {
    const r = ajuster("GAGNEZ UN DÎNER POUR DEUX", 300, Infinity, 100, 3, "anton", true, 0, 0.98, 400)
    expect(r.lignes.length).toBeGreaterThan(1)
    const i = r.lignes.findIndex(l => l.includes("Î"))
    expect(i).toBeGreaterThan(0)
    // De base à base : le haut de l'accent d'Anton (1,101 em) plus le jour, au corps de la ligne.
    expect(0.98 * r.taille + (r.ecarts?.[i] ?? 0)).toBeGreaterThanOrEqual(1.15 * r.taille - 0.2)
    r.lignes.forEach((l, j) => { if (j !== i) expect(r.ecarts?.[j] ?? 0, l).toBe(0) })
    // Sans accent, rien ne change ; à un interligne large, rien non plus.
    expect(ajuster("GAGNEZ UN REPAS POUR DEUX", 300, Infinity, 100, 3, "anton", true, 0, 0.98, 400).ecarts).toBeUndefined()
    expect(ajuster("GAGNEZ UN DÎNER POUR DEUX", 300, Infinity, 100, 3, "anton", true, 0, 1.3, 400).ecarts).toBeUndefined()
  })
})
