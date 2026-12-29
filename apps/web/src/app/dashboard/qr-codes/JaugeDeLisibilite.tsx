"use client"

// La jauge de lisibilité d'un QR : un état, ce qui se mesure, et le geste qui répare.
//
// Sortie de QRStudioZero en v432, pour deux raisons.
//
// 1. Une DETTE à payer. `clicQuiSAtteintAuClavier` la nommait depuis des
//    semaines : « Corriger » était un `<span onClick>` posé DANS le `<button>`
//    qui déplie le panneau. Le HTML l'interdit, le clavier ne l'atteint pas, et
//    la garde demandait explicitement de faire ceci — la rangée devient un
//    conteneur, et chaque action un vrai bouton à côté de l'autre.
//
// 2. Le cliquet de taille (`lib/tailleDesFichiers`) refusait les lignes que ce
//    lot ajoutait au studio. Il a eu raison : c'était un morceau à extraire,
//    pas un plafond à relever.
//
// Ce qu'elle montre vient du juge unique (`qrScannability` via
// `lisibiliteDuStyle`) : des problèmes NOMMÉS, les mesures plutôt qu'une note
// sur 100, et la phrase qui ne promet rien — « validez en scannant le support
// imprimé ». Cette phrase existait depuis l'audit du 14 novembre et n'était
// affichée nulle part, pendant que l'écran promettait « se lira sans difficulté ».

import { ChevronDown } from "lucide-react"
import { scanLevelColor, VALIDER_PAR_UN_SCAN, type QrScanResult } from "./qrScannability"

export type JaugeProps = {
  scan: QrScanResult
  /** Déplié ? L'état vit dans l'écran : il survit aux changements de QR. */
  ouvert: boolean
  onBasculer: () => void
  /** Les gestes de réparation, ou null s'il n'y a rien à réparer. */
  gestes: string[] | null
  onReparer: () => void
  /** La correction d'erreur appliquée, telle que l'écran la connaît. */
  correction: string
  logo: boolean
  couleurs: { ink: string; muted: string; surface: string; line: string }
}

export default function JaugeDeLisibilite({ scan, ouvert, onBasculer, gestes, onReparer, correction, logo, couleurs }: JaugeProps) {
  const teinte = scanLevelColor(scan.level)
  const { ink, muted, surface, line } = couleurs
  return (
    <div style={{ flexShrink: 0, width: "100%", maxWidth: 460 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 13px", borderRadius: 11,
        // 29 déc. : un QR lisible n'a pas besoin d'un encadré vert ; la teinte
        // n'habille l'encadré que s'il y a quelque chose à corriger.
        background: gestes ? `color-mix(in srgb, ${teinte} 8%, transparent)` : surface, border: `1px solid ${gestes ? `color-mix(in srgb, ${teinte} 30%, transparent)` : line}` }}>
        <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: teinte, flexShrink: 0 }} />
        <button type="button" onClick={onBasculer} aria-expanded={ouvert} aria-controls="qz-lisibilite"
          style={{ flex: 1, display: "flex", alignItems: "center", gap: 9, minHeight: 36, padding: 0, background: "none", border: "none", cursor: "pointer", textAlign: "left", color: ink }}>
          <span style={{ flex: 1, fontSize: 12.5, fontWeight: 600, color: gestes ? teinte : ink }}>{scan.label}</span>
          <ChevronDown size={15} color={muted} aria-hidden="true" style={{ transform: ouvert ? "rotate(180deg)" : "none", transition: "transform .2s", flexShrink: 0 }} />
        </button>
        {gestes && (
          <button type="button" onClick={onReparer} aria-label={`Corriger : ${gestes.join(", ")}`} title={gestes.join(" · ")}
            style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-on-accent)", background: teinte, border: "none", borderRadius: 7, padding: "6px 9px", minHeight: 36, cursor: "pointer", flexShrink: 0 }}>Corriger</button>
        )}
      </div>
      {ouvert && (
        <div id="qz-lisibilite" className="mo-fade-up" style={{ marginTop: 8, padding: "10px 13px", background: surface, border: `1px solid ${line}`, borderRadius: 11, fontSize: 11.5, color: muted, lineHeight: 1.5 }}>
          {/* Ce qui se MESURE d'abord (audit C7) : le score sur 100 reste interne. */}
          <p style={{ margin: "0 0 6px", color: ink, fontWeight: 700 }}>
            {scan.mesures || "Mesures indisponibles"} · correction {correction}{logo ? " (auto pour logo)" : ""}
          </p>
          {scan.problemes.length
            ? <ul style={{ margin: 0, paddingLeft: 16 }}>
                {scan.problemes.map(p => <li key={p.id} style={{ marginBottom: 3 }}>{p.message}</li>)}
              </ul>
            : <p style={{ margin: 0 }}>Contraste, structure et marges conformes.</p>}
          <p style={{ margin: "7px 0 0", fontStyle: "italic" }}>{VALIDER_PAR_UN_SCAN}</p>
        </div>
      )}
    </div>
  )
}
