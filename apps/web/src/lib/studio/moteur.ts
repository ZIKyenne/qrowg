import "server-only"

// moteur.ts — le travail de fond du Studio, avec la clé de service.
//
//   observerPublication  page publiée → photo des faits, révision, tâche
//   executerTache        tâche → projets créés/actualisés → exports → récap
//   assurerExport        (projet, version, format) → fichier privé, une fois
//   preparerRecap        (page, révision, destinataire) → un mail, une fois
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
// La photo des faits avance par comparaison-échange sur la révision : une
// publication traitée en retard ne réécrit pas une photo plus récente.
//
// Aucune de ces fonctions ne lève vers l'appelant : la publication de la page
// ne doit jamais échouer, ni attendre, à cause du Studio.

import { canStudio } from "@/lib/plans"
import { dateChezLeCommerce } from "@/lib/heureDuCommerce"
import { EMAIL_FROM } from "@/lib/emailFrom"
import { texteDeLEmail } from "@/lib/emailLayout"
import { faitsDeLaPage, isoDuJour, type FaitsPublies } from "./faits"
import { comparer, soireesPendant, type Changement } from "./changements"
import { identiteAvecReglages, identiteDeLaPage, type Identite } from "./identite"
import { modele, sceneDuProjet, jourEcrit } from "./modeles"
import { appliquerChangement, baseDuNom, nomDeFichier, supportsApresVersion, supportsAttendus, type Projet, type Support } from "./projets"
import { declenchement, decisionEnvoi, estPilote, preferencesLues, USAGES_ACTIFS, type Preferences } from "./preferences"
import { recapHtml, PIECES_JOINTES_MAX_OCTETS, type ProjetDuRecap } from "./recap"
import { FORMATS, type FormatId } from "./scene"

type Base = any
export const BUCKET = "studio-exports"

export type Env = { pilote?: string; envoi?: string; resendKey?: string; appUrl: string; from: string }
export const envDuServeur = (): Env => ({
  pilote: process.env.STUDIO_PILOTE,
  envoi: process.env.STUDIO_ENVOI,
  resendKey: process.env.RESEND_API_KEY,
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com",
  from: EMAIL_FROM,
})

type Fichier = { octets: Buffer; type: string; extension: "png" | "pdf" }
export type Dependances = {
  rendre?: (scene: ReturnType<typeof sceneDuProjet>) => Promise<Fichier>
  envoyer?: (payload: Record<string, unknown>, opts: { idempotencyKey: string }) => Promise<{ id?: string | null; erreur?: string | null }>
}

async function rendreParDefaut(scene: ReturnType<typeof sceneDuProjet>): Promise<Fichier> {
  const { rendreFichier } = await import("./rendreFichier")
  return rendreFichier(scene)
}

async function envoyerParDefaut(env: Env, payload: Record<string, unknown>, opts: { idempotencyKey: string }) {
  const { Resend } = await import("resend")
  const html = String(payload.html ?? "")
  const r = await new Resend(env.resendKey).emails.send({ ...(payload as any), html, text: texteDeLEmail(html) }, opts)
  return { id: (r as any)?.data?.id ?? null, erreur: (r as any)?.error?.message ?? null }
}

const court = (e: unknown) => String((e as any)?.message ?? e ?? "erreur").replace(/\s+/g, " ").slice(0, 200)

// ── Lecture ──────────────────────────────────────────────────────────────────

type PageLue = { id: string; user_id: string; slug: string; title: string | null; theme: unknown; status: string }

async function lirePage(admin: Base, pageId: string): Promise<{ page: PageLue; blocs: any[] } | null> {
  const { data: page } = await admin.from("pages").select("id, user_id, slug, title, theme, status").eq("id", pageId).maybeSingle()
  if (!page) return null
  const { data: blocs } = await admin.from("blocks").select("id, type, content, is_visible, position").eq("page_id", pageId).order("position", { ascending: true })
  return { page, blocs: blocs ?? [] }
}

