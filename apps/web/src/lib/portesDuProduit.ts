// portesDuProduit.ts — à quoi sert chaque route, et laquelle ne sert plus.
//
// ── Pourquoi ce fichier existe ────────────────────────────────────────────
//
// Le 18 novembre, v276 a supprimé l'ancien Studio QR (≈2 900 lignes). Son
// message prend soin de lister « ce que l'ancien faisait et que le compact avait
// perdu, repris au passage » : le nom du support, la copie en brouillon, le
// paramètre `?page=`. Deux appels y ont pourtant échappé :
//
//     /api/qr-stats/{id}?period=7   les statistiques du QR sélectionné
//     /api/qr-stats/{id}?period=30  leur export
//
// La route est restée, intacte et complète — évolution sur 7 ou 30 jours, top
// appareil, top pays, courbe — et plus personne ne l'appelait. Treize jours plus
// tard, c'est en jouant les routes une à une qu'on l'a vue (v422). Rien, dans le
// dépôt, ne l'avait signalé : les tests lisaient son texte et le trouvaient bon,
// le build la compilait, le déploiement la servait.
//
// Une fonctionnalité qui disparaît d'un écran ne laisse aucune trace. Son code
// reste vert. C'est le seul genre de régression que ni le compilateur ni les
// tests ne voient, parce qu'il n'y a plus rien à exécuter.
//
// ── Ce que ce registre garantit ───────────────────────────────────────────
//
// Toute route `/api/**` est dans un de ces trois cas, et le troisième est écrit
// à la main :
//
//   1. du code du produit l'appelle (un écran, une lib, une autre route) ;
//   2. `vercel.json` la déclare comme tâche planifiée ;
//   3. elle est inscrite ici, avec QUI l'ouvre et POURQUOI.
//
// Une quatrième route — appelée par personne, planifiée par personne, inscrite
// nulle part — fait rougir `./portesDuProduit.test.ts`. Soit l'écran qui
// l'appelait a disparu et il faut décider, soit la route doit partir.

/** Une route qu'un tiers appelle : ce n'est pas le produit qui la demande. */
export type PorteDuDehors = {
  /** Le chemin, tel que le dossier le nomme : `api/webhooks/stripe`. */
  route: string
  /** Qui frappe à cette porte. */
  qui: string
  /** Pourquoi elle reste ouverte, et comment elle est tenue. */
  raison: string
}

export const PORTES_DU_DEHORS: PorteDuDehors[] = [
  {
    route: "api/studio/instagram/retrait",
    qui: "Meta (Instagram)",
    raison: "Le gérant a retiré QRowg depuis Instagram : Meta le dit ici, et le jeton est effacé. Demande signée par le secret de l'application (lib/studio/retraitInstagram) ; 404 tant que la publication directe est éteinte. Jouée par rappels.test.",
  },
  {
    route: "api/studio/instagram/suppression",
    qui: "Meta (Instagram)",
    raison: "Demande de suppression des données, exigée par Meta pour valider l'application : même signature, effacement immédiat, adresse de suivi et code rendus. 404 tant que la publication directe est éteinte.",
  },
  {
    route: "api/webhooks/stripe",
    qui: "Stripe",
    raison: "Stripe appelle cette adresse à chaque paiement, échec ou fin d'abonnement. Signature vérifiée (STRIPE_WEBHOOK_SECRET) ; jouée par bancWebhook.",
  },
  {
    route: "api/v1/pages",
    qui: "les clients de l'API publique",
    raison: "Feature Business : le client interroge ses pages avec sa clé `qrk_` (lib/apiAuth). Un écran la documente, mais ce sont des programmes du dehors qui l'appellent.",
  },
  {
    route: "api/v1/qr-codes",
    qui: "les clients de l'API publique",
    raison: "Feature Business : le client liste ses QR avec sa clé `qrk_` (lib/apiAuth). Personne dans le produit ne l'appelle : c'est une porte, pas un rouage.",
  },
  {
    route: "api/v1/qr/[code]/destination",
    qui: "les clients de l'API publique",
    raison: "Feature Business : changer la destination d'un QR dynamique depuis le système du client (caisse, CMS). Alignée sur le scan depuis v399.",
  },
  {
    route: "api/social/upload",
    qui: "l'agent de contenu",
    raison: "Buffer n'accepte pas de fichier, seulement des adresses publiques : l'agent qui produit les visuels les dépose ici pour en obtenir une. Jeton partagé SOCIAL_UPLOAD_TOKEN, fermée si absent.",
  },
  {
    route: "api/emails/subscription",
    qui: "nous, à la main",
    raison: "L'e-mail d'abonnement part tout seul quand Stripe nous prévient d'un paiement (buildSubscriptionEmail) ; cette route sert à le renvoyer ou à l'essayer, derrière un jeton interne.",
  },
  {
    route: "api/debug-auth",
    qui: "le développeur",
    raison: "Diagnostic d'authentification en développement. Répond 404 en production : la surface d'attaque est refermée, et il n'y a donc rien à appeler en ligne.",
  },
]

