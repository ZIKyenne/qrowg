import { rapportOuPire, niveauContraste, CONTRASTE_FRANC, CONTRASTE_JUSTE } from "@/lib/contrasteQr"
import { SCHEMA_ECRIT, SCHEMAS_ADMIS, schemaAdmis } from "@/lib/schemaDeLien"
import { EMBED_HOTES } from "@/lib/hotesDeCadre.mjs"
import { construireVCard, echapperVCard, separerNom } from "@/lib/vcard"
import { chezLeCommerce, dateChezLeCommerce, fuseauDuBloc } from "@/lib/heureDuCommerce"
import { etatDesConges, phrasePendantConges } from "@/lib/congesDates"
// QRowg Builder — Types & Definitions

// ── Types de base ─────────────────────────────────────────────────────────────
export type BlockContent = Record<string, string>

export interface Block {
  id: string
  type: string
  content: BlockContent
  visible: boolean
  draft?: boolean
  locked?: boolean
}

export interface PageTheme {
  name: string
  // ── Design tokens couleurs ────────────────────────────────────────────────
  bg: string           // Fond global de la page
  surface: string      // Fond des cartes / blocs
  primary: string      // Couleur primaire (boutons, CTA)
  secondary?: string   // Couleur secondaire
  accent: string       // Accent / highlights
  text: string         // Texte principal
  muted: string        // Texte secondaire / placeholder
  border?: string      // Couleur des bordures
  // ── Typographie ──────────────────────────────────────────────────────────
  fontDisplay: string
  fontBody: string
  // ── Fond ─────────────────────────────────────────────────────────────────
  bgMode: "solid" | "gradient" | "pattern" | "image" | "mesh" | "radial"
  bgGradient?: string
  bgPattern?: string
  bgImage?: string
  // ── Effets visuels (optionnels, utilisés par les presets) ──────────────────
  effect_glow?: boolean
  effect_noise?: boolean
  effect_vignette?: boolean
  glow_color?: string
  glow_intensity?: number
  glow_size?: number
  noise_opacity?: number
  vignette_intensity?: number
  mesh_c1?: string
  mesh_c2?: string
  mesh_c3?: string
  mesh_blur?: number
  pattern_color?: string
  pattern_opacity?: number
  pattern_size?: number
  // ── Style global des blocs ─────────────────────────────────────────────────
  // Défauts hérités par TOUS les blocs (clés réservées __), écrasés par le style propre à chaque bloc.
  // Ex : { __radius: "M", __shadow: "Douce", __glass: true, __anim: "Fondu" }. Absent = aucun style global.
  blockStyle?: Record<string, string | boolean>
  // ── Animation d'entrée (feature Pro+, gatée côté serveur au rendu public) ──
  intro_enabled?: boolean
  intro_style?: string      // "reveal" | "fade" | "curtain" | "pulse" | "ring" | "stack"
  intro_duration?: number   // ms (garde-fou 800–3000 côté builder)
  // ── Preset metadata ───────────────────────────────────────────────────────
  category?: string
  emoji?: string
  tags?: string[]
}

// ─────────────────────────────────────────────────────────────────────────────
// THÈME DE PAGE — FORMAT UNIFIÉ (source de vérité)
// -----------------------------------------------------------------------------
// • Format CANONIQUE = l'interface PageTheme ci-dessus (camelCase : bg, fontDisplay,
//   bgMode…). C'est le SEUL format manipulé par le Builder et le rendu public.
// • Format de STOCKAGE = identique au canonique (Stratégie A : le JSON `pages.theme`
//   est écrit tel quel). Pas de conversion snake_case ↔ camelCase en base.
// • Compatibilité : `normalizePageTheme` accepte aussi d'anciens formats connus
//   (background/font_display/bg_mode… d'un ancien défaut de création, alias snake_case)
//   et les ramène au canonique À LA LECTURE. Une page ancienne se « migre » d'elle-même
//   à sa prochaine sauvegarde (aucune migration SQL nécessaire).
// • Défaut : `DEFAULT_PAGE_THEME`, UNIQUE source utilisée par la création, le Builder,
//   le rendu public et le normaliseur.
// • Ajouter une propriété : l'ajouter à l'interface PageTheme, à DEFAULT_PAGE_THEME si
//   elle a un défaut, et la préserver dans `normalizePageTheme` (sinon elle sera ignorée).
// -----------------------------------------------------------------------------

export const DEFAULT_PAGE_THEME: PageTheme = {
  name: "Midnight Gold",
  bg: "#080808", surface: "#111009", primary: "#C9A84C", accent: "#39FF8F",
  text: "#F5F0E8", muted: "#A8A190",
  fontDisplay: "Fraunces", fontBody: "DM Sans",
  bgMode: "solid",
}

const BG_MODES = ["solid", "gradient", "pattern", "image", "mesh", "radial"] as const

// Couleur sûre : hex / rgb(a) / hsl(a) / var(--…). Sinon → fallback.
function themeColor(v: any, fallback: string): string {
  if (typeof v !== "string") return fallback
  const s = v.trim()
  if (!s || s.length > 100) return fallback
  if (/^#[0-9a-fA-F]{3,8}$/.test(s)) return s
  if (/^(rgb|hsl)a?\([0-9.,%\s/-]+\)$/i.test(s)) return s
  if (/^var\(--[\w-]+\)$/.test(s)) return s
  return fallback
}
// Couleur optionnelle : renvoie undefined si absente/invalide (ne pose pas de défaut).
function themeColorOpt(v: any): string | undefined {
  if (typeof v !== "string" || !v.trim()) return undefined
  const c = themeColor(v, "")
  return c || undefined
}
// Valeur CSS (gradient/mesh/image) : chaîne bornée, sans vecteur d'injection.
function themeCss(v: any): string | undefined {
  if (typeof v !== "string") return undefined
  const s = v.trim()
  if (!s || s.length > 400) return undefined
  if (/javascript:|<|expression\s*\(/i.test(s)) return undefined
  return s
}
// Nom de police : chaîne courte sans caractères CSS dangereux. Sinon → fallback.
function themeFont(v: any, fallback: string): string {
  if (typeof v !== "string") return fallback
  const s = v.trim()
  if (!s || s.length > 60 || /[<>{};"]/.test(s)) return fallback
  return s
}
function themeNum(v: any): number | undefined {
  const n = typeof v === "string" ? parseFloat(v) : typeof v === "number" ? v : NaN
  return isFinite(n) ? n : undefined
}

// Normalise n'importe quelle entrée (canonique, ancien format, JSON, null, invalide…)
// en un PageTheme COMPLET et sûr. Ne lance jamais d'exception sur donnée malformée.
export function normalizePageTheme(input: unknown): PageTheme {
  let raw: any = input
  if (typeof raw === "string") { try { raw = JSON.parse(raw) } catch { raw = null } }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...DEFAULT_PAGE_THEME }

  const d = DEFAULT_PAGE_THEME
  // Prend la 1re clé non vide parmi des alias (canonique d'abord, puis formats hérités).
  const pick = (...keys: string[]) => { for (const k of keys) { const v = raw[k]; if (v != null && v !== "") return v } return undefined }

  const bgModeRaw = pick("bgMode", "bg_mode")
  const bgMode = BG_MODES.includes(bgModeRaw) ? bgModeRaw : d.bgMode

  const t: PageTheme = {
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name : d.name,
    bg: themeColor(pick("bg", "background", "background_color"), d.bg),
    surface: themeColor(pick("surface", "surface_color"), d.surface),
    primary: themeColor(pick("primary", "primary_color"), d.primary),
    accent: themeColor(pick("accent", "accent_color"), d.accent),
    text: themeColor(pick("text", "text_color"), d.text),
    muted: themeColor(pick("muted", "muted_color"), d.muted),
    fontDisplay: themeFont(pick("fontDisplay", "font_display"), d.fontDisplay),
    fontBody: themeFont(pick("fontBody", "font_body", "font_family"), d.fontBody),
    bgMode,
  }

  // ── Optionnels : préservés uniquement si présents ET valides ──────────────
  const secondary = themeColorOpt(pick("secondary", "secondary_color")); if (secondary) t.secondary = secondary
  const border = themeColorOpt(pick("border", "border_color")); if (border) t.border = border
  const bgGradient = themeCss(pick("bgGradient", "bg_gradient")); if (bgGradient) t.bgGradient = bgGradient
  const bgImage = themeCss(pick("bgImage", "bg_image")); if (bgImage) t.bgImage = bgImage
  const bgPattern = pick("bgPattern", "bg_pattern"); if (typeof bgPattern === "string" && bgPattern.length <= 40) t.bgPattern = bgPattern

  // Effets visuels
  if (raw.effect_glow === true) t.effect_glow = true
  if (raw.effect_noise === true) t.effect_noise = true
  if (raw.effect_vignette === true) t.effect_vignette = true
  const glowColor = themeColorOpt(raw.glow_color); if (glowColor) t.glow_color = glowColor
  const glowIntensity = themeNum(raw.glow_intensity); if (glowIntensity !== undefined) t.glow_intensity = Math.max(0, Math.min(100, glowIntensity))
  const glowSize = themeNum(raw.glow_size); if (glowSize !== undefined) t.glow_size = Math.max(0, Math.min(2000, glowSize))
  const noiseOpacity = themeNum(raw.noise_opacity); if (noiseOpacity !== undefined) t.noise_opacity = Math.max(0, Math.min(100, noiseOpacity))
  const vignetteIntensity = themeNum(raw.vignette_intensity); if (vignetteIntensity !== undefined) t.vignette_intensity = Math.max(0, Math.min(100, vignetteIntensity))
  const meshC1 = themeColorOpt(raw.mesh_c1); if (meshC1) t.mesh_c1 = meshC1
  const meshC2 = themeColorOpt(raw.mesh_c2); if (meshC2) t.mesh_c2 = meshC2
  const meshC3 = themeColorOpt(raw.mesh_c3); if (meshC3) t.mesh_c3 = meshC3
  const meshBlur = themeNum(raw.mesh_blur); if (meshBlur !== undefined) t.mesh_blur = Math.max(0, Math.min(500, meshBlur))
  const patternColor = themeColorOpt(raw.pattern_color); if (patternColor) t.pattern_color = patternColor
  const patternOpacity = themeNum(raw.pattern_opacity); if (patternOpacity !== undefined) t.pattern_opacity = Math.max(0, Math.min(100, patternOpacity))
  const patternSize = themeNum(raw.pattern_size); if (patternSize !== undefined) t.pattern_size = Math.max(0, Math.min(500, patternSize))

  // Style global des blocs (Record de string|boolean)
  if (raw.blockStyle && typeof raw.blockStyle === "object" && !Array.isArray(raw.blockStyle)) {
    const bs: Record<string, string | boolean> = {}
    for (const [k, v] of Object.entries(raw.blockStyle)) if (typeof v === "string" || typeof v === "boolean") bs[k] = v
    if (Object.keys(bs).length) t.blockStyle = bs
  }

  // Animation d'entrée
  if (raw.intro_enabled === true) t.intro_enabled = true
  if (typeof raw.intro_style === "string" && raw.intro_style.length <= 40) t.intro_style = raw.intro_style
  const introDuration = themeNum(raw.intro_duration); if (introDuration !== undefined) t.intro_duration = Math.max(0, Math.min(10000, introDuration))

  // Métadonnées de preset
  if (typeof raw.category === "string") t.category = raw.category
  if (typeof raw.emoji === "string") t.emoji = raw.emoji
  if (Array.isArray(raw.tags)) t.tags = raw.tags.filter((x: any) => typeof x === "string")

  return t
}

// Fusionne un patch (préréglage partiel) sur une base, puis normalise le résultat.
export function mergePageTheme(base: unknown, patch: unknown): PageTheme {
  const b = normalizePageTheme(base)
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) return b
  return normalizePageTheme({ ...b, ...(patch as object) })
}

// Utilitaires couleurs
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = hex.replace("#","").match(/.{2}/g)
  if (!m || m.length < 3) return null
  return { r: parseInt(m[0],16), g: parseInt(m[1],16), b: parseInt(m[2],16) }
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r,g,b), min = Math.min(r,g,b)
  let h = 0, s = 0
  const l = (max+min)/2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d/(2-max-min) : d/(max+min)
    switch(max) {
      case r: h = ((g-b)/d + (g<b?6:0))/6; break
      case g: h = ((b-r)/d + 2)/6; break
      case b: h = ((r-g)/d + 4)/6; break
    }
  }
  return { h: Math.round(h*360), s: Math.round(s*100), l: Math.round(l*100) }
}

// Dérivé de lib/contrasteQr : cette fonction recalculait la même formule, avec
// une luminance de 0 pour une couleur invalide — donc un rapport de 21 pour 1,
// soit « contraste parfait » sur une couleur qu'on n'arrive même pas à lire.
export function contrastRatio(hex1: string, hex2: string): number {
  return rapportOuPire(hex1, hex2)
}

export function wcagLevel(ratio: number): "AAA" | "AA" | "fail" {
  if (ratio >= CONTRASTE_FRANC) return "AAA"   // seuils PARTAGÉS (lib/contrasteQr) :
  if (ratio >= CONTRASTE_JUSTE) return "AA"    // 7 et 4,5 vivaient ici en dur
  return "fail"
}

// Formes en découpe (clip-path) : le contour/glow doit passer par filter:drop-shadow, pas box-shadow.
export function isClipShape(shape?: string): boolean {
  return shape === "hexagone" || shape === "diamant"
}