async function planDe(admin: Base, userId: string): Promise<string | null> {
  const { data } = await admin.from("profiles").select("plan").eq("id", userId).maybeSingle()
  return data?.plan ?? null
}

async function preferencesDe(admin: Base, userId: string): Promise<{ prefs: Preferences; brut: any }> {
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
  const lu = await lirePage(admin, pageId)
  if (!lu) return { statut: "ignore", raison: "page_absente" }
  if (lu.page.status !== "published") return { statut: "ignore", raison: "non_publiee" }
  if (!canStudio(await planDe(admin, lu.page.user_id))) return { statut: "ignore", raison: "formule" }

  const actuels = faitsDeLaPage(lu.blocs, now)
  const aujourdhui = isoDuJour(dateChezLeCommerce(now, actuels.fuseau))

  for (let essai = 0; essai < 3; essai++) {
    const { data: src } = await admin.from("studio_sources").select("page_id, revision, faits").eq("page_id", pageId).maybeSingle()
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
    if (!cmp.changements.length) return { statut: "sans_changement", revision }

    const { prefs } = await preferencesDe(admin, lu.page.user_id)
    const pilote = estPilote(lu.page.user_id, env.pilote)
    const decisions = cmp.changements.map(c => declenchement(prefs, c.usage, pilote))
    const etat = decisions.includes("preparer") ? "en_file" : decisions.includes("proposer") ? "a_confirmer" : "ignore"
    const { data: tache } = await admin.from("studio_jobs")
      .insert({ user_id: lu.page.user_id, page_id: pageId, revision, origine, changements: cmp.changements, statut: etat })
      .select("id").maybeSingle()
    return { statut: "tache", revision, tacheId: tache?.id ?? null, etat, changements: cmp.changements }
  }
  return { statut: "ignore", raison: "concurrence" }
}

// ── 2. Les projets ───────────────────────────────────────────────────────────

const COLONNES_PROJET = "id, user_id, page_id, usage, source_type, source_cle, revision_source, modele_id, modele_version, identite, faits_origine, faits, conflits, alertes, retouches, version, etat"

export function versLigne(p: Projet) {
  return {
    usage: p.usage, source_type: p.source_type, source_cle: p.source_cle, revision_source: p.revision_source,
    modele_id: p.modele_id, modele_version: p.modele_version, identite: p.identite, faits_origine: p.faits_origine,
    faits: p.faits, conflits: p.conflits, alertes: p.alertes, retouches: p.retouches, version: p.version, etat: p.etat,
  }
}

export async function assurerSupports(admin: Base, projetId: string, userId: string, formats: readonly FormatId[], version: number) {
  const attendus = supportsAttendus(formats)
  const { data: existants } = await admin.from("studio_supports").select("support, statut, version_publiee, a_relire").eq("projet_id", projetId)
  const lus: Support[] = existants ?? []
  for (const s of attendus.filter(s => !lus.some(l => l.support === s))) {
    await admin.from("studio_supports").insert({ projet_id: projetId, support: s, user_id: userId, statut: "a_faire" })
  }
  for (const s of supportsApresVersion(lus, version)) {
    const avant = lus.find(l => l.support === s.support)
    if (avant && s.a_relire && !avant.a_relire) await admin.from("studio_supports").update({ a_relire: true }).eq("projet_id", projetId).eq("support", s.support)
  }
}

/** Applique UN changement : renvoie l'identifiant du projet touché (ou null). */
async function materialiser(admin: Base, userId: string, pageId: string, ch: Changement, revision: number, identite: Identite, prefs: Preferences, faits: FaitsPublies | null): Promise<string | null> {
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
    const formats = prefs.formats[ch.usage] ?? []
    if (d.action === "creer") {
      const { data: cree, error } = await admin.from("studio_projets").insert({ ...versLigne(projet), user_id: userId, page_id: pageId }).select("id").maybeSingle()
      if (error || !cree) continue // créé entre-temps par un autre traitement : on relit
      await assurerSupports(admin, cree.id, userId, formats.filter(f => m.formats.includes(f)), projet.version)
      return cree.id
    }
    const { data: maj } = await admin.from("studio_projets").update({ ...versLigne(projet), maj_le: new Date().toISOString() })
      .eq("id", ligne.id).eq("version", ligne.version).select("id")
    if (!maj?.length) continue // modifié entre-temps (Studio ou autre tâche) : on relit
    await assurerSupports(admin, ligne.id, userId, formats.filter(f => m.formats.includes(f)), projet.version)
    return ligne.id
  }
  return null
}

