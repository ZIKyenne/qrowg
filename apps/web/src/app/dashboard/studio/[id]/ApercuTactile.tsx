"use client"

// L'aperçu qu'on touche (étape 2, point 1). Un élément choisi se glisse du
// doigt, avec des repères qui aimantent ; son point doré l'agrandit ; la photo
// se recadre en glissant et se zoome en écartant deux doigts.
//
// Au doigt, seul l'élément DÉJÀ choisi capte le geste (`touch-action: none`
// sur sa prise) : partout ailleurs, l'aperçu laisse défiler la page. À la
// souris, on attrape directement n'importe quel élément.
// Tous les calculs sont dans lib/studio/geste (pur, testé).

import { useEffect, useRef, useState } from "react"
import { RenduScene, type PolicesDuRendu } from "@/lib/studio/RenduScene"
import { agrandir, aimanter, deplacer, recadrer, zoomer, type Boite, type Repere } from "@/lib/studio/geste"
import type { Retouche, Scene } from "@/lib/studio/scene"

/** En deçà, un appui reste un toucher (px d'écran). */
const JEU = 5
/** Distance à laquelle un repère attire (px d'écran). */
const AIMANT = 7

type Point = { x: number; y: number }
type Geste = {
  id: string; mode: "glisser" | "poignee"; photo: boolean; r0: Retouche; boite: Boite; autres: Boite[]
  doigts: Map<number, Point>; premier: number; depart: Point; origine: Point
  pince: { ecart: number; r0: Retouche } | null; fini: boolean; lance: boolean; dernier: Retouche | null
}

const ecart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

/** D3 : la poignée déborde de 22 px sur le coin du bloc — sauf là où elle sortirait de l'aperçu (rognée). */
export function placeDeLaPoignee(b: { x: number; y: number; w: number; h: number }, k: number, largeur: number, hauteur: number): { right: number; bottom: number } {
  return { right: (b.x + b.w) * k + 22 > largeur ? 0 : -22, bottom: (b.y + b.h) * k + 22 > hauteur ? 0 : -22 }
}

