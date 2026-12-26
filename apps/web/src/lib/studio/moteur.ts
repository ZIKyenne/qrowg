import "server-only"
import { versionDe, pageAffichee } from "@/lib/versionEnLigne"
import { faitsAvecLaMarque } from "./marque"
import { SERIE_HEBDO, enSerie, faitsDeLaSuivante, faitsEnSerie, prochaineDeLaSerie } from "./serie"

// moteur.ts — le travail de fond du Studio, avec la clé de service.
//
//   observerPublication  page publiée → photo des faits, révision, tâche
//   executerTache        tâche → projets créés/actualisés → exports → récap
//   assurerExport        (projet, version, format) → fichier privé, une fois (rendus.ts)
//   preparerRecap        (page, révision, destinataire) → un mail, une fois
//   recapsGroupes        les récapitulatifs retenus la veille → un seul mail
//   reprendre            filet : tâches restées en file ou interrompues
//
// Idempotence, à chaque niveau :
//   · tâche   : unique (page, révision) ;
//   · projet  : unique (compte, source stable, usage) + écriture conditionnée
//               à la version lue (deux traitements ne s'écrasent pas) ;
//   · export  : unique (projet, version, format) — un export prêt n'est jamais
//               refait, un export en échec se relance SEUL ;
//   · envoi   : unique (page, révision, destinataire) + clé d'idempotence chez
//               le fournisseur — un retry d'export ne renvoie pas un mail parti.
//               Un seul mail automatique par jour civil du commerce (v538) :
//               les suivants sont « regroupe », le cron du matin les envoie en
//               un message. Aucun mail ne part sans son lien de désabonnement.
// La photo des faits avance par comparaison-échange sur la révision : une
// publication traitée en retard ne réécrit pas une photo plus récente.
//
// Aucune de ces fonctions ne lève vers l'appelant : la publication de la page
// ne doit jamais échouer, ni attendre, à cause du Studio.

import { canStudio } from "@/lib/plans"
import { accesAuStudio, studioPermis, type Acces } from "./acces"
import { bilanDeLEssai, lireLEssai } from "./essai"
import { dateChezLeCommerce } from "@/lib/heureDuCommerce"
import { faitsDeLaPage, isoDuJour, type FaitsPublies } from "./faits"
import { CLE_ARDOISE, JOURS_AVANT_LE_MOIS, comparer, empreinteDeLArdoise, programmeDuMoisSuivant, programmesDeLaRevision, soireesPendant, type Changement, type Periode } from "./changements"
import { LIGNES_DE_MENU } from "./champs"
import { identiteAvecReglages, identiteDeLaPage, type Identite } from "./identite"
import { modele, jourEcrit } from "./modeles"
import { appliquerChangement, echeanceDuRappel, ENTREES_MAX, etatDuProjet, supportsApresVersion, supportsAttendus, type Projet, type Support } from "./projets"
import { declenchement, estPilote, preferencesLues, USAGES_ACTIFS, type Preferences } from "./preferences"
import { FORMATS, type FormatId } from "./scene"
import { evenement, noterEvenement } from "./mesures"
import { surLaLigneLue } from "./verrou"
import { COLONNES_PROJET, TENTATIVES_MAX, abandonne, court, envDuServeur, planDe, signaler, type Base, type Dependances, type Env } from "./socle"
import { assurerExportsDuProjet, reprendreExports, type EtatExport } from "./rendus"
import { RAISON_MISE_DE_COTE, RAISON_REPRISE, supportRevient } from "./miseDeCote"
// Ses appelants importent toujours d'ici : le socle et les rendus (J12) sont relayés tels quels.
export { BUCKET, TENTATIVES_MAX, court, envDuServeur, envoyerParDefaut, planDe, signaler, type Dependances, type Env } from "./socle"
export { assurerExport, assurerExportsDuProjet, assurerQuelquesExports, RENDUS_SIMULTANES, reprendreExports, purgerAnciensFichiers, EXPORT_REPRISE_APRES_MS, PURGE_APRES_JOURS, type EtatExport } from "./rendus"

// ── Lecture ──────────────────────────────────────────────────────────────────

type PageLue = { id: string; user_id: string; slug: string; title: string | null; theme: unknown; status: string }

async function lirePage(admin: Base, pageId: string): Promise<{ page: PageLue; blocs: any[] } | null> {
  // `*` : version_publiee (D1-B), absente avant la migration. Le Studio réagit à ce
  // que voient les clients : la VERSION PUBLIÉE, jamais le brouillon de l'éditeur.
  const { data: ligne } = await admin.from("pages").select("*").eq("id", pageId).maybeSingle()
  if (!ligne) return null
  const version = ligne.status === "published" ? versionDe(ligne) : null
  const page = (version ? pageAffichee(ligne) : ligne) as PageLue
  if (version) return { page, blocs: [...(version.blocks ?? [])].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)) }
  const { data: blocs } = await admin.from("blocks").select("id, type, content, is_visible, position").eq("page_id", pageId).order("position", { ascending: true })
  return { page, blocs: blocs ?? [] }
}

export async function preferencesDe(admin: Base, userId: string): Promise<{ prefs: Preferences; brut: any }> {
  const { data } = await admin.from("studio_preferences").select("*").eq("user_id", userId).maybeSingle()
  return { prefs: preferencesLues(data), brut: data }
}

export function identiteDuCompte(page: PageLue, blocs: any[], prefs: Preferences): Identite {
  return identiteAvecReglages(identiteDeLaPage(page, blocs), { instagram: prefs.instagram })
}

// ── 1. La publication ────────────────────────────────────────────────────────