// ── 3. Les exports ───────────────────────────────────────────────────────────

export type EtatExport = { format: FormatId; statut: "pret" | "echec" | "en_cours"; fichier: string | null; erreur?: string | null }

/** Fige la version courante du projet (immuable : un second appel ne la réécrit pas). */
async function figerVersion(admin: Base, p: any) {
  const { data } = await admin.from("studio_versions").select("version").eq("projet_id", p.id).eq("version", p.version).maybeSingle()
  if (data) return
  await admin.from("studio_versions").insert({ projet_id: p.id, version: p.version, user_id: p.user_id, modele_id: p.modele_id, modele_version: p.modele_version, faits: p.faits, retouches: p.retouches, identite: p.identite })
}

export async function assurerExport(admin: Base, projetId: string, format: FormatId, deps: Dependances = {}, relancer = false): Promise<EtatExport> {
  const { data: p } = await admin.from("studio_projets").select(COLONNES_PROJET).eq("id", projetId).maybeSingle()
  if (!p) return { format, statut: "echec", fichier: null, erreur: "Projet introuvable." }
  const m = modele(p.modele_id, p.usage)
  if (!m || !m.formats.includes(format)) return { format, statut: "echec", fichier: null, erreur: "Format indisponible pour ce modèle." }
  await figerVersion(admin, p)

  const { data: ex } = await admin.from("studio_exports").select("id, statut, fichier, tentatives, maj_le").eq("projet_id", projetId).eq("version", p.version).eq("format", format).maybeSingle()
  if (ex?.statut === "pret") return { format, statut: "pret", fichier: ex.fichier }
  // Un rendu en cours depuis moins de 3 minutes appartient à un autre traitement.
  if (ex?.statut === "en_cours" && !relancer && Date.now() - Date.parse(ex.maj_le ?? 0) < 180_000) return { format, statut: "en_cours", fichier: null }

  let id = ex?.id as string | undefined
  if (!id) {
    const { data: cree, error } = await admin.from("studio_exports").insert({ projet_id: projetId, user_id: p.user_id, version: p.version, format, statut: "en_cours", tentatives: 1 }).select("id").maybeSingle()
    if (error || !cree) return { format, statut: "en_cours", fichier: null }
    id = cree.id
  } else {
    await admin.from("studio_exports").update({ statut: "en_cours", tentatives: (ex.tentatives ?? 0) + 1, erreur: null, maj_le: new Date().toISOString() }).eq("id", id)
  }

  try {
    const scene = sceneDuProjet(m, format, p.faits, p.identite, p.retouches)
    const f = await (deps.rendre ?? rendreParDefaut)(scene)
    const fichier = nomDeFichier(baseDuNom(p), format, p.version, f.extension)
    const chemin = `${p.user_id}/${p.id}/v${p.version}/${fichier}`
    const { error } = await admin.storage.from(BUCKET).upload(chemin, f.octets, { contentType: f.type, upsert: true })
    if (error) throw new Error(error.message)
    await admin.from("studio_exports").update({ statut: "pret", chemin, fichier, octets: f.octets.length, erreur: null, maj_le: new Date().toISOString() }).eq("id", id)
    return { format, statut: "pret", fichier }
  } catch (e) {
    await admin.from("studio_exports").update({ statut: "echec", erreur: court(e), maj_le: new Date().toISOString() }).eq("id", id)
    return { format, statut: "echec", fichier: null, erreur: court(e) }
  }
}

