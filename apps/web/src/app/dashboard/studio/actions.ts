"use server"

// Actions du Studio QRowg. Même garde partout :
//   1. session obligatoire ;
//   2. la ressource est lue SOUS RLS (propriétaire ou membre d'équipe) — un
//      identifiant d'un autre espace ne lit rien et n'écrit rien ;
//   3. toute action qui écrit, rend ou envoie exige un RÔLE d'écriture sur le
//      compte (`roleSur` : propriétaire, admin ou éditeur — jamais « lecteur »),
//      et les réglages d'envoi (destinataire, envoi automatique, mention
//      sanitaire) le rôle admin ou propriétaire ;
//   4. SEUL LE SERVEUR ÉCRIT (clé de service, après 1-3) : la base n'ouvre
//      aucune écriture directe au navigateur sur les tables du Studio
//      (migration du 10 décembre). Les mutations de projet restent
//      conditionnées à la version lue : deux onglets ne s'écrasent pas ;
//   5. les opérations coûteuses (rendu, préparation, envoi) sont plafonnées.
// Les entrées sont validées ici (faits bornés par le modèle, retouches bornées,
// formats et supports connus). Les phrases rendues sont écrites pour le gérant.

import { revalidatePath } from "next/cache"
import { EFFETS_DE_PHOTO, PLACES_DE_PHOTO } from "@/lib/studio/banque/composition"
import { assurerExport, assurerQuelquesExports, assurerSupports, versLigne, RENDUS_SIMULTANES, type EtatExport } from "@/lib/studio/moteur"
import { isoDuJour } from "@/lib/studio/faits"
import { dateChezLeCommerce, FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { modele, changerDeModele } from "@/lib/studio/modeles"
import { alcoolApresCorrection, refusDeLEcheanceDeStory, confirmerFait, deciderRetrait, etatDuProjet, publicationPossible, resoudreConflit, supportsAttendus, type DecisionRetrait, type Projet } from "@/lib/studio/projets"
import { ecartsEntre, phraseVersionPerimee } from "@/lib/studio/parcours"
import { FORMAT_IDS, estUnPapier, type FichierId, type FormatId } from "@/lib/studio/scene"
import { contexteDeLaPage } from "@/lib/studio/pageDuStudio"
import { PHOTO_MAX_OCTETS, prefixeDesImages } from "@/lib/studio/photo"
import { photoImportee, refusDuPoidsImporte } from "@/lib/studio/photoImportee"
import { FAITS_DU_SERVEUR, photoAttestee } from "@/lib/studio/sauvegarde"
import { enSerie, faitsEnSerie, refusDeSerie } from "@/lib/studio/serie"
import { faitsDeLaCopie, faitsDeLaVersion, faitsRenommes, nettoyerIntitule, INTITULE_MAX, type VersionVue } from "@/lib/studio/gestion"
import { BUCKET, signaler } from "@/lib/studio/moteur"
import { evenement, noterEvenement } from "@/lib/studio/mesures"
import { roleAtLeast } from "@/lib/team"
import { type Refus, REFUS_ACCES, REFUS_SESSION, REFUS_FORMULE, REFUS_RESEAU, REFUS_DEBIT, roleSur, dansLeDebit, ouvrir, retouchesValides, type ReponseProjet, formatsSuivis, vue, depuisLaNaissance, ecrireProjet, ecrireLaLegende, faitsCorriges, noterLaDate } from "./ecriture"
import { espaceStudio } from "@/lib/studio/espace"
import { surLaLigneLue } from "@/lib/studio/verrou"
import { alertesDuSuivi, etatApresMiseDeCote } from "@/lib/studio/miseDeCote"
import { qrDesTirages, mettreEnPauseLesTirages } from "@/lib/studio/tirages"
import { bilanDeLEssai, lireLEssai, refusDeCreationEnEssai } from "@/lib/studio/essai"
import { seuleLaLegendeChange } from "@/lib/studio/legendePerso"
import { refusDesMedias } from "@/lib/studio/medias"
import { lienDApercu, JOURS_DU_LIEN } from "@/lib/studio/apercuPartage"
export type { EtatProjetVu } from "./ecriture"

export async function enregistrerProjet(projetId: string, versionAttendue: number, changements: { faits?: Record<string, unknown>; retouches?: unknown }): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  if (!Number.isInteger(versionAttendue)) return REFUS_ACCES
  const m = modele(p.modele_id, p.usage)
  if (!m) return REFUS_ACCES
  let patch: Record<string, unknown> = {}
  let drapeaux = { confirmeeEnTapant: false, corrigee: false }
  if (changements.faits) {
    const f = faitsCorriges(p, m, changements.faits)
    if ("ok" in f) return f
    patch = f.patch; drapeaux = f
  }
  if (changements.retouches !== undefined) {
    const r = await retouchesValides(changements.retouches, p.modele_id, p.usage)
    if (!r) return { ok: false, phrase: "Cette retouche n'est pas valide pour ce style." }
    patch.retouches = r
  }
  // Seule la légende a bougé : pas de nouvelle version, les fichiers prêts le restent.
  const memesRetouches = patch.retouches === undefined || JSON.stringify(patch.retouches) === JSON.stringify(p.retouches ?? {})
  if (patch.faits && memesRetouches && !patch.alcool && !patch.a_confirmer && (patch.conflits as unknown[] | undefined)?.length === (p.conflits ?? []).length
    && seuleLaLegendeChange(p.faits ?? {}, patch.faits as Record<string, string>)) return ecrireLaLegende(e, p, versionAttendue, patch.faits as Record<string, unknown>)
  const rep = await ecrireProjet(e, p, versionAttendue, patch)
  await noterLaDate(e, p, rep, drapeaux)
  return rep
}

