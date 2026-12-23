import { describe, it, expect } from "vitest"
import { THEMES } from "./index"

// LA VOIX `cle` COLORE AUSSI LES COLONNES DES LISTES (v709). Le jour d'un horaire, le prix d'un plat : ils
// prennent la couleur de `textes.cle`, posés à même le fond — pas celle du bloc `cle` (l'aplat de la date). Bento
// (v707), Verre dépoli et Terminal (v709) avaient pris cette voix pour l'encre de leur aplat (« surface », « fond ») :
// sur la planche, jours et prix disparaissaient, blanc sur blanc ou noir sur noir, et aucun banc ne le voyait.
// Le seuil est bas (2,5:1) : quelques styles d'origine portent leurs colonnes en capitales grasses vers 2,7-4,4:1 ;
// ce qui est visé ici, c'est la liste qui ne se voit plus du tout.

const lum = (h: string) => {
  const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const contraste = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

describe("la couleur des colonnes de liste", () => {
  it("n'est jamais celle du fond, et s'en détache d'au moins 2,5:1 dans chaque style", () => {
    const fautes: string[] = []
    for (const t of THEMES) {
      const role = t.textes.cle.couleur
      if (role === "fond") fautes.push(`${t.id} : clé au rôle « fond »`)
      if (!t.palette) continue
      const p = t.palette as unknown as Record<string, string>
      const r = contraste(p[role], p.fond)
      if (r < 2.5) fautes.push(`${t.id} : ${role} sur le fond à ${r.toFixed(2)}:1`)
    }
    expect(fautes).toEqual([])
  })
})
