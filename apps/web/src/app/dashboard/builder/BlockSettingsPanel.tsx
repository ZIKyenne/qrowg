"use client"

// BlockSettingsPanel.tsx — Coquille de réglages de bloc refondue (mission C03, Vague 3). Deux modes
// (Simple / Avancé), navigation par sections (modèle pur builderSettings), rendu générique du contenu
// pour les blocs pilotes, et INJECTION du panneau legacy (EditPanel) pour le design/disposition et les
// blocs non pilotes — aucune logique métier dupliquée, aucune valeur perdue. Derrière BUILDER_REDESIGN
// ou dans le harness. Présentational, props-driven.

import { X } from "lucide-react"
import { IconeDeBloc } from "@/components/ui/IconeDeBloc"
import { useMemo, useState, useCallback, useEffect, type ReactNode } from "react"
import { type Block, BLOCK_CATEGORIES } from "./types"

/** « info » -> « Infos » : l'identifiant de catégorie n'est pas un libellé. */
const nomDeCategorie = (id?: string) => BLOCK_CATEGORIES.find(c => c.id === id)?.label ?? ""
import { BLOCK_DEFS } from "./blockDefs"
import { BUILDER_UI } from "./builderUi"
import {
  resolveSettingsMode, SETTINGS_MODE_KEY, blockSettingsSections, resolveActiveSection,
  contentFieldsFor, isPilotBlock, blockStateBadges, isBlockEmpty, type BlockSettingsMode,
} from "./builderSettings"
import { LIBRARY_LABEL_OVERRIDES } from "./builderLibrary"
import { SettingsFieldRenderer } from "./SettingsFieldRenderer"
import { BlockContextToolbar } from "./BlockContextToolbar"
import { ecrire, lire } from "@/lib/memoireDuNavigateur"

const MUTED = BUILDER_UI.text.muted
const TONE: Record<string, string> = { neutral: MUTED, warning: "var(--warning)", accent: "var(--accent)", success: "var(--success)" }

export interface BlockSettingsPanelProps {
  block: Block | null
  index?: number
  total?: number
  mobile?: boolean
  isPremium?: boolean
  onChange: (key: string, val: string) => void
  onDuplicate?: () => void
  onDelete?: () => void
  onToggleVisible?: () => void
  onToggleLock?: () => void
  onToggleDraft?: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
  onCopyStyle?: () => void
  /** Réinitialise le contenu du bloc (annulable via undo côté coquille). */
  onResetBlock?: () => void
  onRequestClose?: () => void
  onOpenLibrary?: () => void
  onOpenOutline?: () => void
  /** Confirmation, fournie par l'éditeur (useConfirm). Sans elle, le panneau
   *  s'abstient plutôt que d'ouvrir une boîte native : une suppression n'est
   *  jamais faite « par défaut ». */
  confirm?: (message: string) => boolean | Promise<boolean>
  /** Panneau legacy injecté (EditPanel) — évite toute duplication et toute perte de champ. */
  renderLegacyContent?: (block: Block) => ReactNode
  renderLegacyDesign?: (block: Block) => ReactNode
}

const clearLabel = (type: string) => LIBRARY_LABEL_OVERRIDES[type] ?? BLOCK_DEFS[type]?.label ?? type

