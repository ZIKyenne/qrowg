"use client"

import { PLANS, minPlanFor, canDynDomaine } from "@/lib/plans"
import { urlDOffre } from "@/lib/intentionDOffre"
import { Reglage } from "@/components/ui/Reglage"
import { PageHeader } from "@/components/ui/PageHeader"
import { messageDeRoute } from "@/lib/messageDeRoute"
import { VERCEL_CNAME, VERCEL_IPS } from "@/lib/verificationDns"
import { useState, useEffect } from "react"
import { useConfirm } from "@/components/ui/Confirm"
import DnsChecker from "./DnsChecker"
import MultiBrandDomainsPanel, { peutAjouterUnDomaine } from "./MultiBrandDomainsPanel"
import DomainRoutesPanel from "./DomainRoutesPanel"
import { Button } from "@/components/ui/Button"
import { useToast } from "@/components/Toast"
import { dateLisible } from "@/lib/jourDuCommerce"
import { lireDe, listeDe } from "@/lib/lectureQuiSeSait"
import { LectureRatee } from "@/components/ui/LectureRatee"
import {
  Globe, Plus, Trash2, CheckCircle, Clock, AlertCircle,
  Copy, ExternalLink, Loader, ChevronDown, ChevronUp, X, RefreshCw, Star } from "lucide-react"
import { propsAnnonce } from "@/lib/annonceAuLecteur"
import { largeurDuContenu } from "@/lib/largeurDesEcrans"

// ── Types ─────────────────────────────────────────────────────────────────────
type DomainRecord = {
  id:            string
  domain:        string
  page_id:       string
  txt_record:    string
  is_primary:    boolean
  verified:      boolean
  verified_at:   string | null
  vercel_status: string
  vercel_error:  string | null
  created_at:    string
  pages:         { title: string; slug: string } | null
}

interface Props {
  pages: { id: string; title: string; slug: string; status: string }[]
  plan:  string
  /** Amorçage (bancs d'essai, tests) : la liste est fournie, aucun appel réseau au montage. */
  initialDomains?: DomainRecord[]
}

// ── Config ────────────────────────────────────────────────────────────────────
// Audit du 14 novembre 2026 (E) : liste écrite à la main et libellés « Pro &
// Business » / « Passer au Pro » d'une grille retirée. Le droit et le nom du
// palier viennent désormais de lib/plans — le même contrôle que /api/domains.
const PALIER_DOMAINE = minPlanFor("dynDomaineMarque")

const STATUS_CFG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: "En attente",   color: "var(--warning)", icon: <Clock size={13}/> },
  active:  { label: "Actif",        color: "var(--success)", icon: <CheckCircle size={13}/> },
  verified:{ label: "Vérifié",      color: "var(--success)", icon: <CheckCircle size={13}/> },
  error:   { label: "Erreur",       color: "var(--danger)", icon: <AlertCircle size={13}/> },
}

const G     = "var(--accent)"
const MUTED = "var(--muted)"