export async function trancherConflit(projetId: string, versionAttendue: number, champ: string, choix: "studio" | "site"): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  // J10 : trancher fait une version ; sans formule, elle n'aurait jamais ses fichiers.
  if (!p.actif) return REFUS_FORMULE
  if (choix !== "studio" && choix !== "site") return REFUS_ACCES
  const r = resoudreConflit(p as unknown as Projet, champ, choix)
  return ecrireProjet(e, p, versionAttendue, { faits: r.faits, conflits: r.conflits, etat: r.etat })
}

/** Le gérant confirme ce que le Studio a lu dans le texte de sa page (date, heure) ou la nouvelle date d'un report. */
export async function confirmerLaDate(projetId: string, versionAttendue: number): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  if (!Number.isInteger(versionAttendue)) return REFUS_ACCES
  const lus = (p.a_confirmer ?? []) as string[]
  if (!lus.includes("date") && !lus.includes("heure")) return { ok: true, projet: vue(p) }
  if (lus.includes("date") && !/^\d{4}-\d{2}-\d{2}$/.test(p.faits?.date ?? "")) return { ok: false, phrase: "Choisissez d'abord la date dans l'onglet « Texte »." }
  const r = confirmerFait(confirmerFait(p as unknown as Projet, "date"), "heure")
  const rep = await ecrireProjet(e, p, versionAttendue, { a_confirmer: r.a_confirmer, alertes: r.alertes })
  if (rep.ok) await noterEvenement(e.admin, evenement("date_confirmee", `confirme:${p.id}:${rep.projet.version}`, p.user_id, { projet_id: p.id, usage: p.usage, origine: "bouton", duree_ms: depuisLaNaissance(p) }))
  return rep
}

/**
 * Une soirée retirée de la page : annoncer l'annulation, annoncer un report
 * (à la date que donne le gérant), ou ne rien annoncer. La page publique
 * n'est pas modifiée.
 */
export async function trancherLeRetrait(projetId: string, versionAttendue: number, decision: { choix: string; date?: string }): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  if (!Number.isInteger(versionAttendue) || !["annuler", "reporter", "ecarter"].includes(decision?.choix)) return REFUS_ACCES
  const d = (decision.choix === "reporter" ? { choix: "reporter", date: String(decision.date ?? "") } : { choix: decision.choix }) as DecisionRetrait
  const r = deciderRetrait(p as unknown as Projet, d)
  if (!r) return { ok: false, phrase: decision.choix === "reporter" ? "Choisissez la nouvelle date." : "Cette annonce n'attend pas de décision." }
  if (r.etat === "ecarte") {
    // Rien n'est annoncé : la création est mise de côté, sans nouvelle version.
    const { data, error } = await e.admin.from("studio_projets").update({ etat: "ecarte", alertes: r.alertes, maj_le: new Date().toISOString() }).eq("id", p.id).eq("version", versionAttendue).select("*")
    if (error || !data?.length) return REFUS_RESEAU
    const m = modele(p.modele_id, p.usage)
    if (m) await assurerSupports(e.admin, p.id, p.user_id, await formatsSuivis(e, p.id, m.formats), p.version, data[0])
    revalidatePath("/dashboard/studio")
    return { ok: true, projet: vue(data[0]) }
  }
  return ecrireProjet(e, { ...p, etat: "pret" }, versionAttendue, { faits: r.faits, alertes: r.alertes, a_confirmer: r.a_confirmer })
}

/**
 * Le gérant a relu CETTE version d'une annonce liée à l'alcool. Ce n'est pas
 * une validation juridique : seulement la trace que quelqu'un l'a relue.
 */
export async function marquerRelu(projetId: string, versionAttendue: number): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!Number.isInteger(versionAttendue) || p.version !== versionAttendue) return { ok: false, phrase: "Une version plus récente existe : relisez-la avant de la confirmer." }
  const suivant = { ...p, relu_version: versionAttendue } as unknown as Projet
  const { data, error } = await e.admin.from("studio_projets").update({ relu_version: versionAttendue, etat: etatDuProjet(suivant), maj_le: new Date().toISOString() })
    .eq("id", p.id).eq("version", versionAttendue).select("*")
  if (error) return REFUS_RESEAU
  if (!data?.length) return { ok: false, phrase: "Une version plus récente existe : relisez-la avant de la confirmer." }
  revalidatePath(`/dashboard/studio/${projetId}`)
  return { ok: true, projet: vue(data[0]) }
}

/**
 * « Cette annonce concerne de l'alcool » : la déclaration du gérant, quand le
 * repérage l'a manqué (une photo de bouteilles, un nom de cocktail inconnu).
 * Elle ne se retire pas : une déclaration négative ne peut pas annuler un
 * repérage. Nouvelle version, donc nouvelle relecture.
 */
export async function declarerAlcool(projetId: string, versionAttendue: number): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  if (!Number.isInteger(versionAttendue)) return REFUS_ACCES
  if (p.alcool) return { ok: true, projet: vue(p) }
  const m = modele(p.modele_id, p.usage)
  if (!m) return REFUS_ACCES
  const a = alcoolApresCorrection({ usage: p.usage, alcoolAvant: false, faits: { ...p.faits }, porteMention: m.champs.some(c => c.id === "mention"), declare: true })
  if (!a.ok) return { ok: false, phrase: a.phrase }
  return ecrireProjet(e, p, versionAttendue, { alcool: true, faits: a.faits })
}

/**
 * La photo et le QR d'une annonce : choisis PARMI ce que le serveur calcule
 * de la page du projet (photos publiées, destination du QR). Seule autre
 * photo acceptée : celle que le gérant a importée (v521), reconnue à son
 * rangement — le dossier de stockage du propriétaire ou du membre connecté,
 * où eux seuls peuvent écrire. Ni une adresse tapée, ni une image d'ailleurs.
 */
