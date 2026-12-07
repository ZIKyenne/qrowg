import { describe, it, expect, vi } from "vitest"

// Le VRAI moteur de rendu (next/og + jsPDF), pas un double : un PNG aux
// dimensions exactes du format, un PDF A4 qui s'ouvre et reste léger (il part
// en pièce jointe). Tous les modèles, tous leurs formats, avec des faits de
// LEUR usage (une soirée n'est pas rendue avec les dates d'une fermeture).

vi.mock("server-only", () => ({}))

import { rendrePng, rendrePdfA4 } from "./rendreFichier"
import { MODELES, sceneDuProjet, ecransDu } from "./modeles"
import { identiteDeLaPage } from "./identite"
import { MENTION_ALCOOL } from "./projets"

const ID = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const PROGRAMME: Record<string, string> = { titre: "Programme de décembre", nombre: "6", periode_type: "mois", periode_debut: "2026-12-01", periode_fin: "2026-12-31", message: "", mention: MENTION_ALCOOL, nom: "The Red Fish", adresse: "Reims", instagram: "@theredfish" }
for (let i = 1; i <= 6; i++) Object.assign(PROGRAMME, { [`e${i}_date`]: `2026-12-${String(i * 4).padStart(2, "0")}`, [`e${i}_titre`]: ["Beaujolais nouveau", "Quiz musical", "Karaoké", "Années 80-90", "Réveillon", "Concert acoustique"][i - 1], [`e${i}_heure`]: "21h", [`e${i}_statut`]: i === 3 ? "annulee" : "prevue" })
const FAITS: Record<string, Record<string, string>> = {
  fermeture: { surtitre: "Fermeture exceptionnelle", debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", message: "Belles fêtes à tous !", nom: "The Red Fish", adresse: "Reims", instagram: "@theredfish" },
  soiree: { surtitre: "Soirée", titre: "Années 80-90", date: "2026-12-19", heure: "21h", description: "Le DJ de la maison aux platines, déguisement conseillé.", prix: "Entrée libre", lieu: "", statut: "prevue", date_initiale: "", message: "", mention: MENTION_ALCOOL, nom: "The Red Fish", adresse: "Reims", instagram: "@theredfish" },
  programme: PROGRAMME,
}

const dims = (png: Buffer) => ({ w: png.readUInt32BE(16), h: png.readUInt32BE(20) })

describe("rendu serveur", () => {
  for (const m of MODELES) {
    const faits = FAITS[m.usage]
    it(`${m.id} : chaque format PNG aux dimensions exactes, chaque écran`, async () => {
      for (const f of m.formats.filter(x => x !== "a4")) {
        for (let e = 1; e <= ecransDu(m, f, faits); e++) {
          const png = await rendrePng(sceneDuProjet(m, f, faits, ID, {}, { ecran: e }))
          expect(png.subarray(1, 4).toString()).toBe("PNG")
          expect(dims(png), `${f}/${e}`).toEqual(f === "post" ? { w: 1080, h: 1350 } : { w: 1080, h: 1920 })
        }
      }
    }, 60_000)

    if (m.formats.includes("a4")) it(`${m.id} : affiche A4 en PDF, sous 4 Mo`, async () => {
      const pdf = await rendrePdfA4(sceneDuProjet(m, "a4", faits, ID))
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")
      expect(pdf.toString("latin1")).toMatch(/\/MediaBox \[0 0 595\.2\d* 841\.8\d*\]/)
      expect(pdf.length).toBeLessThan(4 * 1024 * 1024)
    }, 30_000)
  }
})