export type Observation =
  | { statut: "ignore"; raison: "page_absente" | "non_publiee" | "formule" | "concurrence" }
  | { statut: "premiere"; revision: number }
  | { statut: "sans_changement"; revision: number }
  | { statut: "tache"; revision: number; tacheId: string | null; etat: string; changements: Changement[] }

/**
 * Une publication a réussi : on photographie les faits, on compare à la
 * révision traitée précédemment, et on inscrit une tâche si un changement le
 * mérite. Les brouillons et sauvegardes automatiques n'appellent jamais ceci.
 */
export async function observerPublication(admin: Base, pageId: string, origine: string, now: Date, env: Env): Promise<Observation> {
  for (let essai = 0; essai < 3; essai++) {
    // La photo d'abord, la page ensuite, à CHAQUE essai : une publication qui
    // s'intercale après la lecture de la photo la fait avancer, l'échange
    // ci-dessous échoue et l'essai suivant relit tout. (Dans l'autre ordre,
    // des blocs lus avant une publication plus récente pouvaient réécrire la
    // photo à l'envers.)
    const { data: src } = await admin.from("studio_sources").select("page_id, revision, faits").eq("page_id", pageId).maybeSingle()
    const lu = await lirePage(admin, pageId)
    if (!lu) return { statut: "ignore", raison: "page_absente" }
    if (lu.page.status !== "published") return { statut: "ignore", raison: "non_publiee" }
    if (!studioPermis(await planDe(admin, lu.page.user_id), env.essai)) return { statut: "ignore", raison: "formule" }
    const actuels = faitsDeLaPage(lu.blocs, now)
    const aujourdhui = isoDuJour(dateChezLeCommerce(now, actuels.fuseau))

    const precedente = src?.revision ?? 0
    const revision = precedente + 1
    const cmp = comparer((src?.faits as FaitsPublies | null) ?? null, actuels, revision, aujourdhui)
    // Comparaison-échange : la photo n'avance que depuis la révision lue.
    let avance = false
    if (src) {
      const { data } = await admin.from("studio_sources").update({ revision, faits: cmp.faits, publie_le: now.toISOString() }).eq("page_id", pageId).eq("revision", precedente).select("page_id")
      avance = !!data?.length
    } else {
      const { error } = await admin.from("studio_sources").insert({ page_id: pageId, user_id: lu.page.user_id, revision, faits: cmp.faits, publie_le: now.toISOString() })
      avance = !error
    }
    if (!avance) continue
    if (cmp.premiere) return { statut: "premiere", revision }
    // Programmes : ceux de la période d'une soirée touchée sont actualisés,
    // un nouveau naît quand plusieurs soirées d'un même mois bougent ensemble.
    if (cmp.changements.some(c => c.usage === "soiree")) {
      const existants = await programmesExistants(admin, lu.page.user_id, pageId)
      cmp.changements.push(...programmesDeLaRevision(existants, cmp.faits.soirees, cmp.changements, aujourdhui))
    }
    // v537 — la carte : un prix corrigé ou un produit retiré ne concernent que l'annonce DÉJÀ faite pour ce produit.
    // Sans annonce, il n'y a rien à mettre à jour (et surtout rien à proposer : personne n'affiche une hausse de prix).
    const suivis = cmp.changements.filter(c => c.usage === "plat" && c.genre !== "ajout")
    if (suivis.length) {
      const { data: annonces } = await admin.from("studio_projets").select("source_cle, etat").eq("user_id", lu.page.user_id).eq("usage", "plat").in("source_cle", suivis.map(c => cleDansLaPage(pageId, c.cle)))
      const connues = new Set(((annonces ?? []) as { source_cle: string; etat: string }[]).filter(a => a.etat !== "ecarte").map(a => a.source_cle))
      cmp.changements = cmp.changements.filter(c => !(c.usage === "plat" && c.genre !== "ajout") || connues.has(cleDansLaPage(pageId, c.cle)))
    }
    if (!cmp.changements.length) return { statut: "sans_changement", revision }

    const { prefs } = await preferencesDe(admin, lu.page.user_id)
    const pilote = estPilote(lu.page.user_id, env.pilote)
    // Chaque changement garde la décision prise à la publication : « préparer »
    // (mode automatique) ou « proposer » (le gérant confirme). Un usage réglé
    // « À la demande » ne laisse rien dans la tâche.
    const retenus: Changement[] = cmp.changements.flatMap(c => {
      const d = declenchement(prefs, c.usage, pilote)
      return d === "rien" ? [] : [{ ...c, declenche: d }]
    })
    const etat = retenus.some(c => c.declenche === "preparer") ? "en_file" : retenus.length ? "a_confirmer" : "ignore"
    const ligneTache = { user_id: lu.page.user_id, page_id: pageId, revision, origine, changements: retenus, statut: etat }
    let { data: tache, error } = await admin.from("studio_jobs").insert(ligneTache).select("id").maybeSingle()
    if (error) ({ data: tache, error } = await admin.from("studio_jobs").insert(ligneTache).select("id").maybeSingle())
    if (error && error.code !== "23505") {
      // Tâche impossible à inscrire : la photo recule, la prochaine publication
      // reverra le changement au lieu de le perdre.
      await admin.from("studio_sources").update({ revision: precedente, faits: src?.faits ?? null }).eq("page_id", pageId).eq("revision", revision)
      return { statut: "ignore", raison: "concurrence" }
    }
    // L'ardoise d'aujourd'hui REMPLACE celle d'hier : une proposition de menu restée sans réponse
    // ne s'empile pas sous la nouvelle (sinon dix jours d'ardoise = dix propositions).
    if (retenus.some(c => c.usage === "menu")) {
      const { data: anciennes } = await admin.from("studio_jobs").select("id, changements").eq("page_id", pageId).eq("statut", "a_confirmer").lt("revision", revision)
      for (const a of (anciennes ?? []) as { id: string; changements: Changement[] | null }[]) {
        const reste = (a.changements ?? []).filter(c => c.usage !== "menu")
        if (reste.length === (a.changements ?? []).length) continue
        await admin.from("studio_jobs").update(reste.length ? { changements: reste } : { statut: "ignore", erreur: "Remplacée par une ardoise plus récente." }).eq("id", a.id).eq("statut", "a_confirmer")
      }
    }
    return { statut: "tache", revision, tacheId: tache?.id ?? null, etat, changements: retenus }
  }
  return { statut: "ignore", raison: "concurrence" }
}

