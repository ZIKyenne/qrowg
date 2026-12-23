import "server-only"

// envoiDuRecap.ts — le récapitulatif par e-mail, côté serveur.
//
//   preparerRecap   (page, révision, destinataire) → un mail, une fois
//   recapsGroupes   les récapitulatifs retenus la veille → un seul mail
//
// Sorti de moteur.ts en v538. Idempotence : unique (page, révision,
// destinataire) + clé d'idempotence chez le fournisseur. Un seul mail
// automatique par jour civil du commerce : les suivants sont « regroupe », la
// tâche du matin les envoie en un message. Aucun mail ne part sans son lien de
// désabonnement (desabonnement.ts). Rien ne part sans `STUDIO_ENVOI=1`.

import { canStudio } from "@/lib/plans"
import { dateChezLeCommerce } from "@/lib/heureDuCommerce"
import { texteDeLEmail } from "@/lib/emailLayout"
import { isoDuJour, type FaitsPublies } from "./faits"
import type { Changement } from "./changements"
import { decisionEnvoi } from "./preferences"
import { recapHtml, PIECES_JOINTES_MAX_OCTETS, type ProjetDuRecap } from "./recap"
import { lienDeDesabonnement, lienUnClic } from "./desabonnement"
import { FORMAT_IDS } from "./scene"
import { BUCKET, cleDansLaPage, court, envoyerParDefaut, planDe, preferencesDe, signaler, type Dependances, type Env } from "./moteur"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Base = any

export type EtatEnvoi = { statut: "prepare" | "envoye" | "echec" | "remplace" | "aucun"; raison?: string }

const COLONNES_DU_RECAP = "id, usage, version, faits, etat, source_cle, identite, a_confirmer, alcool, relu_version"
// Pendant le pilote, une annonce liée à l'alcool non relue ne part pas en pièce jointe.
const enAttenteDeRelecture = (p: any) => !!p.alcool && p.relu_version !== p.version

async function projetsDuRecap(admin: Base, lignes: any[]): Promise<ProjetDuRecap[]> {
  const projets: ProjetDuRecap[] = []
  for (const p of lignes) {
    const { data: ex } = await admin.from("studio_exports").select("format, statut, fichier, chemin, octets").eq("projet_id", p.id).eq("version", p.version)
    const { data: rappel } = await admin.from("studio_supports").select("statut, echeance").eq("projet_id", p.id).eq("support", "rappel").maybeSingle()
    projets.push({
      id: p.id, usage: p.usage, version: p.version, faits: p.faits, etat: p.etat,
      // Les papiers tirés à la demande (A5, A3, chevalet) ne sont pas des formats du récapitulatif.
      formats: (ex ?? []).filter((e: any) => FORMAT_IDS.includes(e.format)).map((e: any) => ({ format: e.format, statut: e.statut, fichier: e.fichier })),
      enAttenteDeRelecture: enAttenteDeRelecture(p), aConfirmer: p.a_confirmer ?? [],
      rappelLe: rappel?.statut === "a_faire" ? rappel.echeance ?? null : null,
    })
  }
  return projets
}

/** Pièces jointes : seulement les fichiers prêts, et sous la limite. */
async function piecesJointes(admin: Base, lignes: any[]): Promise<{ filename: string; content: Buffer }[]> {
  const joints: { filename: string; content: Buffer }[] = []
  let total = 0
  for (const p of lignes.filter((x: any) => !enAttenteDeRelecture(x))) {
    const { data: ex } = await admin.from("studio_exports").select("fichier, chemin, octets, statut, format").eq("projet_id", p.id).eq("version", p.version).eq("statut", "pret")
    for (const e of ex ?? []) {
      if (!e.chemin || !FORMAT_IDS.includes(e.format) || total + (e.octets ?? 0) > PIECES_JOINTES_MAX_OCTETS) continue
      const { data: blob } = await admin.storage.from(BUCKET).download(e.chemin)
      if (!blob) continue
      const octets = Buffer.from(await blob.arrayBuffer())
      total += octets.length
      joints.push({ filename: e.fichier, content: octets })
    }
  }
  return joints
}

/** Le jour civil d'un instant chez le commerce de cette page (fuseau de sa photo). */
async function jourCivilPour(admin: Base, pageId: string | null): Promise<(d: Date) => string> {
  const { data } = pageId ? await admin.from("studio_sources").select("faits").eq("page_id", pageId).maybeSingle() : { data: null }
  const fuseau = (data?.faits as FaitsPublies | null)?.fuseau ?? "Europe/Paris"
  return d => isoDuJour(dateChezLeCommerce(d, fuseau))
}