export async function choisirPhotoEtQr(projetId: string, versionAttendue: number, choix: { photo?: string; qr?: boolean; papier?: "clair" | ""; couleurs?: "page" | ""; attestation?: boolean; logo?: boolean; photoPlace?: string; photoEffet?: string }): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  if (!Number.isInteger(versionAttendue)) return REFUS_ACCES
  const faits = { ...p.faits }
  // Le fond de l'affiche ne dépend pas de la page : permis aussi sans page rattachée.
  if (choix.papier !== undefined) {
    if (choix.papier !== "clair" && choix.papier !== "") return { ok: false, phrase: "Fond d'affiche inconnu." }
    faits.papier = choix.papier
  }
  // Un style de la banque garde sa palette, sauf « couleurs de ma page » (v457).
  if (choix.couleurs !== undefined) {
    if (choix.couleurs !== "page" && choix.couleurs !== "") return { ok: false, phrase: "Choix de couleurs inconnu." }
    faits.couleurs = choix.couleurs
  }
  // La place et le rendu de la photo (v518) : des valeurs d'une liste fermée. Une place que le style
  // ne connaît pas est ignorée par la composition, qui garde alors celle du style.
  if (choix.photoPlace !== undefined) {
    if (!(PLACES_DE_PHOTO as readonly string[]).includes(choix.photoPlace)) return { ok: false, phrase: "Place de photo inconnue." }
    faits.photo_place = choix.photoPlace
  }
  if (choix.photoEffet !== undefined) {
    if (!(EFFETS_DE_PHOTO as readonly string[]).includes(choix.photoEffet)) return { ok: false, phrase: "Rendu de photo inconnu." }
    faits.photo_effet = choix.photoEffet
  }
  if (choix.photo === undefined && choix.qr === undefined && choix.logo === undefined) return ecrireProjet(e, p, versionAttendue, { faits })
  const importee = photoImportee(choix.photo, prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL), [e.proprietaire, e.userId])
  // Une photo importée (ou le retrait de la photo) ne demande pas de page ; le logo et le QR, si.
  const sansPage = choix.qr === undefined && choix.logo === undefined && (importee || choix.photo === "")
  const ctx = await contexteDeLaPage(e, p.page_id)
  if (!ctx && !sansPage) return { ok: false, phrase: "Cette annonce n'est rattachée à aucune de vos pages : le QR et les photos de la page viennent de la page. Vous pouvez importer une photo." }
  // Les règles d'entrée (photo publiée ou importée, droits attestés pour CE média — P0.1 —, page publiée pour le QR, image de profil pour le logo) : medias.ts.
  const refus = refusDesMedias(choix, ctx, { importee, attestee: choix.attestation === true || faits.photo_droits === choix.photo })
  if (refus) return { ok: false, phrase: refus }
  if (importee && choix.photo !== p.faits?.photo) {
    const lourde = await refusDuPoidsDeLImport(e.admin, choix.photo as string)
    if (lourde) return { ok: false, phrase: lourde }
  }
  if (choix.photo !== undefined) {
    faits.photo = choix.photo
    if (choix.photo) { faits.photo_droits = choix.photo; faits.photo_droits_le = faits.photo_droits === p.faits?.photo_droits ? (p.faits?.photo_droits_le ?? "") : isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT)) }
    else { delete faits.photo_droits; delete faits.photo_droits_le }
  }
  // Le logo (v514) : l'image de profil de la page, lue ICI — jamais une adresse reçue du navigateur.
  if (choix.logo !== undefined) {
    faits.logo = choix.logo ? ctx!.identite.logo : ""
  }
  if (choix.qr !== undefined) {
    faits.qr = choix.qr ? ctx!.destination!.qr : ""
  }
  return ecrireProjet(e, p, versionAttendue, { faits })
}

/** « Avant de publier » d'une annonce qui a déjà une photo : attester les droits, ou la retirer. */
export async function attesterPhoto(projetId: string, versionAttendue: number, choix: "droits" | "sans"): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  if (!Number.isInteger(versionAttendue) || (choix !== "droits" && choix !== "sans")) return REFUS_ACCES
  if (!p.faits?.photo) return { ok: true, projet: vue(p) }
  const faits = { ...p.faits }
  if (choix === "sans") { faits.photo = ""; delete faits.photo_droits; delete faits.photo_droits_le }
  else { faits.photo_droits = faits.photo; faits.photo_droits_le = isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT)) }
  return ecrireProjet(e, p, versionAttendue, { faits })
}

export async function changerModeleDuProjet(projetId: string, versionAttendue: number, modeleId: string): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  const m = modele(modeleId, p.usage)
  if (!m || m.id !== modeleId) return { ok: false, phrase: "Ce style n'existe pas pour cette annonce." }
  const { retouches } = changerDeModele(p.retouches ?? {}, m)
  return ecrireProjet(e, p, versionAttendue, { modele_id: m.id, modele_version: m.version, retouches })
}

/**
 * Revenir à un état précédent de l'annonce (« Annuler » après un changement
 * de style, de photo, de QR, de logo, de fond ou de couleurs — v523).
 *
 * L'état visé vient du navigateur : rien n'y est cru. Les textes repassent par
 * la validation des champs ; le style doit exister pour cette annonce ; la
 * photo doit être autorisée (publiée sur la page, ou importée par l'espace) et
 * attestée ; le QR et le logo sont RECALCULÉS depuis la page, jamais recopiés.
 * Une seule écriture, donc une seule version.
 */
