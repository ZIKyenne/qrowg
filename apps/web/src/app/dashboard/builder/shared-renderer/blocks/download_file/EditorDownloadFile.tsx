"use client"
import { downloadFileViewModel } from "../../models/downloadFile"
import { texteUtile } from "../../models/repeaterExtract"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { FileDown } from "lucide-react"
import { EditorCtaShell } from "../../primitives/BlockCtaLink"
import type { EditorAdapterProps } from "../../renderTypes"

export function EditorDownloadFile({ content, ctx }: EditorAdapterProps) {
  // Lot v72 : sans url, la page publiée ne rend RIEN. L'éditeur le dit
  // au lieu de dessiner un bouton que le visiteur n'aura jamais.
  if (!texteUtile((content as any)?.url)) {
    return <div style={{ padding: "10px 16px", ...ctx.surfaceStyle }}><BlockEmptyState icon="📄" label="Ajoutez le fichier à télécharger" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={ctx.muted} /></div>
  }
  const { icon, label, typeDoc } = downloadFileViewModel(content)
  const { text, muted, surfaceStyle, primary } = ctx
  return (
    <div style={{ padding: "4px 16px 10px", ...surfaceStyle }}>
      <EditorCtaShell style={{ display: "flex", alignItems: "center", gap: 10, background: `color-mix(in srgb, ${primary} 8%, transparent)`, border: `1.5px solid color-mix(in srgb, ${primary} 25%, transparent)`, borderRadius: 12, padding: "11px 14px" }}>
        <div style={{ width: 36, height: 36, background: `color-mix(in srgb, ${primary} 15%, transparent)`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{icon || <FileDown size={18} color={primary} aria-hidden />}</div>
        <div style={{ flex: 1 }}><p style={{ color: text, fontSize: 12, fontWeight: 700, margin: 0 }}>{label}</p>{typeDoc && <p style={{ color: muted, fontSize: 9, margin: 0 }}>{typeDoc}</p>}</div>
        <span aria-hidden style={{ color: primary, fontSize: 16 }}>↓</span>
      </EditorCtaShell>
    </div>
  )
}
