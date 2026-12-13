import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"

// L'aperçu des partages montre la page EN LIGNE, pas le brouillon en cours (D1-B).
// La vraie route, une fausse base, et `ImageResponse` remplacée par ce qu'elle dessine.

const banc = vi.hoisted(() => ({ page: {} as Record<string, any>, profil: {} as Record<string, any>, html: "" }))
vi.mock("next/og", () => ({ ImageResponse: class { constructor(el: any) { banc.html = renderToStaticMarkup(el) } } }))
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: (t: string) => {
      const une = async () => ({ data: t === "pages" ? banc.page : banc.profil })
      const q: any = { select: () => q, eq: () => q, order: () => q, limit: () => q, single: une, maybeSingle: une }
      return q
    },
  }),
}))

import { GET } from "./route"
const dessiner = async () => { await GET(new Request("https://qrowg.com/x/og"), { params: Promise.resolve({ slug: "x" }) }); return banc.html }

beforeEach(() => {
  banc.html = ""
  banc.page = { id: "p", title: "Brouillon titre", theme: { primary: "#111111" } }
  banc.profil = { content: { name: "Nom du brouillon", tagline: "Accroche du brouillon" } }
})

describe("l'aperçu social et le brouillon séparé", () => {
  it("avec une version : nom, accroche et couleurs publiés ; rien du brouillon", async () => {
    banc.page.version_publiee = { title: "En ligne", theme: { primary: "#abcdef" }, blocks: [
      { type: "profile", position: 3, content: { name: "Second profil" } },
      { type: "profile", position: 1, content: { name: "Nom en ligne", tagline: "Accroche en ligne" } },
    ] }
    const html = await dessiner()
    expect(html).toContain("Nom en ligne")
    expect(html).toContain("Accroche en ligne")
    expect(html.toLowerCase()).toContain("#abcdef")
    expect(html).not.toMatch(/brouillon/i)
    expect(html).not.toContain("Second profil")
  })
  it("sans version : le direct, comme avant", async () => {
    expect(await dessiner()).toContain("Nom du brouillon")
  })
  it("suspendue : rien d'elle, version comprise", async () => {
    Object.assign(banc.page, { suspendu_le: "2026-12-13", version_publiee: { title: "En ligne", blocks: [] } })
    expect(await dessiner()).not.toMatch(/En ligne|brouillon/)
  })
})
