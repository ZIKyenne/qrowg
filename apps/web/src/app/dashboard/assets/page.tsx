"use client"

import Vignette from "@/components/Vignette"
import { PageHeader } from "@/components/ui/PageHeader"
import { Tabs } from "@/components/ui/Tabs"
import { useEffect, useState } from "react"
import { Images, FileText, Upload, Trash2, Link2, Check, ExternalLink, MoreHorizontal, Search, X } from "lucide-react"
import { useImageUpload } from "../builder/useImageUpload"
import { messageEnvoi } from "../builder/validationEnvoi"
import { useConfirm } from "@/components/ui/Confirm"
import { phraseSuppressionMedia, phraseSuppressionLot } from "@/lib/mediaUtilise"
import { lireBibliotheque, usagesDuMedia, type Bibliotheque } from "./usagesDesMedias"
import { createClient } from "@/lib/supabase/client"
import { correspond } from "@/lib/rechercheSouple"
import { phraseAucunResultat } from "@/lib/rechercheSouple"
import { carteCliquable } from "@/lib/useFermetureModale"
import { ActionSheet } from "@/components/mobile/ActionSheet"
import { largeurAvecGouttiere } from "@/lib/largeurDesEcrans"

const G = "var(--accent)"
const MUTED = "var(--muted)"

type Asset = { name: string; url: string }

// Nom lisible depuis un nom stocké "docs-mon-menu-1699999999.pdf" -> "mon-menu.pdf".
function pretty(name: string): string {
  const ext = name.includes(".") ? "." + name.split(".").pop() : ""
  return name.replace(/\.[^.]+$/, "").replace(/^(docs|blocks)-/, "").replace(/-\d{10,}$/, "") + ext
}

