"use client"

// La boucle de l'écran du bar : une annonce à la fois, à la taille de l'écran,
// puis la suivante. Aucun réglage, aucun bouton : une télé n'a ni souris ni
// clavier. La page se relit seule (une soirée passée sort, une nouvelle entre).

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { RenduScene } from "@/lib/studio/RenduScene"
import type { Scene } from "@/lib/studio/scene"
import { scenesAGarder } from "@/lib/studio/ecran"
import { POLICES_APERCU } from "@/app/dashboard/studio/polices"

const FOND = "#0B0B0B"

export function BoucleEcran({ scenes: lues, panne = false, nom: nomLu, secondes, minutes }: { scenes: Scene[]; /** La relecture a raté : garder ce qui était montré. */ panne?: boolean; nom: string; secondes: number; minutes: number }) {
  const router = useRouter()
  // EN PANNE, L'ÉCRAN NE SE VIDE PAS (v592) : la dernière lecture réussie reste à l'écran jusqu'à la suivante.
  const montre = useRef({ scenes: lues, nom: nomLu })
  if (!panne) montre.current = { scenes: lues, nom: nomLu }
  const scenes = scenesAGarder(montre.current.scenes, lues, panne), nom = panne ? montre.current.nom : nomLu
  const [rang, setRang] = useState(0)
  const [ecran, setEcran] = useState<{ w: number; h: number } | null>(null)

  useEffect(() => {
    const mesurer = () => setEcran({ w: window.innerWidth, h: window.innerHeight })
    mesurer()
    window.addEventListener("resize", mesurer)
    return () => window.removeEventListener("resize", mesurer)
  }, [])

  useEffect(() => {
    if (scenes.length < 2) return
    const t = window.setInterval(() => setRang(r => r + 1), secondes * 1000)
    return () => window.clearInterval(t)
  }, [scenes.length, secondes])

  useEffect(() => {
    const t = window.setInterval(() => router.refresh(), minutes * 60_000)
    return () => window.clearInterval(t)
  }, [router, minutes])

  // Tant que la page est affichée, l'écran ne se met pas en veille (là où le navigateur le permet).
  useEffect(() => {
    let verrou: { release: () => Promise<void> } | null = null
    const veiller = async () => {
      try { verrou = await (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request("screen") ?? null } catch { /* refusé : l'écran suit ses propres réglages */ }
    }
    const auRetour = () => { if (document.visibilityState === "visible") void veiller() }
    void veiller()
    document.addEventListener("visibilitychange", auRetour)
    return () => { document.removeEventListener("visibilitychange", auRetour); void verrou?.release().catch(() => {}) }
  }, [])

  if (!scenes.length) {
    return (
      <div data-ecran-vide style={{ minHeight: "100dvh", background: FOND, color: "#F8F4EC", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center" }}>
        {nom && <p style={{ margin: 0, fontSize: "clamp(28px, 5vw, 56px)", fontWeight: 700 }}>{nom}</p>}
        <p style={{ margin: 0, fontSize: "clamp(16px, 2vw, 24px)", color: "#C9C3B6" }}>Aucune annonce en cours. Les annonces publiées depuis le Studio s&apos;afficheront ici.</p>
      </div>
    )
  }

  const courant = rang % scenes.length
  return (
    <div data-ecran data-annonces={scenes.length} style={{ position: "fixed", inset: 0, background: FOND, overflow: "hidden", cursor: "none" }}>
      {ecran && scenes.map((scene, i) => {
        const k = Math.min(ecran.w / scene.w, ecran.h / scene.h)
        const largeur = Math.floor(scene.w * k)
        return (
          <div key={i} data-annonce={i} aria-hidden={i !== courant} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: i === courant ? 1 : 0, transition: "opacity 900ms ease" }}>
            <RenduScene scene={scene} largeur={largeur} polices={POLICES_APERCU} />
          </div>
        )
      })}
    </div>
  )
}
