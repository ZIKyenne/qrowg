"use client"
import { useCarteTraduite } from "../../primitives/langueDeLaPage"
import { itemsTraduits, rubriqueTraduite } from "../../models/traductionDesCartes"
import { useState } from "react"
import { menuSectionViewModel } from "../../models/menuSection"
import { MenuItemList } from "../../primitives/MenuItemList"
import { publicCtx, type PublicAdapterProps } from "../../renderTypes"

// Liste simple (legacy) OU grande carte dépliable (menu_display) : en-tête cliquable qui replie/déplie
// les plats — pratique pour les gros menus. 1 ou 2 colonnes internes. Conteneur toujours rendu en liste.
export function PublicMenuSection({ content, ctx }: PublicAdapterProps) {
  const SURF = publicCtx(ctx)
  const vm = menuSectionViewModel(content)
  // Vague 2 : dans la langue choisie sur la page (le français si ce bloc n'est pas traduit).
  const tr = useCarteTraduite(content)
  const { visible, collapsible, columns } = vm
  const category = rubriqueTraduite(tr.t, vm.category)
  const items = itemsTraduits(vm.items, content, tr.t, tr.langue)
  // `useState` AVANT le retour anticipé — règles des hooks (5 octobre 2026).
  //
  // Il était placé après `if (!visible) return null` : zéro hook quand la
  // section est vide, un hook quand elle ne l'est pas. React refuse qu'un
  // composant change de nombre de hooks d'un rendu à l'autre, et tombe.
  //
  // Sur une page publiée, `visible` ne bouge pas : le défaut y dormait. Dans
  // l'APERÇU du builder, le contenu change à chaque frappe — taper le premier
  // caractère d'une catégorie fait passer la section de invisible à visible, et
  // l'aperçu s'effondre. Trouvé par `components/mobile/primitivesGardees.test.ts`,
  // écrit le même jour pour le même défaut dans la feuille montante.
  const [open, setOpen] = useState(true)
  if (!visible) return null
  const { G, TEXT, MUTED, FONT_D, FONT_B } = ctx

  const rows = <MenuItemList items={items} columns={columns} text={TEXT} muted={MUTED} primary={G} fontB={FONT_B} fontD={FONT_D} libelles={tr.libelles} />

  if (collapsible) {
    return (
      <div {...tr.attrs} style={{ padding: "6px 24px 16px" }}>
        <div style={{ border: `1px solid ${G}2e`, borderRadius: 16, background: SURF.FILL, overflow: "hidden" }}>
          <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "15px 16px", background: `${G}0f`, border: "none", cursor: "pointer", textAlign: "left" }}>
            <span style={{ flex: 1, color: G, fontSize: 14, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2, fontFamily: FONT_B }}>{category || "Menu"}</span>
            <span style={{ color: MUTED, fontSize: 12, fontWeight: 600, fontFamily: FONT_B }}>{items.length}</span>
            <span aria-hidden style={{ color: G, fontSize: 13, transform: open ? "rotate(180deg)" : "none", transition: "transform .25s" }}>▾</span>
          </button>
          {open && <div style={{ padding: "4px 16px 12px" }}>{rows}</div>}
        </div>
      </div>
    )
  }

  return (
    <div {...tr.attrs} style={{ padding: "6px 24px 16px" }}>
      {category && <p style={{ color: G, fontSize: 12, fontWeight: 700, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: 1.5, fontFamily: FONT_B }}>{category}</p>}
      {rows}
    </div>
  )
}