// ── 2. Les projets ───────────────────────────────────────────────────────────


const ISO_JOUR = /^\d{4}-\d{2}-\d{2}$/

/** Les programmes déjà créés pour cette page, avec leur période (fixée à leur annonce). */
async function programmesExistants(admin: Base, userId: string, pageId: string, avecLesEcartes = false): Promise<{ cle: string; periode: Periode }[]> {
  const { data } = await admin.from("studio_projets").select("source_cle, faits, etat").eq("user_id", userId).eq("page_id", pageId).eq("usage", "programme")
  return (data ?? [])
    .filter((p: any) => (avecLesEcartes || p.etat !== "ecarte") && ISO_JOUR.test(p.faits?.periode_debut ?? "") && ISO_JOUR.test(p.faits?.periode_fin ?? ""))
    .map((p: any) => ({ cle: String(p.source_cle).replace(`${pageId}:`, ""), periode: { type: p.faits.periode_type === "semaine" ? "semaine" : "mois", debut: p.faits.periode_debut, fin: p.faits.periode_fin } }))
}

export function versLigne(p: Projet) {
  return {
    usage: p.usage, source_type: p.source_type, source_cle: p.source_cle, revision_source: p.revision_source,
    modele_id: p.modele_id, modele_version: p.modele_version, identite: p.identite, faits_origine: p.faits_origine,
    faits: p.faits, conflits: p.conflits, alertes: p.alertes, retouches: p.retouches, version: p.version, etat: p.etat,
    a_confirmer: p.a_confirmer ?? [], alcool: !!p.alcool, relu_version: p.relu_version ?? null,
  }
}

type ProjetPourSupports = Pick<Projet, "usage" | "faits" | "a_confirmer" | "etat">

/**
 * Les supports suivis d'un projet : créés une fois, jamais réécrits quand ils
 * sont publiés (ils passent « à relire »). Le rappel suit la soirée : son
 * échéance est sa date sûre ; une soirée annulée (ou une annonce écartée)
 * sort son rappel de la file active — avec une trace dans l'historique.
 */
/** Les colonnes d'un support que `assurerSupports` compare (J4 : lues une fois par qui les a déjà). */
export const COLONNES_SUPPORT = "support, statut, version_publiee, a_relire, echeance, historique"

/** `dejaLus` : les supports que l'appelant vient de lire avec `COLONNES_SUPPORT` (J4), sinon une lecture. */
export async function assurerSupports(admin: Base, projetId: string, userId: string, formats: readonly FormatId[], version: number, projet?: ProjetPourSupports, dejaLus?: readonly Record<string, any>[]) {
  const attendus = supportsAttendus(formats)
  const existants = dejaLus ?? (await admin.from("studio_supports").select(COLONNES_SUPPORT).eq("projet_id", projetId)).data
  const lus: (Support & { historique?: unknown[] })[] = (existants ?? []) as any
  const echeance = projet ? echeanceDuRappel(projet) : null
  for (const s of attendus.filter(s => !lus.some(l => l.support === s))) {
    await admin.from("studio_supports").insert({ projet_id: projetId, support: s, user_id: userId, statut: "a_faire", ...(s === "rappel" ? { echeance } : {}) })
  }
  for (const s of supportsApresVersion(lus, version)) {
    const avant = lus.find(l => l.support === s.support)
    if (avant && s.a_relire && !avant.a_relire) {
      await admin.from("studio_supports").update({ a_relire: true }).eq("projet_id", projetId).eq("support", s.support)
      // Mesure : le départ du délai « page modifiée → redéclaration ».
      await noterEvenement(admin, evenement("support_a_relire", `relire:${projetId}:${s.support}:${version}`, userId, { projet_id: projetId, format: s.support }))
    }
  }
  if (!projet) return
  const quand = new Date().toISOString()
  const annulee = projet.usage === "soiree" && projet.faits.statut === "annulee"
  for (const l of lus) {
    if (l.support === "rappel" && (l.echeance ?? null) !== echeance) await admin.from("studio_supports").update({ echeance }).eq("projet_id", projetId).eq("support", "rappel")
    // Une annulation levée (« ANNULÉ » retiré de la page) : le rappel retiré pour elle revient.
    const derniere = (l.historique ?? []).at(-1) as { raison?: string } | undefined
    if (l.support === "rappel" && l.statut === "ecarte" && derniere?.raison === "soiree_annulee" && !annulee && projet.etat !== "ecarte") {
      await admin.from("studio_supports").update({ statut: "a_faire", historique: [...(l.historique ?? []), { statut: "a_faire", raison: "soiree_maintenue", version, le: quand }].slice(-50) }).eq("projet_id", projetId).eq("support", "rappel")
      continue
    }
    // E7 : une annonce reprise — ses supports écartés par la mise de côté reviennent « à faire ».
    if (supportRevient(derniere?.raison, l.statut, projet.etat, annulee && l.support === "rappel")) {
      await admin.from("studio_supports").update({ statut: "a_faire", historique: [...(l.historique ?? []), { statut: "a_faire", raison: RAISON_REPRISE, version, le: quand }].slice(-50) }).eq("projet_id", projetId).eq("support", l.support)
      continue
    }
    const retirer = l.statut === "a_faire" && (projet.etat === "ecarte" || (annulee && l.support === "rappel"))
    if (retirer) {
      const raison = projet.etat === "ecarte" ? RAISON_MISE_DE_COTE : "soiree_annulee"
      await admin.from("studio_supports").update({ statut: "ecarte", historique: [...(l.historique ?? []), { statut: "ecarte", raison, version, le: quand }].slice(-50) }).eq("projet_id", projetId).eq("support", l.support)
    }
  }
}

