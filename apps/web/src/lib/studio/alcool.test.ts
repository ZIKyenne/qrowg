import { describe, it, expect } from "vitest"

// P0.1 — La mention sanitaire est PORTÉE par chaque fichier d'une annonce liée
// à l'alcool : chaque modèle qui la prévoit, chaque format, chaque écran d'un
// programme, en papier clair comme aux couleurs de la page. Une mention masquée
// ou réduite à rien serait une affiche diffusée sans elle.

import { MODELES, sceneDuProjet, ecransDu } from "./modeles"
import { identiteDeLaPage } from "./identite"
import { MENTION_ALCOOL } from "./projets"
import type { FormatId } from "./scene"

const ID = identiteDeLaPage({ title: "Le Comptoir", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])

const PROG: Record<string, string> = { titre: "Programme de décembre", nombre: "11" }
for (let i = 1; i <= 11; i++) Object.assign(PROG, { [`e${i}_date`]: `2026-12-${String(i + 10).padStart(2, "0")}`, [`e${i}_titre`]: `Soirée vins ${i}`, [`e${i}_heure`]: "21h", [`e${i}_statut`]: "prevue" })

const FAITS: Record<string, Record<string, string>> = {
  soiree: { titre: "Soirée champagne", date: "2026-12-19", heure: "21h", description: "Bulles et DJ set.", prix: "15 €", statut: "prevue" },
  programme: PROG,
  plat: { surtitre: "Formule", titre: "Planche et verre de vin", description: "Charcuterie, fromages, un verre de rouge.", prix: "14 €" },
  cocktail: { surtitre: "Cocktail du mois", titre: "Spritz rouge", description: "Bitter, prosecco, orange.", prix: "9 €" },
}

const avecMention = MODELES.filter(m => m.champs.some(c => c.id === "mention") && FAITS[m.usage])

describe("mention sanitaire dans chaque fichier", () => {
  it("chaque usage qui parle d'alcool a des modèles qui la portent", () => {
    expect(new Set(avecMention.map(m => m.usage))).toEqual(new Set(["soiree", "programme", "plat", "cocktail"]))
  })
  for (const m of avecMention) {
    it(`${m.id} : sur chaque format et chaque écran, couleurs de la page et papier clair`, () => {
      for (const variante of [{}, { papier: "clair" }, { couleurs: "page" }] as Record<string, string>[]) {
        const faits = { ...FAITS[m.usage], ...variante, mention: MENTION_ALCOOL }
        for (const f of m.formats as FormatId[]) {
          for (let ecran = 1; ecran <= ecransDu(m, f, faits); ecran++) {
            const s = sceneDuProjet(m, f, faits, ID, {}, { ecran })
            const el = s.elements.find(e => e.id === "mention")
            expect(el, `${m.id}/${f}/écran ${ecran}`).toBeTruthy()
            expect(el!.lignes.join(" ").replace(/\s+/g, " "), `${m.id}/${f}/écran ${ecran}`).toContain("abus d'alcool")
            expect(el!.h, `${m.id}/${f}`).toBeGreaterThan(0)
            expect(el!.y + el!.h, `${m.id}/${f}`).toBeLessThanOrEqual(s.h + 1)
          }
        }
      }
    })
  }
})

describe("la mention ne se retouche pas hors de la vue", () => {
  it("masquer, réduire ou pousser hors cadre est sans effet sur la mention", () => {
    const m = MODELES.find(x => x.id === "encadree-soiree")!
    const faits = { ...FAITS.soiree, mention: MENTION_ALCOOL }
    for (const f of m.formats as FormatId[]) {
      const neutre = sceneDuProjet(m, f, faits, ID).elements.find(e => e.id === "mention")!
      for (const r of [{ masque: true }, { echelle: 0.5 }, { dy: 0.5 }, { dx: -0.5 }]) {
        const s = sceneDuProjet(m, f, faits, ID, { [f]: { mention: r } })
        const el = s.elements.find(e => e.id === "mention")
        expect(el, `${f} ${JSON.stringify(r)}`).toBeTruthy()
        expect(el!.taille).toBeGreaterThanOrEqual(neutre.taille)
        expect(el!.x).toBeGreaterThanOrEqual(0)
        expect(el!.y + el!.h).toBeLessThanOrEqual(s.h + 1)
      }
    }
  })
})

import { alcoolApresCorrection } from "./projets"

describe("alcool après une correction du gérant", () => {
  const base = { usage: "soiree" as const, porteMention: true }
  it("un texte corrigé qui parle de vin est repéré, et la mention est posée", () => {
    const r = alcoolApresCorrection({ ...base, alcoolAvant: false, faits: { titre: "Dégustation de vins", mention: "" } })
    expect(r).toEqual({ ok: true, alcool: true, faits: { titre: "Dégustation de vins", mention: MENTION_ALCOOL } })
  })
  it("un repérage ne se défait pas quand le mot disparaît", () => {
    const r = alcoolApresCorrection({ ...base, alcoolAvant: true, faits: { titre: "Quiz", mention: MENTION_ALCOOL } })
    expect(r).toMatchObject({ ok: true, alcool: true })
  })
  it("vider exprès la mention d'une annonce liée à l'alcool est refusé", () => {
    expect(alcoolApresCorrection({ ...base, alcoolAvant: true, faits: { titre: "Quiz", mention: "  " }, mentionVideeExpres: true }).ok).toBe(false)
  })
  it("la déclaration du gérant suffit, sans mot repéré", () => {
    expect(alcoolApresCorrection({ ...base, alcoolAvant: false, faits: { titre: "Soirée Fred" }, declare: true })).toMatchObject({ ok: true, alcool: true, faits: { mention: MENTION_ALCOOL } })
  })
  it("une annonce sans place pour la mention refuse la déclaration", () => {
    expect(alcoolApresCorrection({ usage: "horaires", porteMention: false, alcoolAvant: false, faits: {}, declare: true }).ok).toBe(false)
  })
  it("sans alcool, rien ne change", () => {
    const f = { titre: "Quiz musical" }
    expect(alcoolApresCorrection({ ...base, alcoolAvant: false, faits: f })).toEqual({ ok: true, alcool: false, faits: f })
  })
})
