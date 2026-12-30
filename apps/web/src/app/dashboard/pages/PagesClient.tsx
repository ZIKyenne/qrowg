"use client"

// Mes pages — chaque projet, et ce qu'on peut en faire selon son état.
//
// Audit du 14 novembre 2026 (C1/C2) : « Pages » ouvrait la galerie de modèles,
// « Tout voir » le studio de QR. Ici, la liste. Les modèles restent dans le
// parcours de création (« Nouvelle page », qui propose aussi la galerie). Les actions par ligne
// viennent de lib/actionsDePage : un brouillon se reprend, une page en ligne
// s'ouvre, se partage, a son QR et ses stats.

import { useState } from "react"
import Link from "next/link"
import { Pencil, ExternalLink, Share2, QrCode, BarChart2, Check, Search, FileText, Printer, UtensilsCrossed, MoreHorizontal, ChevronUp, Pause, Play, AlertTriangle, Info, Plus, Trash2 } from "lucide-react"
import { SupprimerLaPage } from "../SupprimerLaPage"
import { PageHeader } from "@/components/ui/PageHeader"
import { ButtonLink } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { actionsDePage, separerActions, separerActionsOrdinateur, filtrerPages, estEnLigne, qrEnPause, confirmationDePause, phraseApresPause, type FiltrePages, type ActionDePage } from "@/lib/actionsDePage"
import { changerStatut } from "@/app/dashboard/qr-codes/gestesQr"
import { useToast } from "@/components/Toast"
import { useConfirm } from "@/components/ui/Confirm"
import { phraseVues } from "@/lib/comptesDuTableauDeBord"
import { useIsMobile } from "@/lib/useIsMobile"
import { largeurAvecGouttiere } from "@/lib/largeurDesEcrans"

/** Ce qu'un client voit en scannant le QR de cette page (lib/destinationDuQr). */
type AvisDeLaLigne = { urgence: "aucune" | "a_savoir" | "urgent"; titre: string; detail: string }

type Page = { id: string; title: string | null; slug: string; status: string | null; total_views: number | null; updated_at: string | null; qr: string | null; carte?: boolean; qrId?: string | null; qrStatut?: string | null; avis?: AvisDeLaLigne | null }

const MUTED = "var(--qd-muted, var(--muted))"
const ICONES: Record<ActionDePage["cle"], typeof Pencil> = { modifier: Pencil, ouvrir: ExternalLink, partager: Share2, qr: QrCode, stats: BarChart2, imprimer: Printer, carte: UtensilsCrossed, pause: Pause, reactiver: Play }
const FILTRES: { cle: FiltrePages; libelle: string }[] = [
  { cle: "toutes", libelle: "Toutes" },
  { cle: "en_ligne", libelle: "En ligne" },
  { cle: "en_pause", libelle: "En pause" },
  { cle: "brouillons", libelle: "Brouillons" },
]

function modifieeIlYA(iso: string | null): string {
  if (!iso) return ""
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (!Number.isFinite(s) || s < 0) return ""
  if (s < 60) return "modifiée à l'instant"
  if (s < 3600) return `modifiée il y a ${Math.floor(s / 60)} min`
  if (s < 86400) return `modifiée il y a ${Math.floor(s / 3600)} h`
  if (s < 2592000) { const j = Math.floor(s / 86400); return `modifiée il y a ${j} jour${j > 1 ? "s" : ""}` }
  return `modifiée il y a ${Math.floor(s / 2592000)} mois`
}

