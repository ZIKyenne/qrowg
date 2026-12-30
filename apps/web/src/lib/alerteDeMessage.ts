// alerteDeMessage — un message qui arrive se voit, sur tous les écrans (Étape 4).
//
// Avant : le badge « Messages » ne se relisait qu'en changeant d'écran. Un
// « Appel en salle » arrivé pendant que le commerçant regardait ses statistiques
// restait invisible jusqu'au clic suivant — en plein service, autant dire perdu.
//
// Maintenant le tableau de bord relit le nombre de non-lus toutes les 30 s tant
// que l'onglet est visible ; s'il monte, une notification le dit (et l'appel en
// salle dit sa table et sa demande), et le titre de l'onglet porte le nombre,
// pour qui travaille dans un autre onglet. Ce module est la partie pure.

export { RAFRAICHIR_TOUTES_LES_MS as RELIRE_LES_NON_LUS_MS } from "./messagesAJour"

export type DernierMessage = { type?: string | null; name?: string | null; message?: string | null }

const court = (s: string | null | undefined, n: number) => (s || "").replace(/\s+/g, " ").trim().slice(0, n)

/** Combien de messages sont arrivés entre deux lectures (jamais négatif : lire en fait baisser le compte). */
export function arrives(avant: number | null, apres: number): number {
  if (avant == null) return 0
  return Math.max(0, apres - avant)
}

/** La phrase de la notification. L'appel en salle dit sa table et sa demande. */
export function phraseDeLArrivee(dernier: DernierMessage | null, nombre: number): string {
  if (nombre > 1) return `${nombre} nouveaux messages`
  if (dernier?.type === "serveur") {
    const table = court(dernier.name, 40) || "Une table"
    const demande = court(dernier.message, 80)
    return demande ? `${table} : ${demande}` : `${table} vous appelle`
  }
  const qui = court(dernier?.name, 40)
  return qui ? `Nouveau message de ${qui}` : "Nouveau message"
}

/** « (3) Statistiques — QRowg » : le nombre en tête du titre, une seule fois. */
export function titreAvecNonLus(titre: string, nonLus: number): string {
  const nu = titre.replace(/^\(\d+\+?\)\s*/, "")
  return nonLus > 0 ? `(${nonLus > 99 ? "99+" : nonLus}) ${nu}` : nu
}
