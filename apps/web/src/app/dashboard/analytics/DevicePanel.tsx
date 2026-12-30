"use client"

import { useMemo, useState, useEffect } from "react"
import { Smartphone, Monitor, Tablet, Cpu } from "lucide-react"
import { compte } from "@/lib/chiffresLisibles"
import { Tabs } from "@/components/ui/Tabs"
import { ListeClassee } from "./ListeClassee"
import { partsArrondies } from "@/lib/partsArrondies"

// ── Types ─────────────────────────────────────────────────────────────────────
type ScanRow = { device: string; os: string | null; browser: string | null; page_id: string; scanned_at: string }
type ViewRow = { device: string; page_id: string; viewed_at: string }
type PageRow = { id: string; title: string }

interface Props {
  scans:     ScanRow[]
  pageViews: ViewRow[]
  pages:     PageRow[]
}

// ── Config ────────────────────────────────────────────────────────────────────
const DEVICE_CFG: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  mobile:  { label: "Mobile",  icon: <Smartphone size={14} />, color: "var(--accent)" },
  tablet:  { label: "Tablette",icon: <Tablet size={14} />,     color: "#7B61FF" },
  desktop: { label: "Ordinateur", icon: <Monitor size={14} />,    color: "var(--success)" },
  unknown: { label: "Inconnu", icon: <Cpu size={14} />,        color: "var(--muted)" },
}

const OS_COLORS: Record<string, string> = {
  ios:       "var(--accent)",
  android:   "var(--success)",
  windows:   "var(--action)",
  macos:     "#A78BFA",
  linux:     "#F97316",
  other:     "#A8A190",
}

const BROWSER_COLORS: Record<string, string> = {
  chrome:  "#F97316",
  safari:  "var(--action)",
  firefox: "var(--danger)",
  edge:    "#4ADE80",
  samsung: "var(--accent)",
  other:   "#A8A190",
}

const PERIODS = [{ v: 7, l: "7\u00a0j" }, { v: 30, l: "30\u00a0j" }, { v: 90, l: "90\u00a0j" }]

const G     = "var(--accent)"
const MUTED = "var(--muted)"

// Normalise OS/browser vers une clé propre
function normalizeOs(raw: string | null): string {
  if (!raw) return "other"
  const s = raw.toLowerCase()
  if (s.includes("ios") || s.includes("iphone") || s.includes("ipad")) return "ios"
  if (s.includes("android"))  return "android"
  if (s.includes("windows"))  return "windows"
  if (s.includes("mac"))      return "macos"
  if (s.includes("linux"))    return "linux"
  return "other"
}

function normalizeBrowser(raw: string | null): string {
  if (!raw) return "other"
  const s = raw.toLowerCase()
  if (s.includes("samsung"))  return "samsung"
  if (s.includes("chrome"))   return "chrome"
  if (s.includes("safari"))   return "safari"
  if (s.includes("firefox"))  return "firefox"
  if (s.includes("edge"))     return "edge"
  return "other"
}

const OS_LABELS: Record<string, string>      = { ios: "iOS", android: "Android", windows: "Windows", macos: "macOS", linux: "Linux", other: "Autre" }
const BROWSER_LABELS: Record<string, string> = { chrome: "Chrome", safari: "Safari", firefox: "Firefox", edge: "Edge", samsung: "Samsung", other: "Autre" }