// ── 4. La tâche ──────────────────────────────────────────────────────────────

const REPRENABLES = ["en_file", "partiel", "echec", "a_confirmer"]
export const TENTATIVES_MAX = 4

export async function executerTache(admin: Base, tacheId: string, now: Date, env: Env, deps: Dependances = {}, opts: { confirmee?: boolean } = {}): Promise<{ statut: string; projets: string[] }> {
  const { data: t } = await admin.from("studio_jobs").select("*").eq("id", tacheId).maybeSingle()
  if (!t) return { statut: "absente", projets: [] }
  if (t.statut === "a_confirmer" && !opts.confirmee) return { statut: t.statut, projets: [] }
  if (!REPRENABLES.includes(t.statut) && !(t.statut === "en_cours" && Date.now() - Date.parse(t.maj_le) > 600_000)) return { statut: t.statut, projets: [] }
  // Réclamation : un seul traitement à la fois.
  const { data: pris } = await admin.from("studio_jobs").update({ statut: "en_cours", tentatives: (t.tentatives ?? 0) + 1, maj_le: now.toISOString() })
    .eq("id", tacheId).eq("statut", t.statut).select("id")
  if (!pris?.length) return { statut: "deja_pris", projets: [] }

  try {
    const lu = await lirePage(admin, t.page_id)
    if (!lu || !canStudio(await planDe(admin, t.user_id))) {
      await admin.from("studio_jobs").update({ statut: "ignore", erreur: lu ? "Formule sans Studio." : "Page supprimée.", maj_le: now.toISOString() }).eq("id", tacheId)
      return { statut: "ignore", projets: [] }
    }
    const { prefs } = await preferencesDe(admin, t.user_id)
    const identite = identiteDuCompte(lu.page, lu.blocs, prefs)
    const { data: src } = await admin.from("studio_sources").select("faits").eq("page_id", t.page_id).maybeSingle()
    const projets: string[] = []
    for (const ch of (t.changements ?? []) as Changement[]) {
      if (!USAGES_ACTIFS.includes(ch.usage)) continue
      const id = await materialiser(admin, t.user_id, t.page_id, ch, t.revision, identite, prefs, src?.faits ?? null)
      if (id && !projets.includes(id)) projets.push(id)
    }
    const etats: EtatExport[] = []
    for (const id of projets) {
      const { data: p } = await admin.from("studio_projets").select("usage, etat, modele_id").eq("id", id).maybeSingle()
      if (!p || p.etat === "source_annulee") continue
      const m = modele(p.modele_id, p.usage)
      for (const f of (prefs.formats[p.usage as keyof Preferences["formats"]] ?? []).filter(f => m?.formats.includes(f))) etats.push(await assurerExport(admin, id, f, deps))
    }
    const ko = etats.filter(e => e.statut === "echec")
    const statut = !etats.length || !ko.length ? "termine" : ko.length === etats.length ? "echec" : "partiel"
    await admin.from("studio_jobs").update({ statut, erreur: ko[0]?.erreur ?? null, maj_le: new Date().toISOString() }).eq("id", tacheId)
    if (projets.length) await preparerRecap(admin, tacheId, env, deps, false)
    return { statut, projets }
  } catch (e) {
    await admin.from("studio_jobs").update({ statut: "echec", erreur: court(e), maj_le: new Date().toISOString() }).eq("id", tacheId)
    return { statut: "echec", projets: [] }
  }
}

// ── 5. Le récapitulatif ──────────────────────────────────────────────────────

export type EtatEnvoi = { statut: "prepare" | "envoye" | "echec" | "remplace" | "aucun"; raison?: string }