/** Applique UN changement : renvoie l'identifiant du projet touché (ou null). */
/**
 * La clé d'un projet né d'une page : la clé métier (fermeture, soirée,
 * programme) PRÉFIXÉE par la page. Deux pages d'un même compte numérotent
 * leurs révisions chacune de leur côté : sans préfixe, la soirée « Années 80 »
 * de l'une écraserait celle de l'autre.
 */
export const cleDansLaPage = (pageId: string, cle: string) => (cle.startsWith(`${pageId}:`) ? cle : `${pageId}:${cle}`)

/** `place` (K3) : en essai, combien d'annonces NEUVES peuvent encore naître — une mise à jour n'en consomme pas. */
async function materialiser(admin: Base, userId: string, pageId: string, chPage: Changement, revision: number, identite: Identite, prefs: Preferences, faits: FaitsPublies | null, place?: { reste: number }): Promise<string | null> {
  const ch = { ...chPage, cle: cleDansLaPage(pageId, chPage.cle) } as Changement
  const m = modele(prefs.modeles[ch.usage], ch.usage)
  if (!m) return null
  for (let essai = 0; essai < 3; essai++) {
    const { data: ligne } = await admin.from("studio_projets").select(COLONNES_PROJET).eq("user_id", userId).eq("source_cle", ch.cle).eq("usage", ch.usage).maybeSingle()
    const d = appliquerChangement(ligne ? (ligne as Projet) : null, ch, revision, identite, { id: m.id, version: m.version })
    if (d.action === "ignorer") return ligne?.id ?? null
    const projet = d.projet
    // Une soirée qui tombe pendant la fermeture : le gérant tranche.
    if (ch.usage === "fermeture" && ch.apres && faits) {
      for (const s of soireesPendant(ch.apres, faits.soirees)) {
        const a = `La soirée « ${s.titre || s.dateTexte} » (${jourEcrit(s.date!)}) tombe pendant cette fermeture. Retirez-la de votre page, ou gardez-la si elle est maintenue.`
        if (!projet.alertes.includes(a)) projet.alertes = [...projet.alertes, a]
      }
    }
    // Un programme plus long que l'affiche : on le dit, au lieu de couper en silence.
    if (ch.usage === "programme" && ch.apres) {
      const n = ch.apres.soirees.length
      const debut = "Ce programme compte "
      projet.alertes = projet.alertes.filter(x => !x.startsWith(debut))
      if (n > ENTREES_MAX) projet.alertes = [...projet.alertes, `${debut}${n} soirées : l'affiche en montre ${ENTREES_MAX}, les premières du calendrier. Les autres restent annoncées sur votre page.`]
    }
    // Une ardoise plus longue que l'affiche : on le dit, au lieu de couper en silence.
    if (ch.usage === "menu" && ch.apres) {
      const n = ch.apres.plats.length
      const debut = "Votre ardoise compte "
      projet.alertes = projet.alertes.filter(x => !x.startsWith(debut))
      if (n > LIGNES_DE_MENU) projet.alertes = [...projet.alertes, `${debut}${n} plats : l'annonce en montre ${LIGNES_DE_MENU}, les premiers, et dit en bas combien il en reste sur votre carte.`]
    }
    // Une soirée DÉJÀ annoncée dont la date change : correction ou report ?
    // L'ancienne annonce n'est pas touchée ; la nouvelle date attend l'accord du gérant.
    if (d.action === "maj" && ch.usage === "soiree" && ch.genre === "modification" && d.faitsChanges.includes("date")) {
      const { data: publies } = await admin.from("studio_supports").select("support").eq("projet_id", ligne.id).eq("statut", "publie")
      if (publies?.length) {
        const a = "Cette soirée était déjà annoncée et sa date a changé. S'il s'agit d'un report, écrivez « Reporté » sur votre page ; confirmez la nouvelle date avant de republier."
        if (!projet.alertes.includes(a)) projet.alertes = [...projet.alertes, a]
        if (!(projet.a_confirmer ?? []).includes("date")) projet.a_confirmer = [...(projet.a_confirmer ?? []), "date"]
        projet.etat = etatDuProjet(projet)
      }
    }
    const formats = (prefs.formats[ch.usage] ?? []).filter(f => m.formats.includes(f))
    if (d.action === "creer") {
      if (place && place.reste <= 0) return null
      // L7 : une annonce née du suivi de la page part avec la marque du gérant.
      projet.faits = faitsAvecLaMarque(projet.faits, prefs.marque, !!m.palette)
      const { data: cree, error } = await admin.from("studio_projets").insert({ ...versLigne(projet), user_id: userId, page_id: pageId }).select("id").maybeSingle()
      if (error || !cree) continue // créé entre-temps par un autre traitement : on relit
      if (place) place.reste--
      await assurerSupports(admin, cree.id, userId, formats, projet.version, projet)
      return cree.id
    }
    // v616 : la ligne telle que lue — une légende écrite entre-temps (sans changer de version) n'est pas effacée.
    const { data: maj } = await surLaLigneLue(admin.from("studio_projets").update({ ...versLigne(projet), maj_le: new Date().toISOString() }), ligne).select("id")
    if (!maj?.length) continue // modifié entre-temps (Studio ou autre tâche) : on relit
    await assurerSupports(admin, ligne.id, userId, formats, projet.version, projet)
    return ligne.id
  }
  return null
}

