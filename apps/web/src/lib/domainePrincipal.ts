// domainePrincipal.ts — les redirections automatiques entre les domaines d'un compte.
//
// Choisir un domaine principal crée, pour chaque autre domaine vérifié, une
// redirection vers lui. Deux gestes les laissaient fausses (vu le 13 déc.) :
//
//   A principal (B → A créée), puis B principal (A → B créée) : B → A restait
//   active. B l'appliquait, A renvoyait au principal : boucle sans fin.
//
//   A principal, puis A supprimé : B → A restait active, vers un domaine mort.
//
// Module PUR.

/** L'étiquette posée sur une redirection que le produit a créée lui-même. */
export const etiquetteAuto = (principal: string) => `Auto — redirection vers domaine principal ${principal}`

const hote = (url: unknown): string => {
  try { return new URL(String(url)).hostname.toLowerCase().replace(/^www\./, "") } catch { return "" }
}

/**
 * Parmi les redirections posées sur le futur domaine principal, celles qui mènent
 * à un AUTRE domaine du compte — lequel renverra au principal : une boucle. Les
 * redirections vers l'extérieur ou vers le principal lui-même ne sont pas concernées.
 */
export function redirectionsEnBoucle<T extends { to_url: string }>(duPrincipal: readonly T[], autresDomaines: readonly string[]): T[] {
  const autres = new Set(autresDomaines.map(d => d.toLowerCase()))
  return duPrincipal.filter(r => autres.has(hote(r.to_url)))
}