export async function preparerRecap(admin: Base, tacheId: string, env: Env, deps: Dependances = {}, demande = false): Promise<EtatEnvoi> {
  const { data: t } = await admin.from("studio_jobs").select("id, user_id, page_id, revision, changements").eq("id", tacheId).maybeSingle()
  if (!t) return { statut: "aucun", raison: "tache_absente" }
  const { prefs } = await preferencesDe(admin, t.user_id)
  if (!prefs.destinataire) return { statut: "aucun", raison: "pas_de_destinataire" }

  const cles = ((t.changements ?? []) as Changement[]).map(c => c.cle)
  const { data: lignes } = await admin.from("studio_projets").select("id, usage, version, faits, etat, source_cle, identite").eq("user_id", t.user_id).in("source_cle", cles.length ? cles : ["-"])
  const projetsLus = (lignes ?? []).filter((p: any) => p.etat !== "source_annulee")
  const projets: ProjetDuRecap[] = []
  for (const p of projetsLus) {
    const { data: ex } = await admin.from("studio_exports").select("format, statut, fichier, chemin, octets").eq("projet_id", p.id).eq("version", p.version)
    projets.push({ id: p.id, usage: p.usage, version: p.version, faits: p.faits, etat: p.etat, formats: (ex ?? []).map((e: any) => ({ format: e.format, statut: e.statut, fichier: e.fichier })) })
  }
  const cle = `${t.page_id}:${t.revision}:${prefs.destinataire.toLowerCase()}`
  const { data: existant } = await admin.from("studio_envois").select("id, statut, tentatives").eq("cle", cle).maybeSingle()
  if (existant?.statut === "envoye") return { statut: "envoye" }
  const nom = (projetsLus[0]?.identite?.nom as string) ?? ""
  const { sujet, html } = recapHtml({ nom, projets, appUrl: env.appUrl, joints: false })
  let envoiId = existant?.id as string | undefined
  if (!envoiId) {
    const { data: cree } = await admin.from("studio_envois").insert({ user_id: t.user_id, page_id: t.page_id, revision: t.revision, destinataire: prefs.destinataire, cle, statut: "prepare", sujet, projets: projets.map(p => ({ id: p.id, version: p.version })) }).select("id").maybeSingle()
    if (!cree) return { statut: "prepare" } // inscrit entre-temps par un autre traitement
    envoiId = cree.id
  }

  // Une révision plus récente de la même page a déjà sa tâche : ce pack est remplacé.
  const { data: suivantes } = await admin.from("studio_jobs").select("revision, statut").eq("page_id", t.page_id).neq("statut", "ignore")
  if ((suivantes ?? []).some((j: any) => j.revision > t.revision)) {
    await admin.from("studio_envois").update({ statut: "remplace" }).eq("id", envoiId).neq("statut", "envoye")
    return { statut: "remplace" }
  }
  const d = decisionEnvoi(prefs, demande, env.envoi)
  if (!d.envoyer) return { statut: "prepare", raison: d.raison }
  if (!env.resendKey) return { statut: "prepare", raison: "envoi_desactive" }

  // Réclamation de l'envoi : un seul envoi à la fois.
  const { data: pris } = await admin.from("studio_envois").update({ statut: "envoi_en_cours", tentatives: (existant?.tentatives ?? 0) + 1 })
    .eq("id", envoiId).in("statut", ["prepare", "echec"]).select("id")
  if (!pris?.length) return { statut: "prepare", raison: "deja_en_cours" }

  // Pièces jointes : seulement les fichiers prêts, et sous la limite.
  const joints: { filename: string; content: Buffer }[] = []
  let total = 0
  for (const p of projetsLus) {
    const { data: ex } = await admin.from("studio_exports").select("fichier, chemin, octets, statut").eq("projet_id", p.id).eq("version", p.version).eq("statut", "pret")
    for (const e of ex ?? []) {
      if (!e.chemin || total + (e.octets ?? 0) > PIECES_JOINTES_MAX_OCTETS) continue
      const { data: blob } = await admin.storage.from(BUCKET).download(e.chemin)
      if (!blob) continue
      const octets = Buffer.from(await blob.arrayBuffer())
      total += octets.length
      joints.push({ filename: e.fichier, content: octets })
    }
  }
  const final = recapHtml({ nom, projets, appUrl: env.appUrl, joints: joints.length > 0 })
  try {
    const envoyer = deps.envoyer ?? ((pl, o) => envoyerParDefaut(env, pl, o))
    const r = await envoyer({ from: env.from, to: prefs.destinataire, subject: final.sujet, html: final.html, text: texteDeLEmail(final.html), attachments: joints }, { idempotencyKey: `studio-${cle}` })
    if (r.erreur) throw new Error(r.erreur)
    await admin.from("studio_envois").update({ statut: "envoye", fournisseur_id: r.id ?? null, envoye_le: new Date().toISOString(), erreur: null }).eq("id", envoiId)
    return { statut: "envoye" }
  } catch (e) {
    await admin.from("studio_envois").update({ statut: "echec", erreur: court(e) }).eq("id", envoiId)
    return { statut: "echec", raison: court(e) }
  }
}

