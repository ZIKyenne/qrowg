"use client"
import { THEMES } from "@/lib/studio/banque"
import { modele } from "@/lib/studio/modeles"
import { formatsDansLOrdre } from "@/lib/studio/parcours"
import { FORMATS, type FormatId } from "@/lib/studio/scene"
import { LIBELLE_USAGE, USAGES_STUDIO } from "@/lib/studio/preferences"
import { Apercu, faitsDExemple } from "@/app/dashboard/studio/GalerieDesStyles"
import { IDENTITE } from "../studio/fixtures"

const LARGEUR: Record<FormatId, number> = { story: 96, rappel: 96, post: 150, a4: 120 } as Record<FormatId, number>

export default function Planche({ style }: { style: string }) {
  const t = THEMES.find(x => x.id === style) ?? THEMES[0]
  return (
    <main style={{ padding: 16, background: "#1b1b1b", color: "#eee", fontFamily: "sans-serif", minHeight: "100vh" }}>
      <h1 data-planche={t.id} style={{ fontSize: 16, margin: "0 0 12px" }}>{t.nom}</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {USAGES_STUDIO.map(u => {
          const m = modele(`${t.id}-${u}`, u)
          if (!m) return null
          return (
            <section key={u} style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <span style={{ width: 90, fontSize: 11, flexShrink: 0 }}>{LIBELLE_USAGE[u]}</span>
              {formatsDansLOrdre(m.formats).map(f => (
                <figure key={f} style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <Apercu modeleId={m.id} usage={u} format={f} identite={IDENTITE} faits={faitsDExemple(u, IDENTITE)} largeur={LARGEUR[f] ?? 120} />
                  <figcaption style={{ fontSize: 9 }}>{FORMATS[f].libelle}</figcaption>
                </figure>
              ))}
            </section>
          )
        })}
      </div>
    </main>
  )
}
