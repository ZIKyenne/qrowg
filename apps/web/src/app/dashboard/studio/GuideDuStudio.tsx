"use client"

// GuideDuStudio.tsx — v831 : le Studio en trois étapes, au-dessus des onglets de l'accueil.
// Chaque étape ouvre son onglet ; « Tout ce que vous pouvez faire » se déplie. Masqué d'un geste
// (retenu par ce navigateur), il se rouvre par « Comment ça marche ? ». L'état masqué se lit APRÈS le
// montage : le serveur ne connaît pas la mémoire du navigateur, et les deux premiers rendus doivent être égaux.

import { useEffect, useState } from "react"
import { lire, ecrire } from "@/lib/memoireDuNavigateur"
import { useIsMobile } from "@/lib/useIsMobile"
import { ETAPES_DU_STUDIO, ceQueFaitLeStudio, type OngletDeLAccueil } from "@/lib/studio/guideDuStudio"

const CLE = "studio:guide-masque"

export function GuideDuStudio({ ongletOuvert, onAller, envoi = false, ongletsOuverts }: { ongletOuvert: string; onAller: (o: OngletDeLAccueil) => void; envoi?: boolean; /** La démonstration n'a pas tous les onglets : une étape sans le sien mène à « Créer ». */ ongletsOuverts?: readonly OngletDeLAccueil[] }) {
  const [masque, setMasque] = useState<boolean | null>(null)
  const [tout, setTout] = useState(false)
  // Téléphone : les trois étapes sur une ligne, sans la phrase de détail (le guide prenait la moitié de l'écran).
  const compact = useIsMobile("md")
  useEffect(() => { setMasque(lire(CLE) === "oui") }, [])
  if (masque === null) return null
  const basculer = (v: boolean) => { setMasque(v); ecrire(CLE, v ? "oui" : "") }
  if (masque) return (
    <button type="button" className="da-btn-link" data-guide-rouvrir onClick={() => basculer(false)} style={{ alignSelf: "flex-start", minHeight: 44, fontSize: 13 }}>
      Comment ça marche ?
    </button>
  )
  const vers = (o: OngletDeLAccueil) => (!ongletsOuverts || ongletsOuverts.includes(o) ? o : "creer")
  return (
    <section aria-labelledby="guide-studio" data-guide-studio className="qd-carte" style={{ padding: compact ? 12 : 14, display: "flex", flexDirection: "column", gap: compact ? 8 : 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <h2 id="guide-studio" style={{ margin: 0, fontSize: 15 }}>Le Studio en trois étapes</h2>
        <button type="button" className="da-btn-link" onClick={() => basculer(true)} style={{ minHeight: 44, fontSize: 13 }}>Masquer le guide</button>
      </div>
      <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: compact ? "repeat(3, minmax(0, 1fr))" : "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: compact ? 6 : 8 }}>
        {ETAPES_DU_STUDIO.map(e => {
          const cible = vers(e.onglet)
          const ici = ongletOuvert === cible
          return (
            <li key={e.numero}>
              <button type="button" aria-current={ici ? "step" : undefined} data-etape={e.numero} onClick={() => onAller(cible)}
                style={{ appearance: "none", width: "100%", height: "100%", boxSizing: "border-box", textAlign: "left", cursor: "pointer", font: "inherit", color: "var(--ink)", display: "flex", flexDirection: compact ? "column" : "row", gap: compact ? 6 : 10, alignItems: "flex-start", padding: compact ? "8px" : "10px 12px", borderRadius: 10, background: ici ? "rgba(201,168,76,0.12)" : "rgba(255,255,255,0.035)", border: ici ? "1px solid rgba(201,168,76,0.7)" : "1px solid var(--line)" }}>
                <span aria-hidden style={{ flexShrink: 0, width: 26, height: 26, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#14110A", background: "var(--gold, #C9A84C)" }}>{e.numero}</span>
                <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <strong style={{ fontSize: compact ? 13 : 14, lineHeight: 1.25 }}>{e.titre}{ici && <span style={{ fontWeight: 400, color: "var(--muted)" }}>{compact ? " · ici" : " · vous êtes ici"}</span>}</strong>
                  {!compact && <span style={{ fontSize: 13, color: "var(--muted)" }}>{e.detail}</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <div>
        <button type="button" className="da-btn-link" aria-expanded={tout} aria-controls="studio-tout" onClick={() => setTout(t => !t)} style={{ minHeight: 44, fontSize: 13 }}>
          {tout ? "Refermer la liste" : "Tout ce que vous pouvez faire avec le Studio"}
        </button>
        {tout && (
          <ul id="studio-tout" data-studio-tout style={{ margin: "4px 0 0", paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
            {ceQueFaitLeStudio({ envoi }).map(t => <li key={t}>{t}</li>)}
          </ul>
        )}
      </div>
    </section>
  )
}
