// redirectionsDeDomaine.ts — ce qu'une redirection de domaine accepte.
//
// Un commerçant qui change de site garde son ancienne adresse vivante :
// `ancien-site.fr/carte` → `chez-nina.fr/la-carte`, en 301. La redirection
// s'applique à chaque visite (api/domains/resolve) : son référencement et ses
// clients en dépendent.
//
// Ces trois règles vivaient dans la route, et la porte de MODIFICATION n'en
// appliquait que deux — alors que son commentaire annonçait « mêmes validations
// qu'à la création » (v422). Module PUR, lu par les deux portes.

import { normalizeDomain } from "./domain"

/**
 * Destination autorisée : chemin interne « /… » ou URL http(s) absolue.
 *
 * Rejette les URL protocol-relative « //hote » (open-redirect : le navigateur y
 * lit un autre domaine) et les schémas exotiques (javascript:, data:, ftp:).
 */
export function destinationValide(raw: unknown): boolean {
  const t = String(raw ?? "").trim()
  if (!t || t.startsWith("//")) return false
  if (t.startsWith("/")) return true
  try {
    const u = new URL(t)
    return u.protocol === "http:" || u.protocol === "https:"
  } catch { return false }
}

/**
 * Le type HTTP demandé, ou `null` s'il n'en est pas un. Absent, c'est 301 — le
 * défaut du produit, et ce que la base met elle aussi.
 *
 * `if (redirect_type && …)` laissait passer **zéro** (il est faux), et
 * `redirect_type ?? 301` le gardait tel quel (il n'est pas nul) : la contrainte
 * de la table refusait alors la ligne, et le commerçant recevait une erreur
 * serveur là où un « 301 ou 302 » l'attendait.
 */
export function typeDeRedirection(v: unknown): 301 | 302 | null {
  if (v === undefined || v === null) return 301
  return v === 301 || v === 302 ? v : null
}

/**
 * La destination ramène-t-elle au domaine source ? Le domaine répondrait alors
 * ERR_TOO_MANY_REDIRECTS : l'ancien site du commerçant, injoignable par son
 * propre réglage. Un chemin interne (« /la-carte ») ne boucle pas : il ne porte
 * aucun domaine.
 */
export function faitUneBoucle(sourceDomaine: unknown, destination: unknown): boolean {
  const source = normalizeDomain(String(sourceDomaine ?? ""))
  const dest = normalizeDomain(String(destination ?? ""))
  // Un chemin interne se normalise en chaîne vide (tout ce qui suit la
  // première barre oblique part) : il ne peut donc égaler un domaine. Mais deux
  // vides s’égalent, et une source vide n’est pas une boucle.
  if (!source) return false
  return source === dest
}
