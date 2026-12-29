"use client"
import { useCarteTraduite } from "../../primitives/langueDeLaPage"
import { itemsTraduits, rubriqueTraduite } from "../../models/traductionDesCartes"
import { useState } from "react"
import { menuTabsViewModel } from "../../models/menuTabs"
import { MenuItemList } from "../../primitives/MenuItemList"
import { publicCtx, type PublicAdapterProps } from "../../renderTypes"
import { surTitreLong } from "../../surTitre"
import { textOn } from "../../models/layoutStyle"

// Grande carte à onglets : barre d'onglets (sections) + produits de l'onglet actif. Compact pour les
// gros menus. Taille de texte + densité + colonnes pilotées par le modèle. Mode « repliable » : le
// titre devient un en-tête cliquable → empiler plusieurs cartes (Boissons, Nourriture…). La première de
// la page est ouverte : fermée, un client qui scannait voyait un titre, « 3 produits », et plus rien
// (parcours du 14 déc.). Les suivantes restent repliées.
export function PublicMenuTabs({ content, ctx }: PublicAdapterProps) {
  const SURF = publicCtx(ctx)
  const vm = menuTabsViewModel(content)
  // Vague 2 : dans la langue choisie sur la page (le français si ce bloc n'est pas traduit).
  const tr = useCarteTraduite(content)
  const { textScale, rowPad, columns, collapsible, totalItems } = vm
  const title = rubriqueTraduite(tr.t, vm.title)
  const sections = vm.enLigne.map(s => ({ ...s, title: rubriqueTraduite(tr.t, s.title) ?? s.title, items: itemsTraduits(s.items, content, tr.t, tr.langue) }))
  const { G, TEXT, MUTED, FONT_D, FONT_B } = ctx
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(!collapsible || !ctx.carteRepliee)
  if (sections.length === 0) return null
  const cur = sections[Math.min(active, sections.length - 1)]
  const fs = (n: number) => Math.round(n * textScale * 10) / 10

  // Contenu (onglets + produits de la section active) — commun aux 2 modes.
  const body = (
    <>
      <div role="tablist" style={{ display: "flex", gap: 8, overflowX: "auto", padding: "0 0 12px", WebkitOverflowScrolling: "touch", scrollSnapType: "x proximity" }}>
        {sections.map((s, i) => {
          const on = i === Math.min(active, sections.length - 1)
          return (
            <button key={s.i} role="tab" aria-selected={on} onClick={() => setActive(i)}
              style={{ scrollSnapAlign: "start", flexShrink: 0, minHeight: 44, display: "inline-flex", alignItems: "center", padding: "7px 14px", borderRadius: 999, cursor: "pointer", fontFamily: FONT_B, fontSize: 12.5, fontWeight: 700, whiteSpace: "nowrap", transition: "background .15s, color .15s",
                background: on ? G : SURF.FILL, color: on ? textOn(G) : TEXT, border: on ? `1px solid ${G}` : `1px solid ${SURF.LINE}` }}>
              {s.title}{s.items.length > 0 && <span style={{ opacity: 0.6, marginLeft: 6, fontWeight: 600 }}>{s.items.length}</span>}
            </button>
          )
        })}
      </div>
      {cur.items.length === 0
        ? <p style={{ color: MUTED, fontSize: fs(12.5), margin: "8px 0", fontFamily: FONT_B }}>Aucun produit dans cette section.</p>
        : <MenuItemList items={cur.items} columns={columns} rowPad={rowPad} fs={fs} text={TEXT} muted={MUTED} primary={G} fontB={FONT_B} fontD={FONT_D} libelles={tr.libelles} />}
    </>
  )

  // Mode REPLIABLE : carte avec en-tête cliquable (titre + total).
  if (collapsible) {
    return (
      <div {...tr.attrs} style={{ padding: "6px 20px 14px" }}>
        <div style={{ border: `1px solid ${open ? G + "45" : G + "24"}`, borderRadius: 18, background: SURF.FILL, overflow: "hidden", transition: "border-color .2s" }}>
          <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", background: open ? `${G}12` : "transparent", border: "none", cursor: "pointer", textAlign: "left", transition: "background .2s" }}>
            <span style={{ flex: 1, minWidth: 0, color: TEXT, fontSize: 16, fontWeight: 800, fontFamily: FONT_D, letterSpacing: 0.2, overflowWrap: "anywhere" }}>{title || "Menu"}</span>
            <span style={{ color: MUTED, fontSize: 11.5, fontWeight: 600, fontFamily: FONT_B, whiteSpace: "nowrap" }}>{totalItems} produit{totalItems > 1 ? "s" : ""}</span>
            <span aria-hidden style={{ width: 22, height: 22, borderRadius: "50%", background: `${G}1f`, color: G, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform .25s" }}>▾</span>
          </button>
          {open && <div style={{ padding: "14px 16px 16px", borderTop: `1px solid ${G}1a` }}>{body}</div>}
        </div>
      </div>
    )
  }

  return (
    <div {...tr.attrs} style={{ padding: "6px 24px 16px" }}>
      {title && <h2 style={{ color: MUTED, fontSize: 11, textTransform: "uppercase", letterSpacing: 2, margin: "0 0 12px", fontFamily: FONT_B, ...surTitreLong(title) }}>{title}</h2>}
      {body}
    </div>
  )
}
