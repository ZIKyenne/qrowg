import { describe, it, expect } from "vitest"
import { iconeDuGlyphe } from "./IconeDeBloc"
import { BLOCK_DEFS } from "@/app/dashboard/builder/blockDefs"
import { BLOCK_CATEGORIES } from "@/app/dashboard/builder/types"
import { MOBILE_BOTTOM_NAV } from "@/app/dashboard/builder/builderMobile"

// 28 décembre : l'éditeur affichait l'émoji de chaque bloc (📅, 🍽️, 🎟️…).
// `IconeDeBloc` les traduit en icônes au trait. Un émoji absent de la table
// tomberait sur un carré neutre : cette garde exige que chaque bloc, chaque
// catégorie et chaque onglet mobile ait SA vraie icône.

describe("IconeDeBloc", () => {
  it("chaque bloc de la bibliothèque a son icône", () => {
    const sans = Object.entries(BLOCK_DEFS).filter(([, d]) => d.icon && !iconeDuGlyphe(d.icon)).map(([t, d]) => `${t} ${d.icon}`)
    expect(sans).toEqual([])
  })
  it("chaque catégorie et chaque onglet mobile a son icône", () => {
    const sans = [...BLOCK_CATEGORIES, ...MOBILE_BOTTOM_NAV].filter(c => !iconeDuGlyphe(c.icon)).map(c => `${c.label} ${c.icon}`)
    expect(sans).toEqual([])
  })
  it("ignore le sélecteur de variante (❤ et ❤️ sont le même glyphe)", () => {
    expect(iconeDuGlyphe("⭐")).toBe(iconeDuGlyphe("⭐\uFE0F"))
    expect(iconeDuGlyphe("")).toBeNull()
    expect(iconeDuGlyphe("pas un émoji")).toBeNull()
  })
})
