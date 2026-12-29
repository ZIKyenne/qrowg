// Primitive d'état vide (éditeur). Reproduit EXACTEMENT `emptyHint` de builderPreview.
// Aucune dépendance éditeur/Supabase → réutilisable par les adapters éditeur partagés.

export const HIDDEN_WHEN_EMPTY_NOTE = "Invisible en ligne tant qu'il est vide"

// v989 : l'émoji passé en `icon` (📞, 🍽️…) n'est plus dessiné. Il rendait le
// canvas enfantin et différait d'un téléphone à l'autre ; un « + » au trait dit
// la seule chose utile : « cette case attend votre contenu ». Le paramètre reste
// accepté pour ne pas réécrire les 150 appels. SVG en ligne : la primitive est
// aussi dans le code de la page publique, qui a un plafond de poids.
export function BlockEmptyState({ label, sub, muted }: { icon?: string; label: string; sub?: string; muted: string }) {
  return (
    <div role="note" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "18px 12px", border: `1.5px dashed ${muted}40`, borderRadius: 12, color: muted, textAlign: "center" }}>
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" style={{ opacity: 0.7 }}><path d="M12 5v14M5 12h14" /></svg>
      <span style={{ fontSize: 12, fontWeight: 600 }}>{label}</span>
      {sub && <span style={{ fontSize: 11, fontWeight: 400, opacity: 0.75 }}>{sub}</span>}
    </div>
  )
}

// Mention discrète pour les blocs qui s'éditent DIRECTEMENT dans le canvas
// (titre, bio) : leur remplacer le champ par un état vide leur retirerait la
// saisie en place. On garde le champ, on ajoute la vérité sous lui.
export function NoteInvisibleEnLigne({ muted }: { muted: string }) {
  return <p role="note" style={{ margin: "6px 0 0", fontSize: 11, color: muted, opacity: 0.8 }}>{HIDDEN_WHEN_EMPTY_NOTE}</p>
}