export default function AssetsPage() {
  const { envoyerImage, envoyerFichier, listAssets, deleteAsset, uploading } = useImageUpload()
  const confirm = useConfirm()
  const [biblio, setBiblio] = useState<Bibliotheque | null>(null)
  const [tab, setTab] = useState<"image" | "file">("image")
  const [images, setImages] = useState<Asset[] | null>(null)
  const [files, setFiles] = useState<Asset[] | null>(null)
  const [copied, setCopied] = useState<string>("")
  const [busy, setBusy] = useState(false)
  const [importErreurs, setImportErreurs] = useState<string[]>([])
  const [query, setQuery] = useState("")
  const [dragOver, setDragOver] = useState(false)
  const [menuAsset, setMenuAsset] = useState<Asset | null>(null) // vignette -> menu "..." (bottom sheet)
  // Échap ferme ce qui se ferme en cliquant à côté (lot v139).
  const [selected, setSelected] = useState<Set<string>>(new Set()) // sélection multiple (par nom) pour tri/suppression en lot

  // Fonction simple (pas de useCallback) : listAssets a une identité instable, la mémoïser
  // ferait boucler l'effet. On charge au montage + après chaque upload/suppression.
  const [erreurChargement, setErreurChargement] = useState<string | null>(null)
  async function load() {
    setErreurChargement(null)
    try {
      const [imgs, fls] = await Promise.all([listAssets("image"), listAssets("file")])
      setImages(imgs); setFiles(fls)
      // Où chaque média est utilisé — lu une fois, pour ne plus dire « si »
      // au moment de supprimer (lot v97).
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setBiblio(await lireBibliotheque(supabase as any, user.id))
    } catch (e) {
      // Un stockage injoignable n'est pas « aucun média » (v55) : l'écran le dit et propose de réessayer.
      // Le détail technique va à la console, jamais à l'écran (v1285).
      console.error("[médias]", e)
      setErreurChargement(e instanceof Error && e.message ? e.message : "Lecture des médias impossible")
      setImages([]); setFiles([])
    }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [])

  const q = query.trim().toLowerCase()
  const assets = (tab === "image" ? images : files)?.filter(a => correspond(pretty(a.name), q)) ?? null

  // ── Sélection multiple ────────────────────────────────────────────────────
  const selCount = selected.size
  const isSel = (a: Asset) => selected.has(a.name)
  const toggleSel = (a: Asset) => setSelected(prev => { const n = new Set(prev); n.has(a.name) ? n.delete(a.name) : n.add(a.name); return n })
  const clearSel = () => setSelected(new Set())
  const selectAllVisible = () => setSelected(new Set((assets || []).map(a => a.name)))
  const allSelected = !!assets && assets.length > 0 && assets.every(isSel)
  async function bulkDelete() {
    if (selCount === 0) return
    // « Si ces médias sont utilisés… » : le produit peut regarder (lot v97).
    const usages = Array.from(selected).map(n => usagesDuMedia(biblio, n))
    if (!(await confirm({ title: `Supprimer ${selCount} média${selCount > 1 ? "s" : ""} ?`, message: phraseSuppressionLot(usages), confirmLabel: `Supprimer (${selCount})`, danger: true }))) return
    setBusy(true)
    for (const name of Array.from(selected)) { await deleteAsset(name) }
    clearSel(); await load(); setBusy(false)
  }

  // Chaque fichier refusé (type, taille, réseau, pas de compte) est nommé : un
  // import qui échouait ne disait rien.
  async function onUploadFiles(list: File[]) {
    if (!list.length) return
    setBusy(true); setImportErreurs([])
    const erreurs: string[] = []
    let reussis = 0
    try {
      for (const file of list) {
        const r = file.type.startsWith("image/") ? await envoyerImage(file, "blocks") : await envoyerFichier(file, "docs")
        if (r.url) reussis++
        else if (r.raison) erreurs.push(messageEnvoi(r.raison, file.type.startsWith("image/") ? "photo" : "fichier", file.name))
      }
      if (reussis) await load()
    } finally {
      setImportErreurs(erreurs)
      setBusy(false)
    }
  }
  async function onDelete(a: Asset) {
    if (!(await confirm({ title: "Supprimer ce média ?", message: phraseSuppressionMedia(pretty(a.name), usagesDuMedia(biblio, a.name)), confirmLabel: "Supprimer", danger: true }))) return
    setBusy(true); const ok = await deleteAsset(a.name); if (ok) await load(); setBusy(false)
  }
  async function copy(url: string) {
    try { await navigator.clipboard.writeText(url); setCopied(url); setTimeout(() => setCopied(""), 1500) } catch {}
  }

  const total = (images?.length || 0) + (files?.length || 0)

  return (
    <div
      onDragOver={e => { e.preventDefault(); if (!dragOver) setDragOver(true) }}
      onDragLeave={e => { if (e.currentTarget === e.target) setDragOver(false) }}
      onDrop={e => { e.preventDefault(); setDragOver(false); onUploadFiles(Array.from(e.dataTransfer.files || [])) }}
      style={{ padding: "var(--qd-gouttiere) var(--qd-gouttiere) clamp(16px, 4vw, 34px)", maxWidth: largeurAvecGouttiere("grille"), marginRight: "auto", position: "relative" }}>
      {dragOver && (
        <div style={{ position: "absolute", inset: 12, zIndex: 20, background: "var(--surface-2)", border: `2px dashed ${G}`, borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, pointerEvents: "none" }}>
          <Upload size={28} color="var(--muted)" />
          <p style={{ color: "var(--ink)", fontSize: 15, fontWeight: 700, margin: 0 }}>Déposez vos fichiers pour les importer</p>
        </div>
      )}
      <PageHeader title="Médias" gap={20}
        sub={<>Toutes vos images et fichiers, réutilisables sur toutes vos pages. {total > 0 ? `${total} média${total > 1 ? "s" : ""}.` : ""}</>}
        actions={<div style={{ position: "relative" }}>
          <label className="da-btn-primary da-btn-primary--sm" aria-disabled={uploading || busy} style={{ pointerEvents: uploading || busy ? "none" : "auto", cursor: "pointer" }}>
            <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Upload size={15} /> {uploading || busy ? "En cours…" : "Importer"}
            </span>
            <input type="file" multiple accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv" style={{ display: "none" }}
              disabled={uploading || busy}
              onChange={e => { onUploadFiles(Array.from(e.target.files || [])); e.target.value = "" }} />
          </label>
        </div>} />

      {importErreurs.length > 0 && (
        <div role="alert" style={{ marginBottom: 16, padding: "10px 14px", borderRadius: 12, background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.28)", display: "flex", gap: 10, alignItems: "flex-start" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, color: "var(--ink)", fontSize: 13, fontWeight: 700 }}>{importErreurs.length > 1 ? `${importErreurs.length} fichiers n'ont pas été importés` : "Un fichier n'a pas été importé"}</p>
            {importErreurs.map((m, i) => <p key={i} style={{ margin: "4px 0 0", color: "#E8B4B4", fontSize: 13, lineHeight: 1.45, overflowWrap: "anywhere" }}>{m}</p>)}
          </div>
          <button type="button" onClick={() => setImportErreurs([])} aria-label="Fermer" style={{ width: 40, height: 40, flexShrink: 0, background: "none", border: "none", color: MUTED, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", margin: "-8px -10px -8px 0" }}><X size={16} /></button>
        </div>
      )}

      {/* Onglets + recherche (DA dorée) */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
        {/* v1385 : la barre d'onglets commune (souligné doré, flèches du clavier, rôle tablist), plus un segmenté à part. */}
        <div style={{ flex: "1 1 260px", minWidth: 0 }}>
          <Tabs label="Type de média" fill={false} value={tab} onChange={k => { setTab(k as "image" | "file"); clearSel() }}
            items={[
              { id: "image", label: "Images", icon: <Images size={15} aria-hidden />, compte: images?.length },
              { id: "file", label: "Fichiers", icon: <FileText size={15} aria-hidden />, compte: files?.length },
            ]} />
        </div>
        {/* v895 : une recherche sur une bibliothèque vide (ou de quelques fichiers) n'aide personne. */}
        {(query || (images?.length ?? 0) + (files?.length ?? 0) > 8) && <label className="dam-search">
          <Search size={14} style={{ color: "var(--muted)", flex: "none" }} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher un média…" aria-label="Rechercher un média" />
          {query && <button className="dam-clear" aria-label="Effacer la recherche" onClick={() => setQuery("")}><X size={13} /></button>}
        </label>}
      </div>

      {assets === null ? (
        <p style={{ color: MUTED, fontSize: 13, textAlign: "center", padding: "50px 0" }}>Chargement…</p>
      ) : erreurChargement ? (
        <div role="alert" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", padding: "18px 20px", border: "1px solid var(--line-strong)", borderRadius: 14, background: "var(--surface)", color: "var(--muted)", fontSize: 13.5 }}>
          <span>Impossible de charger vos médias. Vérifiez votre connexion, puis réessayez.</span>
          <button type="button" onClick={() => { setImages(null); setFiles(null); void load() }} className="da-btn-neutral da-btn-neutral--sm">Réessayer</button>
        </div>
      ) : assets.length === 0 ? (
        <div style={{ textAlign: "center", padding: "56px 0", border: "1px dashed var(--line-strong)", borderRadius: 14 }}>
          <span aria-hidden style={{ display: "inline-flex", color: MUTED, margin: "0 0 10px" }}>{q ? <Search size={28} /> : tab === "image" ? <Images size={28} /> : <FileText size={28} />}</span>
          <p style={{ color: "var(--ink)", fontSize: 15, fontWeight: 600, margin: "0 0 4px" }}>{q ? "Aucun média ne correspond" : (tab === "image" ? "Aucune image pour l'instant" : "Aucun fichier pour l'instant")}</p>
          <p style={{ color: MUTED, fontSize: 13, margin: 0 }}>{q ? phraseAucunResultat(query, tab === "image" ? "Aucun média" : "Aucun fichier") : "Ajoutez vos photos avec « Importer », ou déposez-les ici depuis un ordinateur."}</p>
        </div>
      ) : tab === "image" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12 }}>
          {assets.map(a => (
            <div key={a.url} className="dam-card" {...carteCliquable(() => toggleSel(a))} aria-pressed={isSel(a)} title="Cliquez pour sélectionner"
              style={{ position: "relative", borderRadius: 14, overflow: "hidden", border: isSel(a) ? "1px solid color-mix(in srgb, var(--ink) 55%, transparent)" : undefined, background: "var(--field)", aspectRatio: "1", cursor: "pointer" }}>
              <Vignette src={a.url} alt="" sizes="200px" onError={e => { e.currentTarget.style.opacity = "0" }} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              <span aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,.5) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 66%, rgba(0,0,0,.4) 100%)", pointerEvents: "none" }} />
              {/* Pastille de sélection (clic = sélectionner, n'ouvre pas le média) */}
              <button className={`dam-sel${isSel(a) ? " on" : ""}`} aria-pressed={isSel(a)} aria-label={isSel(a) ? "Désélectionner" : "Sélectionner"} onClick={e => { e.stopPropagation(); toggleSel(a) }}>
                {isSel(a) && <Check size={15} color="#1a1408" />}
              </button>
              {/* Menu … — points en currentColor pour rester visibles sur le survol doré */}
              <button onClick={e => { e.stopPropagation(); setMenuAsset(a) }} aria-label="Options du média" className="dam-menu">
                <i /><i /><i />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {assets.map(a => (
            <div key={a.url} {...carteCliquable(() => toggleSel(a))} aria-pressed={isSel(a)} title="Cliquez pour sélectionner"
              style={{ display: "flex", alignItems: "center", gap: 11, background: isSel(a) ? "var(--surface-2)" : "var(--surface)", border: `1px solid ${isSel(a) ? "color-mix(in srgb, var(--ink) 45%, transparent)" : "rgba(255,255,255,0.07)"}`, borderRadius: 11, padding: "11px 14px", cursor: "pointer" }}>
              <div aria-hidden style={{ width: 22, height: 22, flexShrink: 0, borderRadius: "50%", background: isSel(a) ? G : "transparent", border: `1.5px solid ${isSel(a) ? G : "rgba(255,255,255,0.35)"}`, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-on-accent)" }}>
                {isSel(a) && <Check size={14} />}
              </div>
              <FileText size={17} color="var(--muted)" style={{ flexShrink: 0 }} />
              <span style={{ flex: 1, color: "var(--ink)", fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{pretty(a.name)}</span>
              <button onClick={e => { e.stopPropagation(); setMenuAsset(a) }} aria-label="Actions du fichier" style={{ ...rowBtn, width: 38, height: 38 }}><MoreHorizontal size={16} /></button>
            </div>
          ))}
        </div>
      )}

      {/* Barre de sélection (sticky bas) — actions groupées, DA dorée */}
      {selCount > 0 && (
        <div style={{ position: "sticky", bottom: 18, zIndex: 15, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", padding: "13px 16px 13px 20px", borderRadius: 14, background: "rgba(20,18,16,.96)", border: "1px solid var(--line-strong)", boxShadow: "0 18px 38px -20px rgba(0,0,0,.9)", backdropFilter: "blur(6px)" }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: "var(--gold-light)" }}>{selCount} média{selCount > 1 ? "s" : ""} sélectionné{selCount > 1 ? "s" : ""}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <button className="dam-selbar-sec" onClick={allSelected ? clearSel : selectAllVisible}>{allSelected ? "Tout désélectionner" : "Tout sélectionner"}</button>
            <button className="dam-selbar-del" aria-disabled={busy} onClick={() => { if (!busy) bulkDelete() }}>
              <Trash2 size={15} /> Supprimer ({selCount})
            </button>
          </div>
        </div>
      )}

      {/* Menu « ⋯ » d'un média : LE menu d'actions du produit (components/mobile/ActionSheet). */}
      <ActionSheet open={menuAsset !== null} titre={menuAsset ? pretty(menuAsset.name) : ""} onFermer={() => setMenuAsset(null)}
        actions={menuAsset ? [
          { icone: copied === menuAsset.url ? <Check size={17} color="var(--success)" /> : <Link2 size={17} />, libelle: copied === menuAsset.url ? "Lien copié" : "Copier le lien", onClick: () => copy(menuAsset.url) },
          { icone: <ExternalLink size={17} />, libelle: "Ouvrir", href: menuAsset.url, externe: true },
          { icone: <Trash2 size={17} />, libelle: "Supprimer", danger: true, onClick: () => { const x = menuAsset; setMenuAsset(null); onDelete(x) } },
        ] : []} />
    </div>
  )
}

const rowBtn: any = { width: 30, height: 30, borderRadius: 8, background: "var(--surface-2)", border: "1px solid var(--line-strong)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: MUTED, flexShrink: 0, textDecoration: "none" }