// ── 5 bis. À la demande ──────────────────────────────────────────────────────

/**
 * Le gérant lance lui-même le Studio sur ce que sa page annonce maintenant
 * (mode « À la demande », ou fermeture déjà en ligne avant l'activation).
 * Le projet reçoit la clé stable de la fermeture : les publications suivantes
 * l'actualisent au lieu d'en créer un second.
 */
export async function preparerALaDemande(admin: Base, pageId: string, now: Date, env: Env, deps: Dependances = {}): Promise<{ projets: string[]; raison?: "page" | "aucune_fermeture" | "formule" }> {
  const o = await observerPublication(admin, pageId, "demande", now, env)
  if (o.statut === "ignore") return { projets: [], raison: o.raison === "formule" ? "formule" : "page" }
  if (o.statut === "tache" && o.tacheId && o.etat !== "ignore") await executerTache(admin, o.tacheId, now, env, deps, { confirmee: true })
  const { data: src } = await admin.from("studio_sources").select("revision, faits").eq("page_id", pageId).maybeSingle()
  const f = src?.faits?.fermeture
  if (!f?.cle) return { projets: [], raison: "aucune_fermeture" }
  const lu = await lirePage(admin, pageId)
  if (!lu) return { projets: [], raison: "page" }
  const { prefs } = await preferencesDe(admin, lu.page.user_id)
  const identite = identiteDuCompte(lu.page, lu.blocs, prefs)
  const ch: Changement = { usage: "fermeture", cle: f.cle, genre: "ajout", avant: null, apres: f, champs: [] }
  const id = await materialiser(admin, lu.page.user_id, pageId, ch, src.revision, identite, prefs, src.faits)
  if (!id) return { projets: [] }
  const { data: p } = await admin.from("studio_projets").select("usage, modele_id").eq("id", id).maybeSingle()
  const m = modele(p?.modele_id, "fermeture")
  for (const fmt of (prefs.formats.fermeture ?? []).filter(x => m?.formats.includes(x))) await assurerExport(admin, id, fmt, deps)
  return { projets: [id] }
}

// ── 6. Le filet ──────────────────────────────────────────────────────────────

/** Reprend les tâches restées en file, interrompues ou en échec récupérable. */
export async function reprendre(admin: Base, now: Date, env: Env, opts: { userId?: string; max?: number } = {}, deps: Dependances = {}): Promise<number> {
  let q = admin.from("studio_jobs").select("id, statut, tentatives, maj_le").in("statut", ["en_file", "en_cours", "partiel", "echec"])
  if (opts.userId) q = q.eq("user_id", opts.userId)
  const { data } = await q.order("maj_le", { ascending: true }).limit(opts.max ?? 10)
  let n = 0
  for (const t of data ?? []) {
    if ((t.tentatives ?? 0) >= TENTATIVES_MAX) continue
    if (t.statut === "en_cours" && now.getTime() - Date.parse(t.maj_le) < 600_000) continue
    if (t.statut === "en_file" && t.tentatives === 0 && now.getTime() - Date.parse(t.maj_le) < 60_000) continue // laissé à after()
    await executerTache(admin, t.id, now, env, deps)
    n++
  }
  return n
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
    return null
  }
}

export { FORMATS }
