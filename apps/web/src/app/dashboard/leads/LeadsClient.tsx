"use client"

import { PageHeader } from "@/components/ui/PageHeader"
import { useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import { fusionnerMessages, RAFRAICHIR_TOUTES_LES_MS } from "@/lib/messagesAJour"
import { createClient } from "@/lib/supabase/client"
import { Inbox, Mail, Phone, Trash2, Check, Search, ChevronDown, Download, Reply } from "lucide-react"
import { peutRepondre, reponsesParMessage, type Reponse } from "@/lib/reponseAuMessage"
import { ReponsesDuMessage, RedigerUneReponse, type ReponseEnvoyee } from "./FilDuMessage"
import { useIsMobile } from "@/lib/useIsMobile"
import { ActionSheet } from "@/components/mobile/ActionSheet"
import { useConfirm } from "@/components/ui/Confirm"
import { useToast } from "@/components/Toast"
import { erreurLisible } from "@/lib/erreurLisible"
import { construireCsv, nomDeFichierCsv, TYPE_CSV } from "@/lib/exportCsv"
import { detailsDuMessage, phraseDuDetail } from "@/lib/detailsDuMessage"
import { correspondAuxChamps } from "@/lib/rechercheSouple"
import { phraseAucunResultat } from "@/lib/rechercheSouple"
import { dateLisible } from "@/lib/jourDuCommerce"
import { lienEmail, lienTelephone } from "@/lib/lienDeContact"

const G = "var(--accent, #C9A84C)"
const MUTED = "var(--muted)"
const TEXT = "var(--ink)"

type Lead = {
  id: string; page_id: string; block_id: string | null; type: string
  name: string | null; email: string | null; phone: string | null
  message: string | null; data: Record<string, any>; is_read: boolean; status?: string; created_at: string
}
type Page = { id: string; title: string; slug: string }

// Statuts = états sémantiques -> tokens du design system (action / alerte / succès)
const STATUSES: { key: string; label: string; color: string }[] = [
  { key: "new", label: "Nouveau", color: "var(--accent)" },
  { key: "in_progress", label: "En cours", color: "var(--muted)" },
  { key: "done", label: "Traité", color: "var(--faint)" },
]

const TYPE_LABELS: Record<string, string> = {
  contact: "Contact", quote: "Devis", reservation: "Réservation", booking: "Réservation événement",
  register: "Inscription", rsvp: "Réponse à une invitation", form: "Message",
  serveur: "Appel en salle",
}

/** L'heure à la française : « 4 h 57 », pas « 04:57 ». */
function heure(d: Date) {
  return dateLisible(d, { hour: "2-digit", minute: "2-digit" }).replace(/^0(\d)/, "$1").replace(":", "\u00a0h\u00a0")
}

/** Au téléphone, la date tient sur une ligne : l'année ne sert qu'à l'export. */
function fmtDateCourte(iso: string) {
  const d = new Date(iso)
  return dateLisible(d, { day: "numeric", month: "short" }) + " à " + heure(d)
}

/** À l'écran, l'année n'est écrite que si ce n'est pas l'année en cours (comme au téléphone, 26 déc.). */
function dateALEcran(iso: string) {
  const d = new Date(iso)
  return dateLisible(d, { year: "numeric" }) === dateLisible(new Date(), { year: "numeric" }) ? fmtDateCourte(iso) : fmtDate(iso)
}

function fmtDate(iso: string) {
  const d = new Date(iso)
  return dateLisible(d, { day: "numeric", month: "short", year: "numeric" }) + " à " + heure(d)
}

export default function LeadsClient({ leads: initialLeads, pages, setupNeeded, reponses: initialReponses = [], repondreDispo = false }: { leads: Lead[]; pages: Page[]; setupNeeded?: boolean; reponses?: Reponse[]; repondreDispo?: boolean }) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads)
  // Étape 4 : répondre depuis QRowg. Une seule rédaction ouverte à la fois ; le
  // texte commencé reste si on la referme (brouillon par message).
  const [reponses, setReponses] = useState<Reponse[]>(initialReponses)
  useEffect(() => { setReponses(prev => { const ids = new Set(prev.map(r => r.id)); return [...prev, ...initialReponses.filter(r => !ids.has(r.id))] }) }, [initialReponses])
  const filDe = useMemo(() => reponsesParMessage(reponses), [reponses])
  const [redactionDe, setRedactionDe] = useState<string | null>(null)
  const [brouillons, setBrouillons] = useState<Record<string, string>>({})
  const repondre = (l: Lead) => repondreDispo && peutRepondre(l)
  const apresEnvoi = (id: string, r: ReponseEnvoyee) => {
    if (r.reponse) setReponses(prev => [...prev, r.reponse!])
    setLeads(prev => prev.map(l => l.id === id ? { ...l, is_read: true, status: r.statut || l.status } : l))
    setBrouillons(prev => { const n = { ...prev }; delete n[id]; return n })
    setRedactionDe(null)
  }
  const redaction = (l: Lead) => redactionDe === l.id && (
    <RedigerUneReponse leadId={l.id} email={l.email!} prenom={(l.name || "").trim().slice(0, 60) || null}
      brouillon={brouillons[l.id] ?? ""} onBrouillon={t => setBrouillons(prev => ({ ...prev, [l.id]: t }))}
      onFermer={() => setRedactionDe(null)} onEnvoyee={r => apresEnvoi(l.id, r)} />
  )
  // Messages se tient à jour (lot fast-food 2) : un « Appel en salle » doit
  // apparaître sans recharger. Le serveur relit la liste toutes les 30 s tant
  // que l'écran est visible ; les nouveaux arrivent en tête, rien n'est écrasé.
  const router = useRouter()
  useEffect(() => { setLeads(prev => fusionnerMessages(prev, initialLeads)) }, [initialLeads])
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === "visible") router.refresh() }, RAFRAICHIR_TOUTES_LES_MS)
    return () => clearInterval(t)
  }, [router])
  const [filter, setFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [query, setQuery] = useState("")
  const supabase = createClient()
  const confirm = useConfirm()
  const toast = useToast()
  // Téléphone (21 nov.) : l'écran le plus chargé du relevé (21 commandes au
  // premier écran, un message ≈ un écran). Une rangée de filtres, des cartes
  // compactes ; statut et suppression passent dans une feuille d'actions.
  const auTelephone = useIsMobile("md")
  const [feuilleDe, setFeuilleDe] = useState<string | null>(null)

  const pageTitle = (id: string) => pages.find(p => p.id === id)?.title || "Page"

  const unreadCount = leads.filter(l => !l.is_read).length

  const filtered = useMemo(() => {
    return leads.filter(l => {
      if (filter === "unread" && l.is_read) return false
      if (filter !== "all" && filter !== "unread" && l.type !== filter) return false
      if (statusFilter !== "all" && (l.status || "new") !== statusFilter) return false
      // « Élodie » se trouvait en tapant « Élodie », pas « elodie » (lot v105).
      if (!correspondAuxChamps([l.name, l.email, l.phone, l.message, JSON.stringify(l.data)], query)) return false
      return true
    })
  }, [leads, filter, statusFilter, query])

  const setStatus = async (id: string, status: string) => {
    // Passer un lead hors de "nouveau" le marque aussi comme lu (il a été traité/vu)
    const is_read = status !== "new"
    // Optimiste, mais restauré si la base refuse.
    const avant = leads.find(l => l.id === id)
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status, is_read: is_read || l.is_read } : l))
    const { error } = await supabase.from("leads").update({ status, ...(is_read ? { is_read: true } : {}) }).eq("id", id)
    if (error && avant) {
      setLeads(prev => prev.map(l => l.id === id ? avant : l))
      toast.error("Le statut n'a pas pu être enregistré. " + erreurLisible(error))
    }
  }
  const remove = async (id: string) => {
    const lead = leads.find(l => l.id === id)
    if (!(await confirm({ title: "Supprimer ce message ?", message: `Supprimer définitivement ce message${lead?.name ? ` de ${lead.name}` : ""} ?\n\nCette action est irréversible.`, confirmLabel: "Supprimer", danger: true }))) return
    // Le message ne disparaît qu'une fois la suppression confirmée par la base.
    const { data, error } = await supabase.from("leads").delete().eq("id", id).select("id")
    if (error || !data?.length) { toast.error("Suppression impossible. " + (error ? erreurLisible(error) : "Ce message n'a pas été trouvé.")); return }
    setLeads(prev => prev.filter(l => l.id !== id))
  }
  const exportCsv = () => {
    // Le message vient du formulaire PUBLIC : `lib/exportCsv` le neutralise pour
    // que le tableur l'affiche au lieu de l'exécuter (lot v90).
    const lignes = filtered.map(l => [
      fmtDate(l.created_at), TYPE_LABELS[l.type] || l.type, pageTitle(l.page_id),
      l.name || "", l.email || "", l.phone || "", (l.message || "").replace(/[\r\n]+/g, " "),
      Object.entries(l.data || {}).map(([k, v]) => `${k}=${v}`).join("; "),
    ])
    const csv = construireCsv(["Date", "Type", "Page", "Nom", "E-mail", "Téléphone", "Message", "Détails"], lignes)
    const url = URL.createObjectURL(new Blob([csv], { type: TYPE_CSV }))
    const a = document.createElement("a")
    a.href = url; a.download = nomDeFichierCsv("messages-qrowg"); a.click()
    URL.revokeObjectURL(url)
  }

  const types = ["all", "unread", ...Array.from(new Set(leads.map(l => l.type)))]

  return (
    <div style={{ minHeight: "100dvh", position: "relative", fontFamily: "DM Sans, sans-serif" }}>
      {/* Particules dorées en fond (comme les autres pages du dashboard) */}
      <div className="rpad" style={{ padding: "28px 24px 60px", maxWidth: 900, margin: "0 auto", position: "relative", zIndex: 1 }}>
      {/* Header */}
      <PageHeader title="Messages" gap={14}
        sub={`${leads.length} reçu${leads.length > 1 ? "s" : ""}${unreadCount > 0 ? ` · ${unreadCount} non lu${unreadCount > 1 ? "s" : ""}` : ""}`}
        actions={leads.length > 0 && !auTelephone && (
          <button onClick={exportCsv} className="da-btn-neutral da-btn-neutral--sm"><Download size={15} aria-hidden="true" /> Exporter ces messages (tableur)</button>
        )} />

      {setupNeeded && (
        <div style={{ marginTop: 20, padding: "18px 20px", background: "var(--warning-bg)", border: "1px solid var(--warning-border)", borderRadius: 14 }}>
          <p style={{ color: "var(--warning)", fontSize: 14, fontWeight: 700, margin: "0 0 6px" }}>Messagerie indisponible</p>
          <p style={{ color: MUTED, fontSize: 13, margin: "0 0 10px", lineHeight: 1.6 }}>
            La messagerie n&apos;est pas encore disponible sur votre compte. Réessayez plus tard, ou contactez le support si le problème persiste.
          </p>
        </div>
      )}

      {leads.length === 0 ? (
        <div style={{ marginTop: 40, textAlign: "center", padding: "50px 20px", background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: 16 }}>
          <Inbox size={40} color={MUTED} style={{ marginBottom: 14 }} />
          <p style={{ color: TEXT, fontSize: 16, fontWeight: 600, margin: "0 0 6px" }}>Aucun message pour l&apos;instant</p>
          <p style={{ color: MUTED, fontSize: 13, margin: 0, maxWidth: 380, marginInline: "auto", lineHeight: 1.6 }}>
            Les demandes de devis, réservations, inscriptions et réponses RSVP envoyées depuis vos pages publiques apparaîtront ici.
          </p>
        </div>
      ) : (
        <>
          {/* Filtres + recherche */}
          {/* Téléphone (lot 4 « appli ») : chaque rangée de filtres défile de côté
              au lieu de s'empiler, et tout passe à 44 px — classes .msg-* de globals.css. */}
          <div className="msg-filtres" style={{ display: "flex", gap: 8, alignItems: "center", margin: "20px 0 16px", flexWrap: "wrap" }}>
            <div className="msg-rangee" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {types.map(t => (
                <button key={t} className="msg-puce" onClick={() => setFilter(t)} style={{
                  background: filter === t ? `color-mix(in srgb, ${G} 16%, transparent)` : "rgba(255,255,255,0.04)",
                  border: `1px solid ${filter === t ? `color-mix(in srgb, ${G} 35%, transparent)` : "rgba(255,255,255,0.08)"}`,
                  borderRadius: 20, minHeight: 32, padding: "6px 14px", color: filter === t ? (G as string) : MUTED, fontSize: 13, fontWeight: 600, cursor: "pointer",
                }}>
                  {t === "all" ? "Tous" : t === "unread" ? <>Non lus{unreadCount ? <> <span style={{ color: filter === t ? undefined : MUTED, opacity: 0.85, fontVariantNumeric: "tabular-nums" }}>{unreadCount}</span></> : null}</> : TYPE_LABELS[t] || t}
                </button>
              ))}
              {/* v974 : une seule rangée de filtres, au téléphone comme au bureau. */}
              <span aria-hidden style={{ width: 1, alignSelf: "stretch", margin: "6px 2px", background: "var(--line)", flexShrink: 0 }} />
              {STATUSES.map(s => (
                <button key={s.key} className="msg-puce" aria-pressed={statusFilter === s.key}
                  onClick={() => setStatusFilter(statusFilter === s.key ? "all" : s.key)} style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  background: statusFilter === s.key ? "var(--surface-2)" : "transparent",
                  border: `1px solid ${statusFilter === s.key ? "var(--line-strong)" : "var(--line)"}`,
                  borderRadius: 20, padding: "6px 14px", color: statusFilter === s.key ? "var(--ink)" : MUTED, fontSize: 13, fontWeight: 600, cursor: "pointer",
                }}>
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: s.color }} />{s.label}
                </button>
              ))}
            </div>
            {/* v919 : pas de recherche pour une poignée de messages (même règle que QR et Médias). */}
            {(query || leads.length > 8) && <div className="msg-recherche-boite" style={{ position: "relative", marginLeft: "auto", minWidth: 180 }}>
              <Search size={14} color={MUTED} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }} />
              <input className="msg-recherche" type="search" inputMode="search" enterKeyHint="search" aria-label="Rechercher un message" value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher…" style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 9, padding: "8px 12px 8px 32px", color: TEXT, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
            </div>}
          </div>

          {/* Liste */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {auTelephone && filtered.map(l => (
              <CarteMessage key={l.id} l={l} page={pageTitle(l.page_id)} onActions={() => setFeuilleDe(l.id)}
                fil={filDe.get(l.id) ?? []} onRepondre={repondre(l) ? () => setRedactionDe(redactionDe === l.id ? null : l.id) : undefined} redaction={redaction(l)} />
            ))}
            {!auTelephone && filtered.map(l => {
              // Couche « Calme » (v55) : le type n'a plus sa couleur — une carte lisible, un seul accent.
              const tc = "var(--accent)"
              const extra = detailsDuMessage(l)
              return (
                <div key={l.id} style={{
                  background: "var(--surface)",
                  border: `1px solid ${l.is_read ? "var(--line)" : "var(--line-strong)"}`,
                  borderRadius: 14, padding: "15px 16px",
                }}>
                  {/* v974 : même ordre qu'au téléphone — qui et quand, puis quoi, puis les gestes. */}
                  <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                    {!l.is_read && <span role="img" aria-label="Non lu" style={{ width: 8, height: 8, borderRadius: "50%", background: tc, flexShrink: 0 }} />}
                    <p style={{ flex: 1, minWidth: 0, margin: 0, color: TEXT, fontSize: 15, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.name || l.email || l.phone || "Sans nom"}</p>
                    <span style={{ color: MUTED, fontSize: 12, flexShrink: 0 }}>{dateALEcran(l.created_at)}</span>
                    <button title="Supprimer" aria-label="Supprimer ce message" className="msg-cible" onClick={() => remove(l.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: MUTED, width: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: 8, flexShrink: 0, marginRight: -6 }}><Trash2 size={15} /></button>
                  </div>
                  <p style={{ margin: "0 0 0", color: MUTED, fontSize: 13 }}>{TYPE_LABELS[l.type] || l.type} · {pageTitle(l.page_id)}</p>
                  {l.message && <p style={{ color: TEXT, fontSize: 14, margin: "10px 0 0", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{l.message}</p>}

                  {extra.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 3, background: "rgba(0,0,0,0.2)", borderRadius: 9, padding: "9px 12px", marginTop: 10 }}>
                      {extra.map(([k, v]) => (
                        // Même phrase qu'au téléphone : « 4 personnes », « Date souhaitée : lundi 4 mars à 19 h 30 ».
                        <div key={k} style={{ fontSize: 13, color: TEXT }}>{phraseDuDetail(k, v)}</div>
                      ))}
                    </div>
                  )}

                  <ReponsesDuMessage reponses={filDe.get(l.id) ?? []} />

                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                    {repondre(l) && redactionDe !== l.id && <button type="button" onClick={() => setRedactionDe(l.id)} className="da-btn-neutral da-btn-neutral--sm" style={{ fontSize: 13 }}><Reply size={13} aria-hidden="true" /> Répondre</button>}
                    {lienTelephone(l.phone) && <a href={lienTelephone(l.phone)} className="da-btn-neutral da-btn-neutral--sm" style={{ fontSize: 13, textDecoration: "none" }}><Phone size={13} /> <span>{l.phone}</span></a>}
                    {!repondre(l) && lienEmail(l.email) && <a href={lienEmail(l.email)!} className="da-btn-neutral da-btn-neutral--sm" style={{ fontSize: 13, textDecoration: "none" }}><Mail size={13} /> <span>{l.email}</span></a>}
                    {/* Pipeline : statut du lead, rangé à droite des gestes. */}
                    <div role="radiogroup" aria-label="Statut de ce message"
                      style={{ display: "inline-flex", gap: 8, marginLeft: "auto", background: "var(--field)", border: "1px solid var(--line-strong)", borderRadius: 9, padding: 3 }}>
                      {STATUSES.map(s => {
                        const on = (l.status || "new") === s.key
                        return (
                          <button key={s.key} role="radio" aria-checked={on} className="msg-puce" onClick={() => setStatus(l.id, s.key)} style={{
                            display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5,
                            minHeight: 32, background: on ? "var(--surface-2)" : "transparent",
                            border: "1px solid " + (on ? "var(--line-strong)" : "transparent"),
                            boxShadow: on ? "inset 0 -2px 0 var(--accent)" : "none",
                            borderRadius: 7, padding: "0 11px", color: on ? "var(--ink)" : MUTED, fontSize: 13, fontWeight: on ? 600 : 500, cursor: "pointer",
                          }}>
                            {on && <Check size={12} />}{s.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  {redaction(l)}

                </div>
              )
            })}
            {filtered.length === 0 && <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "30px" }}>{phraseAucunResultat(query, "Aucun message")}</p>}
          </div>
          {auTelephone && filtered.length > 0 && (
            <button onClick={exportCsv} className="da-btn-neutral da-btn-neutral--sm" style={{ marginTop: 18, width: "100%" }}><Download size={15} aria-hidden="true" /> Exporter ces messages (tableur)</button>
          )}
          {auTelephone && (() => {
            const l = leads.find(x => x.id === feuilleDe)
            const actuel = l?.status || "new"
            return (
              <ActionSheet open={!!l} titre={l?.name || l?.email || "Ce message"} onFermer={() => setFeuilleDe(null)} actions={l ? [
                ...STATUSES.map(s => ({
                  libelle: s.label,
                  icone: actuel === s.key ? <Check size={18} /> : <span style={{ width: 9, height: 9, borderRadius: "50%", background: s.color, margin: "0 4px" }} />,
                  onClick: () => { setFeuilleDe(null); if (actuel !== s.key) setStatus(l.id, s.key) },
                })),
                { libelle: "Supprimer", icone: <Trash2 size={18} />, danger: true, onClick: () => { setFeuilleDe(null); remove(l.id) } },
              ] : []} />
            )
          })()}
        </>
      )}
      </div>
    </div>
  )
}