export async function restaurerEtat(projetId: string, versionAttendue: number, cible: { modele_id: string; faits: Record<string, unknown>; retouches: unknown; attestation?: boolean }): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  if (!Number.isInteger(versionAttendue) || !cible || typeof cible !== "object" || !cible.faits || typeof cible.faits !== "object") return REFUS_ACCES
  const m = modele(String(cible.modele_id), p.usage)
  if (!m || m.id !== cible.modele_id) return { ok: false, phrase: "Ce style n'existe pas pour cette annonce." }
  const duServeur = FAITS_DU_SERVEUR as readonly string[]
  const f = faitsCorriges(p, m, Object.fromEntries(Object.entries(cible.faits).filter(([k]) => !duServeur.includes(k))))
  if ("ok" in f) return f
  const faits: Record<string, string> = { ...((f.patch.faits as Record<string, string> | undefined) ?? p.faits) }
  const avant = (k: string): string => (typeof p.faits?.[k] === "string" ? p.faits[k] : "")
  const vise = (k: string): string => (typeof cible.faits[k] === "string" ? (cible.faits[k] as string) : "")
  // Une clé absente de l'état visé redevient absente ; une clé vide reste vide.
  const poser = (k: string, v: string) => { if (v || typeof cible.faits[k] === "string") faits[k] = v; else delete faits[k] }
  for (const [k, permis] of [["papier", ["clair"]], ["couleurs", ["page"]], ["photo_place", PLACES_DE_PHOTO], ["photo_effet", EFFETS_DE_PHOTO]] as const) {
    const v = vise(k)
    if (v && !(permis as readonly string[]).includes(v)) return { ok: false, phrase: "Ce réglage n'existe pas." }
    poser(k, v)
  }
  const photo = vise("photo"), qr = !!vise("qr"), logo = !!vise("logo")
  const change = { photo: photo !== avant("photo"), qr: qr !== !!avant("qr"), logo: logo !== !!avant("logo") }
  if (change.photo || change.qr || change.logo) {
    const importee = photoImportee(photo, prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL), [e.proprietaire, e.userId])
    const ctx = await contexteDeLaPage(e, p.page_id)
    const refus = refusDesMedias({ photo: change.photo ? photo : undefined, qr: change.qr && qr, logo: change.logo && logo }, ctx, { importee, attestee: cible.attestation === true || p.faits?.photo_droits === photo, retour: true })
    if (refus) return { ok: false, phrase: refus }
    if (change.photo && importee) {
      const lourde = await refusDuPoidsDeLImport(e.admin, photo)
      if (lourde) return { ok: false, phrase: lourde }
    }
    if (change.photo) {
      poser("photo", photo)
      if (photo) { faits.photo_droits = photo; faits.photo_droits_le = isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT)) }
      else { delete faits.photo_droits; delete faits.photo_droits_le }
    }
    if (change.qr) {
      poser("qr", qr ? ctx!.destination!.qr : "")
    }
    if (change.logo) {
      poser("logo", logo ? ctx!.identite.logo : "")
    }
  }
  const retouches = await retouchesValides(cible.retouches, m.id, p.usage)
  if (!retouches) return { ok: false, phrase: "Cette retouche n'est pas valide pour ce style." }
  const rep = await ecrireProjet(e, p, versionAttendue, { ...f.patch, faits, retouches, ...(m.id !== p.modele_id ? { modele_id: m.id, modele_version: m.version } : {}) })
  await noterLaDate(e, p, rep, f)
  return rep
}

// ── Exports ──────────────────────────────────────────────────────────────────

/**
 * `auto` : la préparation que l'éditeur lance seul (v524) — son propre plafond, pour ne jamais manger celui des demandes du gérant.
 * `rafraichir` (J3) : appelé depuis une action, `revalidatePath` recharge la page À L'ÉCRAN (une dizaine de lectures) —
 * six formats préparés d'affilée faisaient six rechargements. Une préparation groupée passe `false` et appelle
 * `fichiersPrepares` une fois, à la fin.
 */
// `_relancer` : gardé à sa place pour les appels de l'éditeur ; un fichier en échec se relance de lui-même depuis A4.
export async function genererExport(projetId: string, format: string, _relancer = false, ecran = 1, auto = false, rafraichir = true): Promise<{ ok: true; export: EtatExport } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  if (!o.p.actif) return REFUS_FORMULE
  // Un papier (A5, A3, chevalet) se tire de l'affiche à la demande : jamais par la préparation automatique.
  if (!FORMAT_IDS.includes(format as FormatId) && !(estUnPapier(format) && !auto)) return { ok: false, phrase: "Format inconnu." }
  if (!Number.isInteger(ecran) || ecran < 1 || ecran > 99) return { ok: false, phrase: "Écran inconnu." }
  // Comme la préparation groupée (assurerExportsDuProjet) : rien ne se rend pour ce qui n'est plus annoncé.
  if (o.p.etat === "source_annulee") return { ok: false, phrase: "Cette annonce n'est plus sur votre page : décidez d'abord quoi annoncer." }
  if (o.p.etat === "ecarte") return { ok: false, phrase: "Annonce mise de côté : aucun fichier n'est produit." }
  if (!(await (auto === true ? dansLeDebit("rendu-auto", o.p.user_id, 40) : dansLeDebit("rendu", o.p.user_id, 60)))) return REFUS_DEBIT
  const r = await assurerExport(o.e.admin, projetId, format as FichierId, {}, ecran)
  if (rafraichir !== false) revalidatePath(`/dashboard/studio/${projetId}`)
  return { ok: true, export: r }
}

/**
 * J2 (éditeur) : deux fichiers dans UNE action — le navigateur n'en envoie qu'une à la fois, deux rendus
 * simultanés ne peuvent donc se faire qu'ici. Mêmes refus que `genererExport` ; un rendu = une unité du
 * plafond ; jamais un papier (tirés à la demande, un par un) ; pas de rechargement (J3 : `fichiersPrepares`).
 */
