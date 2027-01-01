import "server-only"

// publication.ts — publier une annonce sur Instagram, sur un geste du gérant (v543).
//
// Cadrage : docs/STUDIO-CADRAGE-PUBLICATION-DIRECTE.md. ÉTEINT par défaut :
// sans `STUDIO_PUBLICATION=1`, l'identifiant et le secret de l'application
// Meta, et le secret du Studio, rien de ce fichier ne fait quoi que ce soit.
//
// Ce qui est tenu ici :
//   · RIEN ne part tout seul. Une seule entrée, `publier`, appelée par un clic
//     confirmé. Aucun cron, aucune tâche ne l'appelle.
//   · JAMAIS DEUX FOIS. Une ligne par (création, version, support, écran,
//     réseau), inscrite AVANT tout appel : un double clic retrouve la ligne.
//     Une publication interrompue se VÉRIFIE avant de se rejouer — si
//     Instagram dit que le conteneur est déjà publié, on enregistre, on ne
//     republie pas.
//   · Les mêmes verrous que « C'est publié » (`publicationPossible`) : date à
//     confirmer, conflit, alcool non relu, photo sans attestation → refus.
//   · La formule Établissement seulement : un fichier d'essai (filigrane) ne
//     sort jamais vers un réseau.
//   · Le jeton est un moyen d'accès : chiffré en base (jeton.ts), déchiffré
//     ici, jamais rendu, jamais dans une erreur.
//   · L'image vit dans un stockage PRIVÉ : elle est copiée en JPEG, donnée à
//     Instagram par une adresse signée de dix minutes, puis retirée.

import { createHmac } from "node:crypto"
import { canStudio } from "@/lib/plans"
import { secretsEgaux } from "@/lib/secretQuiSeCompare"
import { fetchBorne } from "@/lib/appelQuiNAttendPas"
import { BUCKET, court, planDe, signaler } from "./moteur"
import { modele, ecransDu } from "./modeles"
import { publicationPossible, supportsAttendus, type Projet } from "./projets"
import { legendeFinale } from "./legendePerso"
import { fichierDEssai } from "./filigrane"
import { chiffrerLeJeton, dechiffrerLeJeton } from "./jeton"
import { jpegDuPng } from "./jpeg"
import { evenement, noterEvenement } from "./mesures"
import { adresseDeConnexion, creerLeConteneur, etatDuConteneur, jetonDepuisLeCode, prolongerLeJeton, publierLeConteneur, SUPPORTS_INSTAGRAM, STORIES_INSTAGRAM as STORIES, type Appel } from "./instagram"

type Base = any

export type EnvPublication = { drapeau?: string; appId?: string; appSecret?: string; secret?: string; appUrl: string }
export const envDeLaPublication = (): EnvPublication => ({
  drapeau: process.env.STUDIO_PUBLICATION,
  appId: process.env.INSTAGRAM_APP_ID,
  appSecret: process.env.INSTAGRAM_APP_SECRET,
  secret: process.env.STUDIO_SECRET,
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "https://qrowg.com",
})
/** Tout doit être là : le drapeau seul, sans application ni secret, n'ouvre rien. */
export const publicationOuverte = (env: EnvPublication): boolean => env.drapeau === "1" && !!env.appId && !!env.appSecret && !!env.secret

export { SUPPORTS_INSTAGRAM }

export type Dependances = {
  appeler?: Appel
  /** Attendre entre deux lectures de l'état du conteneur (le banc n'attend pas). */
  attendre?: (ms: number) => Promise<void>
  versJpeg?: (png: Buffer) => Buffer
  /** L'horloge du budget de temps (K4) ; le banc la fait avancer. */
  horloge?: () => number
}
const appelParDefaut: Appel = (url, init) => fetchBorne(url, { method: init?.method ?? "GET", body: init?.body, redirect: "error" }, 15_000)
const attendreParDefaut = (ms: number) => new Promise<void>(ok => setTimeout(ok, ms))

// ── La connexion du compte ───────────────────────────────────────────────────

