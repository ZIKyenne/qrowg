import type { CSSProperties } from "react"

/**
 * v1365 — Le chevron des menus déroulants, pour un `<select>` qui garde le style
 * en ligne de son panneau (l'éditeur dessine ses champs à la main, plus serrés que
 * `.ui-select`). Même dessin que `.ui-select` dans globals.css : un menu se
 * reconnaît au même signe partout, au lieu de la flèche native du navigateur.
 *
 * Le fond passe en `backgroundColor` : le raccourci `background` effacerait le chevron.
 */
export const CHEVRON_DE_MENU =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23D8D0C2' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")"

/** « 9px 11px » → ses quatre côtés : React refuse qu'on mêle `padding` et `paddingRight`. */
function cotes(padding: CSSProperties["padding"]): CSSProperties {
  if (padding == null) return {}
  const v = String(padding).trim().split(/\s+/).map(x => (/^\d+(\.\d+)?$/.test(x) ? Number(x) : x))
  const [h, d = h, b = h, g = d] = v
  return { paddingTop: h, paddingRight: d, paddingBottom: b, paddingLeft: g }
}

export function menuDeroulant(base: CSSProperties): CSSProperties {
  const { background, padding, ...reste } = base
  return {
    ...reste,
    ...cotes(padding),
    backgroundColor: (base.backgroundColor ?? background) as string | undefined,
    appearance: "none",
    WebkitAppearance: "none",
    backgroundImage: CHEVRON_DE_MENU,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 10px center",
    backgroundSize: "14px 14px",
    paddingRight: 32,
    cursor: "pointer",
  }
}