export default function PagesClient({ pages: initiales }: { pages: Page[] }) {
  const isMobile = useIsMobile(620)
  const toast = useToast()
  const confirmer = useConfirm()
  // L'écran ne montre une pause que si le serveur l'a faite (statut renvoyé).
  const [pages, setPages] = useState(initiales)
  const [occupee, setOccupee] = useState<string | null>(null)
  const [filtre, setFiltre] = useState<FiltrePages>("toutes")
  const [recherche, setRecherche] = useState("")
  const [partagee, setPartagee] = useState<string | null>(null)
  // Téléphone : la page dont les actions repliées sont dépliées (une à la fois).
  const [depliee, setDepliee] = useState<string | null>(null)
  // v1423 : la suppression, sous « Plus » (elle n'existait qu'au menu de l'accueil).
  const [aSupprimer, setASupprimer] = useState<Page | null>(null)

  const visibles = filtrerPages(pages, filtre, recherche)
  const compte = (f: FiltrePages) => filtrerPages(pages, f).length
  const filtresVisibles = FILTRES.filter(f => f.cle !== "en_pause" || compte("en_pause") > 0 || filtre === "en_pause")

  async function partager(p: Page) {
    const url = `${window.location.origin}/${p.slug}`
    try {
      if (navigator.share) { await navigator.share({ title: p.title || p.slug, url }); return }
    } catch { return /* partage annulé : rien à signaler */ }
    try { await navigator.clipboard?.writeText(url) } catch { /* presse-papiers refusé */ }
    setPartagee(p.id); setTimeout(() => setPartagee(c => (c === p.id ? null : c)), 1600)
  }

  async function basculerPause(p: Page, geste: "pause" | "reactiver") {
    if (!p.qrId || occupee) return
    const nom = p.title || p.slug
    if (geste === "pause") {
      const c = confirmationDePause(nom)
      if (!(await confirmer({ title: c.titre, message: c.texte, confirmLabel: c.verbe }))) return
    }
    setOccupee(p.id)
    const r = await changerStatut(p.qrId, geste === "pause" ? "pause" : "activate")
    setOccupee(null)
    // Le refus du serveur se lit tel quel : quota de la formule, droits d'équipe…
    if (!r.ok) { toast.error(r.refus); return }
    setPages(ps => ps.map(x => (x.id === p.id ? { ...x, qrStatut: r.statut } : x)))
    toast.success(phraseApresPause(geste, nom))
  }

  return (
    <div style={{ maxWidth: largeurAvecGouttiere("grille"), marginRight: "auto", padding: `var(--qd-gouttiere) var(--qd-gouttiere) ${isMobile ? 130 : 48}px` }}>
      <PageHeader title="Mes pages"
        // v868 : un seul bouton, le même mot que l'accueil. La création guidée propose aussi la galerie de modèles.
        // 30 déc. : sans page, l'écran vide porte déjà « Créer ma première page » — deux
        // boutons or pour le même geste, l'un au-dessus de l'autre.
        actions={pages.length > 0 ? <ButtonLink href="/dashboard/onboarding" size="sm" leftIcon={<Plus size={16} strokeWidth={2.4} aria-hidden />}>Nouvelle page</ButtonLink> : undefined} />

      {pages.length === 0 ? (
        <section className="qd-carte" style={{ padding: "40px 20px", textAlign: "center" }}>
          <FileText size={22} color="var(--muted)" strokeWidth={1.6} aria-hidden="true" />
          <p style={{ color: "var(--ink)", fontSize: 15, fontWeight: 600, margin: "10px 0 6px" }}>Aucune page pour l&apos;instant</p>
          <p style={{ color: MUTED, fontSize: 13, margin: "0 0 16px" }}>Créez votre première page : guidée en quelques questions, ou à partir d&apos;un modèle.</p>
          <ButtonLink href="/dashboard/onboarding" size="sm">Créer ma première page</ButtonLink>
        </section>
      ) : (
        <section className="qd-carte" aria-label="Liste de mes pages">
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", padding: isMobile ? "12px 10px" : "14px 16px", borderBottom: "1px solid var(--qd-line-fine, var(--line))" }}>
            <div role="group" aria-label="Filtrer par état" style={isMobile
              // Sur téléphone, les filtres forment une grille : une ligne à trois, deux lignes de deux à quatre.
              // v1216 : la rangée qui glissait cachait « Brouillons » hors de l'écran, sans rien pour le dire.
              ? { display: "grid", gap: 8, gridTemplateColumns: filtresVisibles.length > 3 ? "repeat(2, minmax(0, 1fr))" : `repeat(${filtresVisibles.length}, minmax(0, 1fr))`, width: "100%" }
              : { display: "flex", gap: 8, flexWrap: "wrap" }}>
              {filtresVisibles.map(f => (
                <button key={f.cle} type="button" className="qd-filtre" aria-pressed={filtre === f.cle} onClick={() => setFiltre(f.cle)}
                  style={isMobile ? { padding: "0 8px" } : undefined}>
                  {f.libelle} <span className="qd-filtre__compte">{compte(f.cle)}</span>
                </button>
              ))}
            </div>
            {/* Même règle que Messages, QR et Médias (v919) : pas de recherche pour une poignée de pages. */}
            {(recherche || pages.length > 8) && <div style={{ flex: "1 1 200px", maxWidth: 320, marginLeft: isMobile ? 0 : "auto" }}>
              <Input type="search" inputMode="search" enterKeyHint="search" aria-label="Rechercher une page" placeholder="Rechercher une page"
                value={recherche} onChange={e => setRecherche(e.target.value)}
                rightSlot={<Search size={15} aria-hidden="true" style={{ color: MUTED }} />} />
            </div>}
          </div>

          {visibles.length === 0 ? (
            <p role="status" style={{ color: MUTED, fontSize: 13, padding: "28px 16px", margin: 0, textAlign: "center" }}>Aucune page ne correspond.</p>
          ) : (
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {visibles.map(p => {
                const nom = p.title || p.slug
                const pub = estEnLigne(p)
                const enPause = pub && qrEnPause(p)
                return (
                  <li key={p.id} className="qd-ligne" style={{ flexWrap: "wrap" }}>
                    <div style={{ flex: "1 1 220px", minWidth: 0 }}>
                      <p style={{ color: "var(--ink)", fontSize: 14, fontWeight: 600, margin: 0, overflowWrap: "anywhere" }}>{nom}</p>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 3, fontSize: 12, color: MUTED }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 600, color: enPause ? "var(--warning)" : pub ? "var(--qd-ok, var(--success))" : MUTED }}>
                          <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: 999, background: "currentColor" }} />{enPause ? "En pause" : pub ? "En ligne" : "Brouillon"}
                        </span>
                        <span aria-hidden="true" className="qd-sep">·</span>
                        <span>/{p.slug}</span>
                        {pub && <><span aria-hidden="true" className="qd-sep">·</span><span>{phraseVues(p.total_views ?? 0)}</span></>}
                        {modifieeIlYA(p.updated_at) && <><span aria-hidden="true" className="qd-sep">·</span><span>{modifieeIlYA(p.updated_at)}</span></>}
                      </div>
                      {/* Ce qu'un client voit en scannant le QR de cette page, quand ce
                          n'est pas la page. Le verdict vient du juge du scan
                          (lib/ouMeneLeScan) ; l'état déjà affiché n'est pas redit. */}
                      {p.avis && (() => {
                        const urgent = p.avis.urgence === "urgent"
                        const Icone = urgent ? AlertTriangle : Info
                        return (
                          <p style={{ display: "flex", gap: 6, alignItems: "flex-start", margin: "7px 0 0", fontSize: 13, lineHeight: 1.45,
                            color: urgent ? "var(--danger)" : "var(--warning)" }}>
                            <Icone size={14} strokeWidth={1.9} aria-hidden="true" style={{ flex: "0 0 auto", marginTop: 2 }} />
                            <span>
                              <strong style={{ fontWeight: 600 }}>{p.avis.titre}</strong>
                              {" — "}
                              <span style={{ color: MUTED }}>{p.avis.detail}</span>
                            </span>
                          </p>
                        )
                      })()}
                    </div>
                    {/* Mobile : une rangée de trois — deux gestes et « Plus » (relevé du
                        16 nov. : six boutons faisaient deux rangées pleines par page). */}
                    <div style={isMobile
                      ? { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8, width: "100%" }
                      : { display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {(() => {
                        const bouton = (a: ActionDePage) => {
                          const Icone = a.cle === "partager" && partagee === p.id ? Check : ICONES[a.cle]
                          const libelle = a.cle === "partager" && partagee === p.id ? "Lien copié" : a.libelle
                          const contenu = <><Icone size={14} strokeWidth={1.8} aria-hidden="true" /><span>{libelle}</span></>
                          // v870 : « Modifier » porte le contour doré, les autres restent neutres (la hiérarchie était inversée).
                          const classe = a.cle === "modifier" ? "da-btn-ghost da-btn-ghost--sm qd-btn" : "da-btn-neutral da-btn-neutral--sm qd-btn"
                          const aria = `${libelle} — ${nom}`
                          const style = { minHeight: 44, ...(isMobile ? { justifyContent: "center", paddingInline: 6 } : {}) }
                          if (a.cle === "pause" || a.cle === "reactiver") return (
                            <button key={a.cle} type="button" className={classe} onClick={() => basculerPause(p, a.cle as "pause" | "reactiver")}
                              disabled={occupee === p.id} aria-busy={occupee === p.id} aria-label={aria} style={style}>{contenu}</button>
                          )
                          if (a.cle === "partager") return <button key={a.cle} type="button" className={classe} onClick={() => partager(p)} aria-label={aria} style={style}>{contenu}</button>
                          if (a.cle === "ouvrir") return <a key={a.cle} href={a.href} target="_blank" rel="noopener noreferrer" className={classe} aria-label={`${aria} (nouvel onglet)`} style={style}>{contenu}</a>
                          return <Link key={a.cle} href={a.href} className={classe} aria-label={aria} style={style}>{contenu}</Link>
                        }
                        const actions = actionsDePage(p)
                        // v870 : ordinateur aussi, le geste principal d'abord et le reste sous « Plus ».
                        const { principales, autres } = isMobile ? separerActions(actions) : separerActionsOrdinateur(actions)
                        const ouvert = depliee === p.id
                        const idAutres = `autres-${p.id}`
                        return <>
                          {principales.map(bouton)}
                          {(
                            <button type="button" className="da-btn-neutral da-btn-neutral--sm qd-btn" aria-expanded={ouvert} aria-controls={idAutres}
                              aria-label={`${ouvert ? "Moins" : "Plus"} d'actions — ${nom}`}
                              onClick={() => setDepliee(ouvert ? null : p.id)} style={{ minHeight: 44, justifyContent: "center", ...(isMobile ? { paddingInline: 6 } : {}) }}>
                              {ouvert ? <ChevronUp size={14} strokeWidth={1.8} aria-hidden="true" /> : <MoreHorizontal size={14} strokeWidth={1.8} aria-hidden="true" />}
                              <span>{ouvert ? "Moins" : "Plus"}</span>
                            </button>
                          )}
                          {ouvert && (
                            <div id={idAutres} style={isMobile ? { gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 } : { display: "contents" }}>
                              {autres.map(bouton)}
                              <button type="button" className="da-btn-neutral da-btn-neutral--sm qd-btn" onClick={() => { setASupprimer(p); setDepliee(null) }}
                                aria-label={`Supprimer — ${nom}`} style={{ minHeight: 44, color: "var(--danger)", ...(isMobile ? { justifyContent: "center", paddingInline: 6 } : {}) }}>
                                <Trash2 size={14} strokeWidth={1.8} aria-hidden="true" /><span>Supprimer</span>
                              </button>
                            </div>
                          )}
                        </>
                      })()}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}
      {aSupprimer && (
        <SupprimerLaPage page={{ id: aSupprimer.id, title: aSupprimer.title || aSupprimer.slug }} onFermer={() => setASupprimer(null)}
          onSupprimee={id => setPages(ps => ps.filter(x => x.id !== id))} />
      )}
    </div>
  )
}