export async function genererDesExports(projetId: string, demandes: { format: string; ecran: number }[], auto = false): Promise<{ ok: true; exports: (EtatExport | Refus)[] } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  if (!o.p.actif) return REFUS_FORMULE
  if (!Array.isArray(demandes) || !demandes.length || demandes.length > RENDUS_SIMULTANES) return { ok: false, phrase: "Demande invalide." }
  for (const d of demandes) {
    if (!d || !FORMAT_IDS.includes(d.format as FormatId)) return { ok: false, phrase: "Format inconnu." }
    if (!Number.isInteger(d.ecran) || d.ecran < 1 || d.ecran > 99) return { ok: false, phrase: "Écran inconnu." }
  }
  if (o.p.etat === "source_annulee") return { ok: false, phrase: "Cette annonce n'est plus sur votre page : décidez d'abord quoi annoncer." }
  if (o.p.etat === "ecarte") return { ok: false, phrase: "Annonce mise de côté : aucun fichier n'est produit." }
  const permis = () => (auto === true ? dansLeDebit("rendu-auto", o.p.user_id, 40) : dansLeDebit("rendu", o.p.user_id, 60))
  const exports = await assurerQuelquesExports<Refus>(o.e.admin, projetId, demandes.map(d => ({ format: d.format as FichierId, ecran: d.ecran })), permis, REFUS_DEBIT)
  return { ok: true, exports }
}

/** J3 : la fin d'une préparation groupée — un seul rechargement pour tout le lot. */
export async function fichiersPrepares(projetId: string): Promise<{ ok: true } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  revalidatePath(`/dashboard/studio/${projetId}`)
  return { ok: true }
}

// ── Suivi par support ────────────────────────────────────────────────────────

/**
 * Déclarer un support publié (ou écarté, ou à refaire). P0.2 : la déclaration
 * « publié » porte la version que le gérant a VUE ; si la création a changé
 * depuis, elle est refusée (« La date a changé… ») plutôt que de dater du
 * mauvais visuel. Répéter la même déclaration ne fait rien (double clic).
 */
export async function marquerSupport(projetId: string, support: string, statut: "publie" | "ecarte" | "a_faire", versionVue?: number): Promise<{ ok: true } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!["publie", "ecarte", "a_faire"].includes(statut)) return REFUS_ACCES
  const m = modele(p.modele_id, p.usage)
  if (!m || !supportsAttendus(m.formats).includes(support)) return { ok: false, phrase: "Visuel inconnu pour cette annonce." }
  if (statut === "publie") {
    if (versionVue !== undefined && (!Number.isInteger(versionVue) || versionVue !== p.version)) {
      const { data: vue } = await e.supabase.from("studio_versions").select("faits").eq("projet_id", p.id).eq("version", versionVue).maybeSingle()
      return { ok: false, phrase: phraseVersionPerimee(ecartsEntre(vue?.faits as Record<string, string> | null, p.faits ?? {}).date) }
    }
    const possible = publicationPossible(p as unknown as Projet)
    if (!possible.ok) return { ok: false, phrase: possible.phrase }
  }
  const { data: s } = await e.supabase.from("studio_supports").select("historique, statut, version_publiee, a_relire").eq("projet_id", p.id).eq("support", support).maybeSingle()
  // Idempotent : la même déclaration, pour la même version, ne réécrit rien.
  if (s && s.statut === statut && (statut !== "publie" || (s.version_publiee === p.version && !s.a_relire))) return { ok: true }
  // Redéclarer = déclarer à nouveau un support qui avait été publié puis est devenu périmé.
  const redeclaration = s?.statut === "publie" && (!!s.a_relire || s.version_publiee !== p.version)
  const quand = new Date().toISOString()
  const historique = [...((s?.historique as unknown[]) ?? []), { statut, version: p.version, le: quand, par: e.userId }].slice(-50)
  const patch = statut === "publie"
    ? { statut, version_publiee: p.version, publie_le: quand, a_relire: false, historique }
    : { statut, a_relire: false, historique }
  // Écriture CONDITIONNELLE : seulement si la ligne est encore celle qu'on a lue.
  // Deux déclarations simultanées ne s'écrasent plus (l'historique de l'une perdait l'autre).
  const DEJA_PRIS = { ok: false as const, phrase: "Une autre déclaration vient d'arriver sur ce visuel. Rouvrez l'annonce." }
  if (s) {
    let q = e.admin.from("studio_supports").update(patch).eq("projet_id", p.id).eq("support", support).eq("statut", s.statut)
    if (typeof s.a_relire === "boolean") q = q.eq("a_relire", s.a_relire)
    q = s.version_publiee == null ? q.is("version_publiee", null) : q.eq("version_publiee", s.version_publiee)
    const { data, error } = await q.select("support")
    if (error) return REFUS_RESEAU
    if (!data?.length) return DEJA_PRIS
  } else {
    // Clé primaire (projet_id, support) : une insertion concurrente échoue au lieu de doubler.
    const { error: e2 } = await e.admin.from("studio_supports").insert({ projet_id: p.id, support, user_id: p.user_id, ...patch })
    if (e2) return DEJA_PRIS
  }
  // La version a pu changer ENTRE la lecture et l'écriture (correction depuis la page,
  // autre onglet). On relit : si elle a bougé, la déclaration porte sur une version
  // qui n'est plus la courante → le support repasse « à relire », comme le fait le
  // moteur quand la nouvelle version arrive après. Les deux ordres convergent.
  if (statut === "publie") {
    const { data: apres } = await e.admin.from("studio_projets").select("version, faits").eq("id", p.id).maybeSingle()
    if (apres && apres.version !== p.version) {
      await e.admin.from("studio_supports").update({ a_relire: true }).eq("projet_id", p.id).eq("support", support).eq("version_publiee", p.version)
      revalidatePath(`/dashboard/studio/${projetId}`)
      return { ok: false, phrase: phraseVersionPerimee(ecartsEntre(p.faits ?? {}, (apres.faits as Record<string, string>) ?? {}).date) }
    }
    // Une DÉCLARATION du gérant, pas une preuve : elle se compte à part des fichiers récupérés et des scans.
    await noterEvenement(e.admin, evenement("publication_declaree", `declare:${p.id}:${support}:${p.version}`, p.user_id, {
      projet_id: p.id, usage: p.usage, format: support, origine: redeclaration ? "redeclaration" : "premiere", duree_ms: redeclaration ? null : depuisLaNaissance(p),
    }))
  }
  revalidatePath(`/dashboard/studio/${projetId}`)
  revalidatePath("/dashboard/studio")
  return { ok: true }
}

