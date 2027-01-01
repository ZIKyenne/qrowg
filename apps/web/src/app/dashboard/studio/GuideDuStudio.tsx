"use client"

// GuideDuStudio.tsx — v831, revu v835 (audit indépendant du 26 déc.).
// Le guide disait « vous êtes ici » d'après l'onglet ouvert : sur un compte sans annonce, il surlignait « Publier ».
// Il ne prétend plus savoir où l'on en est : trois étapes qui mènent chacune à son onglet, et la liste de ce que
// fait le Studio. Replié par défaut en une ligne (« Comment ça marche ? ») — ouvert d'office dans la démonstration ;
// l'état choisi est retenu par ce navigateur, lu APRÈS le montage (le serveur ne connaît pas cette mémoire).

import { useEffect, useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import { lire, ecrire } from "@/lib/memoireDuNavigateur"
import { useIsMobile } from "@/lib/useIsMobile"
import { ETAPES_DU_STUDIO, ceQueFaitLeStudio, type OngletDeLAccueil } from "@/lib/studio/guideDuStudio"

const CLE = "studio:guide-ouvert"

/** « Tout ce que vous pouvez faire avec le Studio », dépliable : dans le guide et sur l'accueil d'un compte sans annonce. */
export function ToutCeQueFaitLeStudio({ envoi = false }: { envoi?: boolean }) {
  const [tout, setTout] = useState(false)
  return (
    <div>
      <button type="button" className="da-btn-link" aria-expanded={tout} aria-controls="studio-tout" onClick={() => setTout(t => !t)} style={{ minHeight: 44, fontSize: 13, color: "var(--ink)" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{tout ? <ChevronDown size={15} aria-hidden /> : <ChevronRight size={15} aria-hidden />}{tout ? "Refermer la liste" : "Tout ce que vous pouvez faire avec le Studio"}</span>
      </button>
      {tout && (
        <ul id="studio-tout" data-studio-tout style={{ margin: "4px 0 0", paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
          {ceQueFaitLeStudio({ envoi }).map(t => <li key={t}>{t}</li>)}
        </ul>
      )}
    </div>
  )
}

/** L'état replié/déplié du guide, retenu par ce navigateur (null avant le montage). */
export function useGuideOuvert(ouvertParDefaut = false): { ouvert: boolean | null; basculer: (v: boolean) => void } {
  const [ouvert, setOuvert] = useState<boolean | null>(null)
  useEffect(() => { const v = lire(CLE); setOuvert(v === "oui" ? true : v === "non" ? false : ouvertParDefaut) }, [ouvertParDefaut])
  return { ouvert, basculer: (v: boolean) => { setOuvert(v); ecrire(CLE, v ? "oui" : "non") } }
}

/** Le lien qui rouvre le guide replié. v1412 : posé dans l'en-tête, à côté de la page,
 *  plutôt que seul sur sa ligne entre le titre et les onglets. */
export function RouvrirLeGuide({ onOuvrir }: { onOuvrir: () => void }) {
  return (
    <button type="button" className="da-btn-link" data-guide-rouvrir aria-expanded={false} onClick={onOuvrir} style={{ alignSelf: "flex-start", minHeight: 44, fontSize: 13, color: "var(--muted)", textDecoration: "underline", textUnderlineOffset: 3 }}>
      Comment ça marche ?
    </button>
  )
}

export function GuideDuStudio({ onAller, envoi = false, ongletsOuverts, ouvertParDefaut = false, etat }: { onAller: (o: OngletDeLAccueil) => void; envoi?: boolean; /** La démonstration n'a pas tous les onglets : une étape sans le sien mène à « Créer ». */ ongletsOuverts?: readonly OngletDeLAccueil[]; ouvertParDefaut?: boolean; /** État tenu par le parent (le lien « Comment ça marche ? » est alors dans l'en-tête). */ etat?: { ouvert: boolean | null; basculer: (v: boolean) => void } }) {
  const propre = useGuideOuvert(ouvertParDefaut)
  const { ouvert, basculer } = etat ?? propre
  // Téléphone : les trois étapes sur une ligne, sans la phrase de détail.
  const compact = useIsMobile("md")
  if (ouvert === null) return null
  if (!ouvert) return etat ? null : <RouvrirLeGuide onOuvrir={() => basculer(true)} />
  const vers = (o: OngletDeLAccueil) => (!ongletsOuverts || ongletsOuverts.includes(o) ? o : "creer")
  return (
    <section aria-labelledby="guide-studio" data-guide-studio className="qd-carte" style={{ padding: compact ? 12 : 14, display: "flex", flexDirection: "column", gap: compact ? 8 : 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <h2 id="guide-studio" style={{ margin: 0, fontSize: 15 }}>Le Studio en trois étapes</h2>
        <button type="button" className="da-btn-link" aria-expanded onClick={() => basculer(false)} style={{ minHeight: 44, fontSize: 13, display: "inline-flex", alignItems: "center", gap: 6 }}><ChevronDown size={15} aria-hidden />Replier</button>
      </div>
      <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: compact ? "repeat(3, minmax(0, 1fr))" : "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: compact ? 6 : 8 }}>
        {ETAPES_DU_STUDIO.map(e => (
          <li key={e.numero}>
            <button type="button" data-etape={e.numero} onClick={() => onAller(vers(e.onglet))}
              style={{ appearance: "none", width: "100%", height: "100%", boxSizing: "border-box", textAlign: "left", cursor: "pointer", font: "inherit", color: "var(--ink)", display: "flex", flexDirection: compact ? "column" : "row", gap: compact ? 6 : 10, alignItems: "flex-start", padding: compact ? "8px" : "10px 12px", borderRadius: 10, background: "rgba(255,255,255,0.035)", border: "1px solid var(--line)" }}>
              <span aria-hidden style={{ flexShrink: 0, width: 26, height: 26, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "var(--ink)", background: "var(--surface-2)", border: "1px solid var(--line-strong)" }}>{e.numero}</span>
              <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                <strong style={{ fontSize: compact ? 13 : 14, lineHeight: 1.25 }}>{e.titre}</strong>
                {!compact && <span style={{ fontSize: 13, color: "var(--muted)" }}>{e.detail}</span>}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <ToutCeQueFaitLeStudio envoi={envoi} />
    </section>
  )
}