export const retourDeConnexion = (env: EnvPublication) => `${env.appUrl.replace(/\/+$/, "")}/api/studio/instagram/retour`
const DUREE_DE_L_ETAT_MS = 10 * 60_000
const marque = (compte: string, par: string, x: number, secret: string) => createHmac("sha256", secret).update(`studio-instagram:${compte}:${par}:${x}`).digest("base64url")

/** L'adresse où envoyer le gérant, avec la preuve signée (dix minutes) de qui demande et pour quel compte. */
export function departDeConnexion(env: EnvPublication, compte: string, par: string, maintenant: Date): string | null {
  if (!publicationOuverte(env)) return null
  const x = maintenant.getTime() + DUREE_DE_L_ETAT_MS
  return adresseDeConnexion(env.appId!, retourDeConnexion(env), `${compte}.${x}.${marque(compte, par, x, env.secret!)}`)
}

/** L'état du retour est-il le nôtre, pour CETTE personne, encore valable ? Rend le compte visé. */
export function compteDeLEtat(etat: string | null, par: string, maintenant: Date, secret: string | undefined): string | null {
  if (!secret || !etat) return null
  const [compte, x, m] = etat.split(".")
  const echeance = Number(x)
  if (!compte || !m || !Number.isFinite(echeance) || echeance < maintenant.getTime() || echeance > maintenant.getTime() + DUREE_DE_L_ETAT_MS) return null
  return secretsEgaux(m, marque(compte, par, echeance, secret)) ? compte : null
}

export type CompteRelie = { nom: string; expireLe: string; expire: boolean }
/** Ce que l'écran a le droit de savoir du compte relié : son nom, son échéance. Jamais le jeton. */
export async function compteRelie(admin: Base, compte: string, maintenant: Date): Promise<CompteRelie | null> {
  const { data } = await admin.from("studio_comptes_sociaux").select("nom, expire_le").eq("user_id", compte).eq("reseau", "instagram").maybeSingle()
  if (!data) return null
  return { nom: data.nom ?? "", expireLe: data.expire_le, expire: Date.parse(data.expire_le) <= maintenant.getTime() }
}

export async function relierLeCompte(admin: Base, compte: string, code: string, env: EnvPublication, deps: Dependances = {}, maintenant = new Date()): Promise<{ ok: true; nom: string } | { ok: false; phrase: string }> {
  if (!publicationOuverte(env)) return { ok: false, phrase: "La publication directe n'est pas ouverte." }
  if (!canStudio(await planDe(admin, compte))) return { ok: false, phrase: "La publication directe fait partie de la formule Établissement." }
  const r = await jetonDepuisLeCode(deps.appeler ?? appelParDefaut, { appId: env.appId!, appSecret: env.appSecret!, retour: retourDeConnexion(env), code }, maintenant)
  if (!r.ok) return { ok: false, phrase: r.phrase }
  const jeton = chiffrerLeJeton(r.jeton, compte, env.secret!)
  if (!jeton) return { ok: false, phrase: "Le compte n'a pas pu être enregistré." }
  const ligne = { user_id: compte, reseau: "instagram", compte_id: r.compteId, nom: r.nom, jeton, expire_le: r.expireLe, connecte_le: maintenant.toISOString(), maj_le: maintenant.toISOString() }
  const { error } = await admin.from("studio_comptes_sociaux").upsert(ligne, { onConflict: "user_id,reseau" })
  if (error) return { ok: false, phrase: "Le compte n'a pas pu être enregistré." }
  return { ok: true, nom: r.nom }
}

/** Le gérant retire l'accès : le jeton est effacé de la base. (L'autorisation se retire aussi depuis Instagram.) */
export async function delierLeCompte(admin: Base, compte: string): Promise<boolean> {
  const { error } = await admin.from("studio_comptes_sociaux").delete().eq("user_id", compte).eq("reseau", "instagram")
  return !error
}