/**
 * P2.2 « Prévoir pour… » : le jour où le gérant publiera la story d'annonce
 * (null = retirer). Jour civil du commerce, borné entre aujourd'hui et la
 * soirée. Une tâche humaine : rien ne part tout seul, l'agenda (.ics) est
 * fait par le navigateur.
 */
export async function prevoirLaStory(projetId: string, jour: string | null): Promise<{ ok: true } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (jour !== null) {
    if (typeof jour !== "string") return REFUS_ACCES
    const refus = refusDeLEcheanceDeStory(jour, p as unknown as Projet, isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT)))
    if (refus) return { ok: false, phrase: refus }
  }
  const m = modele(p.modele_id, p.usage)
  if (!m || !supportsAttendus(m.formats).includes("story")) return { ok: false, phrase: "Cette annonce n'a pas de story d'annonce." }
  const { data, error } = await e.admin.from("studio_supports").update({ echeance: jour }).eq("projet_id", p.id).eq("support", "story").select("support")
  if (error) return REFUS_RESEAU
  if (!data?.length) {
    const { error: e2 } = await e.admin.from("studio_supports").insert({ projet_id: p.id, support: "story", user_id: p.user_id, statut: "a_faire", echeance: jour })
    if (e2) return REFUS_RESEAU
  }
  revalidatePath(`/dashboard/studio/${projetId}`)
  revalidatePath("/dashboard/studio")
  return { ok: true }
}

// ── Création manuelle et duplication ─────────────────────────────────────────

/** `date` (E7) : une copie pour une autre date — « la même soirée, vendredi prochain ». */
export async function dupliquerProjet(projetId: string, date?: string): Promise<{ ok: true; id: string } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  const faits = faitsDeLaCopie(p.usage, p.faits ?? {}, date)
  if (!faits) return { ok: false, phrase: "Cette date n'est pas valide. Choisissez un jour dans le calendrier." }
  // Le même plafond que la création à la main (v593) : une copie EST une annonce.
  if (!(await dansLeDebit("creation", p.user_id, 30))) return REFUS_DEBIT
  // K3 : une copie est une annonce — en essai, elle compte parmi les 3.
  if (p.essai) { const lu = await lireLEssai(e.admin, p.user_id); const refus = lu ? refusDeCreationEnEssai(bilanDeLEssai(lu, new Date())) : null; if (refus) return { ok: false, phrase: refus } }
  // L'ÉTAT SE CALCULE (v593) : la copie garde la date à confirmer et la déclaration d'alcool de l'original. Écrit
  // « prêt » en dur, elle s'affichait prête dans la liste alors que son téléchargement était refusé.
  // Une date choisie à la main n'est plus à confirmer.
  const base = { ...(p as unknown as Projet), conflits: [], version: 1, relu_version: null, etat: "pret" as const, ...(date !== undefined ? { a_confirmer: (p.a_confirmer ?? []).filter((c: string) => c !== "date") } : {}) }
  const copie: Projet = {
    ...base,
    source_type: "manuel", source_cle: `manuel-${crypto.randomUUID()}`, revision_source: 0,
    faits_origine: { ...p.faits }, alertes: [], etat: etatDuProjet(base),
    // La copie se distingue de l'original dans la liste (v527) : par « (copie) », ou par sa nouvelle date (E7).
    faits,
  }
  const { data, error } = await e.admin.from("studio_projets").insert({ ...versLigne(copie), user_id: p.user_id, page_id: p.page_id }).select("id").maybeSingle()
  if (error || !data) return REFUS_RESEAU
  const m = modele(p.modele_id, p.usage)
  // Les statuts de publication et d'envoi repartent de zéro.
  if (m) await assurerSupports(e.admin, data.id, p.user_id, await formatsSuivis(e, p.id, m.formats), 1, copie)
  revalidatePath("/dashboard/studio")
  return { ok: true, id: data.id }
}

// ── L5 : une série ───────────────────────────────────────────────────────────

/**
 * « Tous les jeudis » : l'annonce revient chaque semaine (serie.ts). Le drapeau vit dans les faits ; il ne
 * change pas l'image, donc pas de version (le verrou de la ligne lue tient, comme pour le nom).
 */
export async function mettreEnSerie(projetId: string, oui: boolean): Promise<{ ok: true; serie: boolean } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (typeof oui !== "boolean") return REFUS_ACCES
  // Arrêter une série reste permis sans la formule ; la lancer, non.
  if (oui && !p.actif) return REFUS_FORMULE
  // Chaque semaine une annonce de plus : en essai, elles compteraient parmi les trois.
  if (oui && p.essai) return { ok: false, phrase: "Les annonces qui reviennent chaque semaine font partie de la formule." }
  if (oui) { const refus = refusDeSerie(p.usage, p.faits ?? {}); if (refus) return { ok: false, phrase: refus } }
  if (enSerie(p.faits) === oui) return { ok: true, serie: oui }
  const { data, error } = await surLaLigneLue(e.admin.from("studio_projets").update({ faits: faitsEnSerie(p.faits ?? {}, oui), maj_le: new Date().toISOString() }), p).select("id")
  if (error) return REFUS_RESEAU
  if (!data?.length) return { ok: false, phrase: "Cette annonce vient d'être modifiée ailleurs. Réessayez." }
  revalidatePath("/dashboard/studio")
  return { ok: true, serie: oui }
}

// ── L10 : un lien à relire, sans compte ─────────────────────────────────────

