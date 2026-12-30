"use client"

import { getPlan, minPlanFor, PLANS } from "@/lib/plans"
import { ButtonLink } from "@/components/ui/Button"
import { useState, useEffect } from "react"
import { dateLisible } from "@/lib/jourDuCommerce"
import {
  Globe, Star, StarOff, Plus, Trash2,
  CheckCircle, AlertCircle, Clock, ExternalLink,
  ArrowUpRight, Loader, Shield
} from "lucide-react"

// ── Types ─────────────────────────────────────────────────────────────────────
type DomainRecord = {
  id:            string
  domain:        string
  page_id:       string
  is_primary:    boolean
  verified:      boolean
  vercel_status: string
  created_at:    string
  pages:         { title: string; slug: string } | null
}

interface Props {
  /** Vue compacte (v56) : entête (plan, compteur, ajout) et rappel du domaine principal,
      SANS cartes — la liste détaillée de l'écran parent les affiche déjà, avec le
      marqueur « Principal » et « Définir principal ». Fini le même domaine deux fois. */
  vueCompacte?: boolean
  /** v1396 : l'écran porte « Ajouter un domaine » dans son en-tête, comme les autres écrans. */
  boutonDansLEnTete?: boolean
  domains:    DomainRecord[]
  pages:      { id: string; title: string; slug: string }[]
  plan:       string
  onSetPrimary: (domain: string) => Promise<void>
  onDelete:     (id: string) => Promise<void>
  onAddClick:   () => void
}

const PLAN_LIMITS: Record<string, { max: number; label: string }> = {
  free:     { max: 0,  label: "Non disponible" },
  starter:  { max: 0,  label: "Non disponible" },
  pro:      { max: 1,  label: "1 domaine" },
  business: { max: -1, label: "domaines illimités" },
}

const G     = "var(--accent)"
const MUTED = "var(--muted)"

function StatusBadge({ status, verified }: { status: string; verified: boolean }) {
  if (!verified) return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, background:"color-mix(in srgb, var(--warning) 10%, transparent)", border:"1px solid color-mix(in srgb, var(--warning) 25%, transparent)", borderRadius:6, padding:"2px 8px", fontSize:11.5, color:"var(--warning)", fontWeight:600 }}>
      <Clock size={10}/> En attente
    </span>
  )
  if (status === "active") return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, background:"color-mix(in srgb, var(--success) 10%, transparent)", border:"1px solid color-mix(in srgb, var(--success) 25%, transparent)", borderRadius:6, padding:"2px 8px", fontSize:11.5, color:"var(--success)", fontWeight:600 }}>
      <CheckCircle size={10}/> Actif
    </span>
  )
  if (status === "error") return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, background:"color-mix(in srgb, var(--danger) 10%, transparent)", border:"1px solid color-mix(in srgb, var(--danger) 25%, transparent)", borderRadius:6, padding:"2px 8px", fontSize:11.5, color:"var(--danger)", fontWeight:600 }}>
      <AlertCircle size={10}/> Erreur
    </span>
  )
  if (status === "verified") return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, background:"color-mix(in srgb, var(--success) 10%, transparent)", border:"1px solid color-mix(in srgb, var(--success) 25%, transparent)", borderRadius:6, padding:"2px 8px", fontSize:11.5, color:"var(--success)" }}>
      <CheckCircle size={10}/> Vérifié
    </span>
  )
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:6, padding:"2px 8px", fontSize:11.5, color:MUTED, fontWeight:600 }}>
      <Clock size={10}/> {status}
    </span>
  )
}

/** Le plafond de la formule laisse-t-il ajouter un domaine ? (lu aussi par l'en-tête de l'écran) */
export function peutAjouterUnDomaine(plan: string, nombre: number): boolean {
  const info = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free
  return info.max === -1 || nombre < info.max
}

