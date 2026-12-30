"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@/components/ui/Button"
import { messageDeRoute, estUnePhrase } from "@/lib/messageDeRoute"
import {
  Globe, Check, X, Loader, AlertCircle,
  CheckCircle, Copy, ExternalLink, Pencil, Trash2
} from "lucide-react"
import { useConfirm } from "@/components/ui/Confirm"
import { limite } from "@/lib/limitesDeSaisie"
import { lireDe } from "@/lib/lectureQuiSeSait"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import { adressesDuNom, adresseAffichee, hoteDeLApp, SOUS_DOMAINES_ACTIFS } from "@/lib/adressesDuNom"

interface Props {
  currentUsername: string | null
  onUpdated?: (username: string | null) => void
}

type AvailStatus = "idle" | "checking" | "available" | "taken" | "invalid" | "own"

const G     = "var(--accent)"
const MUTED = "var(--muted)"
const APP   = hoteDeLApp()

// La forme que le produit met en avant. Tant que le joker DNS *.qrowg.com
// n'existe pas, c'est le chemin : `qrowg.com/@nom`. Un seul interrupteur,
// dans lib/adressesDuNom.
const FORME = SOUS_DOMAINES_ACTIFS ? "sousDomaine" : "chemin"

// Suggestions basées sur le nom saisi
function getSuggestions(base: string): string[] {
  const clean = base.toLowerCase().replace(/[^a-z0-9]/g, "")
  if (!clean || clean.length < 2) return []
  return [
    clean,
    `${clean}pro`,
    `${clean}hq`,
    `${clean}studio`,
    `the${clean}`,
  ].filter(s => s.length >= 3 && s.length <= 30).slice(0, 4)
}