/** Les jetons qui expirent dans moins de quinze jours reçoivent soixante jours de plus (cron du Studio). */
export const PROLONGER_AVANT_JOURS = 15
export async function prolongerLesJetons(admin: Base, maintenant: Date, env: EnvPublication, deps: Dependances = {}, opts: { max?: number } = {}): Promise<{ prolonges: number; perdus: number }> {
  if (!publicationOuverte(env)) return { prolonges: 0, perdus: 0 }
  const borne = new Date(maintenant.getTime() + PROLONGER_AVANT_JOURS * 86_400_000).toISOString()
  // Un jeton de moins de 24 h ne se prolonge pas (règle d'Instagram) ; un jeton expiré non plus : il faut relier de nouveau.
  const { data } = await admin.from("studio_comptes_sociaux").select("user_id, jeton, expire_le, maj_le").eq("reseau", "instagram").lt("expire_le", borne).gt("expire_le", maintenant.toISOString()).order("expire_le", { ascending: true }).limit(opts.max ?? 20)
  let prolonges = 0, perdus = 0
  for (const l of data ?? []) {
    if (maintenant.getTime() - Date.parse(l.maj_le) < 86_400_000) continue
    const clair = dechiffrerLeJeton(l.jeton, l.user_id, env.secret!)
    if (!clair) { perdus++; continue }
    const r = await prolongerLeJeton(deps.appeler ?? appelParDefaut, clair, maintenant)
    if (!r.ok) { if (r.raison === "jeton") { perdus++; await jetonPerdu(admin, l.user_id, maintenant) } continue }
    const jeton = chiffrerLeJeton(r.jeton, l.user_id, env.secret!)
    if (!jeton) continue
    const { error } = await admin.from("studio_comptes_sociaux").update({ jeton, expire_le: r.expireLe, maj_le: maintenant.toISOString() }).eq("user_id", l.user_id).eq("reseau", "instagram").eq("maj_le", l.maj_le)
    if (!error) prolonges++
  }
  return { prolonges, perdus }
}

// ── La publication ───────────────────────────────────────────────────────────

/**
 * K4 : Instagram ne reconnaît plus le jeton (retiré depuis Instagram, mot de passe changé…). Le compte est
 * noté expiré dès maintenant : les réglages disent « Relier de nouveau » et l'éditeur cesse de proposer la
 * publication, au lieu d'attendre la date d'expiration prévue.
 */
async function jetonPerdu(admin: Base, compte: string, maintenant: Date): Promise<void> {
  const quand = maintenant.toISOString()
  await admin.from("studio_comptes_sociaux").update({ expire_le: quand, maj_le: quand }).eq("user_id", compte).eq("reseau", "instagram").gt("expire_le", quand)
}

/** K4 : une publication s'arrête avant ce délai (l'action vit 60 s au plus) ; le reste se reprend au toucher suivant. */
export const BUDGET_MS = 45_000
/** Le plus long appel à Instagram (délai de `appelParDefaut`) : on n'en lance pas un qu'on ne pourrait pas finir. */
const APPEL_MS = 15_000

export type Resultat =
  | { statut: "publie" }
  /** Cette version de ce support est déjà sur Instagram : rien n'a été renvoyé. */
  | { statut: "deja" }
  /** Une publication est en route (autre onglet, double clic) : rien n'a été renvoyé. */
  | { statut: "en_cours" }
  | { statut: "refus"; phrase: string }

const refus = (phrase: string): Resultat => ({ statut: "refus", phrase })
export const ESSAIS_D_ATTENTE = 8
const PAUSE_MS = 1500
/** Une publication « en cours » depuis moins de trois minutes appartient à un autre traitement. */
const EN_COURS_MS = 180_000

