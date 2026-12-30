// donneesDuCompte — ce que le compte possède, et que l'export doit rendre.
//
// Relevé du 15 septembre. Le schéma compte **vingt-sept** tables. Vingt et une
// portent les données d'un compte — par `user_id`, ou par la page ou le QR
// auxquels elles se rattachent. L'export RGPD (`/api/account/export`) en lit
// **cinq** : `profiles`, `pages`, `blocks`, `qr_codes`, `leads`.
//
// Ce qui manque n'est pas accessoire, c'est ce pour quoi il paie :
//
//   scans, page_views, block_clicks, page_events   ses statistiques
//   instant_qrs, instant_scan_events               ses QR directs et leurs scans
//   conversion_goals                               ses objectifs
//   domain_verifications, domain_redirects, domain_routes   ses domaines
//   report_subscriptions                           ses rapports
//   print_presets, print_brand_kit                 ses modèles d'impression, sa charte
//   activity_logs, api_keys, api_usage             son journal, ses clés, sa consommation
//   team_members, team_invitations                 son équipe
//   subscriptions                                  son abonnement
//
// Un commerçant qui demande ses données reçoit ses pages et ses messages, et
// repart sans une seule ligne de mesure — c'est-à-dire sans ce qu'il a mis deux
// ans à construire. Le droit à la portabilité (RGPD art. 20) porte sur les
// données qu'il a fournies ET celles que le service a observées à son sujet.
//
// L'autre moitié est saine, et il faut le dire : la SUPPRESSION efface bien
// tout. `profiles.id` référence `auth.users(id) on delete cascade`, et chaque
// table du compte casse en cascade depuis `profiles`. `teams` est en
// `on delete restrict` — c'est pour ça que la route le supprime d'abord.
// Le produit sait donc effacer ce qu'il ne sait pas rendre.
//
// La règle posée : **ce que le produit garde, il doit savoir le rendre.**

/** Comment une table se rattache au compte. */
export type Rattachement =
  | { par: "id" }              // la ligne EST le compte (profiles)
  | { par: "user_id" }         // colonne directe
  | { par: "page_id" }         // via les pages du compte
  | { par: "qr_code_id" }      // via ses QR de page
  | { par: "instant_qr_id" }   // via ses QR directs
  | { par: "revendique_par" }  // via l'aperçu qu'un compte a repris (moteur de croissance)
  | { par: "owner_id" }        // colonne directe du propriétaire (réponses aux messages)

export type TableDuCompte = {
  table: string
  /** Ce que la table contient, dit au propriétaire — pas au développeur. */
  quoi: string
  rattachement: Rattachement
  /**
   * Colonnes retirées de l'export. Un secret n'est pas une donnée à rendre :
   * la clé d'API est un moyen d'accès, et la réexporter en clair transformerait
   * un fichier téléchargé en trousseau. On rend son existence, sa date, son
   * préfixe visible — jamais son empreinte.
   */
  colonnesRetirees?: string[]
  /** Renseignée uniquement quand la table n'est PAS exportée, avec sa raison. */
  raisonDAbsence?: string
}

/**
 * Le plafond par table. Un export n'est pas une sauvegarde : il doit tenir dans
 * un fichier qu'on peut ouvrir. Les tables d'événements sont les seules à
 * pouvoir compter des centaines de milliers de lignes ; on rend les plus
 * récentes, et l'export DIT qu'il a coupé (lot v106 : une mesure partielle qui
 * ne le dit pas est une mesure fausse).
 */
export const PLAFOND_PAR_TABLE = 50_000

