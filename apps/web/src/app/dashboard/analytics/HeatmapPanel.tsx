"use client"

import { Flame } from "lucide-react"
import { libelleDeBloc } from "@/lib/libelleDeBloc"

// Carte de chaleur des clics : où les visiteurs cliquent/tapent réellement sur la page.
// Grille normalisée (buildTapGrid) rendue dans un cadre « téléphone » + classement des blocs les plus touchés.
// Le rendu de la vraie page n'est pas reproduit ici : on montre l'intensité par zone (haut/milieu/bas × gauche/droite).

const GOLD = "var(--accent)"
const MUTED = "var(--muted)"

type BRow = { id: string; type: string }
type Props = {
  grid: number[][]              // intensité 0..1, grid[ligne][colonne]
  byBlock: Record<string, number>
  total: number
  blocks: BRow[]
}

const label = (type: string) => libelleDeBloc(type)

// Couleur d'une cellule selon l'intensité. v1403 : UNE teinte (la couleur des données)
// qui s'intensifie — l'échelle or → ambre → rouge faisait lire le plus cliqué comme une
// alerte, et ses trois teintes en carrés juxtaposés faisaient une mosaïque grossière.
function heatColor(v: number): string {
  if (v <= 0) return "transparent"
  return `color-mix(in srgb, var(--accent) ${Math.round(20 + Math.min(v, 1) * 80)}%, transparent)`
}

export default function HeatmapPanel({ grid, byBlock, total, blocks }: Props) {
  const rows = grid.length
  const cols = grid[0]?.length || 0
  const typeById: Record<string, string> = {}
  for (const b of blocks) typeById[b.id] = b.type

  const top = Object.entries(byBlock)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
  const topMax = top[0]?.[1] || 0

  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--surface-2)", borderRadius: 16, padding: "20px 22px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
        <Flame size={16} color="var(--muted)" />
        <h3 style={{ color: "var(--ink)", fontSize: 15, fontWeight: 700, margin: 0 }}>Carte de chaleur des clics</h3>
      </div>
      <p style={{ color: MUTED, fontSize: 12, margin: "0 0 16px" }}>Où vos visiteurs cliquent sur la page.</p>

      {total === 0 ? (
        <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "18px 0" }}>
          Pas encore de clics enregistrés. La carte se remplira dès vos prochaines visites.
        </p>
      ) : (
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap", alignItems: "flex-start" }}>
          {/* Cadre téléphone : grille d'intensité */}
          <div style={{ flexShrink: 0 }}>
            {/* az-garde : au téléphone, la règle qui replie les grilles de l'écran en une colonne
                faisait de chaque case un carré de 138 px — la carte paraissait vide (v1403). */}
            <div className="az-garde" style={{
              width: 150, border: "6px solid var(--line)", borderRadius: 22,
              overflow: "hidden", background: "var(--bg)", position: "relative",
              display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, aspectRatio: `${cols} / ${rows}`,
            }}>
              {grid.flatMap((line, r) => line.map((v, c) => (
                <div key={`${r}-${c}`} style={{ background: heatColor(v), aspectRatio: "1 / 1" }} />
              )))}
              {/* Repères haut/bas */}
              <span style={{ position: "absolute", top: 4, left: 6, fontSize: 11.5, color: "rgba(255,255,255,0.35)", pointerEvents: "none" }}>haut</span>
              <span style={{ position: "absolute", bottom: 4, left: 6, fontSize: 11.5, color: "rgba(255,255,255,0.35)", pointerEvents: "none" }}>bas</span>
            </div>
            <p style={{ color: MUTED, fontSize: 11, textAlign: "center", margin: "8px 0 0" }}>{total} clic{total > 1 ? "s" : ""} · 30 j</p>
          </div>

          {/* Classement des blocs les plus touchés */}
          <div style={{ flex: 1, minWidth: 190 }}>
            <p style={{ color: "var(--ink)", fontSize: 12.5, fontWeight: 700, margin: "0 0 10px" }}>Blocs les plus cliqués</p>
            {top.length === 0 ? (
              <p style={{ color: MUTED, fontSize: 11.5 }}>Les clics enregistrés ne sont pas rattachés à un bloc précis.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {top.map(([id, n], i) => {
                  const type = typeById[id]
                  const name = type ? label(type) : "Zone supprimée"
                  const pct = topMax > 0 ? Math.round((n / topMax) * 100) : 0
                  return (
                    <div key={id}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 3 }}>
                        <span style={{ color: type ? "var(--ink)" : MUTED, fontSize: 12, fontWeight: 600 }}>
                          {name}
                        </span>
                        <span style={{ color: GOLD, fontSize: 12, fontWeight: 700 }}>{n}</span>
                      </div>
                      <div style={{ height: 8, background: "rgba(255,255,255,0.05)", borderRadius: 5, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: GOLD, borderRadius: 5, transition: "width .4s" }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            <p style={{ color: MUTED, fontSize: 11, margin: "12px 0 0", lineHeight: 1.5 }}>
              Un bloc très cliqué mérite d&apos;être remonté ou mis en avant. Un bloc jamais cliqué peut être simplifié ou déplacé.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