// Fond de l'avatar quand il n'y a pas de photo (initiales). Partagé éditeur ↔ page publique.
export function avatarBgStyle(kind: string | undefined, c1: string, c2: string): Record<string, string> {
  switch (kind) {
    case "uni":  return { background: c1 }
    case "halo": return { background: `radial-gradient(circle at 50% 32%, ${c2}, ${c1})` }
    case "mesh": return { background: `radial-gradient(circle at 18% 20%, ${c1}, transparent 60%), radial-gradient(circle at 82% 72%, ${c2}, transparent 60%), ${c1}` }
    default:     return { background: `linear-gradient(135deg, ${c1}, ${c2})` } // dégradé
  }
}

// Contour + glow + ombre d'un avatar (partagé éditeur ↔ page publique). Gère clip-path via drop-shadow.
export function avatarDecoStyle(shape: string | undefined, borderKind: string | undefined, shadowKind: string | undefined, accent: string): Record<string, string> {
  const clip = isClipShape(shape)
  // 1) Contour + lueur
  let border = clip ? "" : `3px solid ${accent}55`, glowColor = `${accent}30`, glowPx = 9
  switch (borderKind) {
    case "aucun":    border = "none"; glowColor = ""; break
    case "or":       border = clip ? "" : "3px solid #D4AF37"; glowColor = "rgba(212,175,55,0.45)"; glowPx = 10; break
    case "neon":     border = clip ? "" : `2px solid ${accent}`; glowColor = accent; glowPx = 13; break
    case "lumineux": border = clip ? "" : "2px solid rgba(255,255,255,0.55)"; glowColor = "rgba(255,255,255,0.5)"; glowPx = 11; break
  }
  if (clip && border !== "none") border = ""
  if (!clip && glowColor) glowColor = borderKind === "neon" ? `${accent}66` : glowColor // glow un peu plus doux en box-shadow
  // 2) Ombre de profondeur
  const depth = shadowKind === "douce" ? "0 6px 16px rgba(0,0,0,0.25)"
    : shadowKind === "profonde" ? "0 14px 30px rgba(0,0,0,0.5)"
    : shadowKind === "flottante" ? "0 22px 40px rgba(0,0,0,0.45)" : ""
  const out: Record<string, string> = {}
  if (border) out.border = border
  else if (borderKind === "aucun") out.border = "none"
  if (clip) {
    const f: string[] = []
    if (glowColor) f.push(`drop-shadow(0 0 ${glowPx}px ${glowColor})`)
    if (depth) f.push(`drop-shadow(${depth})`)
    if (f.length) out.filter = f.join(" ")
  } else {
    const s: string[] = []
    if (glowColor) s.push(`0 0 ${glowPx + 4}px ${glowColor}`)
    if (depth) s.push(depth)
    if (s.length) out.boxShadow = s.join(", ")
  }
  return out
}

// Forme d'un avatar (source unique partagée éditeur ↔ page publique).
export function avatarShapeStyle(shape?: string): Record<string, string | number> {
  switch (shape) {
    case "carré":    return { borderRadius: "8%" }
    case "arrondi":  return { borderRadius: "22%" }
    case "squircle": return { borderRadius: "32%" }
    case "hexagone": return { clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)", borderRadius: "0" }
    case "diamant":  return { clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)", borderRadius: "0" }
    default:         return { borderRadius: "50%" } // cercle
  }
}

// Style de fond d'une page selon son bgMode + effets.
// Source unique partagée éditeur (aperçu) ↔ page publique pour garantir le WYSIWYG.
// Dégradés nommés pour le studio de bannière (parité builder <-> public)
export const BANNER_GRADIENTS: Record<string, [string, string, number]> = {
  or_nuit: ["#C9A84C", "#1a1206", 135],
  aurore: ["#7c3aed", "#ec4899", 135],
  ocean: ["#0ea5e9", "#1e3a8a", 135],
  coucher: ["#f97316", "#be123c", 135],
  violet: ["#8b5cf6", "#4c1d95", 135],
  menthe: ["#39FF8F", "#065f46", 135],
  corail: ["#fb7185", "#f43f5e", 135],
}

// Style de fond d'une bannière (image / gradient / color) — partagé builder & public
export function bannerBackgroundStyle(c: any, accent = "#C9A84C"): Record<string, string> {
  const type = c.banner_type || (c.src ? "image" : "gradient")
  if (type === "color") return { background: c.bg_color || "#1a1a1a" }
  if (type === "gradient") {
    if (c.grad_preset === "personnalise") {
      return { background: `linear-gradient(135deg, ${c.grad_c1 || accent}, ${c.grad_c2 || "#1a1206"})` }
    }
    const g = BANNER_GRADIENTS[c.grad_preset as string] || BANNER_GRADIENTS.or_nuit
    return { background: `linear-gradient(${g[2]}deg, ${g[0]}, ${g[1]})` }
  }
  return {} // image géré par une balise <img> séparée
}

// Hauteur d'une bannière : slider en px prioritaire, sinon fallback sur les presets sm/md/lg/xl
export function bannerHeight(c: any, base: "editor" | "public" = "public"): number {
  const px = parseInt(c.height_px)
  if (px && px >= 40) return px
  const map: Record<string, [number, number]> = { sm: [70, 120], md: [100, 180], lg: [140, 260], xl: [180, 340] }
  const [ed, pub] = map[c.height as string] || map.md
  return base === "editor" ? ed : pub
}

// Style de l'image de bannière : cadrage (focus rapide OU position précise x/y) + zoom.
// Parité builder <-> public. Le conteneur doit être en overflow:hidden.
export function bannerImageStyle(c: any): Record<string, any> {
  const zoom = Math.max(1, parseFloat(c.img_zoom) || 1)
  const hasPos = c.img_pos_x !== undefined && c.img_pos_x !== "" && c.img_pos_x !== null
  let objectPosition: string
  let px = 50, py = 50
  if (hasPos) {
    px = Math.min(100, Math.max(0, parseFloat(c.img_pos_x)))
    py = (c.img_pos_y !== undefined && c.img_pos_y !== "" && c.img_pos_y !== null) ? Math.min(100, Math.max(0, parseFloat(c.img_pos_y))) : 50
    objectPosition = `${px}% ${py}%`
  } else {
    objectPosition = c.img_focus === "top" ? "center top" : c.img_focus === "bottom" ? "center bottom" : "center"
    py = c.img_focus === "top" ? 0 : c.img_focus === "bottom" ? 100 : 50
  }
  const st: Record<string, any> = { objectFit: "cover", objectPosition, transform: zoom > 1 ? `scale(${zoom})` : undefined, transformOrigin: `${px}% ${py}%` }
  const f: string[] = []
  const br = parseInt(c.img_brightness); if (br && br !== 100) f.push(`brightness(${br}%)`)
  const co = parseInt(c.img_contrast); if (co && co !== 100) f.push(`contrast(${co}%)`)
  const sa = parseInt(c.img_saturate); if ((c.img_saturate !== undefined && c.img_saturate !== "") && sa !== 100) f.push(`saturate(${sa}%)`)
  const gr = parseInt(c.img_grayscale); if (gr) f.push(`grayscale(${gr}%)`)
  const se = parseInt(c.img_sepia); if (se) f.push(`sepia(${se}%)`)
  const bl = parseFloat(c.img_blur); if (bl) f.push(`blur(${bl}px)`)
  if (f.length) st.filter = f.join(" ")
  return st
}

// Filtres image prédéfinis : appliquent plusieurs valeurs d'un coup
export const BANNER_IMG_FILTERS: { key: string; label: string; v: Record<string, string> }[] = [
  { key: "none", label: "Aucun", v: { img_brightness: "100", img_contrast: "100", img_saturate: "100", img_grayscale: "0", img_sepia: "0" } },
  { key: "nb", label: "N&B", v: { img_grayscale: "100", img_contrast: "108", img_saturate: "100", img_sepia: "0", img_brightness: "100" } },
  { key: "vintage", label: "Vintage", v: { img_sepia: "38", img_contrast: "110", img_saturate: "88", img_brightness: "104", img_grayscale: "0" } },
  { key: "vif", label: "Vif", v: { img_saturate: "155", img_contrast: "116", img_brightness: "102", img_grayscale: "0", img_sepia: "0" } },
  { key: "doux", label: "Doux", v: { img_saturate: "92", img_contrast: "94", img_brightness: "106", img_grayscale: "0", img_sepia: "8" } },
  { key: "chaud", label: "Chaud", v: { img_sepia: "22", img_saturate: "120", img_brightness: "103", img_contrast: "104", img_grayscale: "0" } },
]

// Typographie du titre de bannière (parité builder <-> public). Polices déjà chargées côté public.
export const BANNER_FONTS: Record<string, string> = {
  serif: "Fraunces, serif",
  sans: "DM Sans, sans-serif",
  display: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
}
export function bannerTitleStyle(c: any, base: "editor" | "public", color: string, fontDisplay: string): Record<string, any> {
  const fam = c.title_font && c.title_font !== "auto" ? (BANNER_FONTS[c.title_font as string] || fontDisplay) : fontDisplay
  const size = parseInt(c.title_size) || (base === "editor" ? 16 : 24)
  const weight = parseInt(c.title_weight) || 700
  const track = (c.title_tracking !== undefined && c.title_tracking !== "") ? parseFloat(c.title_tracking) : 0
  const st: Record<string, any> = { color, fontFamily: fam, fontSize: size, fontWeight: weight, letterSpacing: track, margin: 0, lineHeight: 1.15 }
  if (c.title_transform && c.title_transform !== "none") st.textTransform = c.title_transform
  const eff = c.title_effect
  if (eff === "glow") st.textShadow = `0 0 16px ${color}, 0 2px 8px rgba(0,0,0,0.5)`
  else if (eff === "outline") { st.WebkitTextStroke = "1px rgba(0,0,0,0.55)"; st.textShadow = "0 1px 3px rgba(0,0,0,0.4)" }
  else if (eff === "none") st.textShadow = "none"
  else st.textShadow = "0 2px 8px rgba(0,0,0,0.5)" // défaut : lisibilité
  return st
}

// Animations de bannière (parité builder <-> public). Classe sur le conteneur : `qfb qfb-<anim>`.
// Éléments enfants : .qfb-media (image/dégradé), .qfb-content (texte), .qfb-shine (reflet shimmer).
export const BANNER_ANIM_CSS = `
@keyframes qfbKen{0%{transform:scale(1) translate(0,0)}100%{transform:scale(1.14) translate(-2.5%,-2.5%)}}
@keyframes qfbZoom{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
@keyframes qfbShimmer{0%{transform:translateX(-130%) skewX(-12deg)}100%{transform:translateX(130%) skewX(-12deg)}}
@keyframes qfbFlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes qfbFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes qfbPulse{0%,100%{opacity:.82}50%{opacity:1}}
@keyframes qfbAurora{0%{transform:translate(-8%,-6%) rotate(0deg) scale(1.1)}100%{transform:translate(8%,6%) rotate(24deg) scale(1.25)}}
.qfb-aurora-layer{animation:qfbAurora 14s ease-in-out infinite alternate}
.qfb-kenburns .qfb-media{animation:qfbKen 20s ease-in-out infinite alternate;transform-origin:center}
.qfb-zoom .qfb-media{animation:qfbZoom 10s ease-in-out infinite}
.qfb-gradient_flow .qfb-media{background-size:220% 220%!important;animation:qfbFlow 9s linear infinite}
.qfb-shimmer .qfb-shine{position:absolute;top:0;bottom:0;left:0;width:60%;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,0.28) 50%,transparent 65%);animation:qfbShimmer 3.8s ease-in-out infinite;pointer-events:none}
.qfb-floating .qfb-content{animation:qfbFloat 5.5s ease-in-out infinite}
.qfb-pulse .qfb-content{animation:qfbPulse 3.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.qfb-media,.qfb-content,.qfb-shine,.qfb-aurora-layer{animation:none!important}}
`

// Texture de grain cinématographique (SVG inline, aucune requête réseau)
export const BANNER_NOISE_URL = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"

