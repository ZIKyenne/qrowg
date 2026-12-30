"use client"

// Le fil d'un message et la réponse qu'on y écrit (Étape 4, messagerie).
// Les réponses parties se lisent sous le message, dans l'ordre ; la rédaction
// s'ouvre au même endroit, pas dans une fenêtre par-dessus.

import { useState } from "react"
import { Send } from "lucide-react"
import { useToast } from "@/components/Toast"
import { REPONSE_MAX, type Reponse } from "@/lib/reponseAuMessage"
import { dateLisible } from "@/lib/jourDuCommerce"
import { messageDeRoute } from "@/lib/messageDeRoute"

function quand(iso: string) {
  const d = new Date(iso)
  const h = dateLisible(d, { hour: "2-digit", minute: "2-digit" }).replace(/^0(\d)/, "$1").replace(":", "\u00a0h\u00a0")
  return dateLisible(d, { day: "numeric", month: "short" }) + " à " + h
}

/** Les réponses déjà parties. Rien quand il n'y en a pas. */
export function ReponsesDuMessage({ reponses }: { reponses: readonly Reponse[] }) {
  if (!reponses.length) return null
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
      {reponses.map(r => (
        <div key={r.id} data-reponse={r.id} style={{ borderLeft: "2px solid var(--line-strong)", paddingLeft: 12 }}>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 12 }}>Votre réponse · {quand(r.created_at)}</p>
          <p style={{ margin: "3px 0 0", color: "var(--ink)", fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{r.corps}</p>
        </div>
      ))}
    </div>
  )
}

export type ReponseEnvoyee = { reponse?: Reponse; statut: string }

/** La rédaction d'une réponse : un champ, « Envoyer », « Annuler ». */
export function RedigerUneReponse({ leadId, email, prenom, brouillon, onBrouillon, onFermer, onEnvoyee }: {
  leadId: string; email: string; prenom?: string | null
  brouillon: string; onBrouillon: (t: string) => void
  onFermer: () => void; onEnvoyee: (r: ReponseEnvoyee) => void
}) {
  const toast = useToast()
  const [envoi, setEnvoi] = useState(false)
  const reste = REPONSE_MAX - brouillon.length
  const vide = !brouillon.trim()

  const envoyer = async () => {
    if (vide || envoi) return
    setEnvoi(true)
    try {
      const res = await fetch(`/api/leads/${leadId}/repondre`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texte: brouillon }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) { toast.error(messageDeRoute(res.status, json, "La réponse n'est pas partie. Réessayez dans un instant.")); return }
      toast.success(json.rangee === false ? `Réponse envoyée à ${email}, mais elle n'a pas pu être rangée dans le fil.` : `Réponse envoyée à ${email}`)
      onEnvoyee({ reponse: json.reponse, statut: json.statut })
    } catch {
      toast.error("Pas de connexion : la réponse n'est pas partie.")
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div data-redaction={leadId} style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
      <label htmlFor={`rep-${leadId}`} style={{ color: "var(--muted)", fontSize: 12 }}>
        Part par e-mail à {email}. S&apos;il vous répond, vous le recevrez dans votre boîte e-mail.
      </label>
      <textarea id={`rep-${leadId}`} autoFocus rows={4} maxLength={REPONSE_MAX}
        value={brouillon} onChange={e => onBrouillon(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); envoyer() } if (e.key === "Escape") onFermer() }}
        placeholder={prenom ? `Votre réponse à ${prenom}…` : "Votre réponse…"}
        className="ui-textarea" />
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <button type="button" onClick={envoyer} disabled={vide || envoi} className="da-btn-primary da-btn-primary--sm cible-doigt">
          <Send size={14} aria-hidden="true" /> {envoi ? "Envoi…" : "Envoyer"}
        </button>
        <button type="button" onClick={onFermer} disabled={envoi} className="da-btn-ghost da-btn-ghost--sm cible-doigt">Annuler</button>
        {reste < 200 && <span aria-live="polite" style={{ marginLeft: "auto", color: reste < 0 ? "var(--danger)" : "var(--muted)", fontSize: 12, fontVariantNumeric: "tabular-nums" }}>{reste} caractères restants</span>}
      </div>
    </div>
  )
}