/**
 * Une route retirée qui répond encore 410 — une pierre tombale.
 *
 * Quand une route publique disparaît, un navigateur garde quelques minutes
 * l'ancien bundle et l'appelle encore : elle reste donc en place, et ne fait
 * plus que dire « Cette route n'existe plus ». C'est le cas de
 * `api/emails/new-lead` et `api/emails/lead-confirmation`, deux anciens relais
 * d'e-mails anonymes dont l'envoi est reparti dans `/api/leads`.
 *
 * On le DÉTECTE plutôt que de l'inscrire : une pierre tombale ne touche ni la
 * base, ni Resend, ni le réseau — elle répond, et c'est tout. Le jour où l'une
 * d'elles se remet à agir, elle cesse d'en être une et doit se justifier comme
 * les autres.
 */
export function estUnePierreTombale(code: string): boolean {
  if (!/\b410\b/.test(code)) return false
  return !/\.from\(|Resend|fetch\(|createAdminClient|createServerSupabaseClient/.test(code)
}

export type Classement = {
  /** Du code du produit les appelle. */
  appelees: string[]
  /** `vercel.json` les planifie. */
  planifiees: string[]
  /** Un tiers les appelle, et le registre dit lequel. */
  duDehors: string[]
  /** Personne. Ce sont elles que la garde refuse. */
  orphelines: string[]
  /** Retirées : elles répondent 410 le temps que les anciens bundles passent. */
  pierresTombales: string[]
  /** Inscrites au registre alors que la route n'existe plus. */
  fantomes: string[]
}

/**
 * Classe les routes. Fonction PURE : le test lui donne les fichiers déjà lus
 * (commentaires retirés — voir ./codeSeul), elle ne touche pas au disque.
 *
 * `codeDuProduit` tient le source hors tests ET hors la route examinée : une
 * route qui ne fait que se nommer elle-même n'est pas appelée pour autant.
 */
export function classerLesRoutes(entree: {
  routes: readonly string[]
  /** Pour chaque fichier (hors tests) : son chemin et son code sans commentaires. */
  codeDuProduit: readonly { fichier: string; code: string }[]
  /** Le contenu de `vercel.json`. */
  vercel: string
  portes?: readonly PorteDuDehors[]
  /** Le code de chaque route, sans commentaires — pour reconnaître une pierre tombale. */
  codeDesRoutes?: Readonly<Record<string, string>>
}): Classement {
  const portes = entree.portes ?? PORTES_DU_DEHORS
  const inscrites = new Set(portes.map(p => p.route))
  const out: Classement = { appelees: [], planifiees: [], duDehors: [], orphelines: [], pierresTombales: [], fantomes: [] }

  for (const p of portes) if (!entree.routes.includes(p.route)) out.fantomes.push(p.route)

  for (const route of entree.routes) {
    // `api/qr/[code]` s'appelle `/api/qr/…` : on cherche la partie stable.
    const aiguille = "/" + route.split("/[")[0]
    const chezElle = "app/" + route + "/"
    const appelee = entree.codeDuProduit.some(f => !f.fichier.startsWith(chezElle) && f.code.includes(aiguille))
    if (appelee) out.appelees.push(route)
    else if (entree.vercel.includes('"' + aiguille + '"')) out.planifiees.push(route)
    else if (inscrites.has(route)) out.duDehors.push(route)
    else if (estUnePierreTombale(entree.codeDesRoutes?.[route] ?? "")) out.pierresTombales.push(route)
    else out.orphelines.push(route)
  }
  return out
}
