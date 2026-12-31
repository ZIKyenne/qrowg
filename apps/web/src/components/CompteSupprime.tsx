"use client"
// « Votre compte est supprimé » (v511). Les paramètres renvoient vers l'accueil avec
// `?deleted=1` ; personne ne le lisait : on effaçait tout un compte, et la personne
// se retrouvait sur la page de vente sans un mot.
import { useEffect, useState } from "react"
import { X } from "lucide-react"

export default function CompteSupprime() {
  const [vu, setVu] = useState(false)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get("deleted") !== "1") return
    setVu(true)
    // Le message ne revient pas à chaque actualisation.
    params.delete("deleted")
    try { window.history.replaceState(window.history.state, "", window.location.pathname + (params.toString() ? `?${params}` : "")) } catch {}
  }, [])
  if (!vu) return null
  return (
    <div role="status" style={{ position: "fixed", left: 16, right: 16, bottom: 16, zIndex: 300, maxWidth: 520, margin: "0 auto", display: "flex", alignItems: "center", gap: 8, background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 14, padding: "12px 8px 12px 16px", boxShadow: "0 12px 40px rgba(0,0,0,.5)" }}>
      <p style={{ flex: 1, margin: 0, color: "var(--ink)", fontSize: 14, lineHeight: 1.5 }}>
        <strong>Votre compte est supprimé.</strong> Vos pages ne sont plus en ligne et plus rien ne vous sera facturé.
      </p>
      <button type="button" onClick={() => setVu(false)} aria-label="Fermer ce message" style={{ minWidth: 44, minHeight: 44, background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: 20 }}><X size={18} aria-hidden="true" style={{ display: "block", margin: "auto" }} /></button>
    </div>
  )
}
