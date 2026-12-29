"use client"
// Titre de section commun aux blocs « tableau » : écriture normale, 14 px, demi-gras, discret
// (v1220 : fini les petites capitales espacées). Réduit par `scale` dans l'aperçu.
import { sz, type UnifiedCtx } from "../renderTypes"

export function TitreSection({ u, titre, marge = 10 }: { u: UnifiedCtx; titre?: string; marge?: number }) {
  if (!titre) return null
  return (
    <p style={{
      color: u.MUTED, fontSize: sz(u, 14), fontWeight: 600, letterSpacing: 0,
      margin: `0 0 ${sz(u, marge)}px`, fontFamily: u.FONT_B,
    }}>{titre}</p>
  )
}

// Gouttière horizontale des blocs de cette vague (24 px en public).
export function pagePad(u: UnifiedCtx, haut = 10, bas = 14): string {
  return `${sz(u, haut)}px ${sz(u, 24)}px ${sz(u, bas)}px`
}