// ── 3. Les fichiers : voir rendus.ts ──────────────────────────────────────────

// ── 4. La tâche ──────────────────────────────────────────────────────────────

const REPRENABLES = ["en_file", "partiel", "echec", "a_confirmer"]

/**
 * Un changement d'une tâche est-il toujours vrai sur la page ? Une proposition
 * confirmée tard (ou une tâche reprise tard) ne doit pas ressusciter une
 * fermeture, des horaires ou une soirée que la page a retirés depuis — ni
 * retirer ce que la page a remis. Les programmes se recalculent ailleurs.
 */
export function toujoursVrai(ch: Changement, faits: FaitsPublies | null): boolean {
  if (!faits || ch.usage === "programme") return true
  // L'ardoise : celle de la tâche doit être CELLE que la page montre encore (confirmer mardi
  // la proposition de lundi ne ressort pas le menu de lundi).
  if (ch.usage === "menu") return ch.cle === CLE_ARDOISE && !!ch.apres && empreinteDeLArdoise(faits.ardoise) === empreinteDeLArdoise(ch.apres)
  if (ch.usage === "plat") { const la = (faits.carte ?? []).some(p => p.cle === ch.cle); return ch.genre === "suppression" ? !la : la }
  const present = ch.usage === "fermeture" ? faits.fermeture?.cle === ch.cle
    : ch.usage === "horaires" ? !!faits.horaires
    : (faits.soirees ?? []).some(s => s.cle === ch.cle)
  return ch.genre === "suppression" ? !present : present
}

export async function executerTache(admin: Base, tacheId: string, now: Date, env: Env, deps: Dependances = {}, opts: { confirmee?: boolean; sansMesure?: boolean } = {}): Promise<{ statut: string; projets: string[] }> {
  const { data: t } = await admin.from("studio_jobs").select("*").eq("id", tacheId).maybeSingle()
  if (!t) return { statut: "absente", projets: [] }
  if (t.statut === "a_confirmer" && !opts.confirmee) return { statut: t.statut, projets: [] }
  if (!REPRENABLES.includes(t.statut) && !(t.statut === "en_cours" && Date.now() - Date.parse(t.maj_le) > 600_000)) return { statut: t.statut, projets: [] }
  // Le gérant confirme une proposition : ses changements passent « à préparer »,
  // et le restent si la tâche doit être reprise.
  let changements = (t.changements ?? []) as Changement[]
  if (t.statut === "a_confirmer" && opts.confirmee) changements = changements.map(c => ({ ...c, declenche: "preparer" as const }))
  // Réclamation : un seul traitement à la fois (le même horodatage, pour une
  // tâche « en cours » abandonnée que deux reprises verraient en même temps).
  let reclamation = admin.from("studio_jobs").update({ statut: "en_cours", tentatives: (t.tentatives ?? 0) + 1, maj_le: now.toISOString(), changements })
    .eq("id", tacheId).eq("statut", t.statut)
  if (t.maj_le) reclamation = reclamation.eq("maj_le", t.maj_le)
  const { data: pris } = await reclamation.select("id")
  if (!pris?.length) return { statut: "deja_pris", projets: [] }
  if (!opts.sansMesure) await noterEvenement(admin, evenement("preparation_demarree", `prep:tache:${tacheId}`, t.user_id, { origine: t.origine }))

  try {
    const lu = await lirePage(admin, t.page_id)
    const acces = accesAuStudio(await planDe(admin, t.user_id), env.essai)
    if (!lu || acces === "aucun") {
      await admin.from("studio_jobs").update({ statut: "ignore", erreur: lu ? "Formule sans Studio." : "Page supprimée.", maj_le: now.toISOString() }).eq("id", tacheId)
      return { statut: "ignore", projets: [] }
    }
    const { prefs } = await preferencesDe(admin, t.user_id)
    const identite = identiteDuCompte(lu.page, lu.blocs, prefs)
    const { data: src } = await admin.from("studio_sources").select("faits").eq("page_id", t.page_id).maybeSingle()
    const place = await placeDeLEssai(admin, t.user_id, acces, now)
    const projets: string[] = []
    // Ce qui attend encore l'accord du gérant reste une proposition.
    const enAttente = changements.filter(c => c.declenche === "proposer")
    for (const lu0 of changements) {
      if (!USAGES_ACTIFS.includes(lu0.usage) || lu0.declenche === "proposer") continue
      if (!toujoursVrai(lu0, (src?.faits as FaitsPublies | null) ?? null)) continue
      // Un produit proposé lundi, confirmé mercredi : l'annonce porte le prix que la carte affiche MAINTENANT.
      const frais = lu0.usage === "plat" && lu0.apres ? ((src?.faits as FaitsPublies | null)?.carte ?? []).find(p => p.cle === lu0.cle) : undefined
      const ch: Changement = lu0.usage === "plat" && frais ? { ...lu0, apres: frais } : lu0
      const id = await materialiser(admin, t.user_id, t.page_id, ch, t.revision, identite, prefs, src?.faits ?? null, place)
      if (id && !projets.includes(id)) projets.push(id)
    }
    const etats: EtatExport[] = []
    // v541 : en essai, la création naît mais ses fichiers ne se rendent qu'à l'ouverture (jamais pour un compte qui ne regarde pas).
    for (const id of acces === "complet" ? projets : []) {
      const { data: p } = await admin.from("studio_projets").select("usage").eq("id", id).maybeSingle()
      if (!p) continue
      etats.push(...await assurerExportsDuProjet(admin, id, prefs.formats[p.usage as keyof Preferences["formats"]] ?? [], deps))
    }
    const ko = etats.filter(e => e.statut === "echec")
    const statut = !etats.length || !ko.length ? "termine" : ko.length === etats.length ? "echec" : "partiel"
    await admin.from("studio_jobs").update({ statut, erreur: ko[0]?.erreur ?? null, maj_le: new Date().toISOString() }).eq("id", tacheId)
    if (statut !== "termine" && abandonne((t.tentatives ?? 0) + 1)) await signaler(admin, "préparation abandonnée", `${statut}, ${TENTATIVES_MAX} tentatives`)
    if (projets.length && acces === "complet") await preparerRecap(admin, tacheId, env, deps, false, now)
    // Le reste de la tâche redevient une proposition, une fois sa part automatique réussie.
    if (statut === "termine" && enAttente.length) {
      await admin.from("studio_jobs").update({ statut: "a_confirmer", changements: enAttente, maj_le: new Date().toISOString() }).eq("id", tacheId)
      return { statut: "a_confirmer", projets }
    }
    return { statut, projets }
  } catch (e) {
    await admin.from("studio_jobs").update({ statut: "echec", erreur: court(e), maj_le: new Date().toISOString() }).eq("id", tacheId)
    await signaler(admin, "préparation", e)
    if (abandonne((t.tentatives ?? 0) + 1)) await signaler(admin, "préparation abandonnée", `échec, ${TENTATIVES_MAX} tentatives`)
    return { statut: "echec", projets: [] }
  }
}

