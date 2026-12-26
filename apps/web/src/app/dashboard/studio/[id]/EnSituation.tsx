"use client"

// L2 — Voir le visuel en situation.
//
// La story dans un téléphone, avec les bandeaux d'Instagram par-dessus (pseudo,
// barre de progression, « Envoyer un message ») ; le post dans le fil ; l'affiche
// scotchée au mur ; l'écran dans son cadre de télévision. Rien que du CSS : pas
// d'image, pas de dépendance. Le visuel lui-même est le rendu exact du fichier,
// passé en enfant à la largeur que `largeurDuVisuel` donne.

import type { ReactNode } from "react"
import { Bookmark, Ellipsis, Heart, MessageCircle, Send } from "lucide-react"
import type { FormatId } from "@/lib/studio/scene"

export type Cadre = "telephone" | "fil" | "mur" | "ecran"
export const cadreDu = (f: FormatId): Cadre => (f === "story" || f === "rappel" ? "telephone" : f === "post" || f === "carre" ? "fil" : f === "a4" ? "mur" : "ecran")

/** La largeur du visuel dans son cadre, pour une largeur totale donnée (le cadre prend le reste). */
export function largeurDuVisuel(f: FormatId, largeurTotale: number): number {
  const c = cadreDu(f)
  return Math.max(80, Math.floor(c === "telephone" ? largeurTotale - 20 : c === "fil" ? largeurTotale - 2 : c === "mur" ? largeurTotale * 0.62 : largeurTotale - 28))
}

const POLICE_SYSTEME = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"

function Pastille({ nom, taille }: { nom: string; taille: number }) {
  return (
    <span aria-hidden style={{ width: taille, height: taille, borderRadius: 99, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: taille * 0.45, fontWeight: 700, color: "#fff", background: "linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7)", boxShadow: "0 0 0 2px #fff inset" }}>
      {(nom.trim()[0] ?? "·").toUpperCase()}
    </span>
  )
}

export function EnSituation({ format, nom, largeur, children }: { format: FormatId; /** Le compte Instagram ou le nom du commerce. */ nom: string; /** Largeur totale du cadre. */ largeur: number; children: ReactNode }) {
  const c = cadreDu(format)
  const pseudo = nom.trim().replace(/^@/, "") || "votre_compte"
  const v = largeurDuVisuel(format, largeur)
  const k = v / 360 // les bandeaux à l'échelle d'un téléphone de 360 px
  if (c === "telephone") return (
    <div data-situation="telephone" style={{ width: largeur, padding: 10, boxSizing: "border-box", borderRadius: 34 * k + 10, background: "#0b0b0c", boxShadow: "0 0 0 2px #2a2a2e, 0 18px 50px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "relative", borderRadius: 26 * k, overflow: "hidden", fontFamily: POLICE_SYSTEME }}>
        {children}
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, padding: `${8 * k}px ${10 * k}px`, background: "linear-gradient(rgba(0,0,0,0.45), transparent)", color: "#fff" }}>
          <div style={{ display: "flex", gap: 3 * k }}>{[1, 0].map((p, i) => <span key={i} style={{ flex: 1, height: Math.max(2, 2.5 * k), borderRadius: 2, background: p ? "#fff" : "rgba(255,255,255,0.45)" }} />)}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 7 * k, marginTop: 8 * k, fontSize: 12.5 * k, fontWeight: 600 }}>
            <Pastille nom={pseudo} taille={28 * k} />{pseudo}<span style={{ color: "rgba(255,255,255,0.85)", fontWeight: 400 }}>2 h</span>
            <Ellipsis size={18 * k} style={{ marginLeft: "auto" }} />
          </div>
        </div>
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: `${10 * k}px ${10 * k}px ${14 * k}px`, display: "flex", alignItems: "center", gap: 10 * k, background: "linear-gradient(transparent, rgba(0,0,0,0.45))" }}>
          <span style={{ flex: 1, border: "1px solid rgba(255,255,255,0.75)", borderRadius: 99, padding: `${8 * k}px ${14 * k}px`, color: "#fff", fontSize: 12.5 * k }}>Envoyer un message</span>
          <Heart size={22 * k} color="#fff" strokeWidth={1.75} />
          <Send size={20 * k} color="#fff" strokeWidth={1.75} />
        </div>
      </div>
    </div>
  )
  if (c === "fil") return (
    <div data-situation="fil" style={{ width: largeur, boxSizing: "border-box", background: "#fff", color: "#111", border: "1px solid #dbdbdb", borderRadius: 8, overflow: "hidden", fontFamily: POLICE_SYSTEME, boxShadow: "0 12px 36px rgba(0,0,0,0.35)" }}>
      <div aria-hidden style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", fontSize: 13, fontWeight: 600 }}>
        <Pastille nom={pseudo} taille={30} />{pseudo}<Ellipsis size={18} style={{ marginLeft: "auto" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>{children}</div>
      <div aria-hidden style={{ padding: "8px 10px 10px", fontSize: 13 }}>
        <div style={{ display: "flex", gap: 14 }}><Heart size={22} strokeWidth={1.75} /><MessageCircle size={22} strokeWidth={1.75} /><Send size={22} strokeWidth={1.75} /><Bookmark size={22} strokeWidth={1.75} style={{ marginLeft: "auto" }} /></div>
        <p style={{ margin: "8px 0 0", lineHeight: 1.35 }}><strong>{pseudo}</strong> <span style={{ color: "#737373" }}>… plus</span></p>
      </div>
    </div>
  )
  if (c === "mur") return (
    <div data-situation="mur" style={{ width: largeur, boxSizing: "border-box", padding: `${largeur * 0.09}px 0 ${largeur * 0.12}px`, display: "flex", justifyContent: "center", borderRadius: 8, background: "linear-gradient(180deg, #d9d2c5 0%, #cfc6b6 70%, #8d7b66 70.5%, #7a6855 100%)", boxShadow: "inset 0 0 60px rgba(0,0,0,0.18)" }}>
      <div style={{ position: "relative", boxShadow: "0 10px 22px rgba(0,0,0,0.35), 0 2px 4px rgba(0,0,0,0.2)" }}>
        {children}
        {[-1, 1].map(s => <span key={s} aria-hidden style={{ position: "absolute", top: -8, [s < 0 ? "left" : "right"]: -10, width: 46, height: 16, background: "rgba(245,240,220,0.72)", transform: `rotate(${s * -32}deg)`, boxShadow: "0 1px 2px rgba(0,0,0,0.15)" }} />)}
      </div>
    </div>
  )
  return (
    <div data-situation="ecran" style={{ width: largeur, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ padding: 14, boxSizing: "border-box", width: largeur, background: "#000" /* le corps du téléphone, pas une surface de l'app */, borderRadius: 8, boxShadow: "0 0 0 1px #2c2c2c, 0 20px 50px rgba(0,0,0,0.55)" }}>{children}</div>
      <span aria-hidden style={{ width: largeur * 0.08, height: largeur * 0.05, background: "linear-gradient(#1a1a1a, #2a2a2a)" }} />
      <span aria-hidden style={{ width: largeur * 0.3, height: 6, borderRadius: 3, background: "#1f1f1f" }} />
    </div>
  )
}