// Calques d'overlay d'une bannière (parité builder <-> public). Empilés sur le média.
// fx : verre / grain / mesh / aurora ; voile de lisibilité ; teinte couleur + mode de fusion.
export function bannerOverlayLayers(c: any, accent = "#C9A84C"): { className?: string; style: Record<string, any> }[] {
  const layers: { className?: string; style: Record<string, any> }[] = []
  const abs = { position: "absolute" as const, inset: 0 }
  const fx = c.fx_overlay
  if (fx === "glass") layers.push({ style: { ...abs, backdropFilter: "blur(7px)", WebkitBackdropFilter: "blur(7px)", background: "linear-gradient(135deg,rgba(255,255,255,0.14),rgba(255,255,255,0.03))", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.28)" } })
  else if (fx === "noise") layers.push({ style: { ...abs, backgroundImage: `url("${BANNER_NOISE_URL}")`, opacity: 0.14, mixBlendMode: "overlay" } })
  else if (fx === "mesh") layers.push({ style: { ...abs, background: `radial-gradient(at 18% 20%, ${accent}66, transparent 48%),radial-gradient(at 82% 12%, #9146FF55, transparent 50%),radial-gradient(at 55% 92%, #38BDF855, transparent 55%)`, mixBlendMode: "screen" } })
  else if (fx === "aurora") layers.push({ className: "qfb-aurora-layer", style: { position: "absolute", inset: "-35%", background: "linear-gradient(120deg,rgba(57,255,143,0.28),rgba(145,70,255,0.22),rgba(56,189,248,0.26))", filter: "blur(26px)", mixBlendMode: "screen" } })
  const voile = c.overlay_gradient === "bottom" ? "linear-gradient(to top, rgba(0,0,0,0.55), transparent 65%)"
    : c.overlay_gradient === "full" ? "linear-gradient(to top, rgba(0,0,0,0.5), rgba(0,0,0,0.15))" : null
  if (voile) layers.push({ style: { ...abs, background: voile } })
  if (c.overlay_color && parseFloat(c.overlay_opacity || "0") > 0) layers.push({ style: { ...abs, background: c.overlay_color, opacity: parseFloat(c.overlay_opacity || "0.3"), mixBlendMode: c.blend_mode && c.blend_mode !== "normal" ? c.blend_mode : undefined } })
  return layers
}

// Cadre & ombre du bloc bannière (parité builder <-> public).
// Retourne le boxShadow du conteneur + un calque de bordure (ligne/dégradé) posé par-dessus.
export function bannerFrame(c: any, accent: string, radius: string | number): { boxShadow?: string; borderLayer?: { style: Record<string, any> } } {
  const shadows: string[] = []
  const bs = c.block_shadow
  if (bs === "soft") shadows.push("0 10px 30px rgba(0,0,0,0.35)")
  else if (bs === "strong") shadows.push("0 20px 50px rgba(0,0,0,0.55)")
  else if (bs === "glow") shadows.push(`0 8px 40px ${accent}55`)
  const bb = c.block_border
  if (bb === "glow") shadows.push(`0 0 0 1.5px ${accent}, 0 0 22px ${accent}66`)
  const boxShadow = shadows.length ? shadows.join(", ") : undefined
  const bc = c.border_color || accent
  let borderLayer: { style: Record<string, any> } | undefined
  if (bb === "line") borderLayer = { style: { position: "absolute", inset: 0, border: `1.5px solid ${bc}`, borderRadius: radius, pointerEvents: "none" } }
  else if (bb === "gradient") borderLayer = { style: { position: "absolute", inset: 0, borderRadius: radius, border: "2px solid transparent", background: `linear-gradient(#0000,#0000) padding-box, linear-gradient(135deg, ${bc}, ${accent}44) border-box`, pointerEvents: "none" } }
  return { boxShadow, borderLayer }
}

// Style d'un badge de profil selon son libellé (parité builder <-> public).
// Colore automatiquement les badges connus (Vérifié, Premium, Éco…) et ajoute une icône si absente.
export function profileBadgeStyle(label: string, accent: string): { color: string; bg: string; border: string; icon: string } {
  const l = (label || "").toLowerCase()
  const map: { kw: string[]; color: string; icon: string }[] = [
    { kw: ["vérifié", "verifie", "verified"], color: "#38BDF8", icon: "✓" },
    { kw: ["premium"], color: "#C9A84C", icon: "👑" },
    { kw: ["certifié", "certifie", "certified"], color: "#39FF8F", icon: "✓" },
    { kw: ["éco", "eco-", "responsable"], color: "#39FF8F", icon: "🌿" },
    { kw: ["france", "local"], color: "#EF4444", icon: "📍" },
    { kw: ["populaire", "top "], color: "#F97316", icon: "🔥" },
    { kw: ["nouveau", "new"], color: "#39FF8F", icon: "✨" },
    { kw: ["rapide", "24 heures", "réponse", "reponse"], color: "#38BDF8", icon: "⚡" },
    { kw: ["recommand"], color: "#C9A84C", icon: "★" },
    { kw: ["partenaire", "partner"], color: "#9146FF", icon: "🤝" },
    { kw: ["créateur", "createur", "creator"], color: "#EC4899", icon: "🎨" },
    { kw: ["disponible", "ouvert"], color: "#39FF8F", icon: "🟢" },
    { kw: ["expert"], color: "#C9A84C", icon: "🎯" },
    { kw: ["pro"], color: "#C9A84C", icon: "" },
  ]
  const found = map.find(m => m.kw.some(k => l.includes(k)))
  const color = found?.color || accent
  const first = (label || "").trim().codePointAt(0) || 0
  const hasSymbol = first > 0x2000 // le libellé commence déjà par une icône / symbole
  const icon = (found?.icon && !hasSymbol) ? found.icon : ""
  return { color, bg: `${color}16`, border: `${color}33`, icon }
}

// Téléphone : normalisation pour liens tel: et wa.me (parité builder <-> public, testé).
// countryCode = indicatif pays saisi (ex "33"). Si le numéro est déjà international (+…) on le respecte.
export function normalizePhoneDigits(raw?: string, countryCode?: string): string {
  const src = (raw || "").trim()
  if (!src) return ""
  const hasPlus = src.startsWith("+")
  const digits = src.replace(/\D/g, "")
  if (!digits) return ""
  if (hasPlus) return digits // l'utilisateur a saisi l'international complet
  const cc = (countryCode || "").replace(/\D/g, "")
  if (cc) {
    if (digits.startsWith(cc)) return digits
    return cc + digits.replace(/^0+/, "") // retire le 0 national avant l'indicatif
  }
  return digits
}
// Le geste vit dans `lib/lienDeContact` (lot v114) : `wa.me` n'accepte ni « + »
// ni espace, et c'est la même règle qui sert au QR, à l'aperçu et à la page.
import { lienWhatsApp, lienTelephone, lienEmail, lienPartageEmail, lienPartageWhatsApp } from "@/lib/lienDeContact"
export const waLink = lienWhatsApp
export const telLink = lienTelephone
// Styles prédéfinis de bouton d'action (parité builder <-> public). Le dégradé animé utilise une classe.
export const CTA_ANIM_CSS = "@keyframes qctaFlow{0%{background-position:0% 50%}100%{background-position:200% 50%}}.qcta-flow{background-size:220% 220%!important;animation:qctaFlow 4s linear infinite}@media (prefers-reduced-motion:reduce){.qcta-flow{animation:none!important}}"
export const CTA_STYLE_OPTIONS = ["gold", "luxe", "neon", "glass", "gradient", "outline", "ghost", "dark", "white", "red"]
export function ctaButtonStyle(style: string | undefined, opt: { G: string; accent?: string; text?: string }): { style: Record<string, any>; className?: string } {
  const G = opt.G, acc = opt.accent || "#39FF8F", text = opt.text || "#F5F0E8"
  const map: Record<string, { style: Record<string, any>; className?: string }> = {
    gold: { style: { background: `linear-gradient(90deg,${G},${G}cc)`, color: "#080808", border: "none", boxShadow: `0 4px 20px ${G}35` } },
    luxe: { style: { background: "#0b0b0f", color: G, border: `1.5px solid ${G}`, boxShadow: `inset 0 0 0 1px ${G}22, 0 4px 18px rgba(0,0,0,0.5)` } },
    neon: { style: { background: `${acc}12`, border: `1.5px solid ${acc}`, color: acc, boxShadow: `0 0 18px ${acc}40` } },
    glass: { style: { background: "rgba(255,255,255,0.08)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)", color: text } },
    gradient: { className: "qcta-flow", style: { background: `linear-gradient(90deg,${G},${acc},${G})`, color: "#080808", border: "none", boxShadow: `0 4px 20px ${G}30` } },
    outline: { style: { background: "transparent", border: `2px solid ${G}`, color: G } },
    ghost: { style: { background: "rgba(255,255,255,0.06)", color: text, border: "1px solid rgba(255,255,255,0.1)" } },
    dark: { style: { background: "#141414", color: text, border: "1px solid rgba(255,255,255,0.12)" } },
    white: { style: { background: "#ffffff", color: "#080808", border: "none", boxShadow: "0 4px 18px rgba(0,0,0,0.3)" } },
    red: { style: { background: "rgba(239,68,68,0.12)", border: "1.5px solid #EF4444", color: "#EF4444" } },
  }
  return map[style || "gold"] || map.gold
}

// Résout une action de la barre flottante -> lien + icône + libellé (parité builder <-> public, testé).
export function stickyActionHref(type?: string, value?: string): { href?: string; share?: boolean; icon: string; label: string; color: string } {
  const v = (value || "").trim()
  switch (type) {
    case "call": return { href: telLink(v), icon: "📞", label: "Appeler", color: "#39FF8F" }
    case "whatsapp": return { href: waLink(v, undefined, "33"), icon: "💬", label: "WhatsApp", color: "#25D366" }
    case "directions": return { href: directionsLink(v), icon: "🧭", label: "Itinéraire", color: "#4285F4" }
    case "email": return { href: lienEmail(v) ?? "", icon: "✉️", label: "Email", color: "#38BDF8" }
    case "reserve": return { href: extHref(v), icon: "📅", label: "Réserver", color: "#C9A84C" }
    case "menu": return { href: extHref(v), icon: "📖", label: "Menu", color: "#F97316" }
    case "pay": return { href: extHref(v), icon: "💳", label: "Payer", color: "#39FF8F" }
    case "link": return { href: extHref(v), icon: "🔗", label: "Lien", color: "#C9A84C" }
    case "share": return { share: true, icon: "↗", label: "Partager", color: "#C9A84C" }
    default: return { icon: "", label: "", color: "#C9A84C" }
  }
}

// Lien d'itinéraire vers une adresse (parité builder <-> public, testé).
export function directionsLink(address?: string, provider?: string): string {
  const enc = encodeURIComponent((address || "").trim())
  if (!enc) return ""
  switch (provider) {
    case "apple": return `https://maps.apple.com/?daddr=${enc}`
    case "waze": return `https://waze.com/ul?q=${enc}&navigate=yes`
    default: return `https://www.google.com/maps/dir/?api=1&destination=${enc}` // google / auto
  }
}
// Transforme un lien vidéo (YouTube/Vimeo/Dailymotion, toutes formes) en URL d'intégration propre.
export function embedVideoUrl(raw?: string): string {
  const u = (raw || "").trim()
  if (!u) return ""
  // youtube-nocookie.com : lecteur identique mais sans cookie de tracking avant lecture (RGPD).
  // Frontière d'hôte (début / `//` du schéma / sous-domaine `.`) : refuse les domaines
  // ressemblants (evil-youtube.com, youtube.com.evil.com, youtu.be.evil.com…).
  let m = u.match(/(?:^|\/\/|\.)(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube(?:-nocookie)?\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([\w-]+)/i)
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`
  m = u.match(/(?:^|\/\/|\.)(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)/i)
  if (m) return `https://player.vimeo.com/video/${m[1]}`
  m = u.match(/(?:^|\/\/|\.)(?:dailymotion\.com\/video|dai\.ly)\/([\w]+)/i)
  if (m) return `https://www.dailymotion.com/embed/video/${m[1]}`
  // Sécurité (B09.11) : aucun repli sur l'URL brute — une URL non reconnue ne doit JAMAIS
  // atteindre un iframe.src (sinon iframe arbitraire / domaine ressemblant / phishing).
  return ""
}

// Extrait l'ID d'une video YouTube (watch, youtu.be, shorts, embed, live) en ignorant les
// parametres (?si=, &t=...). Pour les vignettes img.youtube.com/vi/ID/... -> "" si non trouve.
export function youtubeId(url?: string): string {
  const m = (url || "").match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube(?:-nocookie)?\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([\w-]+)/)
  return m ? m[1] : ""
}

// Style d'un badge produit (Nouveau, Promo, Signature, Épuisé…) selon son libellé. Parité builder <-> public.
export function productBadgeStyle(label: string, accent: string): { color: string; fg: string; icon: string } {
  const l = (label || "").toLowerCase()
  const map: { kw: string[]; color: string; icon: string }[] = [
    { kw: ["promo", "solde", "réduction", "reduction"], color: "#EF4444", icon: "🏷️" },
    { kw: ["nouveau", "new "], color: "#39FF8F", icon: "✨" },
    { kw: ["populaire", "best", "meilleur"], color: "#F97316", icon: "🔥" },
    { kw: ["signature", "coup de c"], color: "#C9A84C", icon: "⭐" },
    { kw: ["épuisé", "epuise", "rupture", "complet"], color: "#A8A190", icon: "⛔" },
    { kw: ["bientôt", "bientot"], color: "#38BDF8", icon: "⏳" },
    { kw: ["limité", "limite", "dernièr", "dernier", "stock"], color: "#F97316", icon: "⏰" },
    { kw: ["fait maison", "maison"], color: "#FBBF24", icon: "🏠" },
    { kw: ["local"], color: "#39FF8F", icon: "📍" },
    { kw: ["bio", "vegan", "végan"], color: "#39FF8F", icon: "🌿" },
    { kw: ["offre"], color: "#EF4444", icon: "⚡" },
  ]
  const found = map.find(m => m.kw.some(k => l.includes(k)))
  const color = found?.color || accent
  const first = (label || "").trim().codePointAt(0) || 0
  const icon = (found?.icon && first < 0x2000) ? found.icon : ""
  const fg = (color === "#A8A190" || color === "#EF4444") ? "#fff" : "#080808"
  return { color, fg, icon }
}

// Extrait la valeur numerique d'un prix ecrit librement : "29,90 €", "$29", "1 299.00€",
// "29.9", "gratuit" -> nombre ou null. Gere separateur decimal , ou . et espaces/milliers.
export function parsePrice(raw?: string): number | null {
  if (!raw) return null
  const s = String(raw).trim().toLowerCase()
  if (!s) return null
  if (/(gratuit|offert|free|sur devis|nous consulter)/.test(s)) return null
  // Retire tout sauf chiffres, virgule, point. On garde le dernier separateur comme decimal.
  let cleaned = s.replace(/[^0-9.,]/g, "")
  if (!cleaned) return null
  const decPos = Math.max(cleaned.lastIndexOf(","), cleaned.lastIndexOf("."))
  if (decPos >= 0) {
    const intPart = cleaned.slice(0, decPos).replace(/[.,]/g, "")
    const decPart = cleaned.slice(decPos + 1).replace(/[.,]/g, "")
    // Un dernier separateur suivi de 3 chiffres = separateur de milliers (ex "1,299"),
    // sinon c'est le separateur decimal (ex "29,90" ou "1 299,00").
    cleaned = decPart.length === 3 ? intPart + decPart : intPart + "." + decPart
  } else {
    cleaned = cleaned.replace(/[.,]/g, "")
  }
  const n = parseFloat(cleaned)
  return isFinite(n) ? n : null
}

// Calcule la reduction entre un prix courant et un ancien prix (tous deux ecrits librement).
// Renvoie le pourcentage arrondi (-XX%) et l'economie formatee, ou null si non applicable
// (ancien prix absent/<=  prix, valeurs non numeriques, devises differentes).
export function priceDiscount(price?: string, oldPrice?: string): { percent: number; label: string; saved: string } | null {
  const now = parsePrice(price)
  const was = parsePrice(oldPrice)
  if (now === null || was === null) return null
  if (was <= now || now < 0) return null
  const percent = Math.round((1 - now / was) * 100)
  if (percent <= 0 || percent >= 100) return null
  // Suffixe de devise repris de l'ancien prix (ex "€", "$", " USD") pour l'economie.
  const suffix = (String(oldPrice).match(/[^\d\s.,]+\s*$/)?.[0] || "").trim()
  const savedNum = Math.round((was - now) * 100) / 100
  const savedStr = Number.isInteger(savedNum) ? String(savedNum) : savedNum.toFixed(2).replace(".", ",")
  return { percent, label: `-${percent}%`, saved: suffix ? `${savedStr}${/^[€$£]/.test(suffix) ? "" : " "}${suffix}` : savedStr }
}

// Decompose le temps restant jusqu'a une echeance en jours/heures/minutes/secondes.
// Pur et testable : le now est injecte par l'appelant (Date.now() cote UI).
// targetMs NaN (aucune date) -> non expire, zeros. targetMs depasse -> expired.
export function countdownParts(targetMs: number, nowMs: number): { days: number; hours: number; mins: number; secs: number; expired: boolean; totalMs: number } {
  if (!isFinite(targetMs)) return { days: 0, hours: 0, mins: 0, secs: 0, expired: false, totalMs: NaN }
  const diff = targetMs - nowMs
  if (diff <= 0) return { days: 0, hours: 0, mins: 0, secs: 0, expired: true, totalMs: 0 }
  const s = Math.floor(diff / 1000)
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    mins: Math.floor((s % 3600) / 60),
    secs: s % 60,
    expired: false,
    totalMs: diff,
  }
}

// Statut de stock a partir d'un champ libre (entier). Vide/non numerique -> null (rien affiche).
// 0 ou moins -> epuise (CTA a griser). 1..seuil -> rarete (urgence). > seuil -> en stock (rassurance).
export function stockStatus(raw?: string, lowThreshold = 5): { state: "out" | "low" | "in"; label: string; color: string; soldOut: boolean } | null {
  if (raw === undefined || raw === null || String(raw).trim() === "") return null
  const n = parseInt(String(raw).replace(/[^0-9-]/g, ""), 10)
  if (!isFinite(n)) return null
  if (n <= 0) return { state: "out", label: "Épuisé", color: "#A8A190", soldOut: true }
  if (n <= lowThreshold) return { state: "low", label: `Plus que ${n} en stock`, color: "#F97316", soldOut: false }
  return { state: "in", label: "En stock", color: "#39FF8F", soldOut: false }
}

// Paiement direct : couleurs/icones de marque + mode de saisie (URL vs pseudo).
// handleBased = l'utilisateur saisit juste son pseudo, on construit l'URL.
export const PAYMENT_BRANDS: Record<string, { color: string; icon: string; label: string; handleBased: boolean }> = {
  Stripe:  { color: "#635BFF", icon: "💳", label: "Stripe",  handleBased: false },
  PayPal:  { color: "#009CDE", icon: "🅿️", label: "PayPal",  handleBased: true },
  Lydia:   { color: "#0068FF", icon: "💸", label: "Lydia",   handleBased: false },
  Revolut: { color: "#0666EB", icon: "🔷", label: "Revolut", handleBased: true },
  SumUp:   { color: "#1E3A8A", icon: "🧾", label: "SumUp",   handleBased: false },
}
export function paymentBrand(platform?: string): { color: string; icon: string; label: string; handleBased: boolean } {
  return PAYMENT_BRANDS[platform || "Stripe"] || PAYMENT_BRANDS.Stripe
}

// Construit le lien de paiement final. Priorite a l'URL collee ; sinon, pour les
// plateformes a pseudo (PayPal.me, Revolut.me), on assemble l'URL depuis le handle
// (+ montant pour PayPal). Renvoie "" si rien d'exploitable.
export function paymentLink(c: { platform?: string; url?: string; handle?: string; amount?: string }): string {
  const url = (c?.url || "").trim()
  if (/^https?:\/\//i.test(url)) return url
  const handle = (c?.handle || "").trim().replace(/^@/, "").replace(/\s+/g, "")
  if (!handle) return ""
  const platform = c?.platform || "Stripe"
  if (platform === "PayPal") {
    const amt = parsePrice(c?.amount)
    return `https://paypal.me/${handle}${amt !== null ? "/" + amt : ""}`
  }
  if (platform === "Revolut") return `https://revolut.me/${handle}`
  return ""
}

// Rangee d'etoiles precise : renvoie `max` fractions de remplissage (0..1) par etoile.
// Ex : starRow(4.9) -> [1,1,1,1,0.9] ; starRow("3,5") -> [1,1,1,0.5,0]. Accepte virgule ou point.
export function starRow(score: number | string | undefined | null, max = 5): number[] {
  const raw = typeof score === "number" ? score : parseFloat(String(score ?? "").replace(",", "."))
  const val = isFinite(raw) ? Math.max(0, Math.min(max, raw)) : 0
  return Array.from({ length: max }, (_, i) => Math.max(0, Math.min(1, val - i)))
}

// ── Horaires d'ouverture : statut "ouvert / ferme" calcule en direct ─────────
// Minutes depuis minuit -> "9h" / "18h30". 0..1439.
export function fmtMinutes(m: number): string {
  const h = Math.floor(m / 60), mn = m % 60
  return mn === 0 ? `${h}h` : `${h}h${String(mn).padStart(2, "0")}`
}

// Parse un horaire libre en minutes depuis minuit. "9h", "9h30", "9:30", "18h00", "9.30" -> nb.
// Renvoie null si non exploitable.
function parseTime(raw: string): number | null {
  const m = raw.trim().match(/(\d{1,2})\s*[h:.]?\s*(\d{2})?/)
  if (!m) return null
  const h = parseInt(m[1], 10)
  const mn = m[2] ? parseInt(m[2], 10) : 0
  if (h > 23 || mn > 59) return null
  return h * 60 + mn
}

// Parse un champ jour ("9h - 18h", "9h-12h, 14h-18h", "Ferme") en plages {start,end} (minutes).
// Gere plusieurs plages (coupure) et separateurs -,–,à,to.
// Une plage qui TRAVERSE MINUIT (« 18h - 02h », « 11h - 00h ») finit le lendemain :
// sa fin vaut fin + 24 h. Elle était jetée jusqu'au 19 nov. — un bar ouvert
// « 18h - 02h » s'affichait « Fermé » toute la soirée, en plein service.
export function parseHourRanges(text?: string): { start: number; end: number }[] {
  const s = (text || "").trim()
  if (!s || /(ferm|closed|repos)/i.test(s)) return []
  const ranges: { start: number; end: number }[] = []
  for (const part of s.split(/[,;&]|\bet\b/i)) {
    const seg = part.split(/\s*(?:-|–|—|à|to)\s*/i)
    if (seg.length < 2) continue
    const start = parseTime(seg[0]), end = parseTime(seg[1])
    if (start === null || end === null || end === start) continue
    ranges.push({ start, end: end < start ? end + 1440 : end })
  }
  return ranges
}

// Clés jour par jour (index JS getDay : 0=dimanche) + libellés FR.
export const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const
export const DAY_LABELS_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
export const DAY_LABELS_FR_SHORT = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"]

// Horaires bruts d'un jour donné (0=dim). Priorité au mode jour-par-jour (mon/tue/…),
// repli sur le mode simple hérité (mon_fri / saturday / sunday). undefined = pas d'info.
export function dayField(c: any, day: number): string | undefined {
  const perDay = c?.[DAY_KEYS[day]]
  const hasAnyPerDay = DAY_KEYS.some(k => c?.[k] && String(c[k]).trim())
  if (hasAnyPerDay) return perDay && String(perDay).trim() ? String(perDay) : undefined
  if (day === 0) return c?.sunday
  if (day === 6) return c?.saturday
  return c?.mon_fri
}

// Statut d'ouverture au moment `now`. Supporte le mode jour-par-jour ET le mode simple hérité.
// Gère : ouvert, ferme bientôt (<= 30 min), fermé/ouvre à X aujourd'hui, ouvre demain / tel jour.
// Renvoie { open, label, color } ou null si aucune info pour aujourd'hui. `now` injectable (testabilité).
//
// L'heure lue est celle DU COMMERCE (`fuseau`), jamais celle du téléphone : un
// horaire appartient au lieu. Sans ce fuseau, la même page annonçait « Fermé »
// à New York d'un bistrot parisien en plein service — relevé au navigateur, voir
// lib/heureDuCommerce.ts.
export function openStatus(
  c: { mon_fri?: string; saturday?: string; sunday?: string; mon?: string; tue?: string; wed?: string; thu?: string; fri?: string; sat?: string; sun?: string; fuseau?: string; exception?: string },
  now: Date,
  fuseau?: string,
): { open: boolean; label: string; color: string } | null {
  const ici = chezLeCommerce(now, fuseau ?? fuseauDuBloc(c))
  // Les congés passent AVANT l'horaire habituel : une page annonçait « Ouvert ·
  // ferme à 18h » juste à côté de « Fermé du 1er au 15 août » (relevé du
  // 13 septembre, voir lib/congesDates.ts). Quand le commerçant a écrit ses
  // dates, elles font foi tant qu'elles courent.
  const tz = fuseau ?? fuseauDuBloc(c)
  const conges = etatDesConges(c.exception, dateChezLeCommerce(now, tz))
  if (conges.etat === "pendant") return { open: false, label: phrasePendantConges(conges), color: "#FBBF24" }
  const day = ici.jour // 0=dim, 6=sam
  const field = dayField(c, day) ?? ""
  // Pas d'info pour aujourd'hui -> pas de badge… sauf si la nuit d'hier court encore.
  const veilleDeNuit = parseHourRanges(dayField(c, (day + 6) % 7)).some(r => r.end > 1440)
  if (!field.trim() && !veilleDeNuit) return null
  const ranges = parseHourRanges(field)
  const mins = ici.minutes

  // La nuit d'HIER se prolonge ce matin : « 18h - 02h » le mardi ouvre encore
  // le mercredi de 0 h à 2 h. Ces plages-là se comptent avant celles du jour.
  const prolongees = parseHourRanges(dayField(c, (day + 6) % 7))
    .filter(r => r.end > 1440).map(r => ({ start: 0, end: r.end - 1440 }))
  const heure = (m: number) => (m % 1440 === 0 ? "minuit" : fmtMinutes(m % 1440))
  const current = [...prolongees, ...ranges].find(r => mins >= r.start && mins < r.end)
  if (current) {
    if (current.end - mins <= 30) return { open: true, label: `Ferme bientôt · à ${heure(current.end)}`, color: "#FBBF24" }
    return { open: true, label: `Ouvert · ferme à ${heure(current.end)}`, color: "#39FF8F" }
  }
  // Fermé : prochaine ouverture aujourd'hui ?
  const next = ranges.filter(r => r.start > mins).sort((a, b) => a.start - b.start)[0]
  if (next) {
    return { open: false, label: `Fermé · ouvre à ${fmtMinutes(next.start)}`, color: "#EF4444" }
  }
  // Sinon : chercher la prochaine ouverture sur les 7 jours suivants.
  for (let i = 1; i <= 7; i++) {
    const d2 = (day + i) % 7
    const r2 = parseHourRanges(dayField(c, d2)).sort((a, b) => a.start - b.start)
    if (r2.length) {
      const when = i === 1 ? "demain" : DAY_LABELS_FR[d2]
      return { open: false, label: `Fermé · ouvre ${when} à ${fmtMinutes(r2[0].start)}`, color: "#EF4444" }
    }
  }
  return { open: false, label: "Fermé", color: "#EF4444" }
}

// ── vCard : une seule implémentation, dans lib/vcard ─────────────────────────
// Elle était écrite ici ET dans qr-link/qrLinkUtils, avec deux échappements
// distincts et deux séparateurs de lignes différents.
export const vcardEscape = echapperVCard
export const splitName = (full?: string) => {
  const { prenom, nom } = separerNom(full)
  return { given: prenom, family: nom }
}

export function buildVCard(d: { name?: string; phone?: string; email?: string; company?: string; website?: string; address?: string; title?: string }): string {
  // Repli historique : une fiche sans nom prend celui de l'entreprise, puis
  // « Contact ». Le bloc public ne doit jamais rendre une carte vide.
  const autres = {
    telephone: d.phone, email: d.email,
    organisation: d.company, fonction: d.title, siteWeb: d.website, adresse: d.address,
  }
  const personne = (d.name || "").trim()
  if (personne) return construireVCard({ nomComplet: personne, ...autres })
  // Personne n'est nommé : la fiche est celle d'une ENTITÉ. Son nom va dans le
  // champ « famille », jamais dans le prénom — sinon le téléphone enregistre
  // « ACME » comme prénom de quelqu'un. (L'ancienne version omettait la ligne N,
  // que la RFC 2426 rend pourtant obligatoire en 3.0.)
  return construireVCard({ nom: (d.company || "").trim() || "Contact", ...autres })
}

// URL d'iframe Google Maps. Priorite a une URL embed personnalisee (pb=...) ; sinon
// on construit une carte interactive depuis l'adresse SANS cle API (output=embed).
// Renvoie "" si rien d'exploitable.
/**
 * L'hôte d'un embed de carte, ramené à `.com`.
 *
 * Lot v161. La vérification d'origine acceptait `google.<tld>` — google.fr,
 * google.de, maps.google.co.uk — et renvoyait l'adresse telle quelle. C'était
 * juste, et cela laissait pourtant une question ouverte : **une politique de
 * sécurité de contenu ne sait pas écrire `google.*`**. Tant que le produit peut
 * émettre un hôte dans un ensemble non borné, `frame-src` ne peut pas être
 * appliquée sans casser quelqu'un — c'est ce qui a bloqué le lot v160.
 *
 * Le geste est celui du lot v159 sur Spotify : **on ne renvoie pas l'entrée, on
 * la reconstruit.** Ici la reconstruction est minimale — seul l'hôte change, le
 * chemin et la requête sont conservés au caractère près :
 *
 *     https://maps.google.fr/maps?q=x&output=embed
 *       →  https://maps.google.com/maps?q=x&output=embed
 *     https://www.google.de/maps/embed?pb=XYZ
 *       →  https://www.google.com/maps/embed?pb=XYZ
 *
 * C'est le même plan : ce qui choisit la carte est `q=` ou la charge `pb=`, pas
 * le domaine national, qui n'est qu'une préférence de langue. L'ensemble des
 * hôtes que le produit peut émettre devient alors fermé — `google.com`,
 * `www.google.com`, `maps.google.com` — donc exprimable dans un en-tête.
 */
function hoteDeCarteEnCom(url: string): string {
  return url.replace(/^(https:\/\/(?:www\.|maps\.)?google)\.[a-z.]{2,7}(?=\/maps[/?])/i, "$1.com")
}

export function mapEmbedUrl(address?: string, embedUrl?: string, zoom?: string): string {
  const custom = (embedUrl || "").trim()
  // Sécurité (B09.11) : un embed personnalisé n'est accepté QUE s'il provient d'un domaine
  // Google Maps (https, hôte google.<tld>, chemin /maps). Toute autre URL (iframe arbitraire,
  // faux domaine « google.com.evil.com », schéma dangereux) est ignorée → repli sur l'adresse.
  if (/^https:\/\/(?:www\.|maps\.)?google\.[a-z.]{2,7}\/maps[/?]/i.test(custom)) return hoteDeCarteEnCom(custom)
  const enc = encodeURIComponent((address || "").trim())
  if (!enc) return ""
  const z = /^\d{1,2}$/.test(String(zoom || "")) ? String(zoom) : "15"
  return `https://maps.google.com/maps?q=${enc}&z=${z}&output=embed`
}

// URL d'embed Spotify robuste : detecte type + id depuis une URL (gere le prefixe de
// locale /intl-fr/ tres courant, les parametres, l'URI spotify:...) ou une URL d'embed deja
// prete. Renvoie "" si rien d'exploitable. Le type est deduit de l'URL (pas d'un champ a part).
//
// ── Lot v159 : cette fonction AVAIT le défaut que sa voisine interdit ────────
//
// `embedVideoUrl`, trois cents lignes plus haut, écrit sa règle en toutes
// lettres : frontière d'hôte, et « aucun repli sur l'URL brute — une URL non
// reconnue ne doit JAMAIS atteindre un iframe.src ». `mapEmbedUrl` fait pareil.
// Celle-ci faisait l'inverse des deux :
//
//     if (/open\.spotify\.com\/embed\//i.test(u)) return u
//
// Pas d'ancrage : « open.spotify.com/embed/ » était cherché N'IMPORTE OÙ dans
// la chaîne. Et un repli sur l'URL brute. Trois entrées mesurées, vérifiées en
// rendant le bloc public :
//
//   javascript:alert(document.domain)//open.spotify.com/embed/
//   data:text/html,<script>…</script>#open.spotify.com/embed/
//   https://evil.example/piege?x=open.spotify.com/embed/
//
// ressortaient telles quelles et arrivaient dans `<iframe src>` sur la page
// publiée. Un `<iframe src="javascript:…">` s'exécute sur l'origine de la page :
// n'importe quel compte gratuit pouvait exécuter du script sur qrowg.com, chez
// tout visiteur qui scanne le QR code. La CSP appliquée n'a ni `frame-src` ni
// `script-src` (la version stricte est en Report-Only) : rien ne l'arrêtait.
//
// La règle est maintenant celle des deux voisines, et un cran plus stricte :
// **on ne renvoie jamais l'entrée, on reconstruit toujours.** Une URL d'embed
// déjà prête est donc relue comme les autres — type et identifiant — ce qui
// répare au passage `http://` (le lecteur était servi en clair) et ignore tout
// paramètre inconnu. Le thème, seul réglage visible, est conservé.
const SPOTIFY_TYPE = "(track|album|playlist|artist|episode|show)"
// Frontière d'hôte : début de chaîne, `//` du schéma, ou `.` de sous-domaine.
// Refuse « open.spotify.com.evil.example » comme « evil.example/?x=open.spotify.com/ ».
const SPOTIFY_HOTE = "(?:^|//|\\.)open\\.spotify\\.com"
export function spotifyEmbedUrl(url?: string): string {
  const u = (url || "").trim()
  if (!u) return ""
  const theme = /[?&]theme=1(?:&|$)/i.test(u) ? "1" : "0"
  const canonique = (type: string, id: string) =>
    `https://open.spotify.com/embed/${type.toLowerCase()}/${id}?utm_source=generator&theme=${theme}`
  // Une URL d'embed déjà prête : relue, pas recopiée.
  const embed = u.match(new RegExp(`${SPOTIFY_HOTE}/embed/${SPOTIFY_TYPE}/([a-zA-Z0-9]+)`, "i"))
  if (embed) return canonique(embed[1], embed[2])
  const web = u.match(new RegExp(`${SPOTIFY_HOTE}/(?:intl-[a-z-]+/)?${SPOTIFY_TYPE}/([a-zA-Z0-9]+)`, "i"))
  if (web) return canonique(web[1], web[2])
  const uri = u.match(new RegExp(`^spotify:${SPOTIFY_TYPE}:([a-zA-Z0-9]+)$`, "i"))
  if (uri) return canonique(uri[1], uri[2])
  return ""
}

// ── Ajouter au calendrier : Google Agenda + fichier .ics (Apple/Outlook/tous) ──
// Convertit "2025-06-15T19:00[:00]" (ou date seule) en tampon calendrier "20250615T190000"
// en HEURE FLOTTANTE (aucun decalage de fuseau -> l'événement s'affiche a l'heure saisie).
export function toCalStamp(raw?: string): string | null {
  const t = (raw || "").trim()
  const m = t.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})(?::(\d{2}))?/)
  if (m) return `${m[1]}${m[2]}${m[3]}T${m[4].padStart(2, "0")}${m[5]}${m[6] || "00"}`
  const d = t.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (d) return `${d[1]}${d[2]}${d[3]}T090000` // date seule -> 9h par defaut
  return null
}