export async function publier(admin: Base, a: { projetId: string; support: string; ecran?: number; par: string; versionVue?: number }, env: EnvPublication, deps: Dependances = {}, maintenant = new Date()): Promise<Resultat> {
  if (!publicationOuverte(env)) return refus("La publication directe n'est pas ouverte.")
  const ecran = a.ecran ?? 1
  const format = SUPPORTS_INSTAGRAM[a.support]
  if (!format) return refus("Ce visuel ne se publie pas sur Instagram.")
  const { data: p } = await admin.from("studio_projets").select("*").eq("id", a.projetId).maybeSingle()
  if (!p) return refus("Cette annonce est introuvable.")
  if (!canStudio(await planDe(admin, p.user_id))) return refus("La publication directe fait partie de la formule Établissement.")
  const m = modele(p.modele_id, p.usage)
  if (!m || !m.formats.includes(format) || !supportsAttendus(m.formats).includes(a.support)) return refus("Ce visuel n'existe pas pour cette annonce.")
  if (!Number.isInteger(ecran) || ecran < 1 || ecran > ecransDu(m, format, p.faits)) return refus("Cet écran n'existe pas pour cette version.")
  // Le gérant confirme ce qu'il a SOUS LES YEUX : si la création a changé depuis, on ne publie pas autre chose.
  if (a.versionVue !== undefined && a.versionVue !== p.version) return refus("L'annonce a changé depuis que vous l'avez ouverte. Rouvrez l'annonce et vérifiez-la avant de publier.")
  const possible = publicationPossible(p as Projet)
  if (!possible.ok) return refus(possible.phrase.replace(" avant de la déclarer publiée", " avant de la publier"))

  const { data: ex } = await admin.from("studio_exports").select("chemin, fichier, statut").eq("projet_id", p.id).eq("version", p.version).eq("format", format).eq("ecran", ecran).maybeSingle()
  if (ex?.statut !== "pret" || !ex.chemin || fichierDEssai(ex.chemin)) return refus("Le fichier de cette version n'est pas prêt. Préparez-le, puis publiez.")

  const { data: cpt } = await admin.from("studio_comptes_sociaux").select("compte_id, jeton, expire_le").eq("user_id", p.user_id).eq("reseau", "instagram").maybeSingle()
  if (!cpt) return refus("Aucun compte Instagram n'est relié. Reliez-le dans les réglages du Studio.")
  const jeton = dechiffrerLeJeton(cpt.jeton, p.user_id, env.secret!)
  if (!jeton || Date.parse(cpt.expire_le) <= maintenant.getTime()) return refus("La connexion à Instagram a expiré. Reliez de nouveau le compte dans les réglages du Studio.")

  // ── La réclamation : une seule publication par (création, version, support, écran) ──
  const cle = { projet_id: p.id, version: p.version, support: a.support, ecran, reseau: "instagram" }
  const filtre = (q: any) => q.eq("projet_id", p.id).eq("version", p.version).eq("support", a.support).eq("ecran", ecran).eq("reseau", "instagram")
  const { data: deja } = await filtre(admin.from("studio_publications").select("id, statut, conteneur_id, tentatives, maj_le")).maybeSingle()
  if (deja?.statut === "publie") return { statut: "deja" }
  if (deja?.statut === "en_cours" && maintenant.getTime() - Date.parse(deja.maj_le) < EN_COURS_MS) return { statut: "en_cours" }
  let id: string
  if (deja) {
    const { data: pris } = await admin.from("studio_publications").update({ statut: "en_cours", tentatives: (deja.tentatives ?? 1) + 1, erreur: null, par: a.par, maj_le: maintenant.toISOString() }).eq("id", deja.id).eq("statut", deja.statut).eq("maj_le", deja.maj_le).select("id")
    if (!pris?.length) return { statut: "en_cours" }
    id = deja.id
  } else {
    const { data: cree, error } = await admin.from("studio_publications").insert({ ...cle, user_id: p.user_id, statut: "en_cours", par: a.par, cree_le: maintenant.toISOString(), maj_le: maintenant.toISOString() }).select("id").maybeSingle()
    if (error || !cree) return { statut: "en_cours" } // inscrite entre-temps par un autre clic
    id = cree.id
  }

  const appeler = deps.appeler ?? appelParDefaut
  const horloge = deps.horloge ?? Date.now
  const fin = horloge() + BUDGET_MS
  const reste = () => fin - horloge()
  const echec = async (phrase: string, aSignaler = true, detail?: string): Promise<Resultat> => {
    await admin.from("studio_publications").update({ statut: "echec", erreur: court(detail ? `${phrase} [${detail}]` : phrase), maj_le: new Date().toISOString() }).eq("id", id)
    if (aSignaler) await signaler(admin, "publication Instagram", detail ? `${phrase} — ${detail}` : phrase)
    return refus(phrase)
  }
  /** Un refus d'Instagram : un jeton perdu marque le compte (K4), le reste part au suivi avec le message d'origine. */
  const refusInstagram = async (e: { raison: string; phrase: string; detail?: string }): Promise<Resultat> => {
    if (e.raison === "jeton") await jetonPerdu(admin, p.user_id, maintenant)
    return echec(e.phrase, e.raison !== "jeton", e.detail)
  }
  /** K4 : la copie reste tant qu'Instagram peut encore la télécharger (conteneur en préparation, repris au toucher suivant). */
  let garderLaCopie = false
  const tropLong = async (): Promise<Resultat> => {
    garderLaCopie = true
    return echec("Instagram met du temps à préparer l'image. Réessayez dans une minute : rien n'a été publié.", false)
  }
  const reussite = async (mediaId: string | null): Promise<Resultat> => {
    const quand = new Date().toISOString()
    await admin.from("studio_publications").update({ statut: "publie", media_id: mediaId, erreur: null, maj_le: quand }).eq("id", id)
    await noterLeSupport(admin, p, a.support, a.par, quand)
    await noterEvenement(admin, evenement("publication_declaree", `directe:${p.id}:${a.support}:${ecran}:${p.version}`, p.user_id, { projet_id: p.id, usage: p.usage, format: a.support, origine: "directe" }))
    return { statut: "publie" }
  }

  const copie = cheminDeLaCopie({ user_id: p.user_id, projet_id: p.id, version: p.version, support: a.support, ecran })
  try {
    // Une tentative précédente avait créé un conteneur : on regarde ce qu'il est devenu AVANT d'en créer un autre.
    let conteneurId: string | null = null
    if (deja?.conteneur_id) {
      const e = await etatDuConteneur(appeler, deja.conteneur_id, jeton)
      if (e.ok && e.etat === "publie") return await reussite(null)
      if (e.ok && (e.etat === "pret" || e.etat === "en_cours")) conteneurId = deja.conteneur_id
      if (!e.ok && e.raison !== "refus") return await refusInstagram(e)
    }
    if (!conteneurId) {
      const { data: blob, error: lecture } = await admin.storage.from(BUCKET).download(ex.chemin)
      if (lecture || !blob) return await echec("Le fichier n'a pas pu être lu. Préparez-le de nouveau, puis publiez.")
      const jpeg = (deps.versJpeg ?? jpegDuPng)(Buffer.from(await blob.arrayBuffer()))
      const { error: depot } = await admin.storage.from(BUCKET).upload(copie, jpeg, { contentType: "image/jpeg", upsert: true })
      if (depot) return await echec("L'image n'a pas pu être préparée pour Instagram. Réessayez.")
      const { data: signe, error: signature } = await admin.storage.from(BUCKET).createSignedUrl(copie, 600)
      if (signature || !signe?.signedUrl) return await echec("L'image n'a pas pu être préparée pour Instagram. Réessayez.")
      const story = STORIES.has(a.support)
      const c = await creerLeConteneur(appeler, { compteId: cpt.compte_id, jeton, image: signe.signedUrl, story, legende: story ? undefined : legendeFinale(p.usage, p.faits ?? {}, p.a_confirmer ?? []).texte })
      if (!c.ok) return await refusInstagram(c)
      conteneurId = c.conteneurId
      await admin.from("studio_publications").update({ conteneur_id: conteneurId, maj_le: new Date().toISOString() }).eq("id", id)
    }
    // Instagram télécharge l'image : on attend qu'il la dise prête.
    let pret = false
    for (let i = 0; i < ESSAIS_D_ATTENTE && !pret; i++) {
      if (reste() < APPEL_MS) return await tropLong()
      const e = await etatDuConteneur(appeler, conteneurId, jeton)
      if (!e.ok) return await refusInstagram(e)
      if (e.etat === "publie") return await reussite(null)
      if (e.etat === "erreur") return await echec("Instagram n'a pas accepté l'image.")
      if (e.etat === "pret") pret = true
      else await (deps.attendre ?? attendreParDefaut)(PAUSE_MS)
    }
    // Publier, puis peut-être vérifier : deux appels. Sans le temps de les finir, on s'arrête ici, rien publié.
    if (!pret || reste() < 2 * APPEL_MS) return await tropLong()
    const pub = await publierLeConteneur(appeler, { compteId: cpt.compte_id, jeton, conteneurId })
    if (!pub.ok) {
      // La réponse s'est peut-être perdue APRÈS la publication : on vérifie avant de conclure à l'échec.
      const e = await etatDuConteneur(appeler, conteneurId, jeton)
      if (e.ok && e.etat === "publie") return await reussite(null)
      return await refusInstagram(pub)
    }
    return await reussite(pub.mediaId)
  } catch (e) {
    await signaler(admin, "publication Instagram interrompue", e)
    return await echec("La publication a été interrompue. Réessayez : le Studio vérifiera d'abord qu'elle n'est pas déjà partie.", false)
  } finally {
    // L'adresse signée meurt dans dix minutes ; la copie, elle, part tout de suite — sauf si Instagram la
    // télécharge encore (K4) : `purgerCopiesDePublication` la retire le lendemain (J8).
    if (!garderLaCopie) try { await admin.storage.from(BUCKET).remove([copie]) } catch { /* le filet de purge la retirera avec sa version */ }
  }
}

