"use client"
// OffrePilote — accorder les 3 mois offerts à un établissement pilote, depuis
// l'adresse publique de sa page (feuille de route 2027). Rien de personnel ne
// s'affiche : les adresses de page sont déjà publiques.

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import { dateLisible } from "@/lib/jourDuCommerce"
import { PLACES_PILOTE, DUREE_PILOTE_JOURS } from "@/lib/offrePilote"

const MUTED = "var(--muted)"

export default function OffrePilote({ pilotes }: { pilotes: { slug: string | null; fin: string }[] }) {
  const router = useRouter()
  const [adresse, setAdresse] = useState("")
  const [envoi, setEnvoi] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null)
  const pleines = pilotes.length >= PLACES_PILOTE

  async function accorder(e: React.FormEvent) {
    e.preventDefault()
    setEnvoi(true); setMessage(null)
    try {
      const r = await fetch("/api/admin/offre-pilote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: adresse }) })
      const j = await r.json().catch(() => ({}))
      if (r.ok && j.ok) {
        setMessage({ ok: true, texte: `Offre accordée jusqu'au ${dateLisible(j.fin)}.` })
        setAdresse("")
        router.refresh()
      } else setMessage({ ok: false, texte: j.error || "L'offre n'a pas pu être accordée." })
    } catch {
      setMessage({ ok: false, texte: "Pas de connexion. Réessayez." })
    } finally { setEnvoi(false) }
  }

  return (
    <section className="qd-carte" aria-labelledby="t-pilote" style={{ padding: 16 }}>
      <h2 id="t-pilote" style={{ fontSize: 16, margin: "0 0 6px", color: "var(--ink)" }}>Offre pilote · {pilotes.length} sur {PLACES_PILOTE}</h2>
      <p style={{ margin: "0 0 12px", fontSize: 13, color: MUTED, lineHeight: 1.5 }}>
        {DUREE_PILOTE_JOURS} jours de formule Établissement offerts. À la fin, le compte retrouve sa formule d'avant, sans rien payer.
      </p>
      {!pleines && (
        <form onSubmit={accorder} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 220px", minWidth: 0 }}>
            <Input value={adresse} onChange={e => setAdresse(e.target.value)} required autoCapitalize="off" spellCheck={false}
              placeholder="qrowg.com/nom-du-bar" aria-label="Adresse de la page de l'établissement" />
          </div>
          <Button type="submit" variant="primary" loading={envoi}>Offrir 3 mois</Button>
        </form>
      )}
      {message && <p {...propsAnnonce(message.ok ? "info" : "erreur")} style={{ margin: "10px 0 0", fontSize: 13, color: message.ok ? "var(--success)" : "var(--danger)" }}>{message.texte}</p>}
      {pilotes.length > 0 && (
        <ul style={{ margin: "14px 0 0", paddingLeft: 18, fontSize: 14, color: "var(--ink)", lineHeight: 1.8 }}>
          {pilotes.map((p, i) => <li key={i}>{p.slug ? `qrowg.com/${p.slug}` : "Compte sans page"} <span style={{ color: MUTED }}>· jusqu'au {dateLisible(p.fin)}</span></li>)}
        </ul>
      )}
    </section>
  )
}
