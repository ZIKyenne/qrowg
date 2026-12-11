// jours.ts — l'arithmétique des jours du Studio, sur des clés « AAAA-MM-JJ »
// (un jour de calendrier, jamais un instant). Module PUR et léger : chargé par
// l'accueil, l'éditeur et le serveur. Le jour d'AUJOURD'HUI, lui, se lit chez
// le commerce (`dateChezLeCommerce`), jamais sur l'horloge UTC.

const JOUR_MS = 86_400_000

/** « AAAA-MM-JJ » d'un jour ramené à minuit UTC. */
export const isoDuJour = (d: Date) =>
  `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`

/** Le jour d'une clé « AAAA-MM-JJ », ou null si elle n'en est pas une (un 30 février compris). */
export const jourDepuisIso = (iso: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return null
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d : null
}

/** La clé `n` jours après (ou avant, n < 0) ; null si `iso` n'est pas un jour. */
export function jourDecale(iso: string, n: number): string | null {
  const d = jourDepuisIso(iso)
  return d ? isoDuJour(new Date(d.getTime() + n * JOUR_MS)) : null
}