/** Le lien d'aperçu à envoyer à un associé : tous les visuels de l'annonce, version courante, sept jours. */
export async function lienDeRelecture(projetId: string): Promise<{ ok: true; lien: string; jours: number } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { p } = o
  if (!p.actif) return REFUS_FORMULE
  // Les visuels d'essai portent un filigrane : on ne les fait pas circuler.
  if (p.essai) return { ok: false, phrase: "Le lien à relire fait partie de la formule. Pendant l'essai, montrez l'aperçu depuis votre téléphone." }
  const lien = lienDApercu(process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com", String(p.id), process.env.STUDIO_SECRET, Date.now())
  if (!lien) return { ok: false, phrase: "Le lien à relire n'est pas disponible pour le moment." }
  return { ok: true, lien, jours: JOURS_DU_LIEN }
}

// ── Gérer ses créations (v527) : renommer, supprimer, revenir à une version ──

/**
 * Le nom que le gérant donne à sa création. Il ne change pas l'image : la
 * version reste la même (les fichiers prêts le restent). Vide : le nom
 * automatique revient.
 */
export async function renommerProjet(projetId: string, nom: string): Promise<{ ok: true; intitule: string } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  const intitule = nettoyerIntitule(nom)
  if (intitule === null) return { ok: false, phrase: `Le nom : ${INTITULE_MAX} signes au plus.` }
  // Verrou de la ligne lue (v616) : des faits écrits entre la lecture et ici ne sont pas écrasés — même une légende,
  // qui ne change pas de version. Et le renommage remet `maj_le` à l'heure, pour que l'inverse tienne aussi.
  const { data, error } = await surLaLigneLue(e.admin.from("studio_projets").update({ faits: faitsRenommes(p.faits ?? {}, intitule), maj_le: new Date().toISOString() }), p).select("id")
  if (error) return REFUS_RESEAU
  if (!data?.length) return { ok: false, phrase: "Cette annonce vient d'être modifiée ailleurs. Réessayez." }
  revalidatePath("/dashboard/studio")
  return { ok: true, intitule }
}

/**
 * E7 (décision du 23 déc.) : mettre une annonce de côté — hors des rappels, de l'écran de la salle et du
 * calendrier, sans rien supprimer — ou la reprendre. Pas de nouvelle version : ses fichiers prêts le restent.
 * Ses supports « à faire » sont écartés, puis reviennent à la reprise (miseDeCote.ts, moteur.ts).
 */
/** `nePlusSuivre` (A7) : mettre de côté ET détacher de la page ; reprendre rattache toujours. */
export async function mettreDeCote(projetId: string, deCote: boolean, opts: { nePlusSuivre?: boolean } = {}): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  // Reprendre relance les rappels : il faut la formule. Mettre de côté reste permis sans elle.
  if (!deCote && !p.actif) return REFUS_FORMULE
  const etat = etatApresMiseDeCote(p as unknown as Projet, deCote)
  const suivi = !deCote ? { alertes: alertesDuSuivi(p.alertes, true) } : opts.nePlusSuivre === true && p.source_type === "page" ? { alertes: alertesDuSuivi(p.alertes, false) } : {}
  const { data, error } = await surLaLigneLue(e.admin.from("studio_projets").update({ etat, ...suivi, maj_le: new Date().toISOString() }), p).select("*")
  if (error) return REFUS_RESEAU
  if (!data?.length) return { ok: false, phrase: "Cette annonce vient d'être modifiée ailleurs. Réessayez." }
  const m = modele(p.modele_id, p.usage)
  if (m) await assurerSupports(e.admin, p.id, p.user_id, await formatsSuivis(e, p.id, m.formats), p.version, data[0])
  revalidatePath("/dashboard/studio")
  return { ok: true, projet: vue(data[0]) }
}

/**
 * G2 (côté serveur) : le poids réel d'une photo importée, lu dans le stockage. Le navigateur la réduit
 * avant l'envoi, mais un client peut déposer autre chose dans son dossier : trop lourde, le fichier
 * sortirait sans elle. Stockage injoignable : la saisie passe (refusDuPoidsImporte).
 */
async function refusDuPoidsDeLImport(admin: NonNullable<Awaited<ReturnType<typeof espaceStudio>>>["admin"], url: string): Promise<string | null> {
  const prefixe = prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL)
  if (!prefixe) return null
  const [dossier, nom] = url.slice(prefixe.length).split("/")
  try {
    const { data, error } = await admin.storage.from("page-assets").list(dossier, { search: nom, limit: 5 })
    return refusDuPoidsImporte(error ? null : data, nom, PHOTO_MAX_OCTETS)
  } catch {
    return null
  }
}

/**
 * G7 : retirer une photo importée de sa liste. Seulement la sienne (son dossier — un membre ne retire pas celle
 * d'un autre), et seulement si aucune annonce ni aucune version ne la porte encore : sinon l'annonce, ou la
 * version qu'on rouvrirait, perdrait sa photo sans le dire. Le fichier part du stockage, pour de bon.
 */
export async function retirerPhotoImportee(url: string): Promise<{ ok: true } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  const prefixe = prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL)
  if (!prefixe || !photoImportee(url, prefixe, [e.userId])) return { ok: false, phrase: "Seules les photos que vous avez importées peuvent être retirées." }
  for (const table of ["studio_projets", "studio_versions"] as const) {
    const { data, error } = await e.admin.from(table).select("user_id").eq("faits->>photo", url).limit(1)
    if (error) return REFUS_RESEAU
    if (data?.length) return { ok: false, phrase: table === "studio_projets"
      ? "Cette photo sert encore à une annonce : choisissez-en une autre (ou « Sans photo ») avant de la retirer."
      : "Une version précédente d'une annonce porte encore cette photo : elle reste, pour qu'un retour à cette version la retrouve." }
  }
  const { error } = await e.admin.storage.from("page-assets").remove([url.slice(prefixe.length)])
  if (error) { await signaler(e.admin, "photo importée : retrait refusé par le stockage", "1 fichier"); return REFUS_RESEAU }
  return { ok: true }
}

