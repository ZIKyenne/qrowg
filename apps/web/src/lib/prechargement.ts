// LE PRÉCHARGEMENT N'EST PAS UN CLIC (v589).
//
// En production, Next précharge tout `<Link>` qui entre dans l'écran : il envoie une requête à l'adresse du lien
// avant que personne n'y touche. Pour une page, c'est le but. Pour une ROUTE qui écrit en la lisant — le
// téléchargement d'un fichier du Studio note « téléchargé », compte une mesure et lit le stockage — c'est une action
// que personne n'a faite : l'étape suivante s'ouvrait, les mesures du parcours comptaient des fichiers jamais récupérés.
//
// Deux gardes, une de chaque côté :
//   · `horsDuRouteur` — un lien vers une route d'API se rend en `<a>` simple (`ButtonLink`) : rien à précharger ;
//   · `estUnPrechargement` — la route reconnaît une requête du routeur (ou du navigateur qui anticipe) et n'écrit rien.

/** Les adresses que le routeur de Next ne doit pas prendre en charge : un autre site, une messagerie, une route d'API. */
export const horsDuRouteur = (href: string): boolean =>
  /^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:") || href === "/api" || href.startsWith("/api/")

/**
 * Une requête envoyée pour PRÉPARER une navigation, pas parce qu'on a cliqué : le routeur de Next (`RSC`,
 * `Next-Router-Prefetch`) ou le navigateur qui anticipe (`Sec-Purpose`, `Purpose`). Un vrai téléchargement — un clic
 * sur un `<a>` — ne porte aucun de ces en-têtes.
 */
export const estUnPrechargement = (h: Pick<Headers, "get">): boolean =>
  h.get("next-router-prefetch") === "1" || h.get("rsc") === "1" || /prefetch|prerender/i.test(`${h.get("sec-purpose") ?? ""} ${h.get("purpose") ?? ""}`)

/** La réponse à un préchargement : rien, et rien à garder en cache. */
export const REPONSE_AU_PRECHARGEMENT = { status: 204, headers: { "Cache-Control": "no-store" } } as const
