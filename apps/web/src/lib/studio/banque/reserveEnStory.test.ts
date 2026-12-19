import { describe, it, expect } from "vitest"

// LA RÉSERVE DU DÉCOR EN STORY (v586). En story, le décor se dessine de bord à bord, dans les bandes qu'Instagram
// recouvre (13 % en haut, 18 % en bas). Trente styles retiraient pourtant au texte, DANS la zone sûre, la place de ce
// décor : le texte de Diner n'avait que 41 % de la hauteur, ses titres restaient ceux du post.

import { THEMES } from "./index"
import { modele, sceneDuProjet } from "../modeles"
import { identiteDeLaPage } from "../identite"
import { FORMATS, type FormatId } from "../scene"
import { FAITS_DEMO } from "@/app/dashboard/studio/demo"
import type { Usage } from "../changements"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const scene = (id: string, u: Usage, f: FormatId) => sceneDuProjet(modele(`${id}-${u}`, u)!, f, { ...FAITS_DEMO[u], nom: "Le Comptoir d'essai", adresse: "12 rue de Vesle, 51100 Reims", instagram: "@lecomptoirdessai", qr: "" }, RF)
const AVEC = THEMES.filter(t => { const r = typeof t.reserve === "function" ? t.reserve("story") : t.reserve; return !!r && ((r.haut ?? 0) > 0 || (r.bas ?? 0) > 0) })
const USAGES: Usage[] = ["soiree", "annonce", "horaires", "menu", "plat"]

describe("la réserve du décor en story (v586)", () => {
  it("le texte reste dans la zone sûre d'Instagram, dans chaque style qui réserve de la place à son décor", () => {
    expect(AVEC.length).toBeGreaterThan(25)
    const F = FORMATS.story
    for (const t of AVEC) for (const u of USAGES) {
      const s = scene(t.id, u, "story")
      for (const e of s.elements) if (e.genre === "texte" && e.lignes.length) {
        const hT = e.lignes.length * e.taille * e.interligne, y = e.y + Math.max(0, (e.h - hT) / 2)
        expect(y, `${t.id} ${u} ${e.id} sous le bandeau du haut`).toBeGreaterThanOrEqual(F.zoneHaut * s.h - 1)
        expect(y + hT, `${t.id} ${u} ${e.id} sous le bandeau du bas`).toBeLessThanOrEqual((1 - F.zoneBas) * s.h + 1)
      }
    }
  })

  it("Diner : le titre de la story dépasse enfin celui du post", () => {
    const titre = (id: string, u: Usage, f: FormatId) => Math.max(...scene(id, u, f).elements.filter(e => e.genre === "texte" && e.id === (u === "annonce" || u === "soiree" || u === "plat" ? "titre" : "surtitre")).map(e => e.taille))
    for (const u of ["annonce", "soiree"] as const) expect(titre("diner", u, "story"), u).toBeGreaterThan(titre("diner", u, "post") * 1.1)
  })

  it("Guinguette garde sa réserve : sa guirlande est dans la zone sûre", () => {
    expect(THEMES.filter(t => t.reserveEnStory).map(t => t.id)).toEqual(["guinguette"])
  })
})
