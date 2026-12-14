"use client"
// « Fermé · réouverture le 15 décembre », en haut de la page publiée (v510).
// Le jour se lit à l'instant du rendu transmis par la page, puis à la minute :
// aucun écart d'hydratation, et le bandeau s'éteint seul à la réouverture.
// Couleurs fixes : l'annonce doit se lire sur n'importe quel thème.
import { useALaMinute } from "../dashboard/builder/shared-renderer/primitives/instantDuRendu"
import { bandeauDeFermeture } from "../dashboard/builder/shared-renderer/models/fermetureDuCommerce"

export function BandeauFermeture({ blocks, place, police }: { blocks: readonly { type: string; content: Record<string, any> | null }[]; place: number; police?: string }) {
  const b = useALaMinute(maintenant => bandeauDeFermeture(blocks, maintenant), [blocks])
  if (!b || b.apres !== place) return null
  return (
    <p data-bandeau-fermeture="" style={{ margin: "8px 24px 14px", padding: "12px 16px", borderRadius: 12, background: "#FBBF24", color: "#1A1200", fontFamily: police || "DM Sans, sans-serif", fontSize: 15, fontWeight: 700, lineHeight: 1.35, textAlign: "center" }}>
      {b.phrase}
    </p>
  )
}
