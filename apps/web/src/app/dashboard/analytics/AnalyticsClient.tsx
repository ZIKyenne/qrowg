"use client"

import { lienQrDeLaPage } from "@/lib/qrDeLaPage"
import { PageHeader } from "@/components/ui/PageHeader"
import { ButtonLink } from "@/components/ui/Button"
import { useMemo, useState, useEffect } from "react"
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts"
import { QrCode, Eye, TrendingUp, Smartphone, Globe, BarChart2, ChevronDown, Layers, Users, Printer, Calendar, Lightbulb } from "lucide-react"
import TopLinksPanel from "./TopLinksPanel"
import BlockPerformancePanel from "./BlockPerformancePanel"
import GeoPanel from "./GeoPanel"
import DevicePanel from "./DevicePanel"
import ExportPanel from "./ExportPanel"
import DefinitionsPanel from "./DefinitionsPanel"
import ReportSubscriptionPanel from "./ReportSubscriptionPanel"
import { assezPourConclure, conseilLecture, creneauHoraire, evolutionJournaliere, pluriel, titreSynthese, visitesDuJour } from "./lectureHonnete"
import { buildDailyData, buildDeviceData, buildSourceData, buildScrollFunnel, buildFunnel, buildTapGrid, buildTapsByBlock, countTaps, dansLaPeriode, libellePeriode, PERIODES_JOURS } from "./analyticsAgg"
import { OverviewChart, TopPagesCard } from "./OverviewCards"
import ScrollDepthPanel from "./ScrollDepthPanel"
import ConversionFunnelPanel from "./ConversionFunnelPanel"
import HeatmapPanel from "./HeatmapPanel"
import SupportPanel from "./SupportPanel"
import { buildSupportFunnel, phraseDuMeilleurSupport } from "@/lib/supportFunnel"
import MidiParSupport from "./MidiParSupport"
import type { BilanDuService } from "@/lib/clientsDuService"
import { ligneDeRobot } from "@/lib/robots"
import { nombreFr, evolution as evolutionChiffree } from "@/lib/chiffresLisibles"
import { heureDuCommerce, mentionFuseauDesStats } from "@/lib/jourDuCommerce"
import { phraseTranche } from "@/lib/lectureOrdonnee"
import { useHauteurReservee } from "@/lib/hauteurReservee"

type Profile = { total_scans: number; plan: string; email?: string; full_name?: string } | null
type Page = { id: string; title: string; slug: string; total_views: number; status: string }
type Scan = { scanned_at: string; device: string; country: string | null; page_id: string; qr_code_id?: string | null }
type SupportQr = { id: string; short_code: string; label?: string | null; page_id?: string | null }
type SrcRow = { qr_source?: string | null }
type View = { viewed_at: string; device: string; source: string | null; country: string | null; page_id: string }
type Click = { block_id: string; click_target: string | null; clicked_at: string; page_id: string; block_type?: string }
type BRow    = { id: string; type: string; page_id: string; position: number; is_visible: boolean }
type GeoScan    = { country: string | null; city: string | null; page_id: string; scanned_at: string }
type DeviceScan = { device: string; os: string | null; browser: string | null; page_id: string; scanned_at: string }
type PageEv     = { kind: "scroll" | "impression" | "dwell" | "tap"; ref: string; value?: number | null; x?: number | null; y?: number | null; page_id: string; created_at: string }

interface Props {
  profile: Profile
  pages: Page[]
  recentScans: Scan[]
  recentViews: View[]
  clicks?: Click[]
  blocks?: BRow[]
  geoScans?: GeoScan[]
  deviceScans?: DeviceScan[]
  pageEvents?: PageEv[]
  userEmail?: string
  supportQrs?: SupportQr[]
  supportViews?: SrcRow[]
  supportClicks?: SrcRow[]
  supportLeads?: SrcRow[]
  /** Vague 3 : le service de midi, par page (et « all »), calculé côté serveur. */
  bilansDuMidi?: Record<string, BilanDuService>
}

const GOLD = "var(--accent)"
const NEON = "var(--success)"
const MUTED = "var(--muted)"
// Palette catégorielle calme : l'or d'abord, puis des teintes désaturées qui restent distinguables.
const COLORS = [GOLD, "#A7A69F", "#6FA8A0", "#8C7BC8", "#C08457", "#5E6A8C"]

function formatAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 5) return "à l'instant"
  if (s < 60) return `il y a ${s}s`
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`
  return `il y a ${Math.floor(s / 86400)} j`
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 8, padding: "10px 14px" }}>
      <p style={{ color: "var(--muted)", fontSize: 12, marginBottom: 4 }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color, fontSize: 13, fontWeight: 600 }}>
          {p.name} : {p.value}
        </p>
      ))}
    </div>
  )
}

export default function AnalyticsClient({ profile, pages, recentScans, recentViews, clicks = [], blocks = [], geoScans = [], deviceScans = [], pageEvents = [], userEmail = "", supportQrs = [], supportViews = [], supportClicks = [], supportLeads = [], bilansDuMidi = {} }: Props) {
  // Chaque barre qui reste en haut réserve sa hauteur dans la zone qui défile
  // sous elle : sinon ce qu'on vise au clavier atterrit dessous (lot v143).
  useHauteurReservee()
  const [selectedPage, setSelectedPage] = useState<string>("all")
  const [period, setPeriod] = useState(30)   // barre de contrôle UNIQUE (#2) : pilote tous les panneaux
  // Onglets (handoff Analytics #1) : remplacent le scroll infini de 11 panneaux empilés.
  const [tab, setTab] = useState<"overview" | "content" | "audience" | "supports" | "reports">("overview")
  // État dans l'URL (?tab=&period=) : partage + retour arrière. Lecture au montage, écriture à chaque changement.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const t = p.get("tab")
    if (t && ["overview", "content", "audience", "supports", "reports"].includes(t)) setTab(t as any)
    const per = Number(p.get("period"))
    if ((PERIODES_JOURS as readonly number[]).includes(per)) setPeriod(per)
    // `?page=<id>` : arrivée depuis « Stats » d'une ligne de Mes pages (audit C2).
    const pg = p.get("page")
    if (pg && pages.some(x => x.id === pg)) setSelectedPage(pg)
  }, [])
  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    p.set("tab", tab); p.set("period", String(period))
    if (selectedPage === "all") p.delete("page"); else p.set("page", selectedPage)
    try { window.history.replaceState(null, "", `${window.location.pathname}?${p.toString()}`) } catch {}
  }, [tab, period, selectedPage])

  // Les lignes déjà enregistrées avec `device: "bot"` sortent du compte ici : un
  // aperçu de lien (WhatsApp, Slack, une passerelle de courrier) n'est pas une
  // visite. L'écriture, elle, a cessé côté redirection — cf. lib/robots.ts.
  const scansHumains = useMemo(() => recentScans.filter(s => !ligneDeRobot(s.device)), [recentScans])
  const vuesHumaines = useMemo(() => recentViews.filter(v => !ligneDeRobot(v.device)), [recentViews])
  const robotsEcartes = (recentScans.length - scansHumains.length) + (recentViews.length - vuesHumaines.length)

  // Page choisie, TOUTE la fenêtre chargée (90 j) : sert à savoir s'il existe
  // la moindre donnée — un 7 j vide n'est pas un compte « sans statistiques ».
  const scansDeLaPage = useMemo(() =>
    selectedPage === "all" ? scansHumains : scansHumains.filter(s => s.page_id === selectedPage),
    [scansHumains, selectedPage]
  )
  const vuesDeLaPage = useMemo(() =>
    selectedPage === "all" ? vuesHumaines : vuesHumaines.filter(v => v.page_id === selectedPage),
    [vuesHumaines, selectedPage]
  )
  // ...puis la PÉRIODE choisie. Avant l'audit du 14 novembre, la période ne
  // filtrait que deux cartes : le graphe, la synthèse et le tunnel restaient
  // sur 30 jours quel que soit le bouton enfoncé.
  const filteredScans = useMemo(() => scansDeLaPage.filter(s => dansLaPeriode(s.scanned_at, period)), [scansDeLaPage, period])
  const filteredViews = useMemo(() => vuesDeLaPage.filter(v => dansLaPeriode(v.viewed_at, period)), [vuesDeLaPage, period])

  // QR de la sélection = supports (vitrine/table/flyer…). Le funnel par support est calculé
  // dans SupportPanel via lib/supportFunnel (scans par qr_code_id, vue/clic/conv par qr_source).
  const filteredSupportQrs = useMemo(() =>
    selectedPage === "all" ? supportQrs : supportQrs.filter(q => q.page_id === selectedPage),
    [supportQrs, selectedPage]
  )
  const phraseSupport = useMemo(() => phraseDuMeilleurSupport(buildSupportFunnel({ qrs: filteredSupportQrs, scans: filteredScans, views: supportViews, clicks: supportClicks, conversions: supportLeads })), [filteredSupportQrs, filteredScans, supportViews, supportClicks, supportLeads])

  const dailyData = useMemo(() => buildDailyData(filteredScans, filteredViews, Date.now(), undefined, period), [filteredScans, filteredViews, period])
  const deviceData = useMemo(() => buildDeviceData(filteredScans), [filteredScans])
  const sourceData = useMemo(() => buildSourceData(filteredViews), [filteredViews])

  // Engagement (scroll + impressions de blocs) filtré par page sélectionnée.
  const filteredEvents = useMemo(() =>
    selectedPage === "all" ? pageEvents : pageEvents.filter(e => e.page_id === selectedPage),
    [pageEvents, selectedPage]
  )
  const scrollFunnel = useMemo(() => buildScrollFunnel(filteredEvents), [filteredEvents])
  const tapGrid = useMemo(() => buildTapGrid(filteredEvents, 8, 16), [filteredEvents])
  const tapsByBlock = useMemo(() => buildTapsByBlock(filteredEvents), [filteredEvents])
  const tapTotal = useMemo(() => countTaps(filteredEvents), [filteredEvents])

  // Tunnel de conversion : Vues -> Engagés (défilement ≥50%) -> Actions (clics sur 30j, même page).
  const funnel = useMemo(() => {
    const views = filteredViews.length
    const engaged = filteredEvents.filter(e => e.kind === "scroll" && e.ref === "50").length
    const clicked = clicks.filter(c =>
      (selectedPage === "all" || c.page_id === selectedPage) && dansLaPeriode(c.clicked_at, period)
    ).length
    const steps = buildFunnel([
      { label: "Vues de la page", count: views },
      { label: "Ont fait défiler (≥50%)", count: engaged },
      { label: "Ont cliqué (action)", count: clicked },
    ])
    const conversionRate = views > 0 ? Math.round((clicked / views) * 100) : 0
    const hasEngagementData = filteredEvents.some(e => e.kind === "scroll")
    return { steps, conversionRate, hasEngagementData }
  }, [filteredViews, filteredEvents, clicks, selectedPage, period])

  // Le fuseau qui compte les jours, et le plafond de la mesure : deux phrases
  // que le produit sait dire depuis les lots v101 et v106 (lot v115).
  const mentionFuseau = useMemo(() => mentionFuseauDesStats(
    (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone } catch { return null } })(),
    (profile as any)?.timezone), [profile])
  const trancheScans = phraseTranche(recentScans)
  const totalScans30 = filteredScans.length   // sur la période choisie (le nom est historique)
  const totalViews30 = filteredViews.length
  // Aucune donnée : on masque les sections détaillées (sinon = pile de cartes vides)
  const noData = scansDeLaPage.length === 0 && vuesDeLaPage.length === 0 && (profile?.total_scans || 0) === 0

  // ── Temps réel : visites récentes (10 min), aujourd'hui vs hier, dernier événement ──
  const live = useMemo(() => {
    const nowMs = Date.now()
    const allT = [
      ...filteredScans.map(s => ({ t: s.scanned_at, kind: "Scan QR" })),
      ...filteredViews.map(v => ({ t: v.viewed_at, kind: "Vue page" })),
    ].sort((a, b) => new Date(b.t).getTime() - new Date(a.t).getTime())
    const active = filteredViews.filter(v => nowMs - new Date(v.viewed_at).getTime() < 10 * 60000).length
    // U5 : une visite par QR = un scan + une vue ; on ne les additionne plus,
    // et la journée est celle du commerce (lectureHonnete.visitesDuJour).
    const { aujourdhui: todayN, hier: ydayN } = visitesDuJour(
      filteredScans.map(s => s.scanned_at), filteredViews.map(v => v.viewed_at), (profile as any)?.timezone)
    // Partir de zéro n'est pas « +100 % » : evolutionJournaliere rend null, et
    // la carte dit alors les deux nombres au lieu d'inventer un pourcentage.
    const evo = evolutionJournaliere(todayN, ydayN)
    return { active, todayN, ydayN, evo, last: allT[0] as { t: string; kind: string } | undefined }
  }, [filteredScans, filteredViews, profile])

  // ── Storytelling : une phrase de synthèse plutôt qu'un tableau de chiffres ──
  const story = useMemo(() => {
    if (noData) return null
    const times = [...filteredScans.map(s => s.scanned_at), ...filteredViews.map(v => v.viewed_at)]
    // Source dominante, appareil dominant, heure de pic : trois conclusions. Sous
    // le seuil, l'échantillon ne les autorise pas — on les tait plutôt que de les
    // énoncer avec l'aplomb d'une mesure.
    const assez = assezPourConclure(times.length)
    if (!assez) return { evenements: times.length, assez, topSource: null, topDevice: null, peakHour: null }
    const topSource = sourceData[0]?.name || null
    const topDevice = deviceData[0]?.name || null
    const hourCount: Record<number, number> = {}
    // `getHours()` lisait l'horloge du NAVIGATEUR : le même scan donnait 21 h à
    // Paris, 15 h à la Martinique, 9 h à Tahiti. « Votre heure de pointe » est un
    // fait sur le commerce, pas sur l'appareil qui regarde (lot v108).
    times.forEach(t => { const h = heureDuCommerce(t); if (h !== null) hourCount[h] = (hourCount[h] || 0) + 1 })
    const peakEntry = Object.entries(hourCount).sort((a, b) => b[1] - a[1])[0]
    return { evenements: times.length, assez, topSource, topDevice, peakHour: peakEntry ? Number(peakEntry[0]) : null }
  }, [noData, sourceData, deviceData, filteredScans, filteredViews])

  return (
    <div className="analytics-root" style={{ minHeight: "100dvh", background: "var(--bg)", padding: "22px 24px 44px", fontFamily: "DM Sans, sans-serif", position: "relative", overflowX: "clip", maxWidth: "100%", boxSizing: "border-box" as const }}>
      <style>{`
        @keyframes ring{0%{box-shadow:0 0 0 0 rgba(57,255,143,0.5)}70%{box-shadow:0 0 0 8px rgba(57,255,143,0)}100%{box-shadow:0 0 0 0 rgba(57,255,143,0)}}
        .az{animation:mo-fade-up .5s var(--mo-ease-standard) backwards}
        .az-card{transition:transform .2s var(--mo-ease-standard), box-shadow .2s, border-color .2s}
        .az-card:hover{transform:translateY(-3px);box-shadow:0 16px 38px rgba(0,0,0,0.5)}
        /* Anti-debordement horizontal sur mobile : rien ne sort du cadre, scroll
           vertical uniquement. On empile TOUTES les grilles en 1 colonne (les
           panneaux geo/blocs/appareils utilisent des grilles inline 2 colonnes)
           et on garde les charts/medias dans la largeur. */
        .analytics-root img, .analytics-root svg, .analytics-root canvas,
        .analytics-root .recharts-responsive-container { max-width: 100%; }
        @media (max-width: 860px){
          .analytics-root { padding-left: 14px !important; padding-right: 14px !important; }
          .analytics-root [style*="grid-template-columns"]:not(.az-deux){ grid-template-columns: 1fr !important; }
          .analytics-root [style*="grid-template-columns"]{ gap: 14px !important; }
        }
      `}</style>
      {/* Header */}
      <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative", zIndex: 1 }}>
        <PageHeader kicker="Mesurer" gap={14}
          title={<span style={{ display: "inline-flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>Statistiques
            {/* Badge EN DIRECT masqué tant qu'aucune donnée (audit #04 : pas de « live » trompeur) */}
            {!noData && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "color-mix(in srgb, var(--success) 10%, transparent)", border: "1px solid color-mix(in srgb, var(--success) 30%, transparent)", borderRadius: 999, padding: "2px 9px", verticalAlign: "middle" }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }} />
                <span style={{ color: "var(--success)", fontSize: 11, fontWeight: 700, letterSpacing: ".06em" }}>EN DIRECT</span>
              </span>
            )}
          </span>}
          sub={<>{libellePeriode(period)} · {live.last ? `dernier événement ${formatAgo(live.last.t)}` : "en attente de données"}</>}
          actions={<>
          {/* Filtre page */}
          <select
            aria-label="Filtrer par page" value={selectedPage}
            onChange={e => setSelectedPage(e.target.value)}
            style={{
              background: "var(--field)", border: "1px solid var(--line-strong)",
              borderRadius: 10, color: "var(--ink)", padding: "9px 14px", fontSize: 13.5, cursor: "pointer", minHeight: "var(--cible-pouce)"
            }}
          >
            <option value="all">Toutes les pages</option>
            {pages.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
          {/* Période unique : pilote tous les panneaux (dedup #2) */}
          <div role="group" aria-label="Période" style={{ display: "flex", gap: 8, background: "var(--field)", border: "1px solid var(--line)", borderRadius: 10, padding: 3 }}>
            {PERIODES_JOURS.map(d => (
              <button key={d} type="button" className="stat-cible" aria-pressed={period === d} onClick={() => setPeriod(d)}
                style={{ minHeight: 32, padding: "0 13px", borderRadius: 7, border: `1px solid ${period === d ? "var(--line-strong)" : "transparent"}`, cursor: "pointer", fontSize: 12.5, fontWeight: period === d ? 600 : 500, background: period === d ? "var(--surface-2)" : "transparent", color: period === d ? "var(--ink)" : MUTED, boxShadow: period === d ? "inset 0 -2px 0 var(--accent)" : "none" }}>{d}j</button>
            ))}
          </div>
          </>} />

        {/* ── Onglets (handoff #1) : Vue d'ensemble · Contenu · Audience · Supports · Rapports ── */}
        {!noData && (
          <div data-barre-collante="" role="tablist" aria-label="Sections des statistiques" className="stat-onglets" style={{ position: "sticky", top: 0, zIndex: 20, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", borderBottom: "1px solid #1c1917", marginBottom: 16, background: "color-mix(in srgb, #0d0b09 92%, transparent)", backdropFilter: "blur(10px)", paddingTop: 6, marginTop: -6 }}>
            {[
              { id: "overview" as const, label: "Vue d'ensemble", icon: <BarChart2 size={14} /> },
              { id: "content" as const, label: "Contenu", icon: <Layers size={14} /> },
              { id: "audience" as const, label: "Audience", icon: <Users size={14} /> },
              { id: "supports" as const, label: "Supports", icon: <Printer size={14} /> },
              { id: "reports" as const, label: "Rapports", icon: <Calendar size={14} /> },
            ].map(t => {
              const on = tab === t.id
              return (
                <button key={t.id} role="tab" className="stat-cible" aria-selected={on} onClick={() => setTab(t.id)} style={{ position: "relative", display: "flex", alignItems: "center", gap: 9, padding: "11px 16px 13px", cursor: "pointer", fontSize: 13.5, fontWeight: on ? 700 : 500, color: on ? "#e8c877" : "var(--muted)", background: "none", border: "none", fontFamily: "inherit", transition: "color .2s ease", whiteSpace: "nowrap" }}>
                  {t.icon} {t.label}
                  {on && <span aria-hidden style={{ position: "absolute", left: 10, right: 10, bottom: -1, height: 2, borderRadius: 2, background: "var(--accent)" }} />}
                </button>
              )
            })}
          </div>
        )}

        {/* État vide pédagogique : aucune donnée encore */}
        {noData && (
          <div className="az" style={{ marginBottom: 14, padding: "22px 24px", borderRadius: 16, position: "relative", overflow: "hidden",
            background: "var(--surface)", border: "1px solid var(--line-strong)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 6 }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, borderRadius: 8, background: "var(--surface-2)", color: "var(--accent)" }}><BarChart2 size={15} /></span>
              <span style={{ color: "var(--faint)", fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase" as const }}>Bientôt vos données</span>
            </div>
            <h2 style={{ color: "var(--ink)", fontSize: 18, fontWeight: 600, margin: "0 0 4px", letterSpacing: "-.01em" }}>
              Vos statistiques apparaîtront ici dès le premier scan
            </h2>
            <p style={{ color: "var(--muted)", fontSize: 13, margin: "0 0 14px", lineHeight: 1.55, maxWidth: 620 }}>
              Vous verrez en temps réel : <strong style={{ color: "var(--ink)" }}>scans &amp; vues</strong>, <strong style={{ color: "var(--ink)" }}>pays &amp; villes</strong>, <strong style={{ color: "var(--ink)" }}>appareils</strong>, <strong style={{ color: "var(--ink)" }}>sources de trafic</strong> et vos <strong style={{ color: "var(--ink)" }}>pages les plus performantes</strong>. Lancez-vous pour activer le suivi.
            </p>
            <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
              <a href={lienQrDeLaPage(pages.find(p => p.status === "published")?.id)} className="da-btn-primary da-btn-primary--sm">
                <QrCode className="da-ic" size={15} strokeWidth={2.4} /> <span>Afficher le QR à scanner</span>
              </a>
              {pages.find(p => p.status === "published") && (
                <ButtonLink href={"/" + pages.find(p => p.status === "published")!.slug} target="_blank" rel="noopener noreferrer" variant="ghost" size="sm"><Globe size={14} /> Partager ma page</ButtonLink>
              )}
              <ButtonLink href="/examples" variant="ghost" size="sm"><Eye size={14} /> Voir un exemple</ButtonLink>
            </div>
          </div>
        )}

        {/* ── Synthèse narrative (storytelling) ──────────────────────────── */}
        {!noData && tab === "overview" && story && (
          <div className="az" style={{ marginBottom: 14, padding: "18px 20px", borderRadius: 16, position: "relative", overflow: "hidden",
            background: "var(--surface)", border: "1px solid var(--line-strong)", borderLeft: "3px solid var(--accent)" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12, position: "relative" }}>
              <span style={{ flexShrink: 0, lineHeight: 1.1, color: "var(--accent)" }}>{story.assez && live.evo != null && live.evo < -5 ? <TrendingUp size={19} style={{ transform: "scaleY(-1)" }} /> : <TrendingUp size={19} />}</span>
              <div style={{ minWidth: 0 }}>
                <p style={{ color: "var(--ink)", fontSize: 15, fontWeight: 600, margin: "0 0 3px", letterSpacing: "-.01em" }}>
                  {titreSynthese(story.evenements, live.evo)}
                </p>
                <p style={{ color: "var(--muted)", fontSize: 13.5, margin: 0, lineHeight: 1.55 }}>
                  {pluriel(totalScans30, "scan")} et {pluriel(totalViews30, "vue")} sur {period} jours
                  {story.topSource ? <>, surtout via <strong style={{ color: "var(--ink)" }}>{story.topSource}</strong></> : null}
                  {story.topDevice ? <> sur <strong style={{ color: "var(--ink)" }}>{story.topDevice}</strong></> : null}
                  {story.peakHour != null ? <> · pic d&apos;activité <strong style={{ color: "var(--ink)" }}>{creneauHoraire(story.peakHour)}</strong></> : null}.
                  {!story.assez ? <> C&apos;est encore trop peu pour en tirer une tendance.</> : null}
                  {/* Deux phrases écrites pour ce paragraphe et qu'aucun écran
                      n'appelait : le fuseau qui compte les jours (v101) et la
                      mesure plafonnée (v106). Un chiffre partiel qui ne le dit
                      pas est un chiffre faux (lot v115). */}
                  {mentionFuseau ? <> {mentionFuseau}</> : null}
                  {trancheScans ? <> {trancheScans}</> : null}
                </p>
                {(() => {
                  const advice = conseilLecture(story.evenements, { heurePic: story.peakHour, sourcePrincipale: story.topSource })
                  return advice ? (
                    <p style={{ display: "flex", alignItems: "baseline", gap: 7, color: "var(--accent)", fontSize: 13, fontWeight: 600, margin: "9px 0 0", lineHeight: 1.5 }}>
                      <Lightbulb size={13} style={{ flexShrink: 0 }} /> {advice}
                    </p>
                  ) : null
                })()}
              </div>
            </div>
          </div>
        )}

        {/* ── Bandeau TEMPS RÉEL (masque tant qu'aucune donnee : pas de zeros — audit #04) ── */}
        {!noData && tab === "overview" && (
        <div className="az az-deux" style={{ animationDelay: "60ms", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(150px,100%),1fr))", gap: 10, marginBottom: 10 }}>
          {/* Visites récentes : des lignes de vue, pas des personnes */}
          <div className="az-card" style={{ background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 14, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ width: 9, height: 9, borderRadius: "50%", background: "var(--success)", animation: live.active ? "ring 1.6s infinite" : "mo-pulse 2s infinite" }} />
              <span style={{ color: "var(--muted)", fontSize: 11.5, fontWeight: 600 }}>Visites récentes</span>
            </div>
            <p style={{ color: "var(--ink)", fontSize: 36, fontWeight: 600, margin: 0, lineHeight: 1, letterSpacing: "-.02em", fontVariantNumeric: "tabular-nums" }}>{live.active}</p>
            <p style={{ color: "var(--muted)", fontSize: 11, margin: "2px 0 0" }}>sur les 10 dernières minutes</p>
          </div>
          {/* Aujourd'hui + évolution */}
          <div className="az-card" style={{ background: "var(--surface)", border: "1px solid var(--line-strong)", borderRadius: 14, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
            <p style={{ color: "var(--muted)", fontSize: 11.5, fontWeight: 600, margin: "0 0 8px" }}>Visites aujourd'hui</p>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <p style={{ color: "var(--ink)", fontSize: 36, fontWeight: 600, margin: 0, lineHeight: 1, letterSpacing: "-.02em", fontVariantNumeric: "tabular-nums" }}>{nombreFr(live.todayN)}</p>
              {live.evo != null && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: live.evo >= 0 ? "var(--success)" : "var(--danger)", fontSize: 12.5, fontWeight: 700 }}>
                  {/* « +0% » sur 1000 → 1002 : stable, alors que ça avait bougé.
                      Le chiffre décide encore de la flèche ; c'est son écriture
                      qui passe par le module (lot v102). */}
                  <TrendingUp size={13} style={{ transform: live.evo >= 0 ? "none" : "scaleY(-1)" }} /> {evolutionChiffree(live.todayN, live.ydayN).texte}
                </span>
              )}
            </div>
            <p style={{ color: MUTED, fontSize: 13, margin: "2px 0 0" }}>
              {live.evo != null ? `contre hier (${nombreFr(live.ydayN)}) · un client par QR compte une fois` : "hier : rien · un client par QR compte une fois"}
            </p>
          </div>
          {/* v859 : plus de tuile « Dernier événement » — l'en-tête le dit déjà (« dernier événement à l'instant ») ; elle laissait un trou dans la grille. */}
        </div>
        )}

        {/* KPI Cards (masques tant qu'aucune donnee : audit #04) */}
        {!noData && tab === "overview" && (
        // Deux colonnes dès le téléphone (20 nov.) : sept cartes empilées une par une
        // faisaient défiler deux écrans avant la courbe.
        <div className="az-kpis az-deux" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))", gap: 10, marginBottom: 22 }}>
          {[
            // Sparkline = série PROPRE à la métrique (README #5). Pages actives / Total scans n'ont pas de
            // série journalière -> pas de sparkline (elles n'empruntent pas la courbe des scans).
            { icon: <QrCode size={18} />, label: `Scans (${period}j)`, value: filteredScans.filter(s => Date.now() - new Date(s.scanned_at).getTime() <= period * 864e5).length, color: GOLD, spark: dailyData.map((d: any) => d.scans as number) },
            { icon: <Eye size={18} />, label: `Vues (${period}j)`, value: filteredViews.filter(v => Date.now() - new Date(v.viewed_at).getTime() <= period * 864e5).length, color: "#A7A69F", spark: dailyData.map((d: any) => d.views as number) },
            { icon: <BarChart2 size={18} />, label: "Pages actives", value: pages.filter(p => p.status === "published").length, color: GOLD, spark: undefined as number[] | undefined },
            { icon: <TrendingUp size={18} />, label: "Total scans", value: profile?.total_scans || 0, color: GOLD, spark: undefined as number[] | undefined },
          ].map((kpi, i) => (
            <div key={i} className="az az-card" style={{
              animationDelay: `${120 + i * 60}ms`,
              background: "var(--surface)", border: "1px solid var(--line-strong)",
              borderRadius: 13, padding: "16px 18px",
              display: "flex", alignItems: "center", gap: 14, position: "relative", overflow: "hidden"
            }}>
              <div className="az-kpi-ico" style={{ color: kpi.color, background: "var(--surface-2)", border: "1px solid var(--line)", borderRadius: 9, padding: 10, display: "flex" }}>
                {kpi.icon}
              </div>
              <div>
                <p style={{ color: "var(--muted)", fontSize: 11.5, margin: 0, fontWeight: 500 }}>{kpi.label}</p>
                <p style={{ color: "var(--ink)", fontSize: 26, fontWeight: 600, margin: 0, lineHeight: 1.1, letterSpacing: "-.02em", fontVariantNumeric: "tabular-nums" }}>{(kpi.value as number).toLocaleString("fr-FR")}</p>
              </div>
              {kpi.spark && (() => {
                const arr = kpi.spark.slice(-14); const m = Math.max(...arr, 1)
                return (
                  <div aria-hidden className="az-kpi-spark" style={{ marginLeft: "auto", display: "flex", alignItems: "flex-end", gap: 2, height: 30 }}>
                    {arr.map((v, j) => <span key={j} style={{ width: 4, height: Math.max(2, (v / m) * 30), borderRadius: 1.5, background: v ? kpi.color : "var(--surface-2)" }} />)}
                  </div>
                )
              })()}
            </div>
          ))}
        </div>
        )}

        {/* v863 : le support qui travaille le plus, sans ouvrir l'onglet. */}
        {!noData && tab === "overview" && phraseSupport && (
          <p data-meilleur-support style={{ margin: "-8px 0 22px", color: "var(--ink)", fontSize: 14, lineHeight: 1.5 }}>
            {phraseSupport}{" "}
            <button type="button" onClick={() => setTab("supports")} style={{ background: "none", border: "none", padding: "6px 0", color: "var(--accent)", fontSize: 13.5, fontWeight: 600, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}>Comparer vos supports</button>
          </p>
        )}

        {/* Ce qui a été retiré du compte est dit, pas caché. */}
        {tab === "overview" && robotsEcartes > 0 && (
          <p style={{ color: "var(--muted)", fontSize: 13, margin: "-10px 0 22px" }}>
            {pluriel(robotsEcartes, "aperçu")} de lien {robotsEcartes > 1 ? "écartés" : "écarté"} du compte : un programme qui ouvre votre lien (WhatsApp, Slack, un antivirus de messagerie) n&apos;est pas un visiteur.
          </p>
        )}

        {/* Sections détaillées — masquées tant qu'il n'y a aucune donnée */}
        {!noData && (<>
        {/* ── VUE D'ENSEMBLE : graphique Scans & Vues ── */}
        {tab === "overview" && (
          <div className="az" style={{ animationDelay: "360ms", marginBottom: 18 }}>
            <OverviewChart daily={dailyData} rangeLabel={libellePeriode(period)} />
          </div>
        )}

        {/* ── AUDIENCE : appareils + sources ── */}
        {tab === "audience" && (<>
        <div className="dash-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
          {/* Device */}
          <div style={{
            background: "var(--surface)", border: "1px solid var(--line-strong)",
            borderRadius: 12, padding: "24px"
          }}>
            <h2 style={{ color: "var(--ink)", fontSize: 16, fontWeight: 600, marginBottom: 20, marginTop: 0, display: "flex", alignItems: "center", gap: 8 }}>
              <Smartphone size={16} color={GOLD} /> Appareils
            </h2>
            {deviceData.length === 0 ? (
              <p style={{ color: MUTED, textAlign: "center", marginTop: 40 }}>Pas encore de données</p>
            ) : (
              /* README #7 : un camembert à une seule part ne dit rien → barres de répartition nommées (part + effectif). */
              (() => {
                const total = deviceData.reduce((a, d) => a + (d.value || 0), 0) || 1
                return (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {deviceData.map((d, i) => {
                      const pct = Math.round((d.value / total) * 100)
                      const col = COLORS[i % COLORS.length]
                      return (
                        <div key={d.name} style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <span style={{ width: 9, height: 9, borderRadius: "50%", background: col, flexShrink: 0 }} />
                            <span style={{ flex: 1, color: "var(--ink)", fontSize: 13.5, fontWeight: 600 }}>{d.name}</span>
                            <span style={{ color: GOLD, fontSize: 13, fontWeight: 700 }}>{pct}%</span>
                            <span style={{ width: 34, textAlign: "right", color: MUTED, fontSize: 12.5, fontVariantNumeric: "tabular-nums" }}>{d.value}</span>
                          </div>
                          <span style={{ position: "relative", height: 8, borderRadius: 4, background: "rgba(255,255,255,0.06)", overflow: "hidden", display: "block" }}>
                            <span style={{ position: "absolute", inset: "0 auto 0 0", width: `${pct}%`, borderRadius: 4, background: col }} />
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )
              })()
            )}
          </div>

          {/* Source */}
          <div style={{
            background: "var(--surface)", border: "1px solid var(--line-strong)",
            borderRadius: 12, padding: "24px"
          }}>
            <h2 style={{ color: "var(--ink)", fontSize: 16, fontWeight: 600, marginBottom: 20, marginTop: 0, display: "flex", alignItems: "center", gap: 8 }}>
              <Globe size={16} color={NEON} /> Sources de trafic
            </h2>
            {sourceData.length === 0 ? (
              <p style={{ color: MUTED, textAlign: "center", marginTop: 40 }}>Pas encore de données</p>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={sourceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: MUTED, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} width={60} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Vues" radius={[0, 4, 4, 0]}>
                    {sourceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        </>)}

        {/* ── CONTENU : liens + blocs + tunnel/profondeur ── */}
        {tab === "content" && (<>
        <div style={{ marginBottom: 24 }}>
          <TopLinksPanel
            clicks={clicks}
            pageViews={filteredViews}
            pages={pages}
            page={selectedPage}
            periodDays={period}
          />
        </div>

        {/* ── Performance blocs ─────────────────────────────────────────── */}
        <div style={{ marginBottom: 24 }}>
          <BlockPerformancePanel
            blocks={blocks}
            clicks={clicks}
            pageViews={filteredViews}
            pages={pages}
            events={filteredEvents}
            page={selectedPage}
            periodDays={period}
          />
        </div>

        {/* ── Tunnel de conversion + Profondeur de lecture ──────────────── */}
        <div style={{ marginBottom: 24, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          <ConversionFunnelPanel steps={funnel.steps} conversionRate={funnel.conversionRate} hasEngagementData={funnel.hasEngagementData} />
          <ScrollDepthPanel funnel={scrollFunnel} />
        </div>
        </>)}

        {/* ── SUPPORTS : ROI par support physique ── */}
        {tab === "supports" && (
        <div style={{ marginBottom: 24 }}>
          {/* Vague 3 : la question du service, avant l'entonnoir sur la période. */}
          <MidiParSupport bilan={bilansDuMidi[selectedPage] ?? bilansDuMidi.all ?? null} qrs={supportQrs as any} pages={pages as any} />
          <SupportPanel qrs={filteredSupportQrs} scans={filteredScans} views={supportViews} clicks={supportClicks} leads={supportLeads} />
        </div>
        )}

        {/* ── AUDIENCE (suite) : carte de chaleur + géo + appareils ── */}
        {tab === "audience" && (<>
        <div style={{ marginBottom: 24 }}>
          <HeatmapPanel grid={tapGrid} byBlock={tapsByBlock} total={tapTotal} blocks={blocks} />
        </div>

        {/* ── Géographie ──────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 24 }}>
          <GeoPanel
            scans={geoScans}
            pageViews={filteredViews}
            pages={pages}
            page={selectedPage}
            periodDays={period}
          />
        </div>

        {/* ── Appareils ──────────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 24 }}>
          <DevicePanel
            scans={deviceScans}
            pageViews={filteredViews}
            pages={pages}
            page={selectedPage}
            periodDays={period}
          />
        </div>
        </>)}

        {/* ── RAPPORTS : export CSV + abonnements ── */}
        {tab === "reports" && (<>
        <div style={{ marginBottom: 24 }}>
          <ExportPanel
            plan={profile?.plan ?? "free"}
            pages={pages}
            views={filteredViews}
            scans={recentScans as any}
            clicks={clicks}
            blocks={blocks}
            geoScans={geoScans}
          />
        </div>

        {/* ── Rapports automatiques ───────────────────────────────────────── */}
        <div style={{ marginBottom: 24 }}>
          <ReportSubscriptionPanel
            userEmail={userEmail || profile?.email || ""}
            plan={profile?.plan ?? "free"}
          />
        </div>
        </>)}

        {/* ── VUE D'ENSEMBLE (suite) : Top pages ── */}
        {tab === "overview" && (
          <TopPagesCard pages={pages} />
        )}

        {/* Q30 — les définitions, sous les chiffres qu'elles expliquent. Elles
            viennent de la même source que la vitrine : un compteur ne peut pas
            vouloir dire une chose ici et une autre sur la page d'accueil. */}
        <div style={{ marginTop: 24 }}>
          <DefinitionsPanel />
        </div>
        </>)}

      </div>
    </div>
  )
}