/**
 * Supprimer une annonce, pour de bon : ses fichiers d'abord (une ligne ne
 * part que si ses fichiers sont partis), puis la création — versions, exports
 * et suivi de publication la suivent (clés étrangères en cascade). Réservé au
 * propriétaire et aux administrateurs, comme toute suppression de l'équipe ;
 * permis même sans formule Studio : chacun peut retirer ses données.
 */
export async function supprimerProjet(projetId: string): Promise<{ ok: true } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!roleAtLeast(await roleSur(e, p.user_id), "admin")) return { ok: false, phrase: "Seul le propriétaire du compte ou un administrateur peut supprimer une annonce." }
  const { data: ex, error: lecture } = await e.admin.from("studio_exports").select("chemin").eq("projet_id", p.id)
  if (lecture) return REFUS_RESEAU
  const chemins = [...new Set(((ex ?? []) as { chemin: string | null }[]).map(x => x.chemin).filter((c): c is string => !!c))]
  const tirages = await qrDesTirages(e.admin, p.id)
  // J8 : la ligne d'abord. Si la base échoue, l'annonce reste entière (fichiers compris) ; si c'est le stockage,
  // il ne reste que des fichiers que plus personne ne voit — le suivi des erreurs le dit.
  const { data, error } = await e.admin.from("studio_projets").delete().eq("id", p.id).eq("user_id", p.user_id).select("id")
  if (error || !data?.length) return REFUS_RESEAU
  if (chemins.length) {
    const { error: stockage } = await e.admin.storage.from(BUCKET).remove(chemins)
    if (stockage) await signaler(e.admin, "suppression : fichiers restés au stockage", `${chemins.length} fichier(s)`)
  }
  // K2 : le QR de l'affiche ne sert plus — en pause, hors quota (après la suppression, jamais avant).
  if (!(await mettreEnPauseLesTirages(e.admin, p.user_id, tirages))) await signaler(e.admin, "suppression : QR d'affiche resté actif", `${tirages.length} QR`)
  revalidatePath("/dashboard/studio")
  return { ok: true }
}

/** Les versions précédentes dont des fichiers ont été préparés, de la plus récente à la plus ancienne (douze au plus). */
export async function versionsDuProjet(projetId: string): Promise<{ ok: true; versions: VersionVue[] } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  const { data, error } = await e.supabase.from("studio_versions").select("version, cree_le, modele_id, faits, retouches").eq("projet_id", p.id).order("version", { ascending: false }).limit(13)
  if (error) return REFUS_RESEAU
  const versions = ((data ?? []) as { version: number; cree_le: string; modele_id: string; faits: Record<string, string>; retouches: unknown }[])
    .filter(v => v.version !== p.version).slice(0, 12)
    .map(v => ({ version: v.version, le: v.cree_le, modele_id: v.modele_id, faits: v.faits ?? {}, retouches: v.retouches ?? {} }))
  return { ok: true, versions }
}

/**
 * Revenir à une version précédente. La version est relue EN BASE (sous RLS) :
 * le navigateur ne dit que son numéro. Elle repasse par toute la validation
 * de `restaurerEtat` (photo encore permise, QR et logo recalculés), et devient
 * une NOUVELLE version : rien de l'historique n'est effacé. Le nom reste.
 */
export async function revenirALaVersion(projetId: string, versionAttendue: number, version: number): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!Number.isInteger(version) || version < 1 || version === p.version) return REFUS_ACCES
  const { data: v } = await e.supabase.from("studio_versions").select("modele_id, faits, retouches").eq("projet_id", p.id).eq("version", version).maybeSingle()
  if (!v) return { ok: false, phrase: "Cette version n'existe plus." }
  const faits = (v.faits ?? {}) as Record<string, string>
  // Un style retiré depuis : celui qui le remplace, sans les retouches (elles visaient l'ancienne mise en page).
  const m = modele(v.modele_id, p.usage)
  if (!m) return { ok: false, phrase: "Le style de cette version n'existe plus." }
  const r = await restaurerEtat(projetId, versionAttendue, { modele_id: m.id, faits: faitsDeLaVersion(p.usage, m.id, faits), retouches: m.id === v.modele_id ? v.retouches ?? {} : {}, attestation: photoAttestee(faits) })
  // Un fait que seul le serveur pose (annulation, report…) a changé depuis : l'annonce n'est plus la même.
  if (!r.ok && r.phrase === "Ce champ n'existe pas dans ce style.") return { ok: false, phrase: "Cette version ne peut plus être reprise : l'annonce a changé de nature depuis (annulation, report ou nouvelle période)." }
  if (r.ok) revalidatePath("/dashboard/studio")
  return r
}

// ── Publication directe (v543) ───────────────────────────────────────────────

/**
 * Publier CE support sur Instagram, sur un clic confirmé du gérant. Éteint sans
 * `STUDIO_PUBLICATION=1`. Tous les verrous (formule, relecture, version vue,
 * doublon) sont dans `lib/studio/publication` : cette action n'ajoute que la
 * session, le rôle (via `ouvrir`) et un plafond par compte.
 */
export async function publierSurInstagram(projetId: string, support: string, ecran = 1, versionVue?: number): Promise<{ ok: true; statut: "publie" | "deja" | "en_cours" } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  if (!o.p.actif || o.p.essai) return REFUS_FORMULE
  if (typeof support !== "string" || !Number.isInteger(ecran) || (versionVue !== undefined && !Number.isInteger(versionVue))) return REFUS_ACCES
  const { envDeLaPublication, publier } = await import("@/lib/studio/publication")
  if (!(await dansLeDebit("publication", o.p.user_id, 20))) return REFUS_DEBIT
  const r = await publier(o.e.admin, { projetId, support, ecran, par: o.e.userId, versionVue }, envDeLaPublication())
  revalidatePath(`/dashboard/studio/${projetId}`)
  revalidatePath("/dashboard/studio")
  return r.statut === "refus" ? { ok: false, phrase: r.phrase } : { ok: true, statut: r.statut }
}