/** Les en-têtes « un clic » des messageries (RFC 8058) et le lien visible ; null sans secret serveur. */
function desabonnementDe(env: Env, compte: string, adresse: string): { lien: string; enTetes: Record<string, string> } | null {
  const lien = lienDeDesabonnement(env.appUrl, compte, adresse, env.secret)
  const unClic = lienUnClic(env.appUrl, compte, adresse, env.secret)
  if (!lien || !unClic) return null
  return { lien, enTetes: { "List-Unsubscribe": `<${unClic}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } }
}

export async function preparerRecap(admin: Base, tacheId: string, env: Env, deps: Dependances = {}, demande = false, now: Date = new Date()): Promise<EtatEnvoi> {
  const { data: t } = await admin.from("studio_jobs").select("id, user_id, page_id, revision, changements").eq("id", tacheId).maybeSingle()
  if (!t) return { statut: "aucun", raison: "tache_absente" }
  const { prefs } = await preferencesDe(admin, t.user_id)
  if (!prefs.destinataire) return { statut: "aucun", raison: "pas_de_destinataire" }

  const cles = ((t.changements ?? []) as Changement[]).map(c => cleDansLaPage(t.page_id, c.cle))
  const { data: lignes } = await admin.from("studio_projets").select(COLONNES_DU_RECAP).eq("user_id", t.user_id).in("source_cle", cles.length ? cles : ["-"])
  const projetsLus = (lignes ?? []).filter((p: any) => p.etat !== "source_annulee" && p.etat !== "ecarte")
  const projets = await projetsDuRecap(admin, projetsLus)
  const cle = `${t.page_id}:${t.revision}:${prefs.destinataire.toLowerCase()}`
  const { data: existant } = await admin.from("studio_envois").select("id, statut, tentatives, cree_le, envoye_le").eq("cle", cle).maybeSingle()
  if (existant?.statut === "envoye") return { statut: "envoye" }
  const nom = (projetsLus[0]?.identite?.nom as string) ?? ""
  const { sujet, html } = recapHtml({ nom, projets, appUrl: env.appUrl, joints: false })
  let envoiId = existant?.id as string | undefined
  if (!envoiId) {
    const { data: cree } = await admin.from("studio_envois").insert({ user_id: t.user_id, page_id: t.page_id, revision: t.revision, destinataire: prefs.destinataire, cle, statut: "prepare", sujet, projets: projets.map(p => ({ id: p.id, version: p.version })) }).select("id").maybeSingle()
    if (!cree) return { statut: "prepare" } // inscrit entre-temps par un autre traitement
    envoiId = cree.id
  }

  // Ce pack est remplacé quand des révisions plus récentes, qui seront
  // préparées (pas une simple proposition, pas un échec), couvrent TOUTES ses
  // créations : leur récapitulatif dira la même chose, en plus à jour.
  const { data: suivantes } = await admin.from("studio_jobs").select("revision, statut, changements").eq("page_id", t.page_id).neq("statut", "ignore")
  const couvertes = new Set<string>()
  for (const j of suivantes ?? []) {
    if (j.revision <= t.revision || j.statut === "a_confirmer" || j.statut === "echec") continue
    for (const c of (j.changements ?? []) as Changement[]) if (c.declenche !== "proposer") couvertes.add(cleDansLaPage(t.page_id, c.cle))
  }
  if (cles.length && cles.every(k => couvertes.has(k))) {
    await admin.from("studio_envois").update({ statut: "remplace" }).eq("id", envoiId).neq("statut", "envoye")
    return { statut: "remplace" }
  }
  const d = decisionEnvoi(prefs, demande, env.envoi)
  if (!d.envoyer) return { statut: "prepare", raison: d.raison }
  if (!env.resendKey) return { statut: "prepare", raison: "envoi_desactive" }
  // Un message qu'on ne peut pas arrêter ne part pas : ni tout seul, ni à la main.
  const arret = desabonnementDe(env, t.user_id, prefs.destinataire)
  if (!arret) return { statut: "prepare", raison: "sans_desabonnement" }

  // Regroupement (v538) : UN mail automatique par jour civil du commerce. Si
  // un récapitulatif est déjà parti aujourd'hui, celui-ci attend le message
  // groupé du lendemain matin (`recapsGroupes`). L'envoi demandé par le gérant
  // (« Envoyer maintenant ») n'attend pas. Le message groupé du matin ne compte
  // pas pour « l'e-mail du jour » (il porte des créations de la veille : créé un
  // jour, parti un autre) — sinon qui publie deux fois par jour recevrait tout
  // avec un jour de retard, indéfiniment.
  if (!demande) {
    const jour = await jourCivilPour(admin, t.page_id)
    const { data: partis } = await admin.from("studio_envois").select("id, envoye_le, cree_le").eq("user_id", t.user_id).eq("statut", "envoye").gte("envoye_le", new Date(now.getTime() - 36 * 3600_000).toISOString())
    if ((partis ?? []).some((x: any) => x.id !== envoiId && x.envoye_le && x.cree_le && jour(new Date(x.envoye_le)) === jour(now) && jour(new Date(x.cree_le)) === jour(now))) {
      await admin.from("studio_envois").update({ statut: "regroupe" }).eq("id", envoiId).in("statut", ["prepare", "echec"])
      return { statut: "prepare", raison: "regroupe" }
    }
  }

  // Réclamation de l'envoi : un seul envoi à la fois. Un envoi resté « en
  // cours » (instance arrêtée en plein envoi) se débloque sur demande du
  // gérant, 10 minutes après le DÉBUT de l'envoi (`envoye_le` le note pendant
  // l'envoi — K1 : mesuré depuis la création de la ligne, un envoi commencé à
  // l'instant pouvait être repris) ; sinon par la tâche du matin, après une
  // heure (`recapsGroupes`). La reprise ne se réclame qu'une fois : deux
  // touchers simultanés lisent le même nombre de tentatives, un seul l'écrit.
  const debut = Date.parse(existant?.envoye_le ?? existant?.cree_le ?? "")
  const bloque = demande && existant?.statut === "envoi_en_cours" && now.getTime() - debut > REPRISE_A_LA_DEMANDE
  let prise = admin.from("studio_envois").update({ statut: "envoi_en_cours", tentatives: (existant?.tentatives ?? 0) + 1, envoye_le: now.toISOString() })
    .eq("id", envoiId).in("statut", bloque ? ["prepare", "echec", "regroupe", "envoi_en_cours"] : ["prepare", "echec", "regroupe"])
  if (bloque) prise = prise.eq("tentatives", existant?.tentatives ?? 0)
  const { data: pris } = await prise.select("id")
  if (!pris?.length) return { statut: "prepare", raison: "deja_en_cours" }

  const joints = await piecesJointes(admin, projetsLus)
  const final = recapHtml({ nom, projets, appUrl: env.appUrl, joints: joints.length > 0, desabonnement: arret.lien })
  try {
    const envoyer = deps.envoyer ?? ((pl, o) => envoyerParDefaut(env, pl, o))
    const r = await envoyer({ from: env.from, to: prefs.destinataire, subject: final.sujet, html: final.html, text: texteDeLEmail(final.html), attachments: joints, headers: arret.enTetes }, { idempotencyKey: `studio-${cle}` })
    if (r.erreur) throw new Error(r.erreur)
    await admin.from("studio_envois").update({ statut: "envoye", fournisseur_id: r.id ?? null, envoye_le: now.toISOString(), erreur: null }).eq("id", envoiId)
    return { statut: "envoye" }
  } catch (e) {
    await admin.from("studio_envois").update({ statut: "echec", erreur: court(e), envoye_le: null }).eq("id", envoiId)
    return { statut: "echec", raison: court(e) }
  }
}

// ── 5 ter. Le récapitulatif groupé ───────────────────────────────────────────

/** Au-delà, un message groupé qui ne part pas cesse d'être retenté tout seul. */
export const TENTATIVES_DU_GROUPE = 3
/** K1 : un envoi « en cours » depuis plus longtemps a été coupé (instance arrêtée) — repris par la tâche du matin. */
export const ENVOI_COUPE_APRES = 3600_000
/** Le gérant peut relancer lui-même un envoi « en cours » depuis plus longtemps. */
export const REPRISE_A_LA_DEMANDE = 600_000

/**
 * Tâche du matin : les récapitulatifs retenus les jours précédents (« regroupe »)
 * partent en UN message par compte, chaque création dans sa dernière version.
 * Ceux du jour même attendent demain. Si l'envoi n'est plus permis (réglage
 * coupé, adresse changée ou retirée, formule, serveur), ils redeviennent
 * « prepare » : visibles dans le Studio, jamais envoyés en retard par surprise.
 */
export async function recapsGroupes(admin: Base, now: Date, env: Env, opts: { max?: number } = {}, deps: Dependances = {}): Promise<{ envoyes: number; remis: number }> {
  const bilan = { envoyes: 0, remis: 0 }
  // K1 : un envoi coupé en route (instance arrêtée pendant l'appel au fournisseur) restait « en cours » pour
  // toujours — rien ne relit ce statut. Passé une heure, il rejoint le message groupé, trois fois au plus.
  // Si le premier était parti malgré tout, le gérant reçoit deux fois la même nouvelle : mieux que jamais.
  const { data: coupes } = await admin.from("studio_envois").select("id, tentatives").eq("statut", "envoi_en_cours").lt("envoye_le", new Date(now.getTime() - ENVOI_COUPE_APRES).toISOString()).limit(200)
  for (const l of coupes ?? []) {
    const n = (l.tentatives ?? 0) + 1
    await admin.from("studio_envois").update({ statut: n > TENTATIVES_DU_GROUPE ? "echec" : "regroupe", tentatives: n, envoye_le: null, erreur: "envoi interrompu" }).eq("id", l.id).eq("statut", "envoi_en_cours")
  }
  const { data } = await admin.from("studio_envois").select("id, user_id, page_id, destinataire, projets, tentatives, cree_le").eq("statut", "regroupe").order("cree_le", { ascending: false }).limit(200)
  const parCompte = new Map<string, any[]>()
  for (const l of data ?? []) parCompte.set(l.user_id, [...(parCompte.get(l.user_id) ?? []), l])
  const remettre = async (ids: string[]) => {
    if (!ids.length) return
    await admin.from("studio_envois").update({ statut: "prepare" }).in("id", ids).eq("statut", "regroupe")
    bilan.remis += ids.length
  }
  for (const [compte, lignes] of [...parCompte].slice(0, opts.max ?? 10)) {
    try {
      const { prefs } = await preferencesDe(admin, compte)
      const arret = prefs.destinataire ? desabonnementDe(env, compte, prefs.destinataire) : null
      const permis = decisionEnvoi(prefs, false, env.envoi).envoyer && !!env.resendKey && !!arret && canStudio(await planDe(admin, compte))
      const pourElle = permis ? lignes.filter(l => String(l.destinataire).toLowerCase() === prefs.destinataire.toLowerCase()) : []
      await remettre(lignes.filter(l => !pourElle.includes(l)).map(l => l.id))
      if (!pourElle.length || !arret) continue
      const jour = await jourCivilPour(admin, pourElle[0].page_id)
      const dus = pourElle.filter(l => jour(new Date(l.cree_le)) < jour(now))
      if (!dus.length) continue
      const { data: pris } = await admin.from("studio_envois").update({ statut: "envoi_en_cours", envoye_le: now.toISOString() }).in("id", dus.map(l => l.id)).eq("statut", "regroupe").select("id")
      const ids = (pris ?? []).map((x: any) => x.id as string)
      if (!ids.length) continue
      const retenus = dus.filter(l => ids.includes(l.id))
      const idsDesProjets = [...new Set(retenus.flatMap(l => ((l.projets ?? []) as { id: string }[]).map(p => p.id)))]
      const { data: lus } = await admin.from("studio_projets").select(COLONNES_DU_RECAP).eq("user_id", compte).in("id", idsDesProjets.length ? idsDesProjets : ["-"])
      const projetsLus = (lus ?? []).filter((p: any) => p.etat !== "source_annulee" && p.etat !== "ecarte")
      if (!projetsLus.length) { await admin.from("studio_envois").update({ statut: "remplace" }).in("id", ids); continue }
      const projets = await projetsDuRecap(admin, projetsLus)
      const joints = await piecesJointes(admin, projetsLus)
      const nom = (projetsLus[0]?.identite?.nom as string) ?? ""
      const m = recapHtml({ nom, projets, appUrl: env.appUrl, joints: joints.length > 0, groupe: true, desabonnement: arret.lien })
      try {
        const envoyer = deps.envoyer ?? ((pl, o) => envoyerParDefaut(env, pl, o))
        const r = await envoyer({ from: env.from, to: prefs.destinataire, subject: m.sujet, html: m.html, text: texteDeLEmail(m.html), attachments: joints, headers: arret.enTetes }, { idempotencyKey: `studio-groupe-${compte}-${jour(now)}` })
        if (r.erreur) throw new Error(r.erreur)
        await admin.from("studio_envois").update({ statut: "envoye", fournisseur_id: r.id ?? null, envoye_le: now.toISOString(), erreur: null }).in("id", ids)
        bilan.envoyes++
      } catch (e) {
        // Retenté demain matin, trois fois au plus ; ensuite « en échec », à relancer depuis le Studio.
        for (const l of retenus) {
          const n = (l.tentatives ?? 0) + 1
          await admin.from("studio_envois").update({ statut: n >= TENTATIVES_DU_GROUPE ? "echec" : "regroupe", tentatives: n, erreur: court(e), envoye_le: null }).eq("id", l.id)
        }
        await signaler(admin, "récapitulatif groupé", e)
      }
    } catch (e) {
      await signaler(admin, "récapitulatif groupé", e)
    }
  }
  return bilan
}
