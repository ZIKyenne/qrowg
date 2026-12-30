"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Users, Check, AlertTriangle, Loader2 } from "lucide-react"
import { erreurLisible, MessageUtilisateur } from "@/lib/erreurLisible"
import { messageDeRoute } from "@/lib/messageDeRoute"
import { oublierOwnerIds } from "@/lib/team"

const GOLD = "var(--accent)"

export default function AcceptInvitePage() {
  const [status, setStatus] = useState<"loading" | "ok" | "error" | "auth">("loading")
  const [msg, setMsg] = useState("")

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token")
    if (!token) { setStatus("error"); setMsg("Lien d'invitation invalide."); return }
    fetch("/api/team/accept", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      .then(async r => {
        const d = await r.json().catch(() => ({}))
        if (r.status === 401) { setStatus("auth"); return }
        if (!r.ok) throw new MessageUtilisateur(messageDeRoute(r.status, d, "Cette invitation n'a pas pu être acceptée."))
        oublierOwnerIds()   // la nouvelle équipe se voit tout de suite (cache de 60 s)
        setStatus("ok")
      })
      .catch(e => { setStatus("error"); setMsg(erreurLisible(e, "Cette invitation n'a pas pu être acceptée.")) })
  }, [])

  // L'invitation elle-même : on y revient une fois connecté, sans rouvrir l'e-mail.
  const retour = typeof window === "undefined" ? "" : encodeURIComponent(window.location.pathname + window.location.search)

  const wrap: React.CSSProperties = { minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "inherit" }
  const card: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 18, padding: "36px 32px", maxWidth: 420, width: "100%", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }
  const btn: React.CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 24, minHeight: 44, padding: "12px 24px", borderRadius: 11, background: "var(--accent)", color: "var(--ink-on-accent)", fontWeight: 700, fontSize: 14, textDecoration: "none" }

  return (
    <div style={wrap}>
      <div style={card}>
        {status === "loading" && (
          <>
            <Loader2 size={30} color="var(--muted)" style={{ animation: "qfspin 1s linear infinite" }} />
            <style>{`@keyframes qfspin{to{transform:rotate(360deg)}}`}</style>
            <p style={{ color: "var(--muted)", marginTop: 16 }}>Validation de l'invitation…</p>
          </>
        )}
        {status === "ok" && (
          <>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "color-mix(in srgb, var(--success) 14%, transparent)", border: "1px solid color-mix(in srgb, var(--success) 40%, transparent)", display: "inline-flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}><Check size={26} color="var(--success)" /></div>
            <h1 style={{ fontSize: 23, color: "var(--ink)", margin: "18px 0 8px" }}>Vous avez rejoint l'équipe</h1>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>Vous avez désormais accès aux pages et QR codes partagés.</p>
            <Link href="/dashboard" style={btn}><Users size={16} /> Voir les pages de l'équipe</Link>
          </>
        )}
        {status === "auth" && (
          <>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "var(--surface-2)", border: "1px solid var(--line-strong)", display: "inline-flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}><Users size={24} color="var(--muted)" /></div>
            <h1 style={{ fontSize: 22, color: "var(--ink)", margin: "18px 0 8px" }}>Rejoindre l'équipe</h1>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>Il vous faut un compte à l'adresse qui a reçu l'invitation. Vous revenez ici juste après.</p>
            <Link href={`/auth/signup?redirect=${retour}`} style={btn}>Créer mon compte</Link>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: "8px 0 0" }}>
              Déjà un compte ? <Link href={`/auth/login?redirect=${retour}`} style={{ display: "inline-flex", alignItems: "center", minHeight: 44, color: GOLD, fontWeight: 700 }}>Se connecter</Link>
            </p>
          </>
        )}
        {status === "error" && (
          <>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "color-mix(in srgb, var(--danger) 12%, transparent)", border: "1px solid color-mix(in srgb, var(--danger) 35%, transparent)", display: "inline-flex", alignItems: "center", justifyContent: "center", margin: "0 auto" }}><AlertTriangle size={24} color="var(--danger)" /></div>
            <h1 style={{ fontSize: 22, color: "var(--ink)", margin: "18px 0 8px" }}>Invitation indisponible</h1>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>{msg}</p>
            <Link href="/dashboard" style={btn}>Retour au tableau de bord</Link>
          </>
        )}
      </div>
    </div>
  )
}
