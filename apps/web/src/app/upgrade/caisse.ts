// La caisse de la page Tarifs : obtenir l'adresse où l'on paie (ou, pour un
// abonné, l'adresse du portail où l'on change de formule).
//
// Les deux boutons de la page passaient par deux chemins. L'un (`handleUpgrade`)
// lisait la réponse par `effetDe` ; l'autre, le bouton animé de chaque carte,
// faisait un `fetch` brut puis `res.json()` : un réseau coupé affichait « Failed
// to fetch », une page d'erreur HTML (délai dépassé) « Unexpected token '<' »,
// sur l'écran qui encaisse. Et le renvoi vers le portail ne rendait rien au
// bouton : il restait sur « Ouverture du changement de formule… » si le portail
// refusait. Un seul chemin désormais, qui rend une adresse ou lève une phrase.

import { effetDe, serveurAFait, refusDuServeur } from "@/lib/effetConfirme"

export const REPLI_PAIEMENT = "Le paiement n'a pas pu démarrer. Réessayez dans un instant."
export const REPLI_PORTAIL = "L'espace de gestion de l'abonnement n'a pas pu s'ouvrir."

/** Un refus de la caisse : son message est une phrase écrite pour le commerçant. */
export class RefusDeLaCaisse extends Error {}

/** L'adresse du portail Stripe, ou une erreur dont le message se lit tel quel. */
export async function urlDuPortail(): Promise<string> {
  const r = await effetDe("/api/stripe/portal", { method: "POST" })
  const d = (r.corps ?? {}) as { url?: unknown }
  if (serveurAFait(r) && typeof d.url === "string" && d.url) return d.url
  throw new RefusDeLaCaisse(refusDuServeur(r, REPLI_PORTAIL) ?? REPLI_PORTAIL)
}

/**
 * L'adresse de paiement du plan. Un abonné n'ouvre pas une seconde caisse (le
 * serveur la refuse avec `portal: true`, sinon second abonnement facturé) : il
 * reçoit l'adresse du portail, où l'on change de formule.
 */
export async function urlDeLaCaisse(demande: { plan: string; annual: boolean; userId: string }): Promise<string> {
  const r = await effetDe("/api/stripe/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(demande),
  })
  const d = (r.corps ?? {}) as { url?: unknown; portal?: unknown }
  if (serveurAFait(r) && typeof d.url === "string" && d.url) return d.url
  if (d.portal === true) return urlDuPortail()
  throw new RefusDeLaCaisse(refusDuServeur(r, REPLI_PAIEMENT) ?? REPLI_PAIEMENT)
}

/** Ce qu'on dit d'un échec : la phrase de la caisse, jamais le texte d'une exception technique. */
export function phraseDeLaCaisse(e: unknown, repli: string): string {
  return e instanceof RefusDeLaCaisse && e.message.trim() ? e.message : repli
}
