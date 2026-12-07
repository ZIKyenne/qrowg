import { describe, it, expect, vi } from "vitest"

// Le VRAI moteur de rendu (next/og + jsPDF), pas un double : un PNG aux
// dimensions exactes du format, un PDF A4 qui s'ouvre et reste léger (il part
// en pièce jointe). Les deux modèles, les trois formats.

vi.mock("server-only", () => ({}))

import { rendrePng, rendrePdfA4 } from "./rendreFichier"
import { MODELES, sceneDuProjet } from "./modeles"
import { identiteDeLaPage } from "./identite"

const ID = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const FAITS = { surtitre: "Fermeture exceptionnelle", debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", message: "Belles fêtes à tous !", nom: "The Red Fish", adresse: "Reims", instagram: "@theredfish" }

const dims = (png: Buffer) => ({ w: png.readUInt32BE(16), h: png.readUInt32BE(20) })

describe("rendu serveur", () => {
  for (const m of MODELES) {
    it(`${m.id} : story 1080×1920 et post 1080×1350 en PNG`, async () => {
      const story = await rendrePng(sceneDuProjet(m, "story", FAITS, ID))
      expect(story.subarray(1, 4).toString()).toBe("PNG")
      expect(dims(story)).toEqual({ w: 1080, h: 1920 })
      const post = await rendrePng(sceneDuProjet(m, "post", FAITS, ID))
      expect(dims(post)).toEqual({ w: 1080, h: 1350 })
    }, 30_000)

    it(`${m.id} : affiche A4 en PDF, sous 4 Mo`, async () => {
      const pdf = await rendrePdfA4(sceneDuProjet(m, "a4", FAITS, ID))
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")
      expect(pdf.toString("latin1")).toMatch(/\/MediaBox \[0 0 595\.2\d* 841\.8\d*\]/)
      expect(pdf.length).toBeLessThan(4 * 1024 * 1024)
    }, 30_000)
  }
})
