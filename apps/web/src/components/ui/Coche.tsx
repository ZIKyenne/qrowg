import { Check } from "lucide-react"

/**
 * v1383 — La coche posée devant l'option choisie (pastille, segment, format).
 * Était « ✓ » tapé dans le libellé, à six endroits du Studio : un glyphe de
 * police, d'épaisseur et de hauteur variables. Ici une icône au trait, à la
 * taille du texte des pastilles, et muette pour le lecteur d'écran (l'état se
 * dit déjà par aria-pressed / aria-checked).
 */
export function Coche({ taille = 13 }: { taille?: number }) {
  return <Check size={taille} strokeWidth={2.4} aria-hidden style={{ marginRight: 5, verticalAlign: "-2px", flexShrink: 0 }} />
}
