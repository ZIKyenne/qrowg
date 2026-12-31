"use client"

import { AlertTriangle, X } from "lucide-react"

// Bandeau d'erreur de paiement : rend visible un échec de checkout Stripe (sinon le bouton
// rejoue son animation puis revient à zéro sans message → l'action paraît cassée).
export default function CheckoutErrorBanner({ error, onClose }: { error: string | null; onClose: () => void }) {
  if (!error) return null
  return (
    <div role="alert" style={{ position: "fixed", left: "50%", bottom: 24, transform: "translateX(-50%)", zIndex: 1000, display: "flex", alignItems: "center", gap: 12, maxWidth: "calc(100vw - 32px)", background: "#1A0F0F", border: "1px solid color-mix(in srgb, var(--danger) 40%, transparent)", borderRadius: 14, padding: "13px 16px", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
      <AlertTriangle size={18} color="var(--danger)" style={{ flexShrink: 0 }} aria-hidden />
      <p style={{ margin: 0, color: "#F5E8E8", fontSize: 14, fontWeight: 600, lineHeight: 1.4 }}>{error}</p>
      <button onClick={onClose} aria-label="Fermer" style={{ background: "none", border: "none", color: "#B08F8F", fontSize: 20, cursor: "pointer", lineHeight: 1, padding: "0 2px" }}><X size={16} aria-hidden="true" style={{ display: "block", margin: "auto" }} /></button>
    </div>
  )
}