// Ajoute des heures a un tampon calendrier (gere les debordements jour/mois). Reste flottant.
function addHoursToStamp(stamp: string, hours: number): string {
  const m = stamp.match(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/)
  if (!m) return stamp
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]))
  d.setUTCHours(d.getUTCHours() + hours)
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`
}

// Renvoie un lien Google Agenda + un data-URI .ics a partir des champs d'evenement.
// null si la date de debut n'est pas exploitable.
export function calendarLinks(e: { name?: string; start?: string; end?: string; location?: string; description?: string }): { google: string; ics: string } | null {
  const start = toCalStamp(e.start)
  if (!start) return null
  const end = toCalStamp(e.end) || addHoursToStamp(start, 1) // defaut : +1h
  const name = (e.name || "Événement").trim()

  const params = new URLSearchParams({ action: "TEMPLATE", text: name, dates: `${start}/${end}` })
  if (e.location) params.set("location", e.location)
  if (e.description) params.set("details", e.description)
  const google = `https://calendar.google.com/calendar/render?${params.toString()}`

  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//QRowg//Calendar//FR", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", `UID:${start}-qrowg@qrowg.com`,
    `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:${vcardEscape(name)}`,
    e.location ? `LOCATION:${vcardEscape(e.location)}` : "",
    e.description ? `DESCRIPTION:${vcardEscape(e.description)}` : "",
    "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean)
  const ics = `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`
  return { google, ics }
}

