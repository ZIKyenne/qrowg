// v737 — Une date, un prix, une capacité posés dans un cadre (pilule, encadré) gardent une marge : réduit pour tenir
// entre ses marges, le texte est posé à ce corps (revue du 24 déc. : 103 textes sur 1 528 mordaient sur leur cadre).

import { describe, it, expect } from "vitest"
import { modele, sceneDuProjet } from "../modeles"
import { identiteDeLaPage } from "../identite"
import { largeurDe } from "../chasse"
import { THEMES } from "./index"
describe("v737 — le texte d'un cadre garde sa marge", () => {
 it("aucune date, aucun prix, aucune capacité ne mord sur son cadre, dans les quatre formats et tous les styles", () => {
  const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
  const F: Record<string, Record<string, string>> = {
    privatisation: { surtitre: "Privatisation", titre: "La salle voûtée pour vos soirées", description: "Anniversaires, séminaires, repas de fin d'année.", capacite: "Jusqu'à 60 personnes", contact: "Devis au comptoir" },
    concours: { surtitre: "Jeu concours", titre: "Gagnez un dîner pour deux", description: "Aimez cette publication et invitez un ami en commentaire.", fin: "Jusqu'au 31 décembre", reglement: "Tirage au sort le 2 janvier." },
    soiree: { surtitre: "Soirée", titre: "Années 80-90", date: "2026-12-19", heure: "21h", description: "Le DJ de la maison aux platines, déguisement conseillé.", prix: "Entrée libre", statut: "prevue" },
  }
  const fautes: string[] = []
  let n = 0
  for (const t of THEMES) for (const u of Object.keys(F)) for (const fmt of ["post", "story", "carre", "paysage"] as const) {
    const m = modele(`${t.id}-${u}`, u as never); if (!m) continue
    const s = sceneDuProjet(m, fmt, { ...F[u], nom: RF.nom, adresse: "", instagram: "@theredfish", photo: "", qr: "" }, RF, {}, { ecran: 1 }); if (!s) continue
    const fonds = s.elements.filter(e => /^cle_fond/.test(e.id) && e.genre !== "dessin")
    for (const f of fonds) {
      const tx = s.elements.find(e => e.genre === "texte" && e.lignes.length && Math.abs(e.x - f.x) < 1 && Math.abs(e.w - f.w) < 1 && Math.abs(e.y - f.y) < 1)
      if (!tx) continue
      n++
      const larg = Math.max(...tx.lignes.map((l, i) => largeurDe(l, tx.policeId, tx.poids, tx.tailles?.[i] ?? tx.taille, tx.espacement)))
      if (larg > tx.w - 0.5 * tx.taille) fautes.push(`${t.id}/${u}/${fmt} ${tx.id} encre ${Math.round(larg)} boîte ${Math.round(tx.w)} corps ${Math.round(tx.taille)}`)
    }
  }
  expect(n).toBeGreaterThan(1000)
  expect(fautes).toEqual([])
 }, 600_000)
})
