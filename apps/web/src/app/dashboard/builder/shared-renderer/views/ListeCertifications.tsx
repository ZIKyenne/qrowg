"use client"
import { Check } from "lucide-react"
// Liste de certifications partagée par `certifications` et `business_certifications`.
// Les deux blocs affichent la même chose ; ils ne différaient que par le nom de leurs
// champs, l'emoji par défaut — et par un écart qui, lui, se voyait : l'aperçu de
// `certifications` dessinait une coche verte à droite de chaque ligne, que la page
// publiée n'affichait jamais. La coche est désormais rendue par la même ligne de code
// des deux côtés, donc soit visible partout, soit nulle part.
import type { Certification } from "../models/logosEtTableaux"
import { TitreSection, pagePad } from "./TitreSection"
import { sz, type UnifiedCtx } from "../renderTypes"
import { IconeTrait } from "./IconeTrait"

export function ListeCertifications({ u, titre, certs, fond, bord, margeTitre }: {
  u: UnifiedCtx
  titre?: string
  certs: Certification[]
  fond: string
  bord: string
  margeTitre: number
}) {
  return (
    <div style={{ padding: pagePad(u, 8), fontFamily: u.FONT_B }}>
      <TitreSection u={u} titre={titre} marge={margeTitre} />
      <div style={{ display: "flex", flexDirection: "column", gap: sz(u, 8) }}>
        {certs.map((ct, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: sz(u, 11),
            background: fond, border: `1px solid ${bord}`, borderRadius: sz(u, 12),
            padding: `${sz(u, 11)}px ${sz(u, 13)}px`,
          }}>
            {ct.icon && <span style={{ fontSize: sz(u, 21), flexShrink: 0 }} aria-hidden><IconeTrait emoji={ct.icon} taille={sz(u, 21)} style={{ verticalAlign: "middle" }} /></span>}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: u.TEXT, fontSize: sz(u, 13), fontWeight: 700, margin: 0, fontFamily: u.FONT_B }}>{ct.name}</p>
              {(ct.org || ct.year) && <p style={{ color: u.MUTED, fontSize: sz(u, 11), margin: 0 }}>{ct.org}{ct.year ? (ct.org ? ` · ${ct.year}` : ct.year) : ""}</p>}
            </div>
            <Check aria-hidden size={sz(u, 15)} color={u.G} style={{ flexShrink: 0 }} />
          </div>
        ))}
      </div>
    </div>
  )
}