export const DONNEES_DU_COMPTE: TableDuCompte[] = [
  { table: "profiles",             quoi: "Votre profil",                          rattachement: { par: "id" },
    // Le profil porte le MÊME identifiant client Stripe que `subscriptions`, qui
    // le retire : le masquer d’un seul côté ne masquait rien (v420).
    colonnesRetirees: ["stripe_customer_id"] },
  { table: "pages",                quoi: "Vos pages",                             rattachement: { par: "user_id" } },
  { table: "blocks",               quoi: "Le contenu de vos pages",               rattachement: { par: "page_id" } },
  { table: "qr_codes",             quoi: "Vos QR de page et leurs supports",      rattachement: { par: "user_id" } },
  { table: "instant_qrs",          quoi: "Vos QR directs",                        rattachement: { par: "user_id" },
    // `password_hash` est l’empreinte scrypt (« sel:hash », cf lib/linkPassword) du
    // mot de passe qui protège le scan d’un lien. Un fichier d’export se télécharge,
    // s’envoie, se dépose dans un Drive : l’empreinte d’un mot de passe court se casse
    // hors ligne. La règle écrite plus haut pour les clés valait pour une table sur
    // vingt-trois (v420).
    colonnesRetirees: ["password_hash"] },
  { table: "leads",                quoi: "Les messages reçus sur vos pages",      rattachement: { par: "page_id" } },
  { table: "lead_reponses",        quoi: "Vos réponses à ces messages",           rattachement: { par: "owner_id" } },
  { table: "scans",                quoi: "Les scans de vos QR",                   rattachement: { par: "page_id" },
    // `ip_hash` est l’empreinte de l’adresse IP du VISITEUR — pas une donnée du
    // commerçant. Elle n’ouvre aucune porte (ce n’est pas un moyen d’accès), mais
    // c’est un pseudonyme stable de ses clients : rendue dans un fichier, elle
    // permet de recouper les passages d’une même personne d’une page à l’autre. Le
    // commerçant garde toute sa mesure — date, appareil, pays, ville, support —
    // sans l’identifiant qui relie les visites entre elles (décision du
    // propriétaire, 1er décembre).
    colonnesRetirees: ["ip_hash"] },
  { table: "instant_scan_events",  quoi: "Les scans de vos QR directs",           rattachement: { par: "user_id" } },
  { table: "page_views",           quoi: "Les visites de vos pages",              rattachement: { par: "page_id" } },
  { table: "block_clicks",         quoi: "Les clics sur vos blocs",               rattachement: { par: "page_id" } },
  { table: "page_events",          quoi: "Le détail de lecture de vos pages",     rattachement: { par: "page_id" } },
  { table: "conversion_goals",     quoi: "Vos objectifs",                         rattachement: { par: "user_id" } },
  { table: "report_subscriptions", quoi: "Vos rapports programmés",               rattachement: { par: "user_id" } },
  { table: "domain_verifications", quoi: "Vos domaines",                          rattachement: { par: "user_id" } },
  { table: "domain_redirects",     quoi: "Vos redirections",                      rattachement: { par: "user_id" } },
  { table: "domain_routes",        quoi: "Les routes de vos domaines",            rattachement: { par: "user_id" } },
  { table: "print_presets",        quoi: "Vos modèles d'impression",              rattachement: { par: "user_id" } },
  { table: "print_brand_kit",      quoi: "Votre charte graphique",                rattachement: { par: "user_id" } },
  { table: "activity_logs",        quoi: "Votre journal d'activité",              rattachement: { par: "user_id" } },
  { table: "api_usage",            quoi: "Votre consommation d'API",              rattachement: { par: "user_id" } },
  { table: "api_keys",             quoi: "Vos clés d'API",                        rattachement: { par: "user_id" },
    colonnesRetirees: ["key_hash", "hash", "secret"] },
  { table: "subscriptions",        quoi: "Votre abonnement",                      rattachement: { par: "user_id" },
    colonnesRetirees: ["stripe_customer_id", "stripe_subscription_id"] },
  { table: "team_members",         quoi: "Votre équipe",                          rattachement: { par: "user_id" } },
  // Studio QRowg (7 déc.) : vos créations, leurs versions, fichiers et suivi.
  { table: "studio_preferences",   quoi: "Vos réglages du Studio",                rattachement: { par: "user_id" } },
  { table: "studio_projets",       quoi: "Vos créations du Studio",               rattachement: { par: "user_id" } },
  { table: "studio_versions",      quoi: "Les versions de vos créations",         rattachement: { par: "user_id" } },
  { table: "studio_exports",       quoi: "Les fichiers produits par le Studio",   rattachement: { par: "user_id" } },
  { table: "studio_supports",      quoi: "Ce que vous avez publié",               rattachement: { par: "user_id" } },
  { table: "studio_envois",        quoi: "Les récapitulatifs envoyés",            rattachement: { par: "user_id" } },
  // v539 : quelle affiche porte quel QR (les scans eux-mêmes sont déjà rendus avec vos QR).
  { table: "studio_tirages",       quoi: "Les QR de vos affiches",                rattachement: { par: "user_id" } },
  // v543 : ce que le Studio a publié pour vous sur Instagram, et le compte relié — sans son jeton (moyen d'accès).
  { table: "studio_publications",  quoi: "Vos publications directes",             rattachement: { par: "user_id" } },
  { table: "studio_comptes_sociaux", quoi: "Le compte Instagram relié au Studio", rattachement: { par: "user_id" }, colonnesRetirees: ["jeton"] },
  { table: "studio_jobs",          quoi: "Les préparations du Studio",            rattachement: { par: "user_id" } },
  { table: "studio_sources",       quoi: "Ce que le Studio a lu de vos pages",    rattachement: { par: "user_id" } },
  { table: "studio_evenements",    quoi: "Les mesures d'usage du Studio (sans contenu)", rattachement: { par: "user_id" } },

  // ── Ce qui n'est PAS exporté, et pourquoi ─────────────────────────────────
  { table: "teams",             quoi: "Les équipes",             rattachement: { par: "user_id" },
    raisonDAbsence: "L'équipe appartient à plusieurs personnes : `team_members` rend votre appartenance, pas le dossier des autres." },
  { table: "team_invitations",  quoi: "Les invitations d'équipe", rattachement: { par: "user_id" },
    raisonDAbsence: "Une invitation porte l'adresse de quelqu'un d'autre. Rendre celle qu'on a envoyée reviendrait à rendre son carnet d'adresses." },
  { table: "referrals",         quoi: "Les parrainages",          rattachement: { par: "user_id" },
    raisonDAbsence: "Une ligne relie deux comptes : l'exporter d'un côté révélerait l'autre." },
  { table: "growth_prospects",  quoi: "Les prospects du moteur de croissance", rattachement: { par: "user_id" },
    raisonDAbsence: "Ces fiches décrivent des établissements TIERS, relevées sur leurs sites publics. Elles n'appartiennent à aucun compte QRowg : les rendre reviendrait à livrer le dossier d'autrui à qui demande le sien." },
  { table: "growth_previews",   quoi: "Les propositions de pages",              rattachement: { par: "revendique_par" },
    raisonDAbsence: "Une proposition non officielle n'est pas une page du compte. Celle qui est revendiquée devient une vraie page et s'exporte à ce titre avec les autres ; celle qui ne l'est pas décrit un établissement tiers." },
  { table: "plan_domain_limits", quoi: "La grille des plans",     rattachement: { par: "user_id" },
    raisonDAbsence: "Table de référence du produit, identique pour tout le monde : ce ne sont pas vos données." },
  { table: "plan_limits", quoi: "La grille des plans (limites)", rattachement: { par: "user_id" },
    raisonDAbsence: "Table de référence du produit, identique pour tout le monde : ce ne sont pas vos données." },
  // Vague 4 (24 nov.) : deux tables de la production enfin décrites par une migration.
  { table: "contact_messages",   quoi: "Les messages envoyés au formulaire de contact", rattachement: { par: "user_id" },
    raisonDAbsence: "Un message du formulaire de contact est rattaché à une adresse e-mail saisie, pas à un compte : rien ne prouve qu'il est le vôtre. Écrivez-nous depuis cette adresse pour le recevoir." },
  { table: "cron_runs",          quoi: "Le journal des tâches planifiées",       rattachement: { par: "user_id" },
    raisonDAbsence: "Journal technique du service (une ligne par passage d'une tâche), gardé trente jours : ce ne sont pas vos données." },
  { table: "erreurs_prod",       quoi: "Le relevé des erreurs de production",    rattachement: { par: "user_id" },
    raisonDAbsence: "Relevé technique du service, une ligne par erreur (message nettoyé, chemin sans requête) : rattaché à aucun compte, il ne porte pas vos données." },
  { table: "signalements",       quoi: "Les signalements de contenus",            rattachement: { par: "user_id" },
    raisonDAbsence: "Signalements déposés par des visiteurs sur une page ou un QR, sans compte ni adresse IP : rattachés à aucun compte, ils ne portent pas vos données." },
]

