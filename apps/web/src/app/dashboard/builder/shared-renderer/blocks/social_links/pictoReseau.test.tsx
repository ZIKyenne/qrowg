import { describe, it, expect } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { PublicSocialLinks } from "./index"

// 26 déc. : « 📸 Instagram », « 👥 Facebook » sur la page publique — un émoji
// qui change d'un téléphone à l'autre. Les réseaux courants sont dessinés.
const ctx: any = { theme: { bg: "#F4F1E8", primary: "#8A6A1F", text: "#1A1A1A", muted: "#555" }, G: "#8A6A1F", TEXT: "#1A1A1A", MUTED: "#555",
  FONT_D: "serif", FONT_B: "sans-serif", pageId: "p1", blockId: "b1", trackClick: () => {} }
const H = (content: Record<string, string>) => renderToStaticMarkup(<PublicSocialLinks content={content} ctx={ctx} />)

describe("réseaux : pictogrammes dessinés", () => {
  it("Instagram et Facebook en dessin, sans émoji, de la couleur du texte", () => {
    for (const display of ["list", "icons", "grid"]) {
      const h = H({ instagram: "lebistrot", facebook: "https://facebook.com/lebistrot", display })
      expect(h, display).toContain("<svg")
      expect(h, display).not.toMatch(/📸|👥/)
    }
  })
  it("un réseau sans dessin prend le pictogramme « lien », jamais un émoji (29 déc.)", () => {
    const h = H({ tripadvisor: "https://tripadvisor.fr/x", github: "https://github.com/moi" })
    expect(h).toContain("<svg")
    expect(h).not.toMatch(/🦉|💻/)
  })
})