// ── 5. Le récapitulatif ──────────────────────────────────────────────────────
// Sorti en v538 dans `envoiDuRecap.ts` (préparation, regroupement, message
// groupé du matin) ; réexporté ici pour ses appelants.
export { preparerRecap, recapsGroupes, TENTATIVES_DU_GROUPE, type EtatEnvoi } from "./envoiDuRecap"
import { preparerRecap } from "./envoiDuRecap"

// ── 5 bis. À la demande ──────────────────────────────────────────────────────

/**
 * Le gérant lance lui-même le Studio sur ce que sa page annonce maintenant
 * (mode « À la demande », ou fermeture déjà en ligne avant l'activation).
 * Le projet reçoit la clé stable de la fermeture : les publications suivantes
 * l'actualisent au lieu d'en créer un second.
 */
export type ALaDemande = "fermeture" | "soirees" | "horaires"

export async function preparerALaDemande(admin: Base, pageId: string, now: Date, env: Env, deps: Dependances = {}, quoi: ALaDemande = "fermeture", opts: { cle?: string; jusqua?: number } = {}): Promise<{ projets: string[]; remis?: number; raison?: "page" | "aucune_fermeture" | "aucune_soiree" | "aucun_horaire" | "formule" }> {
  const o = await observerPublication(admin, pageId, "demande", now, env)
  if (o.statut === "ignore") return { projets: [], raison: o.raison === "formule" ? "formule" : "page" }
  if (o.statut === "tache" && o.tacheId && o.etat !== "ignore") await executerTache(admin, o.tacheId, now, env, deps, { confirmee: true, sansMesure: true })
  const { data: src } = await admin.from("studio_sources").select("revision, faits").eq("page_id", pageId).maybeSingle()
  const lu = await lirePage(admin, pageId)
  if (!lu || !src) return { projets: [], raison: "page" }
  const { prefs } = await preferencesDe(admin, lu.page.user_id)
  const identite = identiteDuCompte(lu.page, lu.blocs, prefs)
  const faits = src.faits as FaitsPublies
  await noterEvenement(admin, evenement("preparation_demarree", `prep:demande:${pageId}:${src.revision}:${quoi}`, lu.page.user_id, { origine: "demande" }))

  let changements: Changement[]
  if (quoi === "fermeture") {
    const f = faits?.fermeture
    if (!f?.cle) return { projets: [], raison: "aucune_fermeture" }
    changements = [{ usage: "fermeture", cle: f.cle, genre: "ajout", avant: null, apres: f, champs: [] }]
  } else if (quoi === "horaires") {
    const h = faits?.horaires
    if (!h || !h.jours.some(j => j.texte)) return { projets: [], raison: "aucun_horaire" }
    changements = [{ usage: "horaires", cle: "horaires", genre: "ajout", avant: null, apres: h, champs: [] }]
  } else {
    // Les soirées à venir que la page annonce, chacune avec SA clé stable, et
    // le programme de chaque période qui en compte plusieurs.
    const aujourdhui = isoDuJour(dateChezLeCommerce(now, faits?.fuseau ?? "Europe/Paris"))
    const soirees = (faits?.soirees ?? []).filter(s => s.cle && s.statut !== "annulee" && (!s.date || s.date >= aujourdhui))
      // P1.5 : UNE soirée choisie, par sa clé stable — la même clé retrouve le même projet (idempotent).
      .filter(s => !opts.cle || s.cle === opts.cle || cleDansLaPage(pageId, s.cle!) === opts.cle)
    if (!soirees.length) return { projets: [], raison: "aucune_soiree" }
    const parSoiree: Changement[] = soirees.map(s => ({ usage: "soiree", cle: s.cle!, genre: "ajout", avant: null, apres: s, champs: [] }))
    changements = opts.cle ? parSoiree : [...parSoiree, ...programmesDeLaRevision(await programmesExistants(admin, lu.page.user_id, pageId), faits.soirees, parSoiree, aujourdhui)]
  }
  const projets: string[] = []
  const complet = canStudio(await planDe(admin, lu.page.user_id))
  const place = await placeDeLEssai(admin, lu.page.user_id, accesAuStudio(await planDe(admin, lu.page.user_id), env.essai), now)
  // J1 : toutes les annonces sont faites (c'est léger) ; les fichiers, seulement dans le temps donné.
  // Passé `jusqua`, les annonces suivantes attendent leur ouverture pour se préparer (`remis`).
  let remis = 0
  for (const ch of changements) {
    const id = await materialiser(admin, lu.page.user_id, pageId, ch, src.revision, identite, prefs, faits, place)
    if (!id || projets.includes(id)) continue
    projets.push(id)
    if (!complet) continue // essai : les fichiers se rendent à l'ouverture de l'annonce
    if (opts.jusqua !== undefined && Date.now() >= opts.jusqua) { remis++; continue }
    const { data: p } = await admin.from("studio_projets").select("usage").eq("id", id).maybeSingle()
    await assurerExportsDuProjet(admin, id, prefs.formats[p?.usage as keyof Preferences["formats"]] ?? [], deps, { jusqua: opts.jusqua })
  }
  return remis ? { projets, remis } : { projets }
}