// ── Composant principal ───────────────────────────────────────────────────────
export default function DevicePanel({ scans, pageViews, pages, page, periodDays }: Props & { page?: string; periodDays?: number }) {
  const [period, setPeriod] = useState(30)
  const [pageId, setPageId] = useState("all")
  useEffect(() => { if (page != null) setPageId(page) }, [page])                     // dedup #2 : barre du haut
  useEffect(() => { if (periodDays != null) setPeriod(periodDays) }, [periodDays])
  const [tab,    setTab]    = useState<"device" | "os" | "browser">("device")

  const cutoff = useMemo(() => {
    const d = new Date(); d.setDate(d.getDate() - period); return d
  }, [period])

  const fScans = useMemo(() =>
    scans.filter(s => new Date(s.scanned_at) >= cutoff && (pageId === "all" || s.page_id === pageId)),
    [scans, cutoff, pageId])

  const fViews = useMemo(() =>
    pageViews.filter(v => new Date(v.viewed_at) >= cutoff && (pageId === "all" || v.page_id === pageId)),
    [pageViews, cutoff, pageId])

  const total = fScans.length + fViews.length || 1

  // ── Agréger device (scans + views combinés) ───────────────────────────────
  const deviceData = useMemo(() => {
    const map: Record<string, number> = {}
    fScans.forEach(s => { map[s.device] = (map[s.device] || 0) + 1 })
    fViews.forEach(v => { map[v.device] = (map[v.device] || 0) + 1 })
    const lignes = Object.entries(map)
      .map(([key, count]) => ({
        key, count,
        name:  DEVICE_CFG[key]?.label ?? key,
        color: DEVICE_CFG[key]?.color ?? MUTED,
        icon:  DEVICE_CFG[key]?.icon,
      }))
      .sort((a, b) => b.count - a.count)
    // Mêmes parts que la liste (arrondies ensemble) : le sous-titre ne contredit pas la ligne.
    const parts = partsArrondies(lignes.map(l => l.count), total)
    return lignes.map((l, i) => ({ ...l, pct: parts[i] }))
  }, [fScans, fViews, total])

  // ── Agréger OS (scans uniquement — page_views n'a pas os) ─────────────────
  const osData = useMemo(() => {
    const map: Record<string, number> = {}
    fScans.forEach(s => {
      const k = normalizeOs(s.os)
      map[k] = (map[k] || 0) + 1
    })
    const t = fScans.length || 1
    return Object.entries(map)
      .map(([k, count]) => ({
        key: k, count,
        pct:   Math.round((count / t) * 100),
        name:  OS_LABELS[k] ?? k,
        color: OS_COLORS[k] ?? MUTED,
      }))
      .sort((a, b) => b.count - a.count)
  }, [fScans])

  // ── Agréger navigateur ────────────────────────────────────────────────────
  const browserData = useMemo(() => {
    const map: Record<string, number> = {}
    fScans.forEach(s => {
      const k = normalizeBrowser(s.browser)
      map[k] = (map[k] || 0) + 1
    })
    const t = fScans.length || 1
    return Object.entries(map)
      .map(([k, count]) => ({
        key: k, count,
        pct:   Math.round((count / t) * 100),
        name:  BROWSER_LABELS[k] ?? k,
        color: BROWSER_COLORS[k] ?? MUTED,
      }))
      .sort((a, b) => b.count - a.count)
  }, [fScans])

  // Données selon onglet actif
  const activeData = tab === "device" ? deviceData : tab === "os" ? osData : browserData

  // Top device pour le résumé
  const topDevice = deviceData[0]

  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 16, padding: 24, fontFamily: "inherit" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <Smartphone size={16} color="var(--muted)" />
            <h3 style={{ color: "var(--ink)", fontSize: 15, fontWeight: 700, margin: 0 }}>Appareils</h3>
          </div>
          <p style={{ color: MUTED, fontSize: 13, margin: 0 }}>
            {/* v1403 : plus de « 290 visites » (scans + vues additionnés, quand l'écran dit 200 vues). */}
            {topDevice ? <>Surtout sur <span style={{ color: "var(--ink)", fontWeight: 600 }}>{topDevice.name.toLowerCase()}</span> ({topDevice.pct}&nbsp;%)</> : "Aucune visite sur la période"}
          </p>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          {pages.length > 1 && page == null && (
            <select aria-label="Filtrer par page" value={pageId} onChange={e => setPageId(e.target.value)}
              className="ui-select ui-select--compact ui-select--ajuste">
              <option value="all">Toutes les pages</option>
              {pages.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          )}

          {periodDays == null && (
          <div style={{ display: "flex", background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 3, gap: 3 }}>
            {PERIODS.map(o => (
              <button key={o.v} type="button" onClick={() => setPeriod(o.v)} aria-pressed={period === o.v} className={"da-pill" + (period === o.v ? " on" : "")} style={{ minHeight: 44, fontSize: 13 }}>{o.l}</button>
            ))}
          </div>
          )}
        </div>
      </div>

      {/* v1403 : les onglets communs (comme les sections de l'écran), plus des pastilles. */}
      <div style={{ marginBottom: 16 }}>
        <Tabs label="Répartition par" fill={false} value={tab} onChange={v => setTab(v as typeof tab)}
          items={[{ id: "device", label: "Appareil" }, { id: "os", label: "Système" }, { id: "browser", label: "Navigateur" }]} />
      </div>

      {activeData.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 20px", color: MUTED }}>
          <div style={{ marginBottom: 10, color: "var(--faint)" }}><Smartphone size={34} /></div>
          <p style={{ margin: 0, fontSize: 14 }}>Aucune donnée sur cette période</p>
        </div>
      ) : (
        /* v1403 : une seule lecture des mêmes chiffres. L'anneau ET les barres dessinaient deux
           fois la même répartition, chacune dans sa couleur d'arc-en-ciel ; une liste classée à
           barres fines (comme « Pages les plus vues ») se lit d'un coup d'œil, nom, part et nombre. */
        <div>
          <ListeClassee lignes={activeData.map(d => ({ cle: d.key, nom: d.name, nombre: d.count }))} />
          {tab !== "device" && (
            <p style={{ color: MUTED, fontSize: 13, margin: "14px 0 0" }}>
              Basé sur les scans QR · {compte(fScans.length, "événement")}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
