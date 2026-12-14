// Modèle pur `menu_tabs` — « Grande carte » : plusieurs sections (onglets) dans UN bloc, chacune
// remplie par du texte collé (tableur ou réponse IA) parsé via parseMenuPaste. Idéal pour les gros
// menus (150+ produits) : vue d'ensemble par onglets, sans scroll interminable. Réglages taille de
// texte + densité. Aucune dépendance DOM, ne mute rien.
import { allergenesDuProduit, phraseAllergenes } from "./allergenes"
import { extractIndexed } from "./repeaterExtract"
import { plafondDesLignes } from "./plafondDesLignes"
import { parseMenuPaste, type ParsedMenuItem } from "../../menuImport"
import { epuisesDuBloc, cleDuPlat, identiteDuPlat } from "./epuises"

export type MenuTabSection = { i: number; title: string; items: (ParsedMenuItem & { epuise?: boolean; allergenes?: string })[] }
export type MenuTabsViewModel = {
  visible: boolean
  title?: string
  sections: MenuTabSection[]
  /** Les sections qui ont au moins un produit : les seules montrées au client. */
  enLigne: MenuTabSection[]
  textScale: number   // multiplicateur de taille de police
  rowPad: number      // padding vertical d'une ligne (densité), en px
  columns: number     // 1 ou 2 produits par ligne
  collapsible: boolean // titre = en-tête cliquable ; seule la première carte de la page s'affiche ouverte
  totalItems: number  // nombre total de produits (toutes sections) — pour l'en-tête
}

const TEXT_SCALE: Record<string, number> = { Compact: 0.86, Normal: 1, Grand: 1.16 }
const ROW_PAD: Record<string, number> = { "Serré": 6, "Normal": 11, "Aéré": 16 }

export function menuTabsViewModel(content: Record<string, any> | null | undefined): MenuTabsViewModel {
  const c = content || {}
  const ep = epuisesDuBloc(c)
  const sections = extractIndexed<MenuTabSection>(c, plafondDesLignes("menu_tabs"), (cc, i) => {
    const title = (cc[`sec${i}_title`] || "").trim()
    const raw = cc[`sec${i}_items`] || ""
    const items = parseMenuPaste(raw).map(it => {
      const a = phraseAllergenes(allergenesDuProduit(c, it.name, it.desc))
      const e = ep.has(cleDuPlat(identiteDuPlat(it.name, it.desc)))
      return e || a ? { ...it, ...(e ? { epuise: true } : {}), ...(a ? { allergenes: a } : {}) } : it
    })
    // Une section n'existe que si elle a un titre OU des produits.
    if (!title && items.length === 0) return null
    return { i, title: title || `Section ${i}`, items }
  })
  // En ligne, une section sans produit ne s'affiche pas (vague 1, 23 nov.) : le
  // client lisait « Aucun produit dans cette section ». Elle reste dans l'éditeur
  // et dans Ma carte, où l'on vient justement la remplir.
  const enLigne = sections.filter(s => s.items.length > 0)
  return {
    // « Publiable » = au moins un produit : un squelette de rubriques n'est rien en ligne.
    visible: enLigne.length > 0,
    enLigne,
    title: typeof c.title === "string" && c.title ? c.title : undefined,
    sections,
    textScale: TEXT_SCALE[c.text_size] ?? 1,
    rowPad: ROW_PAD[c.row_density] ?? ROW_PAD.Normal,
    columns: c.item_columns === "2 colonnes" ? 2 : 1,
    collapsible: c.menu_collapsible !== "Non", // repliable par DÉFAUT (le titre = bouton) ; « Non » pour tout déplier
    totalItems: sections.reduce((n, s) => n + s.items.length, 0),
  }
}