/** Un message au téléphone : qui, quoi, quand — et les deux gestes du métier
 *  (rappeler, répondre) à un toucher. Statut et suppression : feuille d'actions. */
function CarteMessage({ l, page, onActions, fil, onRepondre, redaction }: { l: Lead; page: string; onActions: () => void; fil: Reponse[]; onRepondre?: () => void; redaction?: React.ReactNode }) {
  const statut = STATUSES.find(s => s.key === (l.status || "new")) ?? STATUSES[0]
  const extra = detailsDuMessage(l)
  const tel = lienTelephone(l.phone)
  const mail = lienEmail(l.email)
  return (
    <article data-message={l.id} style={{
      background: "var(--surface)", border: `1px solid ${l.is_read ? "var(--line)" : "var(--line-strong)"}`,
      borderRadius: 14, padding: "12px 14px",
    }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        {!l.is_read && <span role="img" aria-label="Non lu" style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent)", flexShrink: 0, alignSelf: "center" }} />}
        <p style={{ flex: 1, minWidth: 0, margin: 0, color: TEXT, fontSize: 15, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.name || l.email || l.phone || "Sans nom"}</p>
        <span style={{ color: MUTED, fontSize: 12, flexShrink: 0 }}>{fmtDateCourte(l.created_at)}</span>
      </div>
      <p style={{ margin: "2px 0 0", color: MUTED, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{TYPE_LABELS[l.type] || l.type} · {page}</p>
      {l.message && <p style={{ margin: "8px 0 0", color: TEXT, fontSize: 14, lineHeight: 1.45, whiteSpace: "pre-wrap" }}>{l.message}</p>}
      {extra.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
          {extra.map(([k, v]) => (
            <span key={k} style={{ background: "var(--surface-2)", borderRadius: 8, padding: "3px 9px", fontSize: 13, color: TEXT }}>
              {phraseDuDetail(k, v)}
            </span>
          ))}
        </div>
      )}
      <ReponsesDuMessage reponses={fil} />
      {/* v930 : à 320 px, Appeler + Écrire + statut dépassaient la carte de 44 px : le statut passe dessous. */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
        {tel && <a href={tel} className="da-btn-neutral da-btn-neutral--sm cible-doigt" style={{ flex: 1, justifyContent: "center", textDecoration: "none" }}><Phone size={15} /> Appeler</a>}
        {onRepondre
          ? <button type="button" onClick={onRepondre} aria-expanded={!!redaction} className="da-btn-neutral da-btn-neutral--sm cible-doigt" style={{ flex: 1, justifyContent: "center" }}><Reply size={15} aria-hidden="true" /> Répondre</button>
          : mail && <a href={mail} className="da-btn-neutral da-btn-neutral--sm cible-doigt" style={{ flex: 1, justifyContent: "center", textDecoration: "none" }}><Mail size={15} /> Écrire</a>}
        <button onClick={onActions} aria-haspopup="menu" aria-label={`Statut : ${statut.label}. Changer ou supprimer`} className="msg-puce" style={{
          flex: tel || mail || onRepondre ? "0 0 auto" : 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
          background: "transparent", border: "1px solid var(--line-strong)", borderRadius: 10, padding: "0 12px",
          color: TEXT, fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: statut.color }} />{statut.label}<ChevronDown size={14} color={MUTED} />
        </button>
      </div>
      {redaction}
    </article>
  )
}
