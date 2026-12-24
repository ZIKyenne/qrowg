"use client"

// L10 — la planche envoyée à relire : tous les visuels de l'annonce, à la même hauteur,
// à la largeur de l'écran de celui qui l'ouvre (téléphone le plus souvent).

import { useEffect, useState } from "react"
import { RenduScene } from "@/lib/studio/RenduScene"
import { rangeesDeLaPlanche } from "@/lib/studio/planche"
import type { Scene } from "@/lib/studio/scene"
import { POLICES_APERCU } from "@/app/dashboard/studio/polices"

export function ApercuARelire({ visuels }: { visuels: { nom: string; scene: Scene }[] }) {
  const [largeur, setLargeur] = useState<number | null>(null)
  useEffect(() => {
    const mesurer = () => setLargeur(Math.min(1100, window.innerWidth - 32))
    mesurer()
    window.addEventListener("resize", mesurer)
    return () => window.removeEventListener("resize", mesurer)
  }, [])
  if (largeur === null) return <div style={{ minHeight: 320 }} />
  const parNom = new Map(visuels.map(v => [v.nom, v.scene]))
  const rangees = rangeesDeLaPlanche(visuels.map(v => ({ format: v.nom, w: v.scene.w, h: v.scene.h })), largeur, largeur < 600 ? 340 : 420)
  return (
    <div data-apercu-a-relire style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
      {rangees.map((r, i) => (
        <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-end", justifyContent: "center" }}>
          {r.map(c => (
            <figure key={c.format} style={{ margin: 0, display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
              <div style={{ borderRadius: 6, overflow: "hidden", boxShadow: "0 8px 28px rgba(0,0,0,0.45)" }}>
                <RenduScene scene={parNom.get(c.format)!} largeur={c.largeur} polices={POLICES_APERCU} />
              </div>
              <figcaption style={{ fontSize: 14, color: "#C9C3B6" }}>{c.format}</figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  )
}
