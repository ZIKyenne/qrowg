"use client"
import { useEffect, useState } from "react"
import { THEMES } from "@/lib/studio/banque"
import { modele } from "@/lib/studio/modeles"
import { formatsDansLOrdre } from "@/lib/studio/parcours"
import { FORMATS, type FormatId } from "@/lib/studio/scene"
import { LIBELLE_USAGE, USAGES_STUDIO } from "@/lib/studio/preferences"
import { Apercu, faitsDExemple } from "@/app/dashboard/studio/GalerieDesStyles"
import { IDENTITE, IDENTITE_2 } from "../studio/fixtures"
import { FAITS_DENSES, SIGNATURE_DENSE } from "./faitsDenses"

const LARGEUR: Record<FormatId, number> = { story: 96, rappel: 96, post: 150, a4: 120, carre: 150, paysage: 267 }

/** Un logo d'essai (disque clair sur fond rouge), en données inline : aucun réseau. */
const LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAABM0lEQVR4nO3cwVFDMRBEQYfgSMg/BKfhDLhwdwYuQLs7+6GrXgCaPku6Pe4fetMtfoLlAQIECBCgxQECBAgQoMUBAgQIEKDFAQJ0XaCvz+f3+0dAP3KJS80BHbqkpIaAynXGjNqBmmjGmHqBBnS6jbqAxmi6mVqAIjpNRvVAQZ0Oo2KguE65USVQ3KXDCNAUUFykyagGKG7RZwSoHyiu0Gp0ChTf320ECFAQKL58wAgQoBRQfPOMESBAgAABArQhQIAAAQK0OECAAP0poGsZ/XojIEBBoKsYnQwEBCgLtN/ocJ3bHYA2AO00KtnljiKgPUB7jAoXuWk/DuStxl6jjiHei0WBvDgMMw2c3KvnNUBVUsOn9fPCYqBLBAgQIECAFgcIECBAgBYHCBAgQIAWBwjQWS/gYA8J4FfHugAAAABJRU5ErkJggg=="

/** Une photo d'essai (un comptoir sous des lampes), dessinée ici : aucun réseau, aucune image d'un tiers. */
function photoDEssai(): string {
  const c = document.createElement("canvas"); c.width = 640; c.height = 480
  const g = c.getContext("2d")!
  const fond = g.createLinearGradient(0, 0, 640, 480); fond.addColorStop(0, "#27405e"); fond.addColorStop(1, "#b5532e")
  g.fillStyle = fond; g.fillRect(0, 0, 640, 480)
  for (const [x, coul] of [[140, "#ffd27a"], [320, "#ffe9b8"], [500, "#ffb35c"]] as const) {
    const h = g.createRadialGradient(x, 150, 5, x, 150, 150); h.addColorStop(0, coul); h.addColorStop(1, "rgba(255,200,120,0)")
    g.fillStyle = h; g.fillRect(x - 150, 0, 300, 300)
    g.fillStyle = "#1c1c1c"; g.fillRect(x - 2, 0, 4, 120); g.beginPath(); g.arc(x, 135, 22, Math.PI, 0); g.fill()
  }
  g.fillStyle = "#3a2417"; g.fillRect(0, 360, 640, 120)
  g.fillStyle = "#e9dcc3"; for (let i = 0; i < 6; i++) g.fillRect(60 + i * 95, 310, 36, 50)
  return c.toDataURL("image/png")
}

export default function Planche({ style, logo, zoom = 1, photo, place, effet, claire, formats, dense }: { /** Chaque annonce remplie au plus long (v563). */ dense?: boolean; style: string; logo?: boolean; zoom?: number; photo?: boolean; place?: string; effet?: string; /** L'autre page d'essai : fond clair. */ claire?: boolean; /** Seulement ces formats (« carre,paysage »). */ formats?: string }) {
  const [src, setSrc] = useState("")
  useEffect(() => { if (photo) setSrc(photoDEssai()) }, [photo])
  const avecPhoto = (f: Record<string, string>) => (src ? { ...f, photo: src, ...(place ? { photo_place: place } : {}), ...(effet ? { photo_effet: effet } : {}) } : f)
  const t = THEMES.find(x => x.id === style) ?? THEMES[0]
  const page = claire ? IDENTITE_2 : IDENTITE
  const identite = logo ? { ...page, logo: LOGO } : page
  return (
    <main style={{ padding: 16, background: "#1b1b1b", color: "#eee", fontFamily: "sans-serif", minHeight: "100vh" }}>
      <h1 data-planche={t.id} style={{ fontSize: 16, margin: "0 0 12px" }}>{t.nom}</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {USAGES_STUDIO.map(u => {
          return [modele(`${t.id}-${u}`, u)].map(m => m && (
            <section key={m.id} style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <span style={{ width: 90, fontSize: 11, flexShrink: 0 }}>{LIBELLE_USAGE[u]}</span>
              {formatsDansLOrdre(m.formats).filter(f => !formats || formats.split(",").includes(f)).map(f => (
                <figure key={f} style={{ margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <Apercu modeleId={m.id} usage={u} format={f} identite={identite} faits={avecPhoto(dense ? { ...FAITS_DENSES[u], ...SIGNATURE_DENSE, logo: identite.logo } : faitsDExemple(u, identite, m.id))} largeur={(LARGEUR[f] ?? 120) * zoom} />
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