export function ApercuTactile({ scene, largeur, polices, selection, editables, retouches, onSelection, onGeste, onTerminer }: {
  scene: Scene; largeur: number; polices: PolicesDuRendu; selection: string | null
  /** Les éléments qu'on peut retoucher ; vide = aperçu inerte. */
  editables: readonly string[]
  /** Les retouches du format affiché. */
  retouches: Record<string, Retouche>
  onSelection: (id: string) => void
  /** `debut` : premier mouvement du geste — c'est lui qui entre dans l'historique d'annulation. */
  onGeste: (id: string, retouche: Retouche, debut: boolean) => void
  /** D3 : lâcher l'élément choisi. La photo choisie couvre tout l'aperçu et capte le doigt : sans ce bouton,
   *  rien ne disait comment en sortir (ni défiler). */
  onTerminer?: () => void
}) {
  const k = largeur / scene.w
  const geste = useRef<Geste | null>(null)
  const image = useRef<number | null>(null)
  const [reperes, setReperes] = useState<Repere[]>([])
  const pose = selection && editables.includes(selection) ? scene.elements.find(e => e.id === selection) : undefined
  useEffect(() => () => { if (image.current !== null) cancelAnimationFrame(image.current) }, [])

  // Le premier mouvement part tout de suite ; les suivants, une fois par image affichée.
  function emettre(s: Geste, r: Retouche) {
    if (!s.lance) { s.lance = true; onGeste(s.id, r, true); return }
    s.dernier = r
    if (image.current === null) image.current = requestAnimationFrame(() => { image.current = null; const d = s.dernier; s.dernier = null; if (d) onGeste(s.id, d, false) })
  }

  function appui(ev: React.PointerEvent<HTMLDivElement>) {
    const cible = ev.target as HTMLElement
    const s = geste.current
    if (s) {
      // Un second doigt : on passe au pincement, à partir de la retouche du moment.
      if (ev.pointerType !== "touch" || s.doigts.size !== 1 || s.mode !== "glisser") return
      s.doigts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
      const [a, b] = [...s.doigts.values()]
      s.pince = { ecart: Math.max(1, ecart(a, b)), r0: s.dernier ?? retouches[s.id] ?? s.r0 }
      setReperes([])
      ev.currentTarget.setPointerCapture(ev.pointerId)
      return
    }
    let id: string | null = null, mode: Geste["mode"] = "glisser"
    if (selection && pose && cible.closest("[data-poignee]")) { id = selection; mode = "poignee" }
    else if (selection && pose && cible.closest("[data-prise]")) id = selection
    else if (ev.pointerType === "mouse" && ev.button === 0) {
      const el = cible.closest("[data-element]")?.getAttribute("data-element")
      if (el && editables.includes(el)) { id = el; onSelection(el) }
    }
    const p = id ? scene.elements.find(e => e.id === id) : undefined
    if (!id || !p) return
    const cadre = ev.currentTarget.getBoundingClientRect()
    const ici = { x: ev.clientX, y: ev.clientY }
    geste.current = {
      id, mode, photo: p.genre === "photo", r0: retouches[id] ?? {}, boite: { x: p.x, y: p.y, w: p.w, h: p.h },
      autres: scene.elements.filter(e => e.id !== id && editables.includes(e.id)).map(e => ({ x: e.x, y: e.y, w: e.w, h: e.h })),
      doigts: new Map([[ev.pointerId, ici]]), premier: ev.pointerId, depart: ici, origine: { x: cadre.left + p.x * k, y: cadre.top + p.y * k },
      pince: null, fini: false, lance: false, dernier: null,
    }
    ev.currentTarget.setPointerCapture(ev.pointerId)
    if (ev.pointerType === "mouse") ev.preventDefault() // ni sélection de texte, ni image fantôme
  }

  function mouvement(ev: React.PointerEvent<HTMLDivElement>) {
    const s = geste.current
    if (!s || !s.doigts.has(ev.pointerId)) return
    const ici = { x: ev.clientX, y: ev.clientY }
    s.doigts.set(ev.pointerId, ici)
    if (s.pince && s.doigts.size >= 2) {
      const [a, b] = [...s.doigts.values()]
      const rapport = ecart(a, b) / s.pince.ecart
      emettre(s, s.photo ? zoomer(s.pince.r0, rapport) : agrandir(s.pince.r0, rapport))
      return
    }
    if (s.fini || ev.pointerId !== s.premier) return
    const dx = ici.x - s.depart.x, dy = ici.y - s.depart.y
    if (!s.lance && Math.hypot(dx, dy) < JEU) return
    if (s.mode === "poignee") { emettre(s, agrandir(s.r0, ecart(ici, s.origine) / Math.max(1, ecart(s.depart, s.origine)))); return }
    if (s.photo) { emettre(s, recadrer(s.r0, dx / k, dy / k, s.boite)); return }
    const a = aimanter(s.boite, s.autres, scene, dx / k, dy / k, AIMANT / k)
    setReperes(a.reperes)
    emettre(s, deplacer(s.r0, a.dx, a.dy, scene))
  }

  function relache(ev: React.PointerEvent<HTMLDivElement>) {
    const s = geste.current
    if (!s || !s.doigts.delete(ev.pointerId)) return
    if (s.doigts.size) { s.fini = true; return } // après un pincement, le doigt restant ne fait plus glisser
    if (image.current !== null) { cancelAnimationFrame(image.current); image.current = null }
    if (s.dernier) onGeste(s.id, s.dernier, false)
    geste.current = null
    setReperes([])
  }

  const photo = pose?.genre === "photo"
  // D3 : la poignée, posée à cheval sur le coin, était rognée pour un bloc au bord de l'image — elle rentre dans le cadre.
  const poignee = pose ? placeDeLaPoignee(pose, k, largeur, scene.h * k) : null
  return (
    <div onPointerDown={appui} onPointerMove={mouvement} onPointerUp={relache} onPointerCancel={relache} style={{ position: "relative", lineHeight: 0 }}>
      <RenduScene scene={scene} largeur={largeur} polices={polices} selection={selection} />
      {pose && (
        <div data-prise={pose.id} style={{ position: "absolute", left: pose.x * k, top: pose.y * k, width: pose.w * k, height: pose.h * k, touchAction: "none", cursor: photo ? "grab" : "move" }}>
          {!photo && (
            <span data-poignee style={{ position: "absolute", right: poignee!.right, bottom: poignee!.bottom, width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", touchAction: "none", cursor: "nwse-resize" }}>
              <span style={{ width: 16, height: 16, borderRadius: 8, background: "#C9A84C", border: "2px solid #111", boxShadow: "0 1px 4px rgba(0,0,0,0.5)" }} />
            </span>
          )}
        </div>
      )}
      {pose && onTerminer && (
        <button type="button" data-terminer onPointerDown={e => e.stopPropagation()} onClick={onTerminer}
          style={{ position: "absolute", top: 8, right: 8, zIndex: 2, minHeight: 44, padding: "0 16px", borderRadius: 999, border: "1px solid rgba(255,255,255,0.3)", background: "rgba(17,17,17,0.88)", color: "#fff", fontSize: 14, fontWeight: 600, lineHeight: 1, cursor: "pointer" }}>
          Terminé
        </button>
      )}
      {reperes.map(r => (
        <span key={r.axe} data-repere={r.axe} aria-hidden style={{ position: "absolute", background: "#35D0FF", boxShadow: "0 0 0 1px rgba(17,17,17,0.7)", pointerEvents: "none", ...(r.axe === "x" ? { left: r.pos * k, top: 0, bottom: 0, width: 1 } : { top: r.pos * k, left: 0, right: 0, height: 1 }) }} />
      ))}
    </div>
  )
}