/**
 * Toutes les formes de rattachement que le type déclare. Le `Record` les fait
 * vérifier par le compilateur : en ajouter une au type sans la nommer ici ne
 * compile pas.
 */
const FORMES: Record<Rattachement["par"], true> = {
  id: true, user_id: true, page_id: true, qr_code_id: true, instant_qr_id: true, revendique_par: true, owner_id: true,
}
export const FORMES_DE_RATTACHEMENT = Object.keys(FORMES) as Rattachement["par"][]

/** Ce que le compte possède, au moment de l'export : de quoi borner chaque lecture. */
export type Perimetre = {
  uid: string
  pageIds: string[]
  qrIds: string[]
  instantIds: string[]
}

/**
 * Le filtre d'une lecture. `rien` dit que le périmètre est vide — pas de page,
 * donc pas un seul bloc à lire : la table repart vide SANS être interrogée.
 */
export type Filtre =
  | { colonne: string; valeur: string }
  | { colonne: string; valeurs: string[] }
  | { rien: true }

/**
 * Comment borner la lecture d'une table au seul compte qui demande.
 *
 * La route en tenait une chaîne de `if` qui traitait TROIS formes sur les six du
 * type (`id`, `user_id`, `page_id`). Une table rattachée autrement tombait hors
 * de la chaîne et partait en `select("*")` **sans filtre** : la table entière,
 * les lignes des autres comptes comprises, la RLS seule entre elle et le
 * fichier. Aucune table exportée n'était dans ce cas — le piège attendait la
 * prochaine (v420).
 *
 * Le `never` du dernier cas fait échouer la compilation si une forme s'ajoute au
 * type sans être traitée ici : il n'y a plus de sortie silencieuse.
 */
