"use client"
import { THEMES } from "@/lib/studio/banque"
import { modele, MODELES_CLASSIQUES } from "@/lib/studio/modeles"
import { formatsDansLOrdre } from "@/lib/studio/parcours"
import { FORMATS, type FormatId } from "@/lib/studio/scene"
import { LIBELLE_USAGE, USAGES_STUDIO } from "@/lib/studio/preferences"
import { Apercu, faitsDExemple } from "@/app/dashboard/studio/GalerieDesStyles"
import { IDENTITE } from "../studio/fixtures"

const LARGEUR: Record<FormatId, number> = { story: 96, rappel: 96, post: 150, a4: 120 } as Record<FormatId, number>

/** Un logo d'essai (disque clair sur fond rouge), en données inline : aucun réseau. */
const LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAABM0lEQVR4nO3cwVFDMRBEQYfgSMg/BKfhDLhwdwYuQLs7+6GrXgCaPku6Pe4fetMtfoLlAQIECBCgxQECBAgQoMUBAgQIEKDFAQJ0XaCvz+f3+0dAP3KJS80BHbqkpIaAynXGjNqBmmjGmHqBBnS6jbqAxmi6mVqAIjpNRvVAQZ0Oo2KguE65USVQ3KXDCNAUUFykyagGKG7RZwSoHyiu0Gp0ChTf320ECFAQKL58wAgQoBRQfPOMESBAgAABArQhQIAAAQK0OECAAP0poGsZ/XojIEBBoKsYnQwEBCgLtN/ocJ3bHYA2AO00KtnljiKgPUB7jAoXuWk/DuStxl6jjiHei0WBvDgMMw2c3KvnNUBVUsOn9fPCYqBLBAgQIECAFgcIECBAgBYHCBAgQIAWBwjQWS/gYA8J4FfHugAAAABJRU5ErkJggg=="

export default function Planche({ style, logo, zoom = 1 }: { style: string; logo?: boolean; zoom?: number }) {
  const t = THEMES.find(x => x.id === style) ?? THEMES[0]
  const identite = logo ? { ...IDENTITE, logo: LOGO } : IDENTITE
  const classiques = style === "classiques"
  return (
    <main style={{ padding: 16, background: "#1b1b1b", color: "#eee", fontFamily: "sans-serif", minHeight: "100vh" }}>
      <h1 data-planche={classiques ? "classiques" : t.id} style={{ fontSize: 16, margin: "0 0 12px" }}>{classiques ? "Modèles classiques" : t.nom}</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {USAGES_STUDIO.map(u => {
          return (classiques ? MODELES_CLASSIQUES.filter(x => x.usage === u) : [modele(`${t.id}-${u}`, u)]).map(m => m && (
            <section key={m.id} style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <span style={{ width: 90, fontSize: 11, flexShrink: 0 }}>{LIBELLE_USAGE[u]}</span>
              {formatsDansLOrdre(m.formats).map(f => (
                <figure key={f} style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <Apercu modeleId={m.id} usage={u} format={f} identite={identite} faits={faitsDExemple(u, identite)} largeur={(LARGEUR[f] ?? 120) * zoom} />
                  <figcaption style={{ fontSize: 9 }}>{FORMATS[f].libelle}</figcaption>
                </figure>
              ))}
            </section>
          ))
        })}
      </div>
    </main>
  )
}