// ── 5 bis. Le calendrier ─────────────────────────────────────────────────────

/**
 * v536 — le programme du mois suivant, SANS attendre une publication. Chaque
 * jour, pour chaque page suivie : si la fin du mois approche et que la page
 * annonce au moins deux soirées pour le mois qui vient, une tâche naît (origine
 * « calendrier ») — préparée ou proposée selon le réglage du programme, comme
 * après une publication. Une seule fois par page et par mois : un programme
 * déjà créé, mis de côté, proposé ou refusé n'est jamais reproposé.
 * La décision se prend en JOURS CIVILS du commerce (un cron dérive).
 */
export async function programmesDuCalendrier(admin: Base, now: Date, env: Env, opts: { max?: number } = {}, deps: Dependances = {}): Promise<{ proposes: number; prepares: number }> {
  const bilan = { proposes: 0, prepares: 0 }
  // Loin de la fin du mois (à deux jours près, pour tous les fuseaux) : rien à lire.
  const prochainMois = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
  if (prochainMois - now.getTime() > (JOURS_AVANT_LE_MOIS + 2) * 86_400_000) return bilan
  let executees = 0
  for (let apres = "", tour = 0; tour < 50; tour++) {
    let q = admin.from("studio_sources").select("page_id, user_id, revision, faits")
    if (apres) q = q.gt("page_id", apres)
    const { data } = await q.order("page_id", { ascending: true }).limit(200)
    const lot = (data ?? []) as { page_id: string; user_id: string; revision: number; faits: FaitsPublies | null }[]
    for (const src of lot) {
      try {
        const faits = src.faits
        if (!faits?.soirees?.length) continue
        const aujourdhui = isoDuJour(dateChezLeCommerce(now, faits.fuseau ?? "Europe/Paris"))
        // D'abord le calcul seul (aucune lecture) : presque toutes les pages s'arrêtent ici.
        if (!programmeDuMoisSuivant(faits.soirees, [], aujourdhui)) continue
        const lu = await lirePage(admin, src.page_id)
        if (!lu || lu.page.status !== "published" || !canStudio(await planDe(admin, lu.page.user_id))) continue
        const ch = programmeDuMoisSuivant(faits.soirees, await programmesExistants(admin, lu.page.user_id, src.page_id, true), aujourdhui)
        if (!ch) continue
        // Déjà proposé (en attente, refusé, en cours) : la clé figure dans une tâche de la page.
        const { data: taches } = await admin.from("studio_jobs").select("changements").eq("page_id", src.page_id).order("revision", { ascending: false }).limit(200)
        if ((taches ?? []).some((t: { changements: Changement[] | null }) => (t.changements ?? []).some(c => c.usage === "programme" && c.cle === ch.cle))) continue
        const { prefs } = await preferencesDe(admin, lu.page.user_id)
        const d = declenchement(prefs, "programme", estPilote(lu.page.user_id, env.pilote))
        if (d === "rien") continue
        // La révision avance d'un cran (photo inchangée) : c'est la clé d'unicité de la tâche,
        // et une publication qui s'intercale fait échouer l'échange — on repassera demain.
        const revision = src.revision + 1
        const { data: avance } = await admin.from("studio_sources").update({ revision }).eq("page_id", src.page_id).eq("revision", src.revision).select("page_id")
        if (!avance?.length) continue
        const statut = d === "preparer" ? "en_file" : "a_confirmer"
        const { data: tache, error } = await admin.from("studio_jobs").insert({ user_id: lu.page.user_id, page_id: src.page_id, revision, origine: "calendrier", changements: [{ ...ch, declenche: d }], statut }).select("id").maybeSingle()
        if (error || !tache) { await admin.from("studio_sources").update({ revision: src.revision }).eq("page_id", src.page_id).eq("revision", revision); continue }
        if (d === "proposer") { bilan.proposes++; continue }
        bilan.prepares++
        // Le rendu est borné par passage : le reste attend le filet (ou l'ouverture du Studio).
        if (executees++ < (opts.max ?? 3)) await executerTache(admin, tache.id, now, env, deps)
      } catch (e) { await signaler(admin, "programme du calendrier", e) }
    }
    if (lot.length < 200) break
    apres = lot[lot.length - 1].page_id
  }
  return bilan
}

// ── 5 bis. Les séries (L5) ───────────────────────────────────────────────────

/**
 * « Tous les jeudis » : le lendemain de la soirée, la suivante naît — mêmes textes, même style, la date
 * de la semaine d'après À CONFIRMER (rien ne part sans le gérant). Le drapeau passe de l'ancienne à la
 * nouvelle : l'ancienne le perd D'ABORD, sur la ligne lue (un second passage ne trouve plus rien à
 * faire) ; si la naissance échoue, il lui est rendu. Une annonce mise de côté suspend sa série ; une
 * formule sans Studio aussi (la série reprend quand la formule revient). Pas de rendu ici : les
 * fichiers se préparent à l'ouverture, comme pour une copie.
 */