// ── Partage : liens de partage par reseau a partir d'une URL (+ texte optionnel) ─
export type ShareTarget = { key: string; label: string; icon: string; color: string; href: string }
// Ajoute utm_source/utm_medium a l'URL partagee pour l'attribution analytics
// (WhatsApp/Telegram effacent le referrer -> sans utm, les partages tombent en "direct").
function withUtm(url: string, source: string): string {
  if (!url) return url
  const sep = url.includes("?") ? "&" : "?"
  return `${url}${sep}utm_source=${source}&utm_medium=share`
}
export function shareLinks(url: string, text = ""): ShareTarget[] {
  const t = encodeURIComponent(text || "")
  const enc = (source: string) => encodeURIComponent(withUtm(url || "", source))
  return [
    { key: "whatsapp", label: "WhatsApp", icon: "🟢", color: "#25D366", href: lienPartageWhatsApp(`${t ? decodeURIComponent(t) + " " : ""}${withUtm(url || "", "whatsapp")}`) },
    { key: "facebook", label: "Facebook", icon: "🔵", color: "#1877F2", href: `https://www.facebook.com/sharer/sharer.php?u=${enc("facebook")}` },
    { key: "x",        label: "X",        icon: "✖️", color: "#000000", href: `https://twitter.com/intent/tweet?url=${enc("x")}${t ? "&text=" + t : ""}` },
    { key: "linkedin", label: "LinkedIn", icon: "🔗", color: "#0A66C2", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc("linkedin")}` },
    { key: "telegram", label: "Telegram", icon: "✈️", color: "#26A5E4", href: `https://t.me/share/url?url=${enc("telegram")}${t ? "&text=" + t : ""}` },
    { key: "email",    label: "Email",    icon: "✉️", color: "#A8A190", href: lienPartageEmail(decodeURIComponent(t), withUtm(url || "", "email")) },
  ]
}

