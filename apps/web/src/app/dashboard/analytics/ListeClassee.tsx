// ListeClassee — la répartition d'un total en lignes classées : nom, part, nombre,
// et une barre fine dans la couleur des données.
//
// v1403 : Appareils dessinait la même répartition deux fois (anneau + barres, en
// couleurs d'arc-en-ciel) et Sources de trafic en barres de 64 px de haut. Une liste
// classée se lit d'un coup d'œil et tient aussi au téléphone. Toute répartition
// « qui pèse combien » des statistiques passe par ici.

export type LigneClassee = { cle: string; nom: string; nombre: number }

export function ListeClassee({ lignes, total }: { lignes: LigneClassee[]; total?: number }) {
  const somme = total ?? lignes.reduce((t, l) => t + l.nombre, 0)
  const triees = [...lignes].sort((a, b) => b.nombre - a.nombre)
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 14 }}>
      {triees.map(l => {
        const part = somme > 0 ? Math.round((l.nombre / somme) * 100) : 0
        return (
          <li key={l.cle}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
              <span style={{ color: "var(--ink)", fontSize: 14, fontWeight: 600, flex: 1, minWidth: 0 }}>{l.nom}</span>
              <span style={{ color: "var(--ink)", fontSize: 14, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{part}&nbsp;%</span>
              <span style={{ color: "var(--muted)", fontSize: 13, fontVariantNumeric: "tabular-nums", minWidth: 40, textAlign: "right" }}>{l.nombre.toLocaleString("fr-FR")}</span>
            </div>
            <div aria-hidden="true" style={{ height: 6, borderRadius: 3, background: "var(--surface-2)", overflow: "hidden" }}>
              <div style={{ width: `${Math.max(part, 1)}%`, height: "100%", borderRadius: 3, background: "var(--accent)" }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