/** La copie JPEG envoyée à Instagram (K4) : un chemin qui se recalcule depuis la ligne de publication. */
export function cheminDeLaCopie(l: { user_id: string; projet_id: string; version: number; support: string; ecran?: number | null }): string {
  return `${l.user_id}/${l.projet_id}/v${l.version}/publication/${l.support}-${l.ecran ?? 1}.jpg`
}

/** Une copie gardée sert à Instagram le temps de préparer l'image (son conteneur vit 24 h). */
export const COPIE_GARDEE_JOURS = 1
/** La fenêtre relue chaque jour : trois jours, pour qu'un passage manqué ne laisse rien derrière. */
const FENETRE_DES_COPIES_JOURS = 3

/**
 * J8 : les copies gardées pour Instagram (K4) quand la préparation traînait. Si le gérant ne retouche
 * plus, rien ne les retirait : la purge des versions ne connaît que les fichiers de `studio_exports`.
 * Chaque jour, les publications touchées il y a un à trois jours : leur copie est retirée (retirer un
 * fichier absent ne coûte rien). Une publication reprise depuis a un `maj_le` récent : sa copie attend.
 */
export async function purgerCopiesDePublication(admin: Base, maintenant: Date, max = 500): Promise<number> {
  const jour = 86_400_000
  const { data, error } = await admin.from("studio_publications").select("user_id, projet_id, version, support, ecran")
    .lt("maj_le", new Date(maintenant.getTime() - COPIE_GARDEE_JOURS * jour).toISOString())
    .gt("maj_le", new Date(maintenant.getTime() - FENETRE_DES_COPIES_JOURS * jour).toISOString())
    .order("maj_le", { ascending: true })
    .limit(max)
  if (error) throw new Error(`copies de publication : ${court(error.message)}`)
  const chemins = [...new Set(((data ?? []) as Parameters<typeof cheminDeLaCopie>[0][]).map(cheminDeLaCopie))]
  if (!chemins.length) return 0
  const { error: e } = await admin.storage.from(BUCKET).remove(chemins)
  if (e) throw new Error(`copies de publication : ${court(e.message)}`)
  return chemins.length
}

/** Le suivi par support : une publication réussie vaut « publié », pour cette version. */
async function noterLeSupport(admin: Base, p: any, support: string, par: string, quand: string): Promise<void> {
  const { data: s } = await admin.from("studio_supports").select("historique").eq("projet_id", p.id).eq("support", support).maybeSingle()
  const historique = [...((s?.historique as unknown[]) ?? []), { statut: "publie", version: p.version, le: quand, par, via: "instagram" }].slice(-50)
  const patch = { statut: "publie", version_publiee: p.version, publie_le: quand, a_relire: false, historique }
  if (s) await admin.from("studio_supports").update(patch).eq("projet_id", p.id).eq("support", support)
  else await admin.from("studio_supports").insert({ projet_id: p.id, support, user_id: p.user_id, ...patch })
}