// Statuts de disponibilité (parité builder <-> public). Couleur personnalisable via dot_color.
export const AVAILABILITY_STATUSES: { key: string; label: string; color: string }[] = [
  { key: "available", label: "Disponible", color: "#39FF8F" },
  { key: "busy", label: "En mission", color: "#F97316" },
  { key: "appointment", label: "Sur rendez-vous", color: "#38BDF8" },
  { key: "full", label: "Complet ce mois-ci", color: "#F97316" },
  { key: "hiring", label: "Je recrute", color: "#39FF8F" },
  { key: "collab", label: "Ouvert aux collaborations", color: "#C9A84C" },
  { key: "booking", label: "Ouvert aux réservations", color: "#39FF8F" },
  { key: "tour", label: "En tournée", color: "#9146FF" },
  { key: "works", label: "En travaux", color: "#FBBF24" },
  { key: "fast_reply", label: "Réponse sous 24 heures", color: "#38BDF8" },
  { key: "temp_closed", label: "Fermé temporairement", color: "#EF4444" },
  { key: "closed", label: "Indisponible", color: "#EF4444" },
]
export function availabilityStatus(status?: string, customColor?: string): { color: string; label: string; bg: string; border: string } {
  const found = AVAILABILITY_STATUSES.find(s => s.key === status) || AVAILABILITY_STATUSES[0]
  const color = (customColor && /^#([0-9a-fA-F]{6})$/.test(customColor)) ? customColor : found.color
  return { color, label: found.label, bg: `${color}14`, border: `${color}40` }
}
export const SOCIAL_URL_TEMPLATES: Record<string, string> = {
  instagram: "https://instagram.com/", tiktok: "https://tiktok.com/@", youtube: "https://youtube.com/@",
  twitch: "https://twitch.tv/", discord: "https://discord.gg/", facebook: "https://facebook.com/",
  linkedin: "https://linkedin.com/in/", twitter: "https://x.com/", threads: "https://threads.net/@",
  spotify: "https://open.spotify.com/artist/", apple_music: "https://music.apple.com/", deezer: "https://deezer.com/",
  soundcloud: "https://soundcloud.com/", bandcamp: "https://bandcamp.com/", github: "https://github.com/",
  behance: "https://behance.net/", dribbble: "https://dribbble.com/", whatsapp: "https://wa.me/", email: "mailto:",
}

// Garantit un lien externe cliquable : prefixe https:// si l'utilisateur a oublie le protocole
// (ex "www.site.com", "site.com/x"). Laisse intacts http/mailto/tel, les ancres et les chemins
// relatifs. Idempotent -> sans effet sur une URL deja valide. Evite les liens relatifs casses.
/**
 * L'adresse vers laquelle un bouton mène VRAIMENT, ou `null`.
 *
 * `extHref` normalise mais ne juge pas : elle laisse « # » passer tel quel et
 * préfixe tout le reste en https://, si bien que « javascript:alert(1) »
 * devient « https://javascript:alert(1) » — inoffensif, mais qui ne mène nulle
 * part. Un bouton construit sur l'une de ces valeurs se clique et ne fait rien,
 * et le visiteur en conclut que le commerce ne fonctionne pas.
 *
 * Une seule règle, partagée par le rendu public et par la mention de l'éditeur :
 * deux copies d'une règle de ce genre finissent toujours par diverger.
 */
// Lot v160 : la règle des schémas est posée dans `lib/schemaDeLien`, d'où les
// boutons des e-mails la prennent aussi. Deux copies d'une règle de ce genre
// finissent toujours par diverger — c'est exactement ce qui a produit la faille
// du lot v159.
export function destinationUtile(url?: string | null): string | null {
  const u = (url || "").trim()
  if (!u) return null
  if (SCHEMA_ECRIT.test(u) && !SCHEMAS_ADMIS.test(u)) return null
  const h = extHref(u)
  if (!h || /^#+$/.test(h)) return null
  // « javascript:alert(1) » ressort de extHref en « https://javascript:alert(1) » :
  // une adresse https dont l'hôte contient un « : ». Elle ne mène nulle part.
  // Ce contrôle ne vaut QUE pour http(s) — mailto: et tel: portent légitimement
  // un deux-points, et les refuser supprimerait les boutons « Écrire » et
  // « Appeler ». (Relevé par les tests des vagues 2 et 5.)
  const apresSchema = h.replace(/^https?:\/\//i, "")
  if (/^https?:\/\//i.test(h) && SCHEMA_ECRIT.test(apresSchema)) return null
  return h
}

export function extHref(url?: string): string {
  const u = (url || "").trim()
  if (!u || u === "#") return u
  if (/^(https?:\/\/|mailto:|tel:|sms:|\/|#)/i.test(u)) return u
  return `https://${u.replace(/^\/+/, "")}`
}

// Lot v161 : la liste des hôtes de cadre vit dans `lib/hotesDeCadre.mjs`, d'où
// `next.config.mjs` fabrique aussi l'en-tête `frame-src`. Une liste recopiée
// dans un en-tête finirait par dire autre chose que la liste qui filtre — et un
// embed accepté ici, refusé par le navigateur, donnerait un cadre vide sans
// message sur la page d'un client. Réexportée : rien ne change pour les
// appelants.
export { EMBED_HOTES }

/**
 * Adresse d'intégration sûre, ou chaîne vide si l'hôte n'est pas autorisé.
 * Seul `https` est accepté : un cadre en http ferait basculer la page en contenu
 * mixte, et tout autre schéma (javascript:, data:) n'a rien à faire ici.
 */
export function embedHref(url?: string): string {
  const u = (url || "").trim()
  if (!u) return ""
  let hote: string
  try {
    const parsed = new URL(u)
    if (parsed.protocol !== "https:") return ""
    hote = parsed.hostname.toLowerCase().replace(/^www\./, "")
  } catch {
    return ""
  }
  const permis = EMBED_HOTES.some(h => hote === h || hote.endsWith("." + h))
  return permis ? u : ""
}

// Normalise ce que l'utilisateur saisit pour un reseau en URL cliquable valide :
//  - URL complete (http/mailto/tel) -> telle quelle
//  - domaine sans protocole ("instagram.com/jean", "www.x.com") -> prefixe https://
//  - pseudo ("jean", "@jean") -> modele du reseau (SOCIAL_URL_TEMPLATES) + pseudo
// Evite les liens casses quand l'utilisateur oublie https:// ou tape juste son pseudo.
export function socialHref(key: string, value?: string): string {
  const v = (value || "").trim()
  if (!v) return ""
  // Lot v169 : un pseudo n'a pas de schéma. Une valeur qui en porte un que le
  // produit refuse — « ftp://… », « javascript:… » — tombait jusqu'au modèle de
  // réseau et en ressortait fabriquée : « https://linkedin.com/in/ftp://… ».
  // Soixante-dix-huit ancres de ce genre sur le seul bloc « Réseaux sociaux »,
  // mesurées en poivrant chaque champ déclaré `type: "url"`. Le même défaut que
  // le lot v168 a corrigé sur `extHref`, un cran plus bas : un CONSTRUCTEUR
  // d'adresse ne juge pas, il faut le lui demander.
  if (!schemaAdmis(v)) return ""
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) return v
  if (/^www\./i.test(v) || /^[\w-]+(\.[\w-]+)+\//.test(v)) return `https://${v.replace(/^\/+/, "")}`
  const tpl = SOCIAL_URL_TEMPLATES[key]
  return tpl ? tpl + v.replace(/^@+/, "") : `https://${v}`
}

// Modèles Réseaux par métier : un clic crée un bloc "Liens sociaux" pré-rempli.
export const SOCIAL_PRESETS: { key: string; label: string; emoji: string; networks: string[] }[] = [
  { key: "createur", label: "Créateur de contenu", emoji: "✨", networks: ["tiktok", "instagram", "youtube", "twitch", "discord"] },
  { key: "artiste", label: "Artiste / Musicien", emoji: "🎤", networks: ["spotify", "apple_music", "deezer", "soundcloud", "youtube", "instagram"] },
  { key: "restaurant", label: "Restaurant / Bar", emoji: "🍽️", networks: ["instagram", "tiktok", "facebook", "whatsapp"] },
  { key: "immobilier", label: "Immobilier", emoji: "🏡", networks: ["linkedin", "instagram", "facebook", "whatsapp"] },
  { key: "coach", label: "Coach / Formation", emoji: "🎓", networks: ["linkedin", "instagram", "youtube"] },
  { key: "entreprise", label: "Entreprise", emoji: "🏢", networks: ["linkedin", "youtube", "email"] },
  { key: "freelance", label: "Freelance / Portfolio", emoji: "💼", networks: ["linkedin", "github", "behance", "dribbble"] },
  { key: "evenement", label: "Événement", emoji: "🎫", networks: ["instagram", "tiktok", "facebook"] },
]
/**
 * Le CSS d'un motif de fond. UNE seule définition, pour les trois endroits qui
 * l'affichaient chacun à leur façon :
 *   1. la pastille que le commerçant clique, dans le panneau de thème ;
 *   2. l'aperçu de l'éditeur ;
 *   3. la page publiée.
 * Relevé le 6 septembre : les trois divergeaient. Les points faisaient 1,5 px sur
 * la pastille et 1 px ailleurs ; les lignes et les diagonales étaient espacées
 * selon la taille choisie sur la pastille, et fixes ailleurs ; les hexagones
 * n'étaient un hexagone que sur la pastille ; les cercles n'avaient pas la même
 * épaisseur. Surtout, TROIS motifs sur dix — Vagues, Carrés, Étoiles — étaient
 * proposés au choix, montrés dans l'aperçu, et remplacés par des points sur la
 * page publiée. Le commerçant voyait donc trois dessins différents du même
 * réglage, et le visiteur un quatrième.
 * La définition retenue est celle de la pastille : c'est sur elle qu'il a choisi.
 */
export function motifDeFond(pattern: string, color: string, size: number, opacity: number): string {
  const c = color + Math.round(opacity * 255).toString(16).padStart(2, "0")
  const s = size
  switch (pattern) {
    case "grid":      return `linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`
    case "lines":     return `repeating-linear-gradient(0deg, ${c} 0px, ${c} 1px, transparent 1px, transparent ${s}px)`
    case "waves":     return `repeating-linear-gradient(90deg, ${c} 0px, ${c} 1px, transparent 1px, transparent ${s}px), repeating-linear-gradient(180deg, ${c} 0px, ${c} 1px, transparent 1px, transparent ${s}px)`
    case "diagonals": return `repeating-linear-gradient(45deg, ${c} 0px, ${c} 1px, transparent 1px, transparent ${s}px)`
    case "hexagons":  return `radial-gradient(circle at 0% 50%, ${c} ${s * 0.12}px, transparent ${s * 0.12}px), radial-gradient(circle at 100% 50%, ${c} ${s * 0.12}px, transparent ${s * 0.12}px), radial-gradient(circle at 50% 0%, ${c} ${s * 0.12}px, transparent ${s * 0.12}px)`
    case "squares":   return `linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`
    case "circles":   return `radial-gradient(circle, transparent ${s * 0.3}px, ${c} ${s * 0.3}px, ${c} ${s * 0.35}px, transparent ${s * 0.35}px)`
    case "zigzag":    return `linear-gradient(135deg, ${c} 25%, transparent 25%), linear-gradient(225deg, ${c} 25%, transparent 25%)`
    case "stars":     return `radial-gradient(circle, ${c} 1px, transparent 1px), radial-gradient(circle at ${s / 2}px ${s / 2}px, ${c} 1px, transparent 1px)`
    default:          return `radial-gradient(circle, ${c} 1.5px, transparent 1.5px)`   // « dots »
  }
}

export function themeBackgroundStyle(theme: PageTheme): Record<string, string | number> {
  const t = theme as any
  if (t.bgMode === "pattern") {
    const patSize = t.pattern_size || 20
    const patOpacity = t.pattern_opacity ?? 0.15
    const patColor = t.pattern_color || "#C9A84C"
    const bgImg = motifDeFond(t.bgPattern || "dots", patColor, patSize, patOpacity)
    return { background: theme.bg, backgroundImage: bgImg, backgroundSize: `${patSize}px ${patSize}px` }
  }
  if (t.bgMode === "radial") {
    return { background: t.bgGradient || `radial-gradient(circle at 50% 50%, ${theme.primary}, ${theme.bg})` }
  }
  if (t.bgMode === "mesh") {
    const c1 = t.mesh_c1 || "#C9A84C", c2 = t.mesh_c2 || "#39FF8F", c3 = t.mesh_c3 || "#7B2FBE"
    return { background: `radial-gradient(ellipse at 10% 20%, ${c1}90, transparent 55%), radial-gradient(ellipse at 90% 80%, ${c2}90, transparent 55%), radial-gradient(ellipse at 80% 10%, ${c3}70, transparent 55%), ${theme.bg}` }
  }
  if (t.bgMode === "image" && t.bgImage) {
    return { backgroundImage: `url(${t.bgImage})`, backgroundSize: t.bgImageSize || "cover", backgroundPosition: "center" }
  }
  return { background: theme.bgGradient || theme.bg }
}

// ── Catégories de presets ─────────────────────────────────────────────────────
// `id` reste la clé technique des presets (editorPresets.ts) ; `label` est ce qu'on lit.
export const PRESET_CATEGORIES = [
  { id: "Minimal", label: "Minimal", icon: "◻️", color: "#A8A190" },
  { id: "Business", label: "Entreprise", icon: "💼", color: "#3B82F6" },
  { id: "Luxury", label: "Luxe", icon: "💎", color: "#C9A84C" },
  { id: "Creator", label: "Créateur", icon: "🎨", color: "#EC4899" },
  { id: "Startup", label: "Startup", icon: "🚀", color: "#8B5CF6" },
  { id: "Restaurant", label: "Restaurant", icon: "🍽️", color: "#F97316" },
  { id: "Immobilier", label: "Immobilier", icon: "🏠", color: "#10B981" },
  { id: "Fitness", label: "Sport", icon: "💪", color: "#EF4444" },
  { id: "Event", label: "Événement", icon: "🎉", color: "#F59E0B" },
  { id: "Music", label: "Musique", icon: "🎵", color: "#1DB954" },
  { id: "Portfolio", label: "Portfolio", icon: "📐", color: "#6366F1" },
  { id: "QRowg Signature", label: "Signature QRowg", icon: "✦", color: "#C9A84C" },
] as const

// ── 50+ Google Fonts ──────────────────────────────────────────────────────────
export const GOOGLE_FONTS = [
  // Serif display
  "Fraunces", "Playfair Display", "Lora", "Merriweather", "EB Garamond",
  "Libre Baskerville", "Crimson Text", "DM Serif Display", "Spectral", "Bitter",
  // Sans-serif moderne
  "DM Sans", "Inter", "Outfit", "Plus Jakarta Sans", "Nunito",
  "Poppins", "Raleway", "Montserrat", "Work Sans", "Mulish",
  // Display / Titre
  "Syne", "Space Grotesk", "Manrope", "Bricolage Grotesque", "Cabinet Grotesk",
  "Clash Display", "Unbounded", "Epilogue", "Oswald", "Barlow Condensed",
  // Mono
  "JetBrains Mono", "Fira Code", "Space Mono", "Roboto Mono", "IBM Plex Mono",
  // Handwriting / Script
  "Dancing Script", "Pacifico", "Caveat", "Sacramento", "Great Vibes",
  "Kaushan Script", "Satisfy", "Lobster",
  // Fun / Unique
  "Abril Fatface", "Righteous", "Russo One", "Bangers", "Bebas Neue",
  "Anton", "Black Han Sans", "Fredoka One",
]
export const SOCIAL_NETWORKS = [
  // Réseaux sociaux
  { key: "instagram", label: "Instagram", icon: "📸", color: "#E1306C", group: "social" },
  { key: "tiktok", label: "TikTok", icon: "🎵", color: "#F5F0E8", group: "social" },
  { key: "facebook", label: "Facebook", icon: "👥", color: "#1877F2", group: "social" },
  { key: "linkedin", label: "LinkedIn", icon: "💼", color: "#0A66C2", group: "social" },
  { key: "twitter", label: "X / Twitter", icon: "🐦", color: "#1DA1F2", group: "social" },
  { key: "threads", label: "Threads", icon: "🧵", color: "#F5F0E8", group: "social" },
  { key: "bluesky", label: "Bluesky", icon: "🦋", color: "#0085FF", group: "social" },
  { key: "mastodon", label: "Mastodon", icon: "🐘", color: "#6364FF", group: "social" },
  { key: "pinterest", label: "Pinterest", icon: "📌", color: "#E60023", group: "social" },
  { key: "snapchat", label: "Snapchat", icon: "👻", color: "#FFFC00", group: "social" },
  { key: "reddit", label: "Reddit", icon: "🤖", color: "#FF4500", group: "social" },
  // Vidéo & Streaming
  { key: "youtube", label: "YouTube", icon: "▶️", color: "#FF0000", group: "video" },
  { key: "vimeo", label: "Vimeo", icon: "🎬", color: "#1AB7EA", group: "video" },
  { key: "dailymotion", label: "Dailymotion", icon: "📹", color: "#003F6C", group: "video" },
  { key: "twitch", label: "Twitch", icon: "🎮", color: "#9146FF", group: "video" },
  { key: "kick", label: "Kick", icon: "🟢", color: "#53FC18", group: "video" },
  { key: "rumble", label: "Rumble", icon: "📺", color: "#85C742", group: "video" },
  // Messagerie
  { key: "whatsapp", label: "WhatsApp", icon: "💬", color: "#25D366", group: "messaging" },
  { key: "telegram", label: "Telegram", icon: "✈️", color: "#26A5E4", group: "messaging" },
  { key: "discord", label: "Discord", icon: "🎮", color: "#5865F2", group: "messaging" },
  { key: "signal", label: "Signal", icon: "🔒", color: "#3A76F0", group: "messaging" },
  { key: "messenger", label: "Messenger", icon: "💬", color: "#0084FF", group: "messaging" },
  { key: "skype", label: "Skype", icon: "📞", color: "#00AFF0", group: "messaging" },
  { key: "wechat", label: "WeChat", icon: "💚", color: "#07C160", group: "messaging" },
  { key: "line", label: "Line", icon: "🟢", color: "#00B900", group: "messaging" },
  { key: "viber", label: "Viber", icon: "📱", color: "#7360F2", group: "messaging" },
  // Musique
  { key: "spotify", label: "Spotify", icon: "🎧", color: "#1DB954", group: "music" },
  { key: "apple_music", label: "Apple Music", icon: "🍎", color: "#FC3C44", group: "music" },
  { key: "deezer", label: "Deezer", icon: "🎶", color: "#A238FF", group: "music" },
  { key: "soundcloud", label: "SoundCloud", icon: "☁️", color: "#FF5500", group: "music" },
  { key: "bandcamp", label: "Bandcamp", icon: "🎸", color: "#1DA0C3", group: "music" },
  { key: "audiomack", label: "Audiomack", icon: "🎵", color: "#FFA200", group: "music" },
  { key: "tidal", label: "Tidal", icon: "🌊", color: "#00FFFF", group: "music" },
  { key: "amazon_music", label: "Amazon Music", icon: "🎵", color: "#00A8E1", group: "music" },
  { key: "youtube_music", label: "YouTube Music", icon: "▶️", color: "#FF0000", group: "music" },
  // Podcast
  { key: "spotify_podcast", label: "Spotify Podcasts", icon: "🎙️", color: "#1DB954", group: "podcast" },
  { key: "apple_podcast", label: "Apple Podcasts", icon: "🎙️", color: "#B150E2", group: "podcast" },
  { key: "podcast_addict", label: "Podcast Addict", icon: "🎧", color: "#F4842B", group: "podcast" },
  { key: "pocket_casts", label: "Pocket Casts", icon: "📻", color: "#F43E37", group: "podcast" },
  { key: "castbox", label: "Castbox", icon: "📦", color: "#F55B23", group: "podcast" },
  { key: "overcast", label: "Overcast", icon: "🌤️", color: "#FC7E0F", group: "podcast" },
  // Développeurs
  { key: "github", label: "GitHub", icon: "💻", color: "#F5F0E8", group: "dev" },
  { key: "gitlab", label: "GitLab", icon: "🦊", color: "#FC6D26", group: "dev" },
  { key: "bitbucket", label: "Bitbucket", icon: "🪣", color: "#0052CC", group: "dev" },
  { key: "stackoverflow", label: "Stack Overflow", icon: "📚", color: "#F58025", group: "dev" },
  { key: "devto", label: "Dev.to", icon: "💡", color: "#F5F0E8", group: "dev" },
  { key: "hashnode", label: "Hashnode", icon: "✏️", color: "#2962FF", group: "dev" },
  { key: "codepen", label: "CodePen", icon: "🖊️", color: "#F5F0E8", group: "dev" },
  // Design & Créatifs
  { key: "behance", label: "Behance", icon: "🎨", color: "#1769FF", group: "creative" },
  { key: "dribbble", label: "Dribbble", icon: "🏀", color: "#EA4C89", group: "creative" },
  { key: "artstation", label: "ArtStation", icon: "🎭", color: "#13AFF0", group: "creative" },
  { key: "deviantart", label: "DeviantArt", icon: "🎪", color: "#05CC47", group: "creative" },
  { key: "pixiv", label: "Pixiv", icon: "🖼️", color: "#0096FA", group: "creative" },
  { key: "flickr", label: "Flickr", icon: "📷", color: "#FF0084", group: "creative" },
  // Freelance
  { key: "malt", label: "Malt", icon: "🌾", color: "#FF5C57", group: "freelance" },
  { key: "fiverr", label: "Fiverr", icon: "💚", color: "#1DBF73", group: "freelance" },
  { key: "upwork", label: "Upwork", icon: "💼", color: "#14A800", group: "freelance" },
  { key: "comeup", label: "ComeUp", icon: "🚀", color: "#7C3AED", group: "freelance" },
  { key: "freelancer", label: "Freelancer.com", icon: "🖊️", color: "#29B2FE", group: "freelance" },
  // E-commerce
  { key: "shopify", label: "Shopify", icon: "🛍️", color: "#96BF48", group: "ecommerce" },
  { key: "etsy", label: "Etsy", icon: "🧶", color: "#F56400", group: "ecommerce" },
  { key: "amazon_store", label: "Amazon Store", icon: "📦", color: "#FF9900", group: "ecommerce" },
  { key: "vinted", label: "Vinted", icon: "👗", color: "#09B1BA", group: "ecommerce" },
  { key: "leboncoin", label: "Leboncoin", icon: "🏷️", color: "#F56B2A", group: "ecommerce" },
  // Paiement & Soutien
  { key: "paypal", label: "PayPal", icon: "💙", color: "#009CDE", group: "payment" },
  { key: "kofi", label: "Ko-fi", icon: "☕", color: "#FF5E5B", group: "payment" },
  { key: "buymeacoffee", label: "Buy Me A Coffee", icon: "☕", color: "#FFDD00", group: "payment" },
  { key: "patreon", label: "Patreon", icon: "🎨", color: "#FF424D", group: "payment" },
  { key: "tipeee", label: "Tipeee", icon: "💜", color: "#E55100", group: "payment" },
  // Restaurant & Local
  { key: "google_business", label: "Google Business", icon: "📍", color: "#4285F4", group: "local" },
  { key: "tripadvisor", label: "Tripadvisor", icon: "🦉", color: "#34E0A1", group: "local" },
  { key: "thefork", label: "TheFork", icon: "🍽️", color: "#00B183", group: "local" },
  { key: "airbnb", label: "Airbnb", icon: "🏠", color: "#FF5A5F", group: "local" },
  // Liens génériques
  { key: "website", label: "Site web", icon: "🌐", color: "#C9A84C", group: "generic" },
  { key: "blog", label: "Blog", icon: "✏️", color: "#C9A84C", group: "generic" },
  { key: "portfolio", label: "Portfolio", icon: "🗂️", color: "#C9A84C", group: "generic" },
  { key: "email", label: "Email", icon: "✉️", color: "#39FF8F", group: "generic" },
  { key: "phone", label: "Téléphone", icon: "📞", color: "#4ADE80", group: "generic" },
]

// Map réseau -> { icon, color, label } dérivée de la liste ci-dessus.
// Source unique de vérité : garantit que TOUS les réseaux de l'éditeur s'affichent aussi en public.
export const SOCIAL_NETWORKS_MAP: Record<string, { icon: string; color: string; label: string }> =
  Object.fromEntries(SOCIAL_NETWORKS.map(n => [n.key, { icon: n.icon, color: n.color, label: n.label }]))

// Libellés FR affichés pour les valeurs de select techniques (héritées, en anglais).
// AFFICHAGE UNIQUEMENT : la valeur stockée reste inchangée (aucune migration, aucune régression).
export const OPTION_LABELS: Record<string, string> = {
  // Tailles
  xs: "Très petit", sm: "Petit", md: "Moyen", lg: "Grand", xl: "Très grand",
  small: "Petit", medium: "Moyen", large: "Grand", normal: "Normal",
  // Alignements
  left: "Gauche", center: "Centré", right: "Droite", justify: "Justifié",
  // Couleurs sémantiques
  default: "Défaut", primary: "Principale", accent: "Accent", muted: "Discrète",
  // Types d'annonce / statut
  warning: "Attention", info: "Information", success: "Succès", promo: "Promo", error: "Erreur", danger: "Urgent",
  // Oui / Non
  yes: "Oui", no: "Non",
  // Dispositions
  list: "Liste", grid: "Grille", cards: "Cartes", carousel: "Carrousel", columns: "Colonnes",
  // Styles de bouton / séparateur
  outline: "Contour", solid: "Plein", ghost: "Discret", gold: "Or", line: "Ligne", dots: "Points", stars: "Étoiles",
}

// Libellé FR d'une option de select (repli sur la valeur brute si non traduite).
export function optionLabel(value: string): string {
  return OPTION_LABELS[value] ?? value
}

// ── Documents : types + icônes (bloc bibliothèque) ────────────────────────────
export const DOC_TYPES = ["PDF", "Menu", "Brochure", "Notice", "Catalogue", "Guide", "Tarifs", "Contrat / CGV", "Autre"]

// Icône + couleur associées à un type de document (pur, testé).
export function docTypeMeta(type?: string): { icon: string; color: string } {
  switch ((type || "").trim().toLowerCase()) {
    case "menu":          return { icon: "🍽️", color: "#F97316" }
    case "brochure":      return { icon: "📘", color: "#3B82F6" }
    case "notice":        return { icon: "📋", color: "#8B5CF6" }
    case "catalogue":     return { icon: "📚", color: "#EC4899" }
    case "guide":         return { icon: "📖", color: "#10B981" }
    case "tarifs":        return { icon: "💶", color: "#C9A84C" }
    case "contrat / cgv":
    case "contrat":
    case "cgv":           return { icon: "📝", color: "#64748B" }
    case "autre":         return { icon: "📎", color: "#A8A190" }
    case "pdf":
    default:              return { icon: "📄", color: "#EF4444" }
  }
}

// Libellé du bouton d'action selon le type (consultation vs téléchargement).
export function docActionLabel(type?: string): string {
  const t = (type || "").trim().toLowerCase()
  return (t === "menu" || t === "catalogue" || t === "autre") ? "Consulter" : "Télécharger"
}

// ── Annonce / Alerte : icône + couleur automatiques selon le type (pur, testé) ─
// Couleurs lisibles mais volontairement douces (jamais agressives) — l'opacité est appliquée au rendu.
export const ANNOUNCEMENT_TYPES = ["Information", "Succès", "Attention", "Urgent", "Promo"]
export function announcementMeta(type?: string): { icon: string; color: string; label: string } {
  switch ((type || "").trim().toLowerCase()) {
    case "info": case "information":       return { icon: "ℹ️", color: "#38BDF8", label: "Information" }
    case "success": case "succès": case "succes": return { icon: "✅", color: "#39FF8F", label: "Succès" }
    case "urgent": case "urgence":         return { icon: "🚨", color: "#EF4444", label: "Urgent" }
    case "promo":                          return { icon: "🎉", color: "#C9A84C", label: "Promo" }
    case "warning": case "attention": default: return { icon: "⚠️", color: "#FBBF24", label: "Attention" }
  }
}

// ── Apparence par bloc (système de style universel, opt-in) ───────────────────
// Dégradés nommés réutilisables pour le fond d'un bloc.
export const BLOCK_GRADIENTS: Record<string, string> = {
  "Or nuit":    "linear-gradient(135deg,#1c1608,#0a0a0a)",
  "Océan":      "linear-gradient(135deg,#0c4a6e,#082f49)",
  "Nuit bleue": "linear-gradient(135deg,#0f172a,#020617)",
  "Sunset":     "linear-gradient(135deg,#7c2d12,#431407)",
  "Cuivre":     "linear-gradient(135deg,#3a2410,#170d04)",
  "Violet":     "linear-gradient(135deg,#4c1d95,#2e1065)",
  "Menthe":     "linear-gradient(135deg,#065f46,#022c22)",
  "Émeraude":   "linear-gradient(135deg,#134e4a,#042f2e)",
  "Rose":       "linear-gradient(135deg,#831843,#4a044e)",
  "Bordeaux":   "linear-gradient(135deg,#4a0e1a,#1a0508)",
  "Ardoise":    "linear-gradient(135deg,#1e293b,#0f172a)",
  "Charbon":    "linear-gradient(135deg,#1a1a1d,#0a0a0a)",
}
export const BLOCK_RADIUS_OPTIONS = ["Défaut", "S", "M", "L", "XL"]
export const BLOCK_SHADOW_OPTIONS = ["Non", "Douce", "Forte"]
export const BLOCK_SPACE_OPTIONS = ["Défaut", "Compact", "Aéré"]
export const BLOCK_WIDTH_OPTIONS = ["Normale", "Étroite"]
export const BLOCK_ANIM_OPTIONS = ["Aucune", "Fondu", "Glissé ↑", "Glissé ↓", "Glissé ←", "Glissé →", "Zoom avant", "Zoom arrière", "Rotation", "Flou", "Bascule"]
export const BLOCK_ANIM_SPEED_OPTIONS = ["Normal", "Lent", "Rapide"]
export const BLOCK_HOVER_OPTIONS = ["Aucun", "Élévation", "Zoom", "Lueur"]
export const BLOCK_LOOP_OPTIONS = ["Aucune", "Flottement", "Pulsation", "Battement"]
export const BLOCK_INTENSITY_OPTIONS = ["Plein", "Moyen", "Léger"]

export function blockDecoration(
  content: any,
  theme: { primary?: string; accent?: string; bg?: string; blockStyle?: Record<string, any> }
): { style: Record<string, any>; animClass: string } {
  // Style global des blocs : les défauts du thème remplissent les clés __ que le bloc ne définit pas.
  // Le style propre au bloc prime toujours. Inerte si aucun défaut global n'est posé.
  const own = content || {}
  const gs = theme?.blockStyle && typeof theme.blockStyle === "object" ? theme.blockStyle : null
  let c: any = own
  if (gs) {
    c = {}
    for (const k in gs) if (k.charCodeAt(0) === 95 && k.charCodeAt(1) === 95) c[k] = gs[k]  // que les clés réservées __
    for (const k in own) c[k] = own[k]
  }
  const g = theme?.primary || "#C9A84C"
  const style: Record<string, any> = {}
  let surface = false

  // Intensité : superpose une couche du fond de page pour adoucir le fond du bloc (jamais agressif),
  // sans jamais toucher l'opacité du CONTENU. Calcul paresseux : rien pour un bloc inerte.
  const ovAlpha = c.__intensity === "Léger" ? 0.62 : c.__intensity === "Moyen" ? 0.34 : 0

  const grad = c.__grad && c.__grad !== "Aucun" ? BLOCK_GRADIENTS[c.__grad] : null
  if (grad) {
    if (ovAlpha > 0) {
      const bgRgb = hexToRgb(theme?.bg || "#080808") || { r: 8, g: 8, b: 8 }
      const overlay = `rgba(${bgRgb.r},${bgRgb.g},${bgRgb.b},${ovAlpha})`
      style.background = `linear-gradient(0deg, ${overlay}, ${overlay}), ${grad}`
    } else {
      style.background = grad
    }
    surface = true
  } else if (c.__bg && String(c.__bg).trim()) {
    const raw = String(c.__bg).trim()
    // Normalise le hex court (#abc -> #aabbcc) pour que l'intensité s'applique aussi.
    const hex6 = /^#[0-9a-fA-F]{3}$/.test(raw) ? "#" + raw.slice(1).split("").map(ch => ch + ch).join("") : raw
    const alphaHex = c.__intensity === "Léger" ? "9e" : c.__intensity === "Moyen" ? "d9" : ""
    style.background = (alphaHex && /^#[0-9a-fA-F]{6}$/.test(hex6)) ? hex6 + alphaHex : raw
    surface = true
  }

  if (c.__border === "Oui") { style.border = `1px solid ${g}33`; surface = true }
  else if (typeof c.__border === "string" && c.__border.startsWith("#")) { style.border = `1px solid ${c.__border}`; surface = true }

  const radMap: Record<string, number> = { S: 10, M: 16, L: 22, XL: 30 }
  if (c.__radius && radMap[c.__radius]) { style.borderRadius = radMap[c.__radius]; surface = true }

  if (c.__shadow === "Douce") { style.boxShadow = "0 6px 22px rgba(0,0,0,0.28)"; surface = true }
  else if (c.__shadow === "Forte") { style.boxShadow = "0 16px 44px rgba(0,0,0,0.48)"; surface = true }

  if (c.__glow === "Oui") {
    const glow = `0 0 26px ${g}44`
    style.boxShadow = style.boxShadow ? `${style.boxShadow}, ${glow}` : glow
    surface = true
  }

  if (c.__glass === "Oui") {
    if (!style.background) style.background = "rgba(255,255,255,0.06)"
    style.backdropFilter = "blur(12px)"
    ;(style as any).WebkitBackdropFilter = "blur(12px)"
    if (!style.border) style.border = "1px solid rgba(255,255,255,0.12)"
    surface = true
  }

  // Dès qu'une surface est active : on insère le bloc (marge latérale) et on arrondit par défaut.
  if (surface) {
    style.marginLeft = 14
    style.marginRight = 14
    style.overflow = "hidden"
    if (style.borderRadius === undefined) style.borderRadius = 16
  }

  const spaceMap: Record<string, number> = { Compact: 0, Aéré: 22 }
  if (c.__space && spaceMap[c.__space] !== undefined) { style.marginTop = spaceMap[c.__space]; style.marginBottom = spaceMap[c.__space] }

  if (c.__width === "Étroite") { style.maxWidth = 360; style.marginLeft = "auto"; style.marginRight = "auto" }

  // Taille du texte (curseur) : met à l'échelle le contenu du bloc via `zoom` (reflux → jamais de
  // chevauchement). Valeur en % (80–140) ; 100 (ou absent) = inerte → zéro régression.
  const tsRaw = parseFloat(c.__text_scale)
  if (tsRaw && tsRaw !== 100 && tsRaw >= 50 && tsRaw <= 200) style.zoom = tsRaw / 100

  // Animation d'apparition = révélation au scroll (classe .qf-reveal + variante). Voir le CSS public.
  // Rétrocompat : anciennes valeurs "Glissé"/"Zoom" mappées vers les nouvelles variantes.
  const animMap: Record<string, string> = {
    "Fondu": "qf-reveal",
    "Glissé": "qf-reveal qf-a-up", "Glissé ↑": "qf-reveal qf-a-up", "Glissé ↓": "qf-reveal qf-a-down",
    "Glissé ←": "qf-reveal qf-a-left", "Glissé →": "qf-reveal qf-a-right",
    "Zoom": "qf-reveal qf-a-zoom", "Zoom avant": "qf-reveal qf-a-zoom", "Zoom arrière": "qf-reveal qf-a-zoomout",
    "Rotation": "qf-reveal qf-a-rotate", "Flou": "qf-reveal qf-a-blur", "Bascule": "qf-reveal qf-a-flip",
  }
  const speedMap: Record<string, string> = { "Lent": "qf-sp-slow", "Rapide": "qf-sp-fast" }
  const hoverMap: Record<string, string> = { "Élévation": "qf-hv-lift", "Zoom": "qf-hv-zoom", "Lueur": "qf-hv-glow" }
  const loopMap: Record<string, string> = { "Flottement": "qf-loop-float", "Pulsation": "qf-loop-pulse", "Battement": "qf-loop-beat" }
  const animClass = [
    c.__anim && animMap[c.__anim],
    c.__anim && animMap[c.__anim] && c.__anim_speed && speedMap[c.__anim_speed], // vitesse : seulement avec une anim d'apparition
    c.__hover && hoverMap[c.__hover],
    c.__loop && loopMap[c.__loop],
  ].filter(Boolean).join(" ")

  return { style, animClass }
}

// ── Categories de blocs ───────────────────────────────────────────────────────
// Categories de blocs. `desc` = OBJECTIF utilisateur (pas une liste de features) pour guider
// le choix ("Je veux…"), cf audit #8. `id` reste la cle technique (matching), ne pas la changer.
export const BLOCK_CATEGORIES = [
  { id: "identity", label: "Identité", icon: "👤", color: "#C9A84C", desc: "Me présenter" },
  { id: "actions", label: "Actions", icon: "⚡", color: "#39FF8F", desc: "Être contacté et passer à l'action" },
  { id: "social", label: "Réseaux", icon: "📲", color: "#1DA1F2", desc: "Relier mes réseaux sociaux" },
  { id: "commerce", label: "Commerce", icon: "🛍️", color: "#F97316", desc: "Vendre mes produits et services" },
  { id: "media", label: "Médias", icon: "🎬", color: "#A78BFA", desc: "Montrer mon travail" },
  { id: "info", label: "Infos", icon: "📋", color: "#38BDF8", desc: "Informer et rassurer" },
  { id: "business", label: "Entreprise", icon: "🏢", color: "#EC4899", desc: "Infos pratiques : adresse, horaires" },
  { id: "music", label: "Musique", icon: "🎵", color: "#1DB954", desc: "Partager ma musique" },
  { id: "event", label: "Événement", icon: "🎉", color: "#F472B6", desc: "Annoncer un événement" },
  { id: "freeform", label: "Création libre", icon: "🎨", color: "#C9A84C", desc: "Composer ma page comme je veux" },
  { id: "layout", label: "Mise en page", icon: "📐", color: "#A8A190", desc: "Structurer ma page" },
]

// ── Definitions des blocs ─────────────────────────────────────────────────────
export interface BlockField {
  key: string
  label: string
  type: "text" | "textarea" | "url" | "select" | "color" | "image" | "file" | "date" | "datetime"
  placeholder?: string
  options?: string[]
  hint?: string
  suggestions?: string[]   // exemples curés tappables (pour ne jamais partir d'un champ vide)
  suggestionsMode?: "append"  // "append" = sélecteur multiple (toggle, séparé par virgules) ; défaut = remplace
  maxRecommended?: number  // longueur conseillée -> compteur + score (Excellent/Correct/Trop long)
  showIf?: { key: string; equals?: string; in?: string[] }  // n'affiche ce champ que si content[key] correspond
  cropAspect?: string  // ratio présélectionné au recadrage d'un champ image (ex : "square" avatar, "wide" bannière)
  /** Champ `url` d'un bouton : choisi en Site · Appel · WhatsApp · E-mail (ChampDestination, 20 nov.). */
  destination?: boolean
  /**
   * Ce que ce réglage règle — et dans quel onglet il va donc (lot v145).
   *
   * Sans lui, le panneau DEVINE à partir du nom de la clé, contre une liste de
   * mots exacts (`size`, `columns`, `align`…). Un bloc qui appelle son champ
   * `icon_size` ou `per_row` passe à côté de la liste et tombe dans Contenu —
   * c'est de là que viennent « Taille (px) » et « Par ligne » sous Contenu
   * dans la rangée d'icônes (revue du 20 septembre, F04).
   *
   * Élargir la liste par suffixe ne marcherait pas : `file_size` (« 2,4 Mo »)
   * et `team_size` (« 5 personnes ») sont du CONTENU que le commerçant écrit.
   * Deux champs qui finissent par `_size` et ne vont pas au même endroit : ce
   * qu'un réglage règle ne se lit pas dans son nom, il se déclare.
   */
  role?: "contenu" | "miseEnPage" | "apparence"
}

export interface BlockDef {
  label: string
  description: string
  icon: string
  color: string
  category: string
  defaultContent: BlockContent
  fields: BlockField[]
  hint?: string    // Cas d usage court (1 ligne)
  preview?: string // Aperçu textuel exemple
}
export const LAYOUT_BG_FIELDS: BlockField[] = [
  { key: "bg_type", label: "Fond du bloc", type: "select", options: ["Aucun", "Carte", "Couleur", "Dégradé", "Image"], hint: "« Carte » reprend la couleur de surface de votre thème." },
  { key: "bg_color", label: "Couleur de fond", type: "color", showIf: { key: "bg_type", in: ["Couleur", "Dégradé"] } },
  { key: "bg_color2", label: "Seconde couleur", type: "color", showIf: { key: "bg_type", equals: "Dégradé" } },
  { key: "bg_image", label: "Image de fond", type: "image", cropAspect: "wide", showIf: { key: "bg_type", equals: "Image" } },
  { key: "overlay", label: "Assombrir l'image (%)", type: "text", placeholder: "45", hint: "0 = image nette, 100 = fond noir. Sert à garder le texte lisible.", showIf: { key: "bg_type", equals: "Image" } },
  { key: "text_color", label: "Couleur du texte", type: "color", hint: "Vide = couleur du thème (blanc automatique sur image ou dégradé)." },
]

export const LAYOUT_BOX_FIELDS: BlockField[] = [
  { key: "pad", label: "Espace intérieur", type: "select", options: ["Aucun", "Compact", "Normal", "Aéré"], role: "miseEnPage" },
  { key: "radius", label: "Coins", type: "select", options: ["Aucun", "Doux", "Arrondi", "Très arrondi"] },
  { key: "edge", label: "Largeur", type: "select", options: ["Marges", "Bord à bord"], hint: "« Bord à bord » colle le bloc aux bords de la page.", role: "miseEnPage" },
]

export const LAYOUT_STYLE_FIELDS: BlockField[] = [...LAYOUT_BG_FIELDS, ...LAYOUT_BOX_FIELDS]