export function BlockSettingsPanel(props: BlockSettingsPanelProps) {
  const { block, mobile, onChange, onRequestClose } = props
  // Initial "simple" (identique SSR/client → pas de mismatch d'hydratation) ; la préférence
  // persistée est lue APRÈS montage.
  const [mode, setMode] = useState<BlockSettingsMode>("simple")
  const [section, setSection] = useState<string>("content")
  useEffect(() => {
    try {
      const saved = resolveSettingsMode(lire(SETTINGS_MODE_KEY))
      if (saved !== "simple") setMode(saved)
    } catch { /* noop */ }
  }, [])

  const sections = useMemo(() => (block ? blockSettingsSections(block, mode) : []), [block, mode])
  const activeSection = useMemo(() => (block ? resolveActiveSection(block, mode, section) : "content"), [block, mode, section])

  const setModePersist = useCallback((next: BlockSettingsMode) => {
    setMode(next)
    ecrire(SETTINGS_MODE_KEY, next)
  }, [])

  const doConfirm = useCallback(async (msg: string) => {
    if (props.confirm) return props.confirm(msg)
    // Aucun moyen de demander : on ne fait rien. `window.confirm` bloquait le fil
    // d'exécution, ignorait la charte et s'ouvrait derrière la feuille sur iOS.
    console.warn("[BlockSettingsPanel] confirm absent — action annulée :", msg)
    return false
  }, [props])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && onRequestClose) { e.stopPropagation(); onRequestClose() }
  }

  // ── État vide (§21) ────────────────────────────────────────────────────────
  if (!block) {
    return (
      <div data-testid="settings-empty" onKeyDown={onKeyDown}
        style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center", background: "#161616" }}>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "var(--ink, var(--ink))" }}>Sélectionnez un bloc pour le modifier</p>
        <p style={{ margin: 0, fontSize: 12, color: MUTED, maxWidth: 240, lineHeight: 1.5 }}>{mobile ? "Touchez" : "Cliquez"} un bloc sur la page, ou ajoutez-en un depuis la bibliothèque.</p>
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          {props.onOpenLibrary && <button type="button" onClick={props.onOpenLibrary} style={btn("accent")}>Ajouter un bloc</button>}
          {props.onOpenOutline && <button type="button" onClick={props.onOpenOutline} style={btn()}>Voir la structure</button>}
        </div>
      </div>
    )
  }

  const def = BLOCK_DEFS[block.type]
  const empty = isBlockEmpty(block)
  // « Visible » est l'état normal : l'afficher n'apprend rien, seuls les écarts se signalent.
  const badges = blockStateBadges(block, { isPremium: props.isPremium, isEmpty: empty }).filter(b => b.id !== "visible")
  const pilot = isPilotBlock(block.type)
  const total = props.total ?? 1
  const index = props.index ?? 0

  const handlers = {
    moveUp: props.onMoveUp, moveDown: props.onMoveDown, duplicate: props.onDuplicate,
    toggleVisible: props.onToggleVisible, toggleLock: props.onToggleLock, toggleDraft: props.onToggleDraft,
    copyStyle: props.onCopyStyle,
    reset: props.onResetBlock ? async () => { if (await doConfirm("Réinitialiser ce bloc ? Les réglages reviennent au défaut (annulable avec Ctrl+Z).")) props.onResetBlock!() } : undefined,
    // Supprimer ne demande rien : l'éditeur affiche « Bloc supprimé — Annuler ».
    // Ce panneau était le seul des quatre chemins de suppression à ouvrir une
    // fenêtre ; la même action se comportait donc de deux façons.
    delete: props.onDelete,
  }

  const renderBody = () => {
    if (activeSection === "content") {
      if (pilot) return <SettingsFieldRenderer blockId={block.id} fields={contentFieldsFor(block.type, mode)} content={block.content as Record<string, string>} onChange={onChange} mobile={mobile} />
      return <>{props.renderLegacyContent?.(block) ?? <LegacyNote />}</>
    }
    // Sections de style/disposition → panneau universel legacy injecté.
    return <>{props.renderLegacyDesign?.(block) ?? <LegacyNote />}</>
  }

  return (
    <div data-testid="block-settings" data-mode={mode} onKeyDown={onKeyDown}
      style={{ height: "100%", display: "flex", flexDirection: "column", minHeight: 0, background: "#161616" }}>

      {/* HEADER (§10) */}
      <div style={{ flexShrink: 0, padding: mobile ? "calc(env(safe-area-inset-top) + 10px) 12px 10px" : "12px 12px 8px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span aria-hidden="true" style={{ width: 34, height: 34, borderRadius: 8, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--ink)" }}><IconeDeBloc glyphe={def?.icon} taille={17} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "var(--ink, var(--ink))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{clearLabel(block.type)}</p>
            <p style={{ margin: 0, fontSize: 11.5, color: MUTED }}>{nomDeCategorie(def?.category)}</p>
          </div>
          {onRequestClose && (
            <button type="button" onClick={onRequestClose} aria-label="Fermer les réglages"
              style={{ width: mobile ? 44 : 30, height: mobile ? 44 : 30, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, cursor: "pointer", color: MUTED, fontSize: 15, flexShrink: 0 }}><X size={16} aria-hidden="true" /></button>
          )}
        </div>

        {/* États + toggle Simple/Avancé */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          {/* États en point + mot, comme Mes pages (1er janv. 2027) — plus de pastilles. */}
          <div style={{ display: "flex", gap: 10, flex: 1, minWidth: 0, flexWrap: "wrap" }}>
            {badges.map(b => (
              <span key={b.id} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: TONE[b.tone] }}>
                <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: 999, background: "currentColor" }} />{b.label}
              </span>
            ))}
          </div>
          <div role="group" aria-label="Niveau de réglages" style={{ display: "flex", gap: 8, background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: 2, flexShrink: 0 }}>
            {(["simple", "advanced"] as const).map(m => (
              <button key={m} type="button" data-mode-btn={m} aria-pressed={mode === m}
                onClick={() => setModePersist(m)}
                title={m === "simple" ? "L'essentiel pour aller vite" : "Tous les réglages"}
                style={{ minHeight: mobile ? 44 : 26, padding: "0 12px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 11.5, fontWeight: mode === m ? 700 : 600, background: mode === m ? "var(--surface-2)" : "transparent", color: mode === m ? "var(--ink)" : "var(--muted)" }}>
                {m === "simple" ? "Simple" : "Avancé"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* NAVIGATION SECTIONS (§12) */}
      <div role="tablist" aria-label="Sections de réglages"
        style={{ flexShrink: 0, display: "flex", gap: 8, overflowX: "auto", padding: "10px 12px", scrollbarWidth: "none" as const }}>
        {sections.map(s => {
          const on = s.id === activeSection
          return (
            <button key={s.id} type="button" role="tab" aria-selected={on} data-section={s.id}
              onClick={() => setSection(s.id)}
              style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 5, minHeight: mobile ? 44 : 28, padding: mobile ? "0 13px" : "0 11px", borderRadius: 9, background: on ? "var(--surface-2)" : "rgba(255,255,255,0.03)", border: `1px solid ${on ? "var(--line-strong)" : "rgba(255,255,255,0.07)"}`, color: on ? "var(--ink)" : MUTED, fontSize: mobile ? 13 : 11.5, fontWeight: on ? 700 : 500, cursor: "pointer" }}>
              {s.label}
              {s.changedCount > 0 && <span data-changed style={{ background: "var(--accent)", color: "var(--ink-on-accent)", borderRadius: 8, minWidth: 15, height: 15, padding: "0 4px", fontSize: 11.5, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{s.changedCount}</span>}
            </button>
          )
        })}
      </div>

      {/* v991 : plus de phrase d'aide sous les onglets (« Textes, images, liens ») : le nom de l'onglet et les champs suffisent. */}

      {/* CORPS (scroll unique) */}
      <div data-testid="settings-body" style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: mobile ? "0 12px calc(env(safe-area-inset-bottom) + 20px)" : "0 12px 20px" }}>
        {renderBody()}

        {/* ZONE DANGEREUSE (§19) — mode avancé, section avancée ou toujours en bas */}
        {mode === "advanced" && (
          <div style={{ marginTop: 20, paddingTop: 14, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700, color: MUTED }}>Actions du bloc</p>
            <BlockContextToolbar block={block} index={index} total={total} mobile={mobile} handlers={handlers}
              only={["duplicate", "toggleVisible", "toggleLock", "toggleDraft", "reset"]} />
            {props.onDelete && (
              <div style={{ marginTop: 12 }}>
                <button type="button" data-action="delete" disabled={!!block.locked}
                  onClick={() => handlers.delete?.()}
                  aria-label="Supprimer le bloc"
                  onMouseEnter={e => { if (!block.locked) e.currentTarget.style.background = "color-mix(in srgb, var(--danger) 12%, transparent)" }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent" }}
                  style={{ width: "100%", minHeight: mobile ? 46 : 38, borderRadius: BUILDER_UI.radius.sm, border: "1px solid color-mix(in srgb, var(--danger) 26%, transparent)", background: "transparent", color: "var(--danger)", fontSize: 13, fontWeight: 700, cursor: block.locked ? "not-allowed" : "pointer", opacity: block.locked ? 0.5 : 1, transition: BUILDER_UI.transition }}>
                  Supprimer ce bloc
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function LegacyNote() {
  return <p style={{ color: MUTED, fontSize: 12, margin: "8px 0", lineHeight: 1.5 }}>Réglages complets indisponibles dans cet aperçu.</p>
}

const btn = (tone?: "accent"): React.CSSProperties => ({
  padding: "9px 14px", borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: "pointer",
  border: tone === "accent" ? "none" : "1px solid rgba(255,255,255,0.12)",
  background: tone === "accent" ? "var(--accent)" : "rgba(255,255,255,0.04)",
  color: tone === "accent" ? "#080808" : "var(--ink, #F5F0E8)",
})
