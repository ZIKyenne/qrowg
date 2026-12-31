"use client"
import { audioPlayerViewModel } from "../../models/audioPlayer"
import { texteUtile } from "../../models/repeaterExtract"
import { BlockEmptyState, HIDDEN_WHEN_EMPTY_NOTE } from "../../primitives/BlockEmptyState"
import { editorCtx, type EditorAdapterProps } from "../../renderTypes"
import SmartImage from "@/components/SmartImage"
import { Headphones, Download, Play } from "lucide-react"

// Éditeur : carte représentative (barre de progression décorative), aucun lecteur réel — fidèle legacy.
export function EditorAudioPlayer({ content, ctx }: EditorAdapterProps) {
  const SURF = editorCtx(ctx)
  // Lot v72 : sans src, la page publiée ne rend RIEN. L'éditeur le dit
  // au lieu de dessiner un bouton que le visiteur n'aura jamais.
  if (!texteUtile((content as any)?.src)) {
    return <div style={{ padding: "10px 16px", ...ctx.surfaceStyle }}><BlockEmptyState icon="🎧" label="Ajoutez le fichier audio" sub={HIDDEN_WHEN_EMPTY_NOTE} muted={ctx.muted} /></div>
  }
  const { cover, title, artist, showDownload } = audioPlayerViewModel(content)
  const { text, muted, surfaceStyle } = ctx
  return (
    <div style={{ padding: "10px 16px", ...surfaceStyle }}>
      <div style={{ background: "rgba(167,139,250,0.06)", border: "1.5px solid rgba(167,139,250,0.22)", borderRadius: 14, padding: "13px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          {cover
            ? <SmartImage src={cover} alt="" width={46} height={46} sizes="46px" style={{ width: 46, height: 46, borderRadius: 9, objectFit: "cover", flexShrink: 0 }} />
            : <div style={{ width: 46, height: 46, borderRadius: 9, background: "rgba(167,139,250,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}><Headphones aria-hidden size={18} strokeWidth={1.6} /></div>}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ color: text, fontSize: 13, fontWeight: 700, margin: "0 0 1px" }}>{title}</p>
            {artist && <p style={{ color: muted, fontSize: 11, margin: 0 }}>{artist}</p>}
            <div style={{ height: 4, background: SURF.LINE, borderRadius: 2, marginTop: 6 }}><div style={{ width: "35%", height: "100%", background: "#A78BFA", borderRadius: 2 }} /></div>
          </div>
          <Play aria-hidden size={18} />
        </div>
        {/* Le réglage « téléchargement » publiait un lien que l'aperçu ne montrait
            jamais : le commerçant offrait son fichier audio sans le voir. (Vague 24.) */}
        {showDownload && <p style={{ display: "inline-block", margin: "9px 0 0", color: muted, fontSize: 11, fontWeight: 600 }}><Download aria-hidden size={11} style={{ verticalAlign: "-1px" }} /> Télécharger</p>}
      </div>
    </div>
  )
}