export default function MultiBrandDomainsPanel({ domains, pages, plan, onSetPrimary, onDelete, onAddClick, vueCompacte = false, boutonDansLEnTete = false }: Props) {
  const [settingPrimary, setSettingPrimary] = useState<string | null>(null)
  const [deleting,       setDeleting]       = useState<string | null>(null)

  const planInfo  = PLAN_LIMITS[plan?.toLowerCase()] ?? PLAN_LIMITS.free
  const isBusiness = plan?.toLowerCase() === "business"
  const primary   = domains.find(d => d.is_primary)
  const secondary = domains.filter(d => !d.is_primary)
  const canAdd    = planInfo.max === -1 || domains.length < planInfo.max
  const atLimit   = planInfo.max !== -1 && domains.length >= planInfo.max && planInfo.max > 0

  async function handleSetPrimary(domain: string) {
    setSettingPrimary(domain)
    await onSetPrimary(domain)
    setSettingPrimary(null)
  }

  async function handleDelete(id: string) {
    setDeleting(id)
    await onDelete(id)
    setDeleting(null)
  }

  function DomainCard({ rec, isPrimary, hasPrimary }: { rec: DomainRecord; isPrimary: boolean; hasPrimary: boolean }) {
    return (
      <div style={{ background: isPrimary ? "color-mix(in srgb, var(--accent) 6%, transparent)" : "rgba(255,255,255,0.02)", border: isPrimary ? "1px solid var(--line-strong)" : "1px solid var(--line)", borderRadius:12, padding:"14px 16px", transition:"all 0.15s" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>

          {/* Icône */}
          <div style={{ width:38, height:38, background: isPrimary ? "color-mix(in srgb, var(--accent) 12%, transparent)" : rec.verified ? "color-mix(in srgb, var(--success) 8%, transparent)" : "rgba(255,255,255,0.04)", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            {isPrimary ? <Star size={17} color="var(--ink)"/> : <Globe size={17} color={rec.verified ? "var(--success)" : MUTED}/>}
          </div>

          {/* Infos */}
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:3, flexWrap:"wrap" }}>
              <span style={{ color:"var(--ink)", fontSize:13, fontWeight:700 }}>{rec.domain}</span>
              {isPrimary && (
                <span style={{ background:"var(--surface-2)", border:"1px solid var(--line-strong)", borderRadius:6, padding:"2px 8px", fontSize: 13, color:"var(--ink)", fontWeight:600 }}>
                  Principal
                </span>
              )}
              {!isPrimary && rec.verified && hasPrimary && (
                <span style={{ background:"rgba(56,189,248,0.1)", border:"1px solid rgba(56,189,248,0.2)", borderRadius:6, padding:"2px 8px", fontSize:11.5, color:"var(--action)", fontWeight:600 }}>
                  Renvoie vers le principal
                </span>
              )}
              <StatusBadge status={rec.vercel_status} verified={rec.verified}/>
            </div>
            <p style={{ color:MUTED, fontSize:11, margin:0 }}>
              Page : {rec.pages?.title ?? pages.find(p => p.id === rec.page_id)?.title ?? "Page non liée"} · {dateLisible(rec.created_at, { day: "2-digit", month: "2-digit", year: "numeric" })}
            </p>
          </div>

          {/* Actions */}
          <div style={{ display:"flex", gap:6, alignItems:"center", flexShrink:0 }}>
            {rec.verified && (
              <a href={`https://${rec.domain}`} target="_blank" rel="noopener noreferrer"
                style={{ width:30, height:30, background:"rgba(255,255,255,0.04)", border:"1px solid var(--line)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:MUTED, textDecoration:"none" }}>
                <ExternalLink size={12}/>
              </a>
            )}

            {/* Définir comme principal (Business uniquement, si pas déjà principal) */}
            {isBusiness && !isPrimary && rec.verified && (
              <button type="button" onClick={() => handleSetPrimary(rec.domain)} disabled={settingPrimary === rec.domain}
                style={{ display:"flex", alignItems:"center", gap:5, padding:"5px 10px", background: "var(--surface-2)", border:"1px solid var(--line-strong)", borderRadius:8, color: "var(--ink)", fontSize:11, fontWeight:600, cursor:settingPrimary===rec.domain?"wait":"pointer", opacity:settingPrimary===rec.domain?0.6:1 }}>
                {settingPrimary === rec.domain ? <Loader size={11} style={{ animation:"mo-spin 0.8s linear infinite" }}/> : <Star size={11}/>}
                Définir principal
              </button>
            )}

            {/* Supprimer */}
            <button type="button" onClick={() => handleDelete(rec.id)} disabled={deleting === rec.id}
              style={{ width:30, height:30, background:"rgba(255,255,255,0.04)", border:"1px solid var(--line)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", color:"var(--danger)", cursor:deleting===rec.id?"wait":"pointer", opacity:deleting===rec.id?0.5:1 }}>
              {deleting === rec.id ? <Loader size={12} style={{ animation:"mo-spin 0.8s linear infinite" }}/> : <Trash2 size={12}/>}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ fontFamily: "inherit" }}>

      {/* Header plan + compteur — v1396 : une ligne de texte, plus une étiquette encadrée. */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16, flexWrap:"wrap", gap:10 }}>
        <p style={{ color:MUTED, fontSize:13, margin:0 }}>
          <span>Formule {getPlan(plan).label} · {planInfo.label}</span>
          {domains.length > 0 && <span> · {domains.length} domaine{domains.length !== 1 ? "s" : ""}{planInfo.max !== -1 && ` / ${planInfo.max}`}</span>}
        </p>

        {/* 30 déc. : absente tant que la liste est vide — l'écran vide porte déjà
            « Ajouter mon domaine » ; deux boutons pour le même geste se superposaient. */}
        {!boutonDansLEnTete && canAdd && domains.length > 0 && (
          <button type="button" onClick={onAddClick} className="da-btn-primary da-btn-primary--sm">
            <Plus className="da-ic da-ic-plus" size={13}/> Ajouter un domaine
          </button>
        )}
      </div>

      {/* Barre de progression (plan Pro uniquement) */}
      {planInfo.max !== -1 && planInfo.max > 0 && (
        <div style={{ marginBottom:16 }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
            <span style={{ color:MUTED, fontSize:11 }}>Utilisation</span>
            <span style={{ color: atLimit ? "var(--danger)" : G, fontSize:11, fontWeight:700 }}>
              {domains.length}/{planInfo.max}
            </span>
          </div>
          <div style={{ height:5, background:"rgba(255,255,255,0.06)", borderRadius:3, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${Math.min((domains.length/planInfo.max)*100, 100)}%`, background: atLimit ? "var(--danger)" : "var(--accent)", borderRadius:3, transition:"width 0.5s" }}/>
          </div>
          {atLimit && (
            <div style={{ marginTop:8, display:"flex", alignItems:"center", gap:7, padding:"8px 12px", background: "var(--surface-2)", border:"1px solid var(--line-strong)", borderRadius:8 }}>
              <span style={{ color:MUTED, fontSize:11 }}>
                Limite atteinte · <a href="/upgrade" style={{ color:G, textDecoration:"none", fontWeight:600 }}>Passer à la formule {PLANS.business.label} pour des domaines illimités</a>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Domaine principal — v1125 : en vue compacte, la liste juste dessous le marque
          déjà « Principal » ; la ligne « Domaine principal : … · et 1 autre » la répétait. */}
      {domains.length > 0 && !(vueCompacte && primary) && (
        <div style={{ marginBottom:16 }}>
          <p style={{ color:MUTED, fontSize: 13, fontWeight:700, margin:"0 0 8px" }}>
            Domaine principal
          </p>
          {primary ? (
            vueCompacte
              ? <p style={{ color:"var(--ink)", fontSize:13, margin:0, display:"flex", alignItems:"center", gap:7 }}>{primary.domain}{isBusiness && secondary.length > 0 && <span style={{ color:MUTED, fontSize:12 }}>· et {secondary.length} autre{secondary.length > 1 ? "s" : ""}</span>}</p>
              : <DomainCard rec={primary} isPrimary={true} hasPrimary={true}/>
          ) : (
            <div style={{ padding:"12px 14px", background:"rgba(255,255,255,0.02)", border:"1px dashed rgba(255,255,255,0.08)", borderRadius:10 }}>
              <p style={{ color:MUTED, fontSize:12, margin:0 }}>
                {isBusiness
                  ? "Aucun domaine principal pour l'instant : choisissez « Définir principal » sur un domaine vérifié."
                  : "Votre domaine vérifié sera le domaine principal"
                }
              </p>
            </div>
          )}
        </div>
      )}

      {/* Domaines secondaires (Business) */}
      {!vueCompacte && isBusiness && secondary.length > 0 && (
        <div style={{ marginBottom:16 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
            <p style={{ color:MUTED, fontSize: 13, fontWeight:700, margin:0 }}>
              Domaines secondaires ({secondary.length})
            </p>
            {primary && (
              <span style={{ color:"var(--muted)", fontSize:11.5 }}>Renvoient vers {primary.domain}</span>
            )}
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {secondary.map(rec => (
              <DomainCard key={rec.id} rec={rec} isPrimary={false} hasPrimary={!!primary}/>
            ))}
          </div>
        </div>
      )}

      {/* Domaines (plan Pro: liste simple) */}
      {!vueCompacte && !isBusiness && domains.length > 0 && !primary && (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {domains.map(rec => (
            <DomainCard key={rec.id} rec={rec} isPrimary={false} hasPrimary={!!primary}/>
          ))}
        </div>
      )}

      {/* État vide : porté par l'écran parent (un seul, avec l'exemple et le bouton) — plus de doublon ici. */}

      {/* CTA upgrade pour Business si plan Pro limité */}
      {!isBusiness && plan?.toLowerCase() === "pro" && domains.length > 0 && (
        <div style={{ marginTop:14, padding:"12px 14px", background: "var(--surface-2)", border:"1px solid var(--line-strong)", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, flexWrap:"wrap" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ color:MUTED, fontSize:12 }}>
              Domaines illimités avec la formule <strong style={{ color:"var(--ink)" }}>{PLANS.business.label}</strong>
            </span>
          </div>
          <ButtonLink href="/upgrade" size="sm">Voir les formules <ArrowUpRight size={11}/></ButtonLink>
        </div>
      )}

      <style>{``}</style>
    </div>
  )
}
