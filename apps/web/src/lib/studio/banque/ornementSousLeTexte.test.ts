// v730 — un PETIT ornement du décor qu'un texte recouvre en partie s'efface (revue du 24 déc. : étoiles,
// vagues et gouttes sous la signature ou la mention de 14 styles).

import { describe, it, expect } from "vitest"
import { THEMES } from "./index"
import { modele, sceneDuProjet } from "../modeles"
import { identiteDeLaPage } from "../identite"
import { ORNEMENT_MAX, hauteurDuTexte, type Scene, type ElementPose } from "../scene"
import { largeurDe } from "../chasse"
import { MENTION_ALCOOL } from "../projets"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const SOIREE = { surtitre: "Soirée", titre: "Années 80-90", date: "2026-12-19", heure: "21h", description: "Le DJ de la maison aux platines, déguisement conseillé.", prix: "Entrée libre", lieu: "", statut: "prevue", date_initiale: "", message: "", mention: MENTION_ALCOOL, nom: RF.nom, adresse: "Reims", instagram: "@theredfish", photo: "", qr: "" }

const encre = (p: ElementPose) => {
  const larg = Math.min(p.w, Math.max(...p.lignes.map((l, i) => largeurDe(l, p.accent?.ligne === i ? p.accent.policeId : p.policeId, p.poids, p.tailles?.[i] ?? p.taille, p.espacement))))
  const h = Math.min(p.h, hauteurDuTexte(p))
  return { x: p.align === "left" ? p.x : p.align === "right" ? p.x + p.w - larg : p.x + (p.w - larg) / 2, y: p.y + (p.h - h) / 2, w: larg, h }
}
/** Les petits dessins qu'un texte recouvre EN PARTIE. */
function sousLeTexte(s: Scene): string[] {
  const textes = s.elements.filter(e => e.genre === "texte" && e.lignes.length).map(e => ({ id: e.id, ...encre(e) }))
  return s.elements.filter(m => m.genre === "dessin" && m.w * m.h < s.w * s.h * ORNEMENT_MAX).flatMap(m => textes.filter(t => {
    const ix = Math.min(t.x + t.w, m.x + m.w) - Math.max(t.x, m.x), iy = Math.min(t.y + t.h, m.y + m.h) - Math.max(t.y, m.y)
    const dedans = t.x >= m.x - 2 && t.x + t.w <= m.x + m.w + 2 && t.y >= m.y - 2 && t.y + t.h <= m.y + m.h + 2
    return ix > 2 && iy > 2 && !dedans
  }).map(t => `${m.id}/${t.id}`))
}

describe("v730 — un petit ornement sous un texte s'efface", () => {
  it("aucun petit dessin du décor à moitié sous un texte, dans les quatre formats, pour tous les styles", () => {
    const fautes: string[] = []
    let vues = 0
    for (const t of THEMES) {
      const m = modele(`${t.id}-soiree`, "soiree" as never)
      if (!m) continue
      for (const f of ["post", "story", "carre", "a4"] as const) {
        const s = sceneDuProjet(m, f, SOIREE, RF)
        if (s) vues++
        if (s) for (const x of sousLeTexte(s)) fautes.push(`${t.id}/${f}: ${x}`)
      }
    }
    expect(vues).toBeGreaterThan(400)
    expect(fautes).toEqual([])
  })
})
