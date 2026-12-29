"use client"

import { useState, useEffect } from "react"
import { useFormStatus } from "react-dom"
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react"
import { signUp } from "../actions"

const FIELD: React.CSSProperties = {
  width: "100%", height: 52, boxSizing: "border-box",
  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: 12, padding: "0 15px", color: "#F5F0E8", fontSize: 16,
  outline: "none", fontFamily: "DM Sans, sans-serif",
}
const LABEL: React.CSSProperties = {
  display: "block", fontSize: 12, color: "#C9C3B6", fontWeight: 600,
  marginBottom: 7, letterSpacing: 0.3,
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} style={{
      width: "100%", height: 52, marginTop: 4,
      background: "var(--accent, #C9A84C)", color: "#080808", border: "none",
      borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: pending ? "default" : "pointer",
      fontFamily: "DM Sans, sans-serif", display: "flex", alignItems: "center",
      justifyContent: "center", gap: 8, opacity: pending ? 0.75 : 1,
    }}>
      {pending
        ? <><Loader2 size={17} style={{ animation: "mo-spin 0.7s linear infinite" }} /> Création…</>
        : <>Créer mon compte <ArrowRight size={17} /></>}
    </button>
  )
}

export default function SignupForm({ refCode }: { refCode?: string }) {
  const [show, setShow] = useState(false)
  // Destination interne après inscription (ex. deep-link SEO -> onboarding par objectif).
  const [redirectTo, setRedirectTo] = useState("")
  useEffect(() => { setRedirectTo(new URLSearchParams(window.location.search).get("redirect") || "") }, [])
  return (
    <form action={signUp} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {refCode && <input type="hidden" name="ref" value={refCode} />}
      {redirectTo && <input type="hidden" name="redirect" value={redirectTo} />}
      {/* Deux champs, pas trois (vague 1, revue du 23 nov.) : le nom ne sert pas
          à publier. Il se règle plus tard dans Profil, et tous les écrans qui le
          lisent ont un repli (e-mail, « Bonjour, »). */}
      <div>
        <label htmlFor="email" style={LABEL}>E-mail</label>
        {/* v909 : la bulle du navigateur parlait sa langue (« Please include an '@'… »
            sur un navigateur anglais). Le texte est le nôtre. */}
        <input id="email" type="email" name="email" placeholder="vous@exemple.fr" required
          autoComplete="email" inputMode="email" style={FIELD}
          onInvalid={e => e.currentTarget.setCustomValidity(e.currentTarget.value ? "Cette adresse e-mail semble incomplète (il manque peut-être le @ ou le .fr)." : "Indiquez votre adresse e-mail.")}
          onInput={e => e.currentTarget.setCustomValidity("")} />
      </div>

      <div>
        <label htmlFor="password" style={LABEL}>Mot de passe</label>
        <div style={{ position: "relative" }}>
          <input id="password" type={show ? "text" : "password"} name="password" aria-describedby="aide-mdp"
            required minLength={8} autoComplete="new-password" style={{ ...FIELD, paddingRight: 52 }}
            onInvalid={e => e.currentTarget.setCustomValidity(e.currentTarget.value ? "Le mot de passe doit faire au moins 8 caractères." : "Choisissez un mot de passe.")}
            onInput={e => e.currentTarget.setCustomValidity("")} />
          <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            style={{ position: "absolute", right: 4, top: "50%", transform: "translateY(-50%)", width: 44, height: 44,
              display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none",
              cursor: "pointer", color: "#8A8478" }}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <p id="aide-mdp" style={{ margin: "6px 0 0", fontSize: 13, color: "#8A8478" }}>Au moins 8 caractères.</p>
      </div>

      <SubmitButton />
    </form>
  )
}