export default function DomainsPage({ pages, plan, initialDomains }: Props) {
  const toast = useToast()
  const confirm = useConfirm()
  const [domains,    setDomains]    = useState<DomainRecord[]>(initialDomains ?? [])
  const [loading,    setLoading]    = useState(!initialDomains)
  const [showForm,   setShowForm]   = useState(false)
  const [expanded,   setExpanded]   = useState<string | null>(null)
  const [copied,     setCopied]     = useState<string | null>(null)
  const [verifying,  setVerifying]  = useState<string | null>(null)
  const [deleting,   setDeleting]   = useState<string | null>(null)
  const [saving,     setSaving]     = useState(false)
  const [error,      setError]      = useState("")
  const [showChecker, setShowChecker] = useState<string | null>(null)

  const [fDomain,  setFDomain]  = useState("")
  const [fPageId,  setFPageId]  = useState(pages[0]?.id ?? "")

  const isPaid = canDynDomaine(plan)

  // Une réponse en erreur n'est pas « aucun domaine » (v55). Le geste écrit ici
  // est devenu celui de tout le produit : `lireDe` le porte, les treize autres
  // lectures le prennent, et il n'en existe plus qu'un (lot v129).
  const [erreurChargement, setErreurChargement] = useState<string | null>(null)
  const charger = async () => {
    setLoading(true); setErreurChargement(null)
    const { valeur, refus } = await lireDe("/api/domains", "Vos domaines n'ont pas pu être chargés.")
    if (refus) setErreurChargement(refus)
    else setDomains(listeDe<DomainRecord>(valeur, "domains"))
    setLoading(false)
  }
  useEffect(() => { if (!initialDomains) void charger() }, [])

  async function addDomain() {
    if (!fDomain || !fPageId) return
    setSaving(true); setError("")
    try {
      const res = await fetch("/api/domains", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ domain: fDomain, page_id: fPageId }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok || d.error || !d.domain) { setError(messageDeRoute(res.status, d, "Le domaine n'a pas pu être ajouté.")); return }
      setDomains(prev => [d.domain, ...prev])
      setExpanded(d.domain.id)
      setShowForm(false)
      setFDomain("")
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.")
    } finally {
      setSaving(false)
    }
  }

  async function verifyDomain(rec: DomainRecord) {
    setVerifying(rec.id)
    try {
      const res = await fetch("/api/domains", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ action: "verify", domain: rec.domain, page_id: rec.page_id }),
      })
      const d = await res.json().catch(() => ({}))
      if (d.verified) {
        setDomains(prev => prev.map(r =>
          r.id === rec.id ? { ...r, verified: true, vercel_status: d.vercel_ok ? "active" : "error", vercel_error: d.vercel_error } : r
        ))
        if (d.vercel_ok) toast.success(`${rec.domain} est actif.`)
        else toast.error("Les lignes DNS sont bonnes, mais l'activation du domaine a échoué. Réessayez dans quelques minutes.")
      } else {
        toast.error(messageDeRoute(res.status, d, "Le DNS ne pointe pas encore vers QRowg. Réessayez dans quelques minutes."))
      }
    } catch {
      toast.error("Connexion impossible. Réessayez.")
    } finally {
      setVerifying(null)
    }
  }

  // Les mises à jour ne sont appliquées à l'écran QU'APRÈS la réponse du serveur :
  // un domaine « supprimé » qui réapparaît au rechargement est pire qu'une erreur.
  async function setPrimaryDomain(domain: string) {
    try {
      const res = await fetch("/api/domains", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ action: "set_primary", domain }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok || d.error) { toast.error(messageDeRoute(res.status, d, "Le domaine principal n'a pas pu être changé.")); return }
      setDomains(prev => prev.map(d => ({ ...d, is_primary: d.domain === domain })))
      toast.success(`${domain} est maintenant le domaine principal.`)
    } catch {
      toast.error("Connexion impossible. Vérifiez votre réseau et réessayez.")
    }
  }

  async function deleteDomain(id: string) {
    const rec = domains.find(d => d.id === id)
    if (!(await confirm({ title: "Supprimer ce domaine ?", message: `${rec?.domain ?? "Ce domaine"} cessera immédiatement de mener à votre page. Vous pourrez le rajouter plus tard, mais il faudra refaire la vérification DNS.`, confirmLabel: "Supprimer", danger: true }))) return
    setDeleting(id)
    try {
      const res = await fetch("/api/domains", {
        method:  "DELETE",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ id }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok || d.error) { toast.error(messageDeRoute(res.status, d, "Le domaine n'a pas pu être supprimé.")); return }
      setDomains(prev => prev.filter(d => d.id !== id))
    } catch {
      toast.error("Connexion impossible. Vérifiez votre réseau et réessayez.")
    } finally {
      setDeleting(null)
    }
  }

  function copyText(text: string, key: string) {
    navigator.clipboard.writeText(text).catch(() => {})
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  function formatDate(iso: string) {
    // « 1er déc. », pas « 1 déc. » (v895).
    return dateLisible(iso, { day: "numeric", month: "short", year: "numeric" }).replace(/^1 /, "1er ")
  }

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", padding:"var(--qd-gouttiere) var(--qd-gouttiere) 80px", fontFamily: "inherit" }}>
      <div style={{ maxWidth: largeurDuContenu("liste"), marginRight:"auto" }}>

        {/* Header */}
        <PageHeader title="Domaines" gap={28} sub="Affichez vos pages sur votre propre adresse, par exemple carte.monrestaurant.fr."
          actions={
            /* v1396 : l'action principale dans l'en-tête, comme Redirections ou Mes pages ; absente
               tant que la liste est vide (l'écran vide porte le même bouton) ou au plafond. */
            isPaid && domains.length > 0 && peutAjouterUnDomaine(plan, domains.length)
              ? <button type="button" onClick={() => setShowForm(true)} className="da-btn-primary da-btn-primary--sm"><Plus className="da-ic da-ic-plus" size={15}/> Ajouter un domaine</button>
              : undefined
          } />

        {!isPaid ? (
          /* Paywall */
          <div style={{ textAlign:"center", padding:"48px 20px", background:"var(--surface)", border:"1px dashed rgba(255,255,255,0.1)", borderRadius:14 }}>
            <Globe size={40} color={MUTED} style={{ marginBottom:14 }}/>
            <p style={{ color:"var(--ink)", fontSize:15, fontWeight:600, margin:"0 0 6px" }}>Domaines personnalisés : formule {PLANS[PALIER_DOMAINE].label}</p>
            <p style={{ color:MUTED, fontSize:13, margin:"0 0 24px", lineHeight:1.6 }}>
              Par exemple carte.monrestaurant.fr, relié directement à votre page.
            </p>
            <span className="da-halo-wrap">
              <a href={urlDOffre(PALIER_DOMAINE, false)} className="da-btn-primary da-btn-primary--sm"><span>Passer à la formule {PLANS[PALIER_DOMAINE].label}</span></a>
            </span>
          </div>
        ) : (
          <div>
            {/* ── Vue multi-brand ──────────────────────────────────────────── */}
            <div style={{ marginBottom: 20 }}>
              <MultiBrandDomainsPanel
                vueCompacte
                boutonDansLEnTete
                domains={domains}
                pages={pages}
                plan={plan}
                onSetPrimary={setPrimaryDomain}
                onDelete={async (id) => { await deleteDomain(id) }}
                onAddClick={() => setShowForm(true)}
              />
            </div>

            {/* Formulaire ajout */}
            {showForm && (
              <div style={{ background:"var(--surface)", border:"1px solid var(--line-strong)", borderRadius:14, padding:22, marginBottom:20 }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18 }}>
                  <p style={{ color:"var(--ink)", fontSize:14, fontWeight:700, margin:0, display:"flex", alignItems:"center", gap:8 }}>
                    Nouveau domaine
                  </p>
                  <button aria-label="Fermer le formulaire" type="button" onClick={() => { setShowForm(false); setError("") }}
                    style={{ background:"none", border:"none", color:MUTED, cursor:"pointer" }}>
                    <X size={16}/>
                  </button>
                </div>

                <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                  <div>
                    <Reglage nom="Nom de domaine" style={{ color:MUTED, fontSize:11, fontWeight:600, display:"block", marginBottom:6 }}>{id => <input id={id}
                      value={fDomain}
                      onChange={e => setFDomain(e.target.value)}
                      placeholder="mondomaine.fr"
                      style={{ width:"100%", background:"var(--surface)", border:"1px solid var(--line-strong)", borderRadius:9, color:"var(--ink)", padding:"10px 14px", fontSize:13, outline:"none", boxSizing:"border-box" }}
                    />}</Reglage>
                    <p style={{ color:MUTED, fontSize:11, margin:"5px 0 0" }}>
                      Sans www. ni https://, par exemple mondomaine.fr
                    </p>
                  </div>

                  <div>
                    <Reglage nom="Page associée" style={{ color:MUTED, fontSize:11, fontWeight:600, display:"block", marginBottom:6 }}>{id => <select id={id} aria-label="Page à rattacher au domaine" value={fPageId} onChange={e => setFPageId(e.target.value)}
                      className="ui-select" style={{ width:"100%" }}>
                      {pages.map(p => <option key={p.id} value={p.id}>{p.title} (/{p.slug})</option>)}
                    </select>}</Reglage>
                  </div>

                  {error && (
                    <p {...propsAnnonce("erreur")} style={{ color:"var(--danger)", fontSize:12, margin:0, display:"flex", alignItems:"center", gap:6 }}>
                      <AlertCircle size={13}/> {error}
                    </p>
                  )}

                  <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
                    <button type="button" onClick={() => { setShowForm(false); setError("") }} className="da-btn-neutral da-btn-neutral--sm">Annuler</button>
                    <button type="button" onClick={addDomain} disabled={saving || !fDomain} className="da-btn-primary da-btn-primary--sm">
                      {saving ? <span aria-hidden style={{ width:13, height:13, border:"2px solid currentColor", borderTopColor:"transparent", borderRadius:"50%", animation:"mo-spin .8s linear infinite" }}/> : <Globe size={13} />}<span>Ajouter</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Liste domaines */}
            {loading ? (
              <div style={{ textAlign:"center", padding:"48px", color:MUTED }}>
                <Loader size={22} color={MUTED} style={{ animation:"mo-spin 0.8s linear infinite" }}/>
              </div>
            ) : erreurChargement ? (
              <LectureRatee message={erreurChargement} reessayer={() => { void charger() }} />
            ) : domains.length === 0 ? (
              <div style={{ textAlign:"center", padding:"30px 20px", background:"var(--surface)", border:"1px dashed rgba(255,255,255,0.1)", borderRadius:14 }}>
                <Globe size={30} color={MUTED} style={{ marginBottom:10 }}/>
                <p style={{ color:"var(--ink)", fontSize:14.5, fontWeight:700, margin:"0 0 6px" }}>Utilisez votre propre nom de domaine</p>
                <p style={{ color:MUTED, fontSize: 13, margin:"0 auto 14px", lineHeight:1.55, maxWidth:330 }}>
                  Remplacez l'adresse <span style={{ color:"var(--ink)" }}>qrowg.com</span> par la vôtre. Vos clients ne voient que votre marque.
                </p>
                {/* Exemple concret */}
                <div style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"7px 14px", background:"var(--surface-2)", border:"1px solid var(--line-strong)", borderRadius:9, marginBottom:18 }}>
                  <span style={{ width:6, height:6, borderRadius:"50%", background:"var(--success)", flexShrink:0 }}/>
                  <span style={{ color:"var(--ink)", fontSize:13, fontWeight:600 }}>votreentreprise.fr</span>
                </div>
                <span className="da-halo-wrap">
                  <button type="button" onClick={() => setShowForm(true)} className="da-btn-primary da-btn-primary--sm"><Plus className="da-ic da-ic-plus" size={14} /> <span>Ajouter mon domaine</span></button>
                </span>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {domains.map(rec => {
                  // Un domaine vérifié se dit « Vérifié », quel que soit le mot brut de l'hébergeur.
                  const statusCfg = rec.verified ? STATUS_CFG.verified : (STATUS_CFG[rec.vercel_status] ?? STATUS_CFG.pending)
                  const isOpen    = expanded === rec.id
                  const isBusy    = verifying === rec.id || deleting === rec.id

                  return (
                    <div key={rec.id} style={{ background:"var(--surface)", border:"1px solid var(--line)", borderRadius:14, overflow:"hidden" }}>

                      {/* Ligne principale */}
                      <div className="ligne-actions" style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 18px" }}>
                        <div style={{ width:36, height:36, background:"rgba(255,255,255,0.04)", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                          <Globe size={16} color={rec.verified?"var(--ink)":MUTED}/>
                        </div>
                        <div className="ligne-actions__texte" style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:2, flexWrap:"wrap" }}>
                            <span style={{ color:"var(--ink)", fontSize:14, fontWeight:700 }}>{rec.domain}</span>
                            <span style={{ display:"flex", alignItems:"center", gap:4, background:`color-mix(in srgb, ${statusCfg.color} 8%, transparent)`, border:`1px solid color-mix(in srgb, ${statusCfg.color} 19%, transparent)`, borderRadius:6, padding:"2px 8px", fontSize:11.5, color:statusCfg.color, fontWeight:600 }}>
                              {statusCfg.icon}{statusCfg.label}
                            </span>
                            {rec.is_primary && <span style={{ display:"flex", alignItems:"center", gap:4, background:"var(--surface-2)", border:"1px solid var(--line-strong)", borderRadius:6, padding:"2px 8px", fontSize:12, color:"var(--ink)", fontWeight:600 }}>Principal</span>}
                          </div>
                          <p style={{ color:MUTED, fontSize:11, margin:0 }}>
                            Page : {rec.pages?.title ?? pages.find(p => p.id === rec.page_id)?.title ?? "Page non liée"} · Ajouté le {formatDate(rec.created_at)}
                          </p>
                        </div>
                        <div className="ligne-actions__actions" style={{ display:"flex", gap:6, alignItems:"center", flexShrink:0 }}>
                          {rec.verified && (
                            <a href={`https://${rec.domain}`} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir ${rec.domain} (nouvel onglet)`} className="cible-doigt-carre"
                              style={{ width:40, height:40, background:"rgba(255,255,255,0.04)", border:"1px solid var(--line)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:MUTED, textDecoration:"none" }}>
                              <ExternalLink size={13}/>
                            </a>
                          )}
                          {plan?.toLowerCase() === "business" && rec.verified && !rec.is_primary && (
                            <button type="button" onClick={() => setPrimaryDomain(rec.domain)} className="da-btn-neutral da-btn-neutral--sm" style={{ fontSize:12 }}><Star size={12}/> <span>Définir principal</span></button>
                          )}
                          {!rec.verified && (
                            <button type="button" className="da-btn-neutral da-btn-neutral--sm cible-doigt" aria-expanded={showChecker === rec.id} onClick={() => { const ouvre = showChecker !== rec.id; setShowChecker(ouvre ? rec.id : null); if (ouvre) setExpanded(rec.id) }}
                              style={{ fontSize:12 }}>
                              <RefreshCw size={12}/>
                              {showChecker === rec.id ? "Fermer" : "Vérifier le branchement"}
                            </button>
                          )}
                          <button type="button" onClick={() => deleteDomain(rec.id)} disabled={isBusy} aria-label={`Supprimer ${rec.domain}`} className="cible-doigt-carre"
                            style={{ width:40, height:40, background:"rgba(255,255,255,0.04)", border:"1px solid var(--line)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:MUTED /* le rouge vit dans la confirmation */, cursor:isBusy?"wait":"pointer", opacity:isBusy?0.5:1 }}>
                            {deleting===rec.id ? <Loader size={12} style={{ animation:"mo-spin 0.8s linear infinite" }}/> : <Trash2 size={13}/>}
                          </button>
                          <button type="button" onClick={() => setExpanded(isOpen ? null : rec.id)} aria-label={isOpen ? "Replier" : "Voir les instructions DNS"} aria-expanded={isOpen} className="cible-doigt-carre"
                            style={{ width:40, height:40, background:"rgba(255,255,255,0.04)", border:"1px solid var(--line)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:MUTED, cursor:"pointer" }}>
                            {isOpen ? <ChevronUp size={13}/> : <ChevronDown size={13}/>}
                          </button>
                        </div>
                      </div>

                      {/* Instructions DNS (accordéon) */}
                      {isOpen && (
                        <div style={{ borderTop:"1px solid var(--line)", padding:"18px 18px 20px", background:"rgba(255,255,255,0.01)" }}>
                          {showChecker === rec.id && !rec.verified && (
                        <DnsChecker
                          domain={rec.domain}
                          onVerified={() => {
                            // Mesuré le 4 septembre : on marquait « actif » côté
                            // client sans jamais enregistrer le domaine sur Vercel.
                            // verifyDomain fait les deux (persistance + addToVercel)
                            // et rapporte l'état réel renvoyé par le serveur.
                            setShowChecker(null)
                            void verifyDomain(rec)
                          }}
                        />
                      )}
                      {!rec.verified ? (
                            <div>
                              <p style={{ color:"var(--ink)", fontSize:13, fontWeight:600, margin:"0 0 14px" }}>
                                Instructions de configuration DNS
                              </p>

                              {/* Étape 1: TXT */}
                              <div style={{ marginBottom:16 }}>
                                <p style={{ color:MUTED, fontSize: 13, fontWeight:700, margin:"0 0 8px" }}>
                                  Étape 1 — Vérification : Enregistrement TXT
                                </p>
                                <div style={{ background:"var(--bg)", border:"1px solid var(--line)", borderRadius:8, padding:"12px 14px" }}>
                                  <div style={{ display:"grid", gridTemplateColumns:"60px 1fr 80px 1fr", gap:8, marginBottom:8 }}>
                                    {["Type","Nom","TTL","Valeur"].map((h,i) => (
                                      <span key={i} style={{ color:MUTED, fontSize: 13, fontWeight:700 }}>{h}</span>
                                    ))}
                                  </div>
                                  <div style={{ display:"grid", gridTemplateColumns:"60px 1fr 80px 1fr", gap:8, alignItems:"center" }}>
                                    <span style={{ color:"var(--ink)", fontSize:12, fontWeight:700 }}>TXT</span>
                                    <span style={{ color:"var(--ink)", fontSize:12 }}>@</span>
                                    <span style={{ color:"var(--ink)", fontSize:12 }}>3600</span>
                                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                                      <code style={{ color:"var(--success)", fontSize:11, background:"color-mix(in srgb, var(--success) 8%, transparent)", padding:"3px 7px", borderRadius:5, wordBreak:"break-all" }}>
                                        qrowg-verify={rec.txt_record}
                                      </code>
                                      <button type="button" onClick={() => copyText(`qrowg-verify=${rec.txt_record}`, `txt-${rec.id}`)}
                                        style={{ flexShrink:0, background:"none", border:"none", color:copied===`txt-${rec.id}`?"var(--success)":MUTED, cursor:"pointer", padding:2 }}>
                                        {copied===`txt-${rec.id}` ? <CheckCircle size={13}/> : <Copy size={13}/>}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Étape 2: CNAME/A */}
                              <div style={{ marginBottom:16 }}>
                                <p style={{ color:MUTED, fontSize: 13, fontWeight:700, margin:"0 0 8px" }}>
                                  Étape 2 — Pointage : Enregistrement CNAME
                                </p>
                                <div style={{ background:"var(--bg)", border:"1px solid var(--line)", borderRadius:8, padding:"12px 14px" }}>
                                  <div style={{ display:"grid", gridTemplateColumns:"60px 1fr 80px 1fr", gap:8, marginBottom:8 }}>
                                    {["Type","Nom","TTL","Valeur"].map((h,i) => (
                                      <span key={i} style={{ color:MUTED, fontSize: 13, fontWeight:700 }}>{h}</span>
                                    ))}
                                  </div>
                                  <div style={{ display:"grid", gridTemplateColumns:"60px 1fr 80px 1fr", gap:8, alignItems:"center" }}>
                                    <span style={{ color:"var(--ink)", fontSize:12, fontWeight:700 }}>CNAME</span>
                                    <span style={{ color:"var(--ink)", fontSize:12 }}>www</span>
                                    <span style={{ color:"var(--ink)", fontSize:12 }}>3600</span>
                                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                                      <code style={{ color: "var(--ink)", fontSize:11, background: "var(--surface-2)", padding:"3px 7px", borderRadius:5 }}>
                                        {VERCEL_CNAME}
                                      </code>
                                      <button type="button" onClick={() => copyText(VERCEL_CNAME, `cname-${rec.id}`)}
                                        style={{ background:"none", border:"none", color:copied===`cname-${rec.id}`?"var(--success)":MUTED, cursor:"pointer", padding:2 }}>
                                        {copied===`cname-${rec.id}` ? <CheckCircle size={13}/> : <Copy size={13}/>}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                                <p style={{ color:MUTED, fontSize:11, margin:"6px 0 0" }}>
                                  Pour un domaine racine (sans www), utilisez un enregistrement A pointant vers <strong style={{ color:"var(--ink)" }}>{VERCEL_IPS[0]}</strong>
                                </p>
                              </div>

                              <div style={{ background:"color-mix(in srgb, var(--warning) 8%, transparent)", border:"1px solid color-mix(in srgb, var(--warning) 20%, transparent)", borderRadius:9, padding:"10px 14px", display:"flex", gap:8 }}>
                                <Clock size={14} color="var(--warning)" style={{ flexShrink:0, marginTop:1 }}/>
                                <p style={{ color:"var(--warning)", fontSize:12, margin:0, lineHeight:1.5 }}>
                                  La mise en route prend de quelques minutes à 48 h. Cliquez sur « Vérifier le branchement » une fois les enregistrements ajoutés.
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                              <CheckCircle size={18} color="var(--success)"/>
                              <div>
                                <p style={{ color:"var(--success)", fontSize:13, fontWeight:700, margin:"0 0 2px" }}>Domaine actif</p>
                                <p style={{ color:MUTED, fontSize:12, margin:0 }}>
                                  Vérifié le {formatDate(rec.verified_at!)} · Accessible sur{" "}
                                  <a href={`https://${rec.domain}`} target="_blank" rel="noopener noreferrer" style={{ color:G }}>
                                    https://{rec.domain}
                                  </a>
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {/* ── Routing multi-pages ───────────────────────────────── */}
            {domains.some(d => d.verified) && (
              <div style={{ marginTop: 24 }}>
                <DomainRoutesPanel
                  verifiedDomains={domains.filter(d => d.verified)}
                  pages={pages}
                />
              </div>
            )}

            {/* Guide rapide */}
            <div style={{ marginTop:24, background:"var(--surface)", border:"1px solid var(--line)", borderRadius:12, padding:"16px 18px" }}>
              <p style={{ color:"var(--ink)", fontSize:12, fontWeight:700, margin:"0 0 10px" }}>Comment ça fonctionne ?</p>
              <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
                {[
                  ["1", "Ajoutez votre domaine et sélectionnez la page à associer"],
                  ["2", "Recopiez les lignes affichées dans l'espace client de votre fournisseur de nom de domaine (OVH, Gandi…), rubrique « Zone DNS »"],
                  ["3", "Revenez ici et choisissez « Vérifier le branchement » : la mise en route peut prendre jusqu'à 48 h chez certains hébergeurs"],
                  ["4", "Votre domaine ouvre alors votre page QRowg"],
                ].map(([step, text]) => (
                  <div key={step} style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                    <span style={{ background:"var(--surface-2)", color:"var(--muted)", fontSize:11.5, fontWeight:700, width:20, height:20, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{step}</span>
                    <span style={{ color:MUTED, fontSize:13, lineHeight:1.5 }}>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{``}</style>
    </div>
  )
}