export function filtreDuRattachement(r: Rattachement, p: Perimetre): Filtre {
  switch (r.par) {
    case "id":             return { colonne: "id", valeur: p.uid }
    case "user_id":        return { colonne: "user_id", valeur: p.uid }
    case "revendique_par": return { colonne: "revendique_par", valeur: p.uid }
    case "owner_id": return { colonne: "owner_id", valeur: p.uid }
    case "page_id":        return p.pageIds.length ? { colonne: "page_id", valeurs: p.pageIds } : { rien: true }
    case "qr_code_id":     return p.qrIds.length ? { colonne: "qr_code_id", valeurs: p.qrIds } : { rien: true }
    case "instant_qr_id":  return p.instantIds.length ? { colonne: "instant_qr_id", valeurs: p.instantIds } : { rien: true }
    default: {
      const inconnu: never = r
      void inconnu
      // Inatteignable par le type. Si on y arrive quand même (types forcés), on
      // ne rend RIEN : jamais une table entière.
      return { rien: true }
    }
  }
}

/** Les tables que l'export doit rendre. */
export function tablesAExporter(): TableDuCompte[] {
  return DONNEES_DU_COMPTE.filter(t => !t.raisonDAbsence)
}

/**
 * Les grandes familles de l'export, telles qu'on les nomme à celui qui
 * télécharge. L'écran Réglages promettait « profil, pages, blocs, QR codes et
 * messages reçus » — c'est-à-dire exactement les cinq tables qui étaient lues.
 * La promesse et le contenu ne peuvent plus diverger : la phrase se fabrique
 * ici, et chaque table rendue doit trouver sa famille.
 */
export const FAMILLES: { nom: string; tables: string[] }[] = [
  { nom: "profil",             tables: ["profiles"] },
  { nom: "pages et contenus",  tables: ["pages", "blocks"] },
  { nom: "QR codes",           tables: ["qr_codes", "instant_qrs"] },
  { nom: "messages reçus",     tables: ["leads", "lead_reponses"] },
  { nom: "statistiques",       tables: ["scans", "instant_scan_events", "page_views", "block_clicks", "page_events", "conversion_goals"] },
  { nom: "domaines",           tables: ["domain_verifications", "domain_redirects", "domain_routes"] },
  { nom: "impressions",        tables: ["print_presets", "print_brand_kit"] },
  { nom: "rapports et API",    tables: ["report_subscriptions", "api_keys", "api_usage", "activity_logs"] },
  { nom: "abonnement et équipe", tables: ["subscriptions", "team_members"] },
  { nom: "Studio",             tables: ["studio_preferences", "studio_projets", "studio_versions", "studio_exports", "studio_supports", "studio_envois", "studio_tirages", "studio_publications", "studio_comptes_sociaux", "studio_jobs", "studio_sources", "studio_evenements"] },
]

/** La phrase de l'écran : ce que le fichier contient, sans rien promettre de plus. */
export function phraseDeLExport(): string {
  const noms = FAMILLES.map(f => f.nom)
  return `${noms.slice(0, -1).join(", ")} et ${noms[noms.length - 1]}`
}

/** Ce qu'on ne rend pas, et pourquoi — dit dans l'export lui-même. */
export function tablesEcartees(): { quoi: string; raison: string }[] {
  return DONNEES_DU_COMPTE.filter(t => t.raisonDAbsence).map(t => ({ quoi: t.quoi, raison: t.raisonDAbsence! }))
}

/** Retire d'un lot de lignes les colonnes qui ne se rendent pas. */
export function sansLesSecrets<T extends Record<string, unknown>>(lignes: T[] | null | undefined, colonnes?: string[]): T[] {
  const l = lignes ?? []
  if (!colonnes?.length) return l
  return l.map(ligne => {
    const copie = { ...ligne }
    for (const c of colonnes) delete (copie as Record<string, unknown>)[c]
    return copie
  })
}

/** La phrase de l'export quand une table a été coupée. `null` quand rien ne l'a été. */
export function phraseExportCoupe(coupees: string[]): string | null {
  if (!coupees.length) return null
  return `Les ${PLAFOND_PAR_TABLE.toLocaleString("fr-FR")} lignes les plus récentes ont été retenues pour : ${coupees.join(", ")}.`
}
