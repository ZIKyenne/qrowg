// Cahier Studio §6 (11 déc.) : « rapprocher les blocs de contenu lorsque la description est courte ».
// Les modèles classiques posent leurs blocs à des places fixes : sans description, la date et le
// tarif restaient séparés par un trou. Les blocs `serre` d'un même groupe remontent du vide laissé.
import { describe, expect, it } from "vitest"
import { MODELES, sceneDuProjet, type FaitsProjet } from "./modeles"
import type { ElementPose, FormatId } from "./scene"
import { FAITS, IDENTITE } from "@/app/e2e-harness/studio/fixtures"

const SOIREE: FaitsProjet = { ...FAITS.s3, heure: "21:00", prix: "12 €" }
const FERMETURE: FaitsProjet = { surtitre: "Congés annuels", debut: "2026-12-24", fin: "2027-01-02", reouverture: "2027-01-03", message: "Belles fêtes, on se retrouve en janvier !", nom: "Le Comptoir" }
const CLASSIQUES = MODELES.filter(m => ["soiree-affiche", "soiree-message", "fermeture-affiche", "fermeture-message"].includes(m.id))
const FORMATS_TOUS: FormatId[] = ["story", "post", "rappel", "a4"]
const scene = (id: string, f: FormatId, faits: FaitsProjet, retouches = {}) => sceneDuProjet(MODELES.find(m => m.id === id)!, f, faits, IDENTITE, retouches)
const el = (s: { elements: ElementPose[] }, id: string) => s.elements.find(e => e.id === id)!

describe("blocs de contenu resserrés", () => {
  it("sans description, le tarif suit la date au lieu de rester en bas", () => {
    for (const [f, haut] of [["story", "date_phrase"], ["post", "date_phrase"], ["rappel", "rappel_heure"]] as [FormatId, string][]) {
      const s = scene("soiree-affiche", f, { ...SOIREE, description: "", message: "" })
      const date = el(s, haut), infos = el(s, "infos")
      // Entre le bas de la date et le haut du tarif : l'air des deux blocs, pas un trou.
      expect(infos.y - (date.y + date.h), f).toBeLessThan(0.03 * s.h)
      expect(infos.y, f).toBeGreaterThanOrEqual(date.y + date.h)
    }
  })

  it("aucun bloc n'en recouvre un autre, contenu plein ou vide, sur tous les formats", () => {
    expect(CLASSIQUES.length).toBe(4)
    let vus = 0
    for (const m of CLASSIQUES) for (const f of FORMATS_TOUS) {
      const base = m.usage === "fermeture" ? FERMETURE : SOIREE
      for (const faits of [base, { ...base, description: "", message: "", reouverture: "" }]) {
        let s
        try { s = scene(m.id, f, faits) } catch { continue }
        const serres = s.elements.filter(e => e.genre === "texte").sort((a, b) => a.y - b.y)
        for (let i = 1; i < serres.length; i++) {
          const [a, b] = [serres[i - 1], serres[i]]
          // Deux textes qui se chevauchent horizontalement ne se chevauchent jamais verticalement.
          if (a.x < b.x + b.w && b.x < a.x + a.w) expect(b.y + 0.5, `${m.id} ${f} ${a.id}/${b.id}`).toBeGreaterThanOrEqual(a.y + a.h)
          vus++
        }
      }
    }
    expect(vus).toBeGreaterThan(80)
  })

  it("description courte : sa boîte épouse le texte, la suite remonte, l'air reste visible", () => {
    // Le texte est centré dans sa boîte : on mesure ce qui se VOIT, de ligne à ligne.
    const encre = (e: ElementPose) => { const t = e.lignes.length * e.taille * e.interligne; return { haut: e.y + (e.h - t) / 2, bas: e.y + (e.h + t) / 2 } }
    for (const f of ["story", "post"] as FormatId[]) {
      const longue = scene("soiree-affiche", f, { ...SOIREE, description: "Dégustation commentée de trois whiskys tourbés des Highlands, d'Islay et de Speyside, avec accords." })
      const courte = scene("soiree-affiche", f, { ...SOIREE, description: "Dégustation." })
      expect(el(courte, "infos").y, f).toBeLessThan(el(longue, "infos").y - 0.02 * courte.h)
      for (const [a, b] of [["date_phrase", "description"], ["description", "infos"]]) {
        const ea = el(courte, a), eb = el(courte, b)
        const ecart = encre(eb).haut - encre(ea).bas
        expect(ecart, `${f} ${a}/${b}`).toBeGreaterThanOrEqual(0.35 * (ea.taille + eb.taille))
        expect(ecart, `${f} ${a}/${b}`).toBeLessThan(0.03 * courte.h)
      }
    }
  })

  it("le pied ne bouge pas : nom et mention restent à leur place", () => {
    const plein = scene("soiree-affiche", "story", SOIREE), court = scene("soiree-affiche", "story", { ...SOIREE, description: "" })
    expect(el(court, "nom").y).toBe(el(plein, "nom").y)
    expect(el(court, "mention").y).toBe(el(plein, "mention").y)
  })

  it("un déplacement à la main part de la place resserrée", () => {
    const faits = { ...SOIREE, description: "" }
    const avant = scene("soiree-affiche", "story", faits), apres = scene("soiree-affiche", "story", faits, { story: { infos: { dy: 0.05 } } })
    expect(el(apres, "infos").y - el(avant, "infos").y).toBeCloseTo(0.05 * avant.h, 0)
  })
})
