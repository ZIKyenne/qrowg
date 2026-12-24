// G5 — « Je n'utilise pas ce visuel » était gardé contre le double envoi mais ne
// montrait rien : le gérant retouchait, croyant n'avoir rien fait. Le lien dit
// maintenant qu'il attend, comme les boutons voisins (« C'est publié »…).

import { describe, it, expect } from "vitest"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { LienGeste } from "./LienGeste"

describe("LienGeste — état d'attente (G5)", () => {
  it("au repos : actif, sans points de suspension", () => {
    const html = renderToStaticMarkup(<LienGeste discret>Je n'utilise pas ce visuel</LienGeste>)
    expect(html).not.toContain("disabled")
    expect(html).not.toContain("aria-busy")
    expect(html).toContain(">Je n&#x27;utilise pas ce visuel</button>")
  })

  it("en attente : désactivé, annoncé occupé, points de suspension", () => {
    const html = renderToStaticMarkup(<LienGeste discret attente>Je n'utilise pas ce visuel</LienGeste>)
    expect(html).toContain("disabled")
    expect(html).toContain('aria-busy="true"')
    expect(html).toContain("Je n&#x27;utilise pas ce visuel…")
    expect(html).toContain("cursor:not-allowed")
  })

  it("le panneau Publier branche l'attente sur le geste « écarté »", () => {
    const src = readFileSync(join(__dirname, "PanneauPublier.tsx"), "utf8")
    expect(src).toMatch(/attente=\{enCours === `support-\$\{s\.support\}-ecarte`\}/)
  })
})