export async function seriesDeLaSemaine(admin: Base, now: Date, opts: { max?: number; fuseau?: string } = {}): Promise<number> {
  const aujourdhui = isoDuJour(dateChezLeCommerce(now, opts.fuseau ?? "Europe/Paris"))
  const { data, error } = await admin.from("studio_projets").select(COLONNES_PROJET).eq("faits->>serie", SERIE_HEBDO).order("maj_le", { ascending: false }).limit(500)
  if (error) throw new Error(`séries : ${court(error.message)}`)
  let nees = 0
  const plans = new Map<string, boolean>()
  for (const ligne of (data ?? []) as Record<string, any>[]) {
    if (nees >= (opts.max ?? 30)) break
    try {
      const p = ligne as unknown as Projet & { id: string; user_id: string; page_id: string | null; maj_le: string }
      if (!enSerie(p.faits) || p.etat === "ecarte") continue
      const date = prochaineDeLaSerie(p.faits.date, aujourdhui)
      if (!date) continue
      const faits = faitsDeLaSuivante(p.usage, p.faits, date)
      const m = modele(p.modele_id, p.usage)
      if (!faits || !m) continue
      if (!plans.has(p.user_id)) plans.set(p.user_id, canStudio(await planDe(admin, p.user_id)))
      if (!plans.get(p.user_id)) continue
      const { data: pris } = await surLaLigneLue(admin.from("studio_projets").update({ faits: faitsEnSerie(p.faits, false), maj_le: now.toISOString() }), ligne).select("id")
      if (!pris?.length) continue
      const base: Projet = {
        ...(p as Projet), conflits: [], version: 1, relu_version: null, etat: "pret", alertes: [],
        source_type: "manuel", source_cle: `serie-${crypto.randomUUID()}`, revision_source: 0,
        faits_origine: { ...faits }, faits,
        a_confirmer: [...new Set([...(p.a_confirmer ?? []).filter(c => c !== "date"), "date"])],
      }
      const suivante: Projet = { ...base, etat: etatDuProjet(base) }
      const { data: nee, error: e } = await admin.from("studio_projets").insert({ ...versLigne(suivante), user_id: p.user_id, page_id: p.page_id }).select("id").maybeSingle()
      if (e || !nee) {
        await admin.from("studio_projets").update({ faits: p.faits, maj_le: new Date().toISOString() }).eq("id", p.id)
        if (e) throw new Error(`série : ${court(e.message)}`)
        continue
      }
      await assurerSupports(admin, nee.id, p.user_id, m.formats, 1, suivante)
      nees++
    } catch (e) { await signaler(admin, "série de la semaine", e) }
  }
  return nees
}

// ── 6. Le filet ──────────────────────────────────────────────────────────────

/** Reprend les tâches restées en file, interrompues ou en échec récupérable. */
/** `jusqua` (J7) : instant (horloge réelle, ms) après lequel on ne commence plus de tâche — la tâche en cours finit. */
export async function reprendre(admin: Base, now: Date, env: Env, opts: { userId?: string; max?: number; jusqua?: number } = {}, deps: Dependances = {}): Promise<number> {
  // Les tâches à bout d'essais sont écartées PAR LA REQUÊTE (v513) : triées en tête
  // (les plus anciennes) puis sautées ici, une quinzaine suffisait à masquer toutes
  // les suivantes, pour toujours.
  let q = admin.from("studio_jobs").select("id, statut, tentatives, maj_le").in("statut", ["en_file", "en_cours", "partiel", "echec"]).lt("tentatives", TENTATIVES_MAX)
  if (opts.userId) q = q.eq("user_id", opts.userId)
  const { data } = await q.order("maj_le", { ascending: true }).limit(opts.max ?? 10)
  let n = 0
  for (const t of data ?? []) {
    if (opts.jusqua !== undefined && Date.now() >= opts.jusqua) return n
    if (t.statut === "en_cours" && now.getTime() - Date.parse(t.maj_le) < 600_000) continue
    if (t.statut === "en_file" && t.tentatives === 0 && now.getTime() - Date.parse(t.maj_le) < 60_000) continue // laissé à after()
    await executerTache(admin, t.id, now, env, deps)
    n++
  }
  return n + await reprendreExports(admin, now, { userId: opts.userId, max: opts.max ?? 10, jusqua: opts.jusqua }, deps)
}

/** Le point d'entrée appelé APRÈS une publication réussie (dans `after()`). */
export async function apresPublication(admin: Base, pageId: string, origine: string, env: Env = envDuServeur(), deps: Dependances = {}): Promise<Observation | null> {
  try {
    const now = new Date()
    const o = await observerPublication(admin, pageId, origine, now, env)
    if (o.statut === "tache" && o.tacheId && o.etat === "en_file") await executerTache(admin, o.tacheId, now, env, deps)
    return o
  } catch (e) {
    console.error("[studio] après publication", court(e))
    await signaler(admin, "après publication", e)
    return null
  }
}

export { FORMATS }

/** K3 : en essai, les annonces neuves qui peuvent encore naître (0 l'essai fini) ; à la formule, aucune limite. Lecture en panne : aucune annonce neuve. */
async function placeDeLEssai(admin: Base, userId: string, acces: Acces, now: Date): Promise<{ reste: number } | undefined> {
  if (acces !== "essai") return undefined
  const lu = await lireLEssai(admin, userId)
  if (!lu) return { reste: 0 }
  const b = bilanDeLEssai(lu, now)
  return { reste: b.termine ? 0 : b.annoncesRestantes }
}
