"use client"

// Système de notifications global unifié (remplace les alert() bloquants et les
// toasts dispersés). Monté une fois dans le layout dashboard ; s'utilise partout
// via useToast(). Accessible : conteneur aria-live, fermeture clavier, auto-dismiss.
import { Check, AlertCircle, Info, X } from "lucide-react"
import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react"
import { typoFr } from "@/lib/typographieFr"

type ToastKind = "success" | "error" | "info"
type ToastAction = { label: string; onClick: () => void }
type ToastOpts = { action?: ToastAction }
type ToastItem = { id: number; kind: ToastKind; msg: string; action?: ToastAction }
type ToastApi = {
  success: (msg: string, opts?: ToastOpts) => void
  error: (msg: string, opts?: ToastOpts) => void
  info: (msg: string, opts?: ToastOpts) => void
}

const Ctx = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const c = useContext(Ctx)
  if (!c) throw new Error("useToast doit être utilisé à l'intérieur de <ToastProvider>")
  return c
}

let seq = 0

const STYLES: Record<ToastKind, { bar: string; icon: string; ico: ReactNode }> = {
  success: { bar: "var(--success)", ico: <Check size={13} strokeWidth={2.6} aria-hidden />, icon: "color-mix(in srgb, var(--success) 14%, transparent)" },
  error:   { bar: "var(--danger)", ico: <AlertCircle size={13} strokeWidth={2.4} aria-hidden />, icon: "color-mix(in srgb, var(--danger) 14%, transparent)" },
  info:    { bar: "var(--accent)", ico: <Info size={13} strokeWidth={2.4} aria-hidden />, icon: "color-mix(in srgb, var(--accent) 14%, transparent)" },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts(t => t.filter(x => x.id !== id))
  }, [])

  const push = useCallback((kind: ToastKind, msg: string, opts?: ToastOpts) => {
    const id = ++seq
    setToasts(t => [...t, { id, kind, msg, action: opts?.action }])
    // Erreurs et toasts avec action (ex. « Annuler ») restent plus longtemps.
    setTimeout(() => dismiss(id), opts?.action ? 7000 : kind === "error" ? 6000 : 4000)
  }, [dismiss])

  const api = useMemo<ToastApi>(() => ({
    success: (m, o) => push("success", m, o),
    error: (m, o) => push("error", m, o),
    info: (m, o) => push("info", m, o),
  }), [push])

  return (
    <Ctx.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        style={{
          position: "fixed", left: 0, right: 0, bottom: "calc(18px + env(safe-area-inset-bottom))",
          zIndex: 4000, display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
          padding: "0 16px", pointerEvents: "none",
        }}
      >
        <style>{`
          @keyframes qf-toast-in { from { opacity:0; transform:translateY(14px) scale(.98) } to { opacity:1; transform:none } }
          @media (prefers-reduced-motion: reduce) { .qf-toast { animation:none !important } }
        `}</style>
        {toasts.map(t => {
          const s = STYLES[t.kind]
          return (
            <div
              key={t.id}
              className="qf-toast"
              role={t.kind === "error" ? "alert" : "status"}
              style={{
                pointerEvents: "auto", width: "100%", maxWidth: 420,
                display: "flex", alignItems: "flex-start", gap: 12,
                background: "var(--surface)", border: "1px solid rgba(255,255,255,0.10)",
                borderLeft: `3px solid ${s.bar}`, borderRadius: 12,
                boxShadow: "0 12px 40px rgba(0,0,0,0.5)", padding: "13px 14px",
                fontFamily: "inherit",
                animation: "qf-toast-in .28s var(--mo-ease-standard)",
              }}
            >
              <span aria-hidden="true" style={{
                flexShrink: 0, width: 22, height: 22, borderRadius: 6, background: s.icon,
                color: s.bar, fontWeight: 700, fontSize: 13, display: "flex",
                alignItems: "center", justifyContent: "center", marginTop: 1,
              }}>{s.ico}</span>
              {/* Le signe ne part plus seul à la ligne : sur téléphone, « Supprimer
                  « Menu du midi » » et son « ? » se séparaient (lot v103). */}
              <span style={{ flex: 1, color: "var(--ink)", fontSize: 14, lineHeight: 1.45 }}>{typoFr(t.msg)}</span>
              {t.action && (
                <button
                  type="button"
                  onClick={() => { t.action!.onClick(); dismiss(t.id) }}
                  style={{
                    flexShrink: 0, border: `1px solid color-mix(in srgb, ${s.bar} 33%, transparent)`, background: "transparent",
                    color: s.bar, fontSize: 13, fontWeight: 700, padding: "5px 12px",
                    borderRadius: 6, cursor: "pointer", fontFamily: "inherit",
                  }}
                >{t.action.label}</button>
              )}
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Fermer la notification"
                style={{
                  flexShrink: 0, width: 24, height: 24, borderRadius: 6, border: "none",
                  background: "transparent", color: "var(--muted)", fontSize: 16, cursor: "pointer",
                  lineHeight: 1,
                }}
              ><X size={16} aria-hidden="true" style={{ display: "block", margin: "auto" }} /></button>
            </div>
          )
        })}
      </div>
    </Ctx.Provider>
  )
}
