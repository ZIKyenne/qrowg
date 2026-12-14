// On scanne pour lire la carte (parcours du 14 déc., v508).
//
// Une grande carte était repliable « fermée par défaut », et c'est elle que la
// création guidée pose : le client d'un nouveau restaurant voyait un titre,
// « 3 produits », et une page vide. La première carte s'affiche ouverte ; les
// suivantes restent repliées, pour en empiler plusieurs.
import { describe, it, expect, vi } from "vitest"
import { createElement } from "react"
// @ts-expect-error — sans types, et l'entrée Node n'attend pas les blocs chargés à part
import { renderToReadableStream } from "react-dom/server.browser"

// `next/dynamic` ne charge rien hors de Next : le même découpage, par React seul.
vi.mock("next/dynamic", async () => {
  const { lazy, Suspense, createElement: h } = await import("react")
  return { default: (charger: () => Promise<any>) => {
    const Bloc = lazy(() => charger().then(m => ({ default: m.default ?? m })))
    return (p: object) => h(Suspense, { fallback: null }, h(Bloc, p))
  } }
})
import PublicPageClient from "./PublicPageClient"

const carte = (id: string, items: string, reste: Record<string, unknown> = {}) =>
  ({ id, type: "menu_tabs", position: 0, content: { title: `Carte ${id}`, sec1_title: "Une", sec1_items: items, ...reste } })

async function rendre(blocks: unknown[]) {
  const page = { id: "p", title: "Le Comptoir", slug: "le-comptoir", theme: {}, total_views: 0, profiles: null }
  const flux = await renderToReadableStream(createElement(PublicPageClient, { page, blocks, montreQuelqueChose: true, renduA: 0 } as never))
  await flux.allReady
  return new Response(flux).text()
}

describe("la première carte de la page est ouverte", () => {
  it("seule, elle montre ses produits", async () => {
    expect(await rendre([carte("a", "Mojito;9 €")])).toContain("Mojito")
  })
  it("à plusieurs, la suivante attend qu'on la touche", async () => {
    const html = await rendre([carte("a", "Mojito;9 €"), carte("b", "Blanquette;14 €")])
    expect(html).toContain("Mojito")
    expect(html).toContain("Carte b")
    expect(html).not.toContain("Blanquette")
  })
  it("une première carte sans produit ne prend pas la place", async () => {
    expect(await rendre([carte("a", " "), carte("b", "Blanquette;14 €")])).toContain("Blanquette")
  })
  it("« Non repliable » reste ouverte où qu'elle soit", async () => {
    expect(await rendre([carte("a", "Mojito;9 €"), carte("b", "Blanquette;14 €", { menu_collapsible: "Non" })])).toContain("Blanquette")
  })
})
