"use client"

// FenetreDesStyles — « Voir tout » : la bibliothèque complète des styles de QR.
//
// Extraite de QRStudioZero en v424. Pas par goût du rangement : le cliquet de
// taille (lib/tailleDesFichiers) tient le Studio à 942 lignes et ne laisse pas
// monter un plafond. Pour y ajouter « Plusieurs QR d'un coup », il fallait en
// sortir autant — et ce bloc-là est le moins accroché à l'état du Studio : six
// valeurs, aucune sienne.

import { X } from "lucide-react"
import { useFermetureEchap } from "@/components/ui/useDialogue"
import { PRESETS, PRESET_CATS, canUsePreset, type Preset } from "./presetsQr"
import type { Verrou } from "./droitsDuStudio"

const G = "var(--accent)"
const MUTED = "var(--muted)"
const SHELL_BG = "#0B0A08"
const LINE = "rgba(255,255,255,0.08)"
const miniLabel: React.CSSProperties = { margin: "0 0 6px", fontSize: 11.5, fontWeight: 600, color: MUTED }

type Props = {
  open: boolean
  onClose: () => void
  userPlan: string | null | undefined
  /** Le style est-il celui du QR affiché ? */
  presetActif: (p: Preset) => boolean
  /** Applique le style (et gère lui-même le cas verrouillé). */
  appliquer: (p: Preset) => void
  /** La formule qui ouvre ce style, ou `null` s'il est déjà ouvert. */
  verrouDuPreset: (p: Preset) => Verrou | null
}

export default function FenetreDesStyles({ open, onClose, userPlan, presetActif, appliquer, verrouDuPreset }: Props) {
  // Le voile vivait dans QRStudioZero, qui écoute Échap pour toutes ses couches.
  // Extrait sans cette écoute, il ne se refermait plus qu'à la souris : la garde
  // `coucheQuiSeFerme` l'a dit tout de suite (v424).
  useFermetureEchap(open, onClose)
  if (!open) return null
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={e => e.stopPropagation()} className="mo-pop-in qz-col" style={{ width: "100%", maxWidth: 560, maxHeight: "80vh", overflowY: "auto", background: SHELL_BG, border: `1px solid ${LINE}`, borderRadius: 18, padding: 20, boxShadow: "0 24px 60px rgba(0,0,0,0.6)" }}>
        <div data-barre-collante="" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, position: "sticky", top: 0, background: SHELL_BG }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Tous les styles</h3>
          <button aria-label="Fermer" type="button" onClick={onClose} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer" }}><X size={18} /></button>
        </div>
        {PRESET_CATS.map(cat => {
          const inCat = PRESETS.filter(p => p.cat === cat.id)
          if (!inCat.length) return null
          return (
            <div key={cat.id} style={{ marginBottom: 16 }}>
              <p style={{ ...miniLabel, marginBottom: 8 }}>{cat.emoji} {cat.label}</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
                {inCat.map(p => {
                  const locked = !canUsePreset(userPlan ?? "", p)
                  const on = presetActif(p)
                  const dotR = p.dotStyle === "dot" ? "50%" : p.dotStyle === "rounded" ? "34%" : "2px"
                  return (
                    <button key={p.id} type="button" onClick={() => { appliquer(p); if (!locked) onClose() }} className="qz-preset" title={p.label} style={{ position: "relative", padding: 8, borderRadius: 11, cursor: "pointer", background: p.bg, border: `2px solid ${on ? G : "transparent"}`, opacity: locked ? 0.55 : 1 }}>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 2, width: 28, height: 28, margin: "0 auto" }}>
                        {Array.from({ length: 9 }).map((_, i) => <span key={i} style={{ background: [0, 2, 4, 6, 8, 3, 5].includes(i) ? p.fg : "transparent", borderRadius: dotR }} />)}
                      </div>
                      <span style={{ display: "block", marginTop: 5, fontSize: 11.5, fontWeight: 700, color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", textAlign: "center" }}>{p.label}</span>
                      {locked && <span style={{ position: "absolute", top: 4, right: 4, fontSize: 11.5, fontWeight: 700, color: G, background: "rgba(0,0,0,0.6)", borderRadius: 5, padding: "1px 4px" }}>{verrouDuPreset(p)?.nomDuPlan}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