export default function SubdomainPanel({ currentUsername, onUpdated }: Props) {
  const [editing,   setEditing]   = useState(!currentUsername)
  const [input,     setInput]     = useState(currentUsername ?? "")
  const [status,    setStatus]    = useState<AvailStatus>("idle")
  const [message,   setMessage]   = useState("")
  const [saving,    setSaving]    = useState(false)
  const [deleting,  setDeleting]  = useState(false)
  const confirm = useConfirm()
  const [copied,    setCopied]    = useState(false)
  const [error,     setError]     = useState("")
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  // Ce que ce nom ouvre VRAIMENT. Avant ce lot, l'ecran fabriquait
  // `${input}.qrowg.com` lui-meme, l'affichait, le rendait cliquable et
  // copiable — et cette adresse n'a jamais repondu (NXDOMAIN, releve du
  // 30 novembre). Ici, un nom sans adresse vivante ne donne aucun lien.
  const adresses   = adressesDuNom(currentUsername)
  const principale = adresses[0] ?? null

  // Vérification disponibilité avec debounce 500ms
  const checkAvailability = useCallback(async (value: string) => {
    const clean = value.toLowerCase().trim()
    if (!clean || clean.length < 3) {
      setStatus(clean.length > 0 ? "invalid" : "idle")
      setMessage(clean.length > 0 ? "Minimum 3 caractères" : "")
      return
    }

    setStatus("checking")
    setMessage("")

    // Un refus n'a pas de `available` ni de `isOwn` : la branche finale disait
    // « Cette adresse n'est pas disponible » à qui n'avait rien demandé de tel.
    // Une vérification qui échoue n'est pas un refus d'adresse (lot v129).
    const { valeur: d, refus } = await lireDe<{ available?: boolean; isOwn?: boolean; reason?: unknown }>(
      `/api/subdomain?username=${encodeURIComponent(clean)}`, "Impossible de vérifier la disponibilité.")
    if (refus || !d) { setStatus("invalid"); setMessage(refus ?? "Impossible de vérifier la disponibilité."); return }

    if (d.available) {
      setStatus("available")
      setMessage(`${adresseAffichee(FORME, clean)} est disponible.`)
    } else if (d.isOwn) {
      setStatus("own")
      setMessage("C'est votre sous-domaine actuel")
    } else {
      setStatus("taken")
      setMessage(estUnePhrase(d.reason) ? String(d.reason) : "Cette adresse n'est pas disponible.")
    }
  }, [])

  useEffect(() => {
    if (!editing) return
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => checkAvailability(input), 500)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [input, editing])

  async function save() {
    if (status !== "available") return
    setSaving(true)
    setError("")
    try {
      const res = await fetch("/api/subdomain", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ username: input.toLowerCase().trim() }),
      })
      const d = await res.json()
      if (d.error) { setError(messageDeRoute(res.status, d, "Ce sous-domaine n'a pas pu être enregistré.")); setSaving(false); return }
      setEditing(false)
      onUpdated?.(d.username)
    } catch {
      setError("Erreur lors de la réservation")
    }
    setSaving(false)
  }

  async function release() {
    if (!(await confirm({ title: "Libérer cette adresse ?", message: "Elle deviendra disponible pour d'autres utilisateurs.", confirmLabel: "Libérer", danger: true }))) return
    setDeleting(true)
    try {
      const res = await fetch("/api/subdomain", { method: "DELETE" })
      const d = await res.json().catch(() => ({}))
      if (!res.ok || d.error) { setStatus("invalid"); setMessage(messageDeRoute(res.status, d, "Le sous-domaine n'a pas pu être libéré.")); return }
      setInput("")
      setStatus("idle")
      setEditing(true)
      onUpdated?.(null)
    } catch { setStatus("invalid"); setMessage("Connexion impossible. Réessayez.") }
    finally { setDeleting(false) }
  }

  function copySubdomain() {
    if (!principale) return
    navigator.clipboard.writeText(principale.url).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const suggestions = getSuggestions(input)

  // ── Indicateur disponibilité ──────────────────────────────────────────────
  const statusIndicator = () => {
    if (status === "checking") return <Loader size={14} color={MUTED} style={{ animation:"mo-spin 0.7s linear infinite" }}/>
    if (status === "available") return <CheckCircle size={14} color="var(--success)"/>
    if (status === "own")       return <CheckCircle size={14} color={G}/>
    if (status === "taken" || status === "invalid") return <X size={14} color="var(--danger)"/>
    return null
  }

  const msgColor = () => {
    if (status === "available") return "var(--success)"
    if (status === "own")       return G
    if (status === "taken" || status === "invalid") return "var(--danger)"
    return MUTED
  }

  return (
    <div style={{ background:"var(--surface)", border:"1px solid var(--line-strong)", borderRadius:14, padding:24, fontFamily:"DM Sans, sans-serif" }}>

      {/* Header */}
      <div style={{ display:"flex", alignItems:"flex-start", gap:10, marginBottom:20 }}>
        <Globe size={16} color="var(--muted)" style={{ marginTop:2, flexShrink:0 }}/>
        <div>
          <h3 style={{ color:"var(--ink)", fontSize:15, fontWeight:700, margin:"0 0 3px" }}>
            {SOUS_DOMAINES_ACTIFS ? "Sous-domaine personnalisé" : "Votre adresse publique"}
          </h3>
          <p style={{ color:MUTED, fontSize:12, margin:0 }}>
            Votre adresse unique sur QRowg — <strong style={{ color:"var(--ink)" }}>{adresseAffichee(FORME, "vous")}</strong>
          </p>
        </div>
      </div>

      {/* Domaine actuel (si configuré + pas en édition) */}
      {currentUsername && principale && !editing ? (
        <div>
          {/* Carte sous-domaine actif */}
          <div style={{ background:"rgba(57,255,143,0.06)", border:"1px solid rgba(57,255,143,0.2)", borderRadius:12, padding:"16px 18px", marginBottom:16 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:36, height:36, background:"rgba(57,255,143,0.1)", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <CheckCircle size={18} color="var(--success)"/>
                </div>
                <div>
                  <p style={{ color:"var(--ink)", fontSize:14, fontWeight:700, margin:"0 0 2px" }}>
                    {principale.affichee}
                  </p>
                  <p style={{ color:MUTED, fontSize:11, margin:0 }}>Adresse active</p>
                </div>
              </div>
              <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                <a href={principale.url} target="_blank" rel="noopener noreferrer" aria-label="Ouvrir votre adresse"
                  style={{ width:30, height:30, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:MUTED, textDecoration:"none" }}>
                  <ExternalLink size={13}/>
                </a>
                <button type="button" onClick={copySubdomain}
                  style={{ width:30, height:30, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:copied?"var(--success)":MUTED, cursor:"pointer" }}>
                  {copied ? <Check size={13}/> : <Copy size={13}/>}
                </button>
                <button type="button" aria-label="Modifier l'adresse" onClick={() => { setInput(currentUsername); setEditing(true) }}
                  style={{ width:30, height:30, background: "var(--surface-2)", border:"1px solid var(--line-strong)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color: "var(--muted)", cursor:"pointer" }}>
                  <Pencil size={13}/>
                </button>
                <button type="button" onClick={release} disabled={deleting}
                  style={{ width:30, height:30, background:"rgba(255,100,100,0.08)", border:"1px solid rgba(255,100,100,0.15)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:"var(--danger)", cursor:deleting?"wait":"pointer", opacity:deleting?0.6:1 }}>
                  {deleting ? <Loader size={13} style={{ animation:"mo-spin 0.7s linear infinite" }}/> : <Trash2 size={13}/>}
                </button>
              </div>
            </div>
          </div>

          {/* URL complète copiable */}
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 14px", background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:9 }}>
            <span style={{ color:MUTED, fontSize:11 }}>Adresse :</span>
            <code style={{ color:"var(--ink)", fontSize:12, flex:1 }}>{principale.url}</code>
            <button type="button" onClick={copySubdomain} aria-label={copied ? "Adresse copiée" : "Copier l'adresse"}
              style={{ background:"none", border:"none", color:copied?"var(--success)":MUTED, cursor:"pointer", display:"flex" }}>
              {copied ? <Check size={12}/> : <Copy size={12}/>}
            </button>
          </div>

          {/* Les autres formes qui répondent. Il n'y en a qu'une aujourd'hui :
              cette liste n'apparaît que le jour où le joker DNS existe. */}
          {adresses.slice(1).map(a => (
            <p key={a.forme} style={{ color:MUTED, fontSize:11, margin:"8px 0 0" }}>
              Aussi joignable à <code style={{ color:"var(--ink)" }}>{a.url}</code>
            </p>
          ))}
        </div>

      ) : (
        /* Formulaire réservation / modification */
        <div>
          {/* Champ de saisie */}
          <div style={{ marginBottom:12 }}>
            <label style={{ color:MUTED, fontSize:11, fontWeight:600, display:"block", marginBottom:6 }}>
              Choisissez votre adresse
            </label>
            <div style={{ display:"flex", alignItems:"center", gap:0, background:"var(--surface)", border:`1px solid ${status==="available"?"rgba(57,255,143,0.4)":status==="taken"||status==="invalid"?"rgba(255,107,107,0.3)":"color-mix(in srgb, var(--accent) 20%, transparent)"}`, borderRadius:10, overflow:"hidden", transition:"border-color 0.15s" }}>
              {/* Préfixe */}
              <div style={{ display:"flex", alignItems:"center", padding:"10px 12px", borderRight:"1px solid rgba(255,255,255,0.06)", flexShrink:0 }}>
                <Globe size={13} color={MUTED} style={{ marginRight:4 }}/>
                <span style={{ color:MUTED, fontSize:12, whiteSpace:"nowrap" }}>https://{SOUS_DOMAINES_ACTIFS ? "" : `${APP}/@`}</span>
              </div>
              {/* Input */}
              <input
                value={input}
                onChange={e => setInput(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
                placeholder="votre-nom"
                maxLength={limite("sousDomaine")}
                autoFocus
                style={{ flex:1, background:"transparent", border:"none", color:"var(--ink)", padding:"10px 10px", fontSize:13, fontWeight:600, outline:"none", minWidth:0 }}
              />
              {/* Suffixe — seulement quand l'adresse en a un */}
              {SOUS_DOMAINES_ACTIFS && (
                <div style={{ padding:"10px 12px", borderLeft:"1px solid rgba(255,255,255,0.06)", flexShrink:0 }}>
                  <span style={{ color:MUTED, fontSize:12, whiteSpace:"nowrap" }}>.{APP}</span>
                </div>
              )}
              {/* Indicateur */}
              <div style={{ padding:"10px 12px", flexShrink:0 }}>
                {statusIndicator()}
              </div>
            </div>
            {/* Message disponibilité */}
            {message && (
              <p {...propsAnnonce("info")} style={{ color:msgColor(), fontSize:11, margin:"5px 0 0", display:"flex", alignItems:"center", gap:4 }}>
                {status==="available" && <CheckCircle size={11}/>}
                {(status==="taken"||status==="invalid") && <AlertCircle size={11}/>}
                {message}
              </p>
            )}
          </div>

          {/* Suggestions */}
          {status === "taken" && suggestions.length > 0 && (
            <div style={{ marginBottom:12 }}>
              <p style={{ color:MUTED, fontSize:11, fontWeight:600, margin:"0 0 6px" }}>Suggestions disponibles :</p>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                {suggestions.map(s => (
                  <Button key={s} type="button" onClick={() => setInput(s)} size="sm">{adresseAffichee(FORME, s)}</Button>
                ))}
              </div>
            </div>
          )}

          {/* Règles de format */}
          <div style={{ marginBottom:16, padding:"10px 12px", background:"rgba(255,255,255,0.02)", borderRadius:8 }}>
            <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
              {[
                { ok: input.length >= 3 && input.length <= 30, label: "3–30 caractères" },
                { ok: /^[a-z0-9_-]*$/.test(input), label: "a–z, 0–9, - et _" },
                { ok: !input.startsWith("-") && !input.endsWith("-"), label: "Commence/finit par alphanumérique" },
              ].map((rule, i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:5 }}>
                  {rule.ok && input.length > 0
                    ? <CheckCircle size={11} color="var(--success)"/>
                    : <div style={{ width:11, height:11, borderRadius:"50%", border:`1.5px solid ${MUTED}` }}/>
                  }
                  <span style={{ color: rule.ok && input.length > 0 ? "var(--success)" : MUTED, fontSize:11.5 }}>{rule.label}</span>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div {...propsAnnonce("erreur")} style={{ display:"flex", alignItems:"center", gap:7, padding:"9px 12px", background:"rgba(255,107,107,0.08)", border:"1px solid rgba(255,107,107,0.2)", borderRadius:8, marginBottom:12 }}>
              <AlertCircle size={13} color="var(--danger)"/>
              <span style={{ color:"var(--danger)", fontSize:12 }}>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div style={{ display:"flex", gap:8 }}>
            {currentUsername && (
              <Button type="button" onClick={() => { setEditing(false); setInput(currentUsername); setStatus("idle") }} variant="ghost" size="sm">Annuler</Button>
            )}
            <button type="button" onClick={save}
              disabled={status !== "available" || saving}
              className="da-btn-primary da-btn-primary--sm" style={{ flex:1 }}>
              {saving
                ? <><Loader size={13} style={{ animation:"mo-spin 0.7s linear infinite" }}/> Réservation…</>
                : <><Check size={13}/> {currentUsername ? "Modifier mon adresse" : "Réserver cette adresse"}</>
              }
            </button>
          </div>

          {/* Info SEO */}
          {/* « Indexable par Google » était faux deux fois : l'adresse ne
              répondait pas, et une redirection n'est de toute façon pas
              indexée — c'est la page d'arrivée qui l'est. On ne garde que ce
              qui se vérifie. */}
          <p style={{ color:MUTED, fontSize:11, margin:"12px 0 0", lineHeight:1.5 }}>
            Une adresse courte à partager, qui mène toujours à votre page la plus visitée.
          </p>
        </div>
      )}

      <style>{``}</style>
    </div>
  )
}
