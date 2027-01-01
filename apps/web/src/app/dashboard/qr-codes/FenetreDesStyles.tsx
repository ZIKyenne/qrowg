"use client"

// FenetreDesStyles — « Voir tout » : la bibliothèque complète des styles de QR.
//
// Extraite de QRStudioZero en v424. Pas par goût du rangement : le cliquet de
// taille (lib/tailleDesFichiers) tient le Studio à 942 lignes et ne laisse pas
// monter un plafond. Pour y ajouter « Plusieurs QR d'un coup », il fallait en
// sortir autant — et ce bloc-là est le moins accroché à l'état du Studio : six
// valeurs, aucune sienne.

import { X, Star } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useFermetureEchap } from "@/components/ui/useDialogue"
import { PRESETS, PRESET_CATS, canUsePreset, type Preset } from "./presetsQr"
import { isFav, toggleFav, pushRecentTpl, keepValid } from "./templateGallery"
import { lireJson, ecrireJson } from "@/lib/memoireDuNavigateur"
import type { Verrou } from "./droitsDuStudio"

// Les favoris et les récents du commerçant, dans SON navigateur. Ce n'est pas
// un réglage du compte : c'est une commodité de celui qui règle ses QR, et elle
// n'a pas à voyager. `memoireDuNavigateur` encaisse un stockage refusé (fenêtre
// privée, site bloqué) sans rien casser.
const CLE_FAVORIS = "qz.styles.favoris"
const CLE_RECENTS = "qz.styles.recents"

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

  const [favoris, setFavoris] = useState<string[]>([])
  const [recents, setRecents] = useState<string[]>([])

  // Les ids encore au catalogue : un style retiré du produit disparaît des
  // favoris et des récents au lieu d'y laisser un trou (`keepValid`).
  const connus = useMemo(() => new Set(PRESETS.map(p => p.id)), [])

  useEffect(() => {
    if (!open) return
    setFavoris(keepValid(lireJson<string[]>(CLE_FAVORIS, []), connus))
    setRecents(keepValid(lireJson<string[]>(CLE_RECENTS, []), connus))
  }, [open, connus])

  function basculerFavori(id: string) {
    const suite = toggleFav(favoris, id)
    setFavoris(suite)
    ecrireJson(CLE_FAVORIS, suite)
  }

  function choisir(p: Preset, locked: boolean) {
    appliquer(p)
    // Un style verrouillé n'a pas été appliqué : il n'entre pas dans les récents.
    if (locked) return
    const suite = pushRecentTpl(recents, p.id)
    setRecents(suite)
    ecrireJson(CLE_RECENTS, suite)
    onClose()
  }

  if (!open) return null

  const parId = (id: string) => PRESETS.find(p => p.id === id)
  const rangees: { cle: string; titre: string; styles: Preset[] }[] = [
    { cle: "favoris", titre: "Vos favoris", styles: favoris.map(parId).filter((p): p is Preset => !!p) },
    { cle: "recents", titre: "Récemment utilisés", styles: recents.map(parId).filter((p): p is Preset => !!p) },
  ].filter(r => r.styles.length > 0)

  const vignette = (p: Preset, dansUneRangee: boolean) => {
    const locked = !canUsePreset(userPlan ?? "", p)
    const on = presetActif(p)
    const dotR = p.dotStyle === "dot" ? "50%" : p.dotStyle === "rounded" ? "34%" : "2px"
    const favori = isFav(favoris, p.id)
    return (
      <div key={`${dansUneRangee ? "r" : "c"}-${p.id}`} style={{ position: "relative" }}>
        <button type="button" onClick={() => choisir(p, locked)} className="qz-preset" title={p.label} style={{ width: "100%", position: "relative", padding: 8, borderRadius: 11, cursor: "pointer", background: p.bg, border: `2px solid ${on ? G : "transparent"}`, opacity: locked ? 0.55 : 1 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 2, width: 28, height: 28, margin: "0 auto" }}>
            {Array.from({ length: 9 }).map((_, i) => <span key={i} style={{ background: [0, 2, 4, 6, 8, 3, 5].includes(i) ? p.fg : "transparent", borderRadius: dotR }} />)}
          </div>
          <span style={{ display: "block", marginTop: 5, fontSize: 11.5, fontWeight: 700, color: MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", textAlign: "center" }}>{p.label}</span>
          {locked && <span style={{ position: "absolute", top: 4, right: 4, fontSize: 11.5, fontWeight: 700, color: "var(--ink)", background: "rgba(0,0,0,0.6)", borderRadius: 5, padding: "1px 4px" }}>{verrouDuPreset(p)?.nomDuPlan}</span>}
        </button>
        {/* L'étoile ne choisit pas le style : elle le met de côté. 36 px au doigt
            (44 sur téléphone, par `.cible-doigt-carre`). */}
        <button type="button" className="cible-doigt-carre" onClick={() => basculerFavori(p.id)}
          aria-pressed={favori} title={favori ? `Retirer ${p.label} des favoris` : `Mettre ${p.label} en favori`}
          aria-label={favori ? `Retirer ${p.label} des favoris` : `Mettre ${p.label} en favori`}
          style={{ position: "absolute", bottom: 0, left: 0, width: 36, height: 36, display: "inline-flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.45)", border: "none", borderRadius: "0 11px 0 11px", color: favori ? G : MUTED, cursor: "pointer" }}>
          <Star size={14} fill={favori ? G : "none"} />
        </button>
      </div>
    )
  }

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 90, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={e => e.stopPropagation()} className="mo-pop-in qz-col" style={{ width: "100%", maxWidth: 560, maxHeight: "80vh", overflowY: "auto", background: SHELL_BG, border: `1px solid ${LINE}`, borderRadius: 18, padding: 20, boxShadow: "0 24px 60px rgba(0,0,0,0.6)" }}>
        <div data-barre-collante="" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, position: "sticky", top: 0, background: SHELL_BG }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Tous les styles</h3>
          <button aria-label="Fermer" type="button" onClick={onClose} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer" }}><X size={18} /></button>
        </div>
        {/* Ce qu'il a mis de côté, et ce qu'il vient d'utiliser : en tête, parce
            qu'un commerçant revient à deux ou trois styles, pas à quarante. */}
        {rangees.map(r => (
          <div key={r.cle} data-rangee={r.cle} style={{ marginBottom: 16 }}>
            <p style={{ ...miniLabel, marginBottom: 8 }}>{r.titre}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
              {r.styles.map(p => vignette(p, true))}
            </div>
          </div>
        ))}

        {PRESET_CATS.map(cat => {
          const inCat = PRESETS.filter(p => p.cat === cat.id)
          if (!inCat.length) return null
          return (
            <div key={cat.id} style={{ marginBottom: 16 }}>
              <p style={{ ...miniLabel, marginBottom: 8 }}>{cat.emoji} {cat.label}</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
                {inCat.map(p => vignette(p, false))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
