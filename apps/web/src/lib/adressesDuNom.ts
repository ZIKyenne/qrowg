// lib/adressesDuNom.ts — les adresses qu'un nom d'utilisateur OUVRE, et celles
// qui ne mènent nulle part.
//
// ── Le relevé du 30 novembre ───────────────────────────────────────────────
//
// `profiles.username` était affiché sous DEUX adresses, dans deux écrans :
//
//   · l'écran Sous-domaine donnait `nom.qrowg.com`, avec un lien cliquable,
//     un bouton copier et la phrase « indexable par Google » ;
//   · l'écran Profil donnait `qrowg.com/@nom`, appelé « identifiant public »,
//     avec un lien, un bouton copier et l'URL affichée en clair.
//
// **Aucune des deux ne répondait.** Mesuré :
//
//     nslookup zikyenne.qrowg.com   → NXDOMAIN   (aucun joker DNS sur le
//                                      domaine, dont les serveurs de noms sont
//                                      dns106.ovh.net / ns106.ovh.net)
//     curl -o /dev/null -w %{http_code} https://qrowg.com/@zikyenne  → 404
//
// Le moteur de résolution, lui, fonctionnait : `app/api/subdomain/resolve`
// trouve le compte, choisit sa page la plus vue, redirige — et v415 l'a durci
// (noms réservés, majuscules, panne de base, égalité de vues). Il n'avait
// simplement aucune porte d'entrée. On en ouvre une qui ne demande pas de DNS.
//
// ── Les deux portes ne sont pas de même nature ─────────────────────────────
//
//   · `qrowg.com/@nom` ne dépend que du code : un chemin, un `rewrite` du
//     middleware vers le moteur. Il marche dès ce lot.
//   · `nom.qrowg.com` dépend d'un enregistrement DNS joker et d'un certificat
//     joker chez Vercel — deux gestes hors du dépôt. Tant qu'ils manquent,
//     cette forme n'est PAS une adresse : elle ne figure donc pas dans ce que
//     le produit affiche.
//
// C'est le rôle de ce fichier : il ne décrit pas ce que le produit aimerait
// offrir, il énumère ce qui répond. `SOUS_DOMAINES_ACTIFS` est le seul
// interrupteur — à poser le jour où le DNS existe, pas avant.

import { verifierNom } from "@/lib/sousDomaine"

/** La forme d'une adresse : un chemin sur le domaine, ou un sous-domaine. */
export type FormeDAdresse = "chemin" | "sousDomaine"

export type Adresse = {
  forme: FormeDAdresse
  /** Sans le protocole, telle qu'on la montre : `qrowg.com/@chez-moi`. */
  affichee: string
  /** Avec le protocole, telle qu'on la met dans un `href`. */
  url: string
}

/**
 * Le joker DNS `*.qrowg.com` existe-t-il ?
 *
 * Non par défaut : au 30 novembre 2026 il n'existe pas, et une valeur par
 * défaut optimiste ferait réapparaître le lien mort à la première personne qui
 * oublie la variable. Poser `NEXT_PUBLIC_SOUS_DOMAINES=1` le jour où
 * `nslookup <nimportequoi>.qrowg.com` répond.
 */
export const SOUS_DOMAINES_ACTIFS = process.env.NEXT_PUBLIC_SOUS_DOMAINES === "1"

/** L'hôte du produit, sans protocole ni port. */
export function hoteDeLApp(appUrl = process.env.NEXT_PUBLIC_APP_URL): string {
  const brut = (appUrl ?? "").trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "")
  return brut || "qrowg.com"
}

/** Le chemin que sert le middleware pour un nom : `/@chez-moi`. */
export function cheminDuNom(nom: string): string {
  return `/@${nom}`
}

/**
 * Un chemin demandé → le nom qu'il désigne, ou `null`.
 *
 * `%40` autant que `@` : les deux arrivent selon le client. Un seul segment :
 * `/@chez-moi/carte` n'est pas l'adresse d'un nom, et la laisser passer ferait
 * servir la page principale à qui demandait autre chose.
 *
 * La VALIDITÉ du nom n'est pas jugée ici. Le moteur de résolution applique déjà
 * `verifierNom` — noms réservés compris — et sait le dire au visiteur. Juger
 * deux fois, c'est se préparer à juger différemment.
 */
export function nomDansLeChemin(pathname: string): string | null {
  const brut = pathname.replace(/\/+$/, "")
  const m = /^\/(?:@|%40)(.+)$/i.exec(brut)
  if (!m || m[1].includes("/")) return null
  try { return decodeURIComponent(m[1]) } catch { return m[1] }
}

/** Comment s'écrit l'adresse d'un nom sous une forme donnée. */
export function adresseAffichee(forme: FormeDAdresse, nom: string, hote = hoteDeLApp()): string {
  return forme === "sousDomaine" ? `${nom}.${hote}` : `${hote}${cheminDuNom(nom)}`
}

/**
 * Les adresses d'un nom QUI RÉPONDENT, la plus belle d'abord.
 *
 * Un nom vide, mal formé ou réservé n'ouvre rien : la liste est vide, et un
 * écran qui n'affiche que ce qu'elle contient n'a aucun lien mort à montrer.
 */
export function adressesDuNom(
  nom: string | null | undefined,
  options: { dnsActif?: boolean; hote?: string } = {},
): Adresse[] {
  const verdict = verifierNom(nom)
  if (!verdict.ok) return []
  const hote     = options.hote ?? hoteDeLApp()
  const dnsActif = options.dnsActif ?? SOUS_DOMAINES_ACTIFS
  const formes: FormeDAdresse[] = dnsActif ? ["sousDomaine", "chemin"] : ["chemin"]
  return formes.map(forme => {
    const affichee = adresseAffichee(forme, verdict.nom, hote)
    return { forme, affichee, url: `https://${affichee}` }
  })
}
