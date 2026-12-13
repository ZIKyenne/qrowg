import { describe, it, expect, vi } from "vitest"

// Le sitemap propose aux moteurs les pages telles qu'elles sont EN LIGNE (D1-B) :
// un titre vidé dans l'éditeur ne retire pas la page de Google, et un brouillon
// rempli ne propose pas une page encore vide pour les visiteurs.

const texte = (t: string) => [{ id: "b", content: { texte: t } }]
const PLEIN = "Cuisine du marché, produits de la ferme voisine, terrasse au calme et carte renouvelée chaque semaine. ".repeat(3)
const pages = [
  { slug: "brouillon-vide", title: "", updated_at: "2026-12-13", blocks: [], version_publiee: { title: "Chez Marcel", blocks: texte(PLEIN) } },
  { slug: "ligne-vide", title: "Chez Paul", updated_at: "2026-12-13", blocks: texte(PLEIN), version_publiee: { title: "Chez Paul", blocks: [] } },
  { slug: "sans-version", title: "Chez Anne", updated_at: "2026-12-13", blocks: texte(PLEIN), version_publiee: null },
]
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({ from: () => { const q: any = { select: () => q, eq: () => q, order: () => q, limit: async () => ({ data: pages }) }; return q } }),
}))

import sitemap from "./sitemap"

describe("sitemap et brouillon séparé", () => {
  it("juge la version en ligne, et le direct quand il n'y a pas de version", async () => {
    const urls = (await sitemap()).map(u => u.url)
    const propose = (s: string) => urls.some(u => u.endsWith(`/${s}`))
    expect(propose("brouillon-vide")).toBe(true)
    expect(propose("ligne-vide")).toBe(false)
    expect(propose("sans-version")).toBe(true)
  })
})
