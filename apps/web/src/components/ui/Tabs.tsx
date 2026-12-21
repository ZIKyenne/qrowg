// Primitive Tabs QRowg (design system). Barre d'onglets contrôlée. État actif =
// accent + soulignement 3px (motif de référence QR Studio). ARIA tablist/tab.
// I1 (v635) : le motif complet — un seul arrêt de tabulation (l'onglet choisi),
// flèches gauche/droite, Début et Fin pour passer d'un onglet à l'autre (le choix
// suit le focus), et un panneau lié quand l'appelant le nomme (`panneau`).

import { useId, type KeyboardEvent, type ReactNode } from "react"

/** L'onglet où mène une touche, ou null si la touche n'est pas un déplacement. Tourne aux deux bouts. */
export function toucheDOnglet(ids: readonly string[], courant: string, touche: string): string | null {
  const n = ids.length, i = ids.indexOf(courant)
  if (!n) return null
  if (touche === "Home") return ids[0]
  if (touche === "End") return ids[n - 1]
  if (touche === "ArrowRight") return ids[i < 0 ? 0 : (i + 1) % n]
  if (touche === "ArrowLeft") return ids[i < 0 ? n - 1 : (i - 1 + n) % n]
  return null
}

/** À poser au clavier sur un `role="tablist"` fait main : déplace le choix et le focus (repère `data-onglet-id`). */
export function auClavierDesOnglets(ids: readonly string[], courant: string, choisir: (id: string) => void) {
  return (e: KeyboardEvent<HTMLElement>) => {
    const suivant = toucheDOnglet(ids, courant, e.key)
    if (!suivant) return
    e.preventDefault()
    choisir(suivant)
    Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-onglet-id]")).find(o => o.dataset.ongletId === suivant)?.focus()
  }
}

/** L'identifiant d'un onglet, pour qu'un panneau s'y rattache. */
export const idDOnglet = (panneau: string, id: string) => `${panneau}-onglet-${id}`
/** Les attributs du panneau que commande une barre d'onglets : un seul panneau, dont le contenu suit l'onglet choisi. */
export const proprietesDuPanneau = (panneau: string, valeur: string) => ({ role: "tabpanel" as const, id: panneau, "aria-labelledby": idDOnglet(panneau, valeur) })

export interface TabItem { id: string; label: string; icon?: ReactNode }
export interface TabsProps {
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  fill?: boolean // true = onglets à largeur égale (flex:1)
  /** Le nom de la barre, lu avant les onglets. */
  label?: string
  /** L'id du panneau commandé (posé avec `proprietesDuPanneau`). */
  panneau?: string
}

export function Tabs({ items, value, onChange, fill = true, label, panneau }: TabsProps) {
  const auto = useId()
  const base = panneau ?? auto
  const ids = items.map(t => t.id)
  // Aucun onglet choisi parmi ceux-là : le premier reçoit l'arrêt de tabulation.
  const arret = ids.includes(value) ? value : ids[0]
  return (
    // Marge qui se resserre sous 560 px : quatre onglets tiennent à 320 px ; au-delà, défilement plutôt que rognage.
    <div role="tablist" aria-label={label} onKeyDown={auClavierDesOnglets(ids, value, onChange)} style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.08)", overflowX: "auto", scrollbarWidth: "none" }}>
      {items.map((t) => {
        const on = t.id === value
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={idDOnglet(base, t.id)}
            data-onglet-id={t.id}
            aria-selected={on}
            aria-controls={panneau}
            tabIndex={t.id === arret ? 0 : -1}
            onClick={() => onChange(t.id)}
            style={{
              flex: fill ? 1 : undefined,
              minHeight: 46,
              padding: "0 clamp(8px, 2.5vw, 14px)",
              flexShrink: 0,
              whiteSpace: "nowrap",
              background: on ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
              border: "none",
              borderBottom: on ? "3px solid var(--accent)" : "3px solid transparent",
              color: on ? "var(--accent)" : "#8A8478",
              fontSize: 13,
              fontWeight: on ? 800 : 600,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              transition: "color var(--mo-fast) var(--mo-ease-standard), background var(--mo-fast) var(--mo-ease-standard)",
            }}
          >
            {t.icon}
            {t.label}
          </button>
        )
      })}
    </div>
  )
}
