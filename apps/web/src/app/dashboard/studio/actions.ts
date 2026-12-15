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
import { espaceStudio, projetAccessible, type Espace } from "@/lib/studio/espace"
import { assurerExport, assurerSupports, cleDansLaPage, envDuServeur, executerTache, preparerALaDemande, preparerRecap, versLigne, type ALaDemande, type EtatExport } from "@/lib/studio/moteur"
import { isoDuJour, type FaitsPublies } from "@/lib/studio/faits"
import { dateChezLeCommerce, FUSEAU_DEFAUT } from "@/lib/heureDuCommerce"
import { modele, faitValide, changerDeModele, idsDesElements } from "@/lib/studio/modeles"
import { alcoolApresCorrection, refusDeLEcheanceDeStory, confirmerFait, deciderRetrait, etatDuProjet, publicationPossible, resoudreConflit, projetNeuf, supportsAttendus, type DecisionRetrait, type Projet } from "@/lib/studio/projets"
import { ecartsEntre, phraseVersionPerimee } from "@/lib/studio/parcours"
import { FORMAT_IDS, type FormatId, type Retouche, type Retouches } from "@/lib/studio/scene"
import { emailValide, MODES, preferencesLues, USAGES_ACTIFS, USAGES_STUDIO, type Mode } from "@/lib/studio/preferences"
import { contexteDeLaPage } from "@/lib/studio/pageDuStudio"
import { prefixeDesImages } from "@/lib/studio/photo"
import { photoImportee } from "@/lib/studio/photoImportee"
import type { Usage } from "@/lib/studio/changements"
import { emailDeConfirmation, empreinteDuLien, lienDeConfirmation, secretDuStudio } from "@/lib/studio/confirmation"
import { envoyerParDefaut } from "@/lib/studio/moteur"
import { rateLimit } from "@/lib/rateLimit"
import { evenement, noterEvenement } from "@/lib/studio/mesures"
import { roleAtLeast, ROLE_RANK, type TeamRole } from "@/lib/team"
import { canTeam } from "@/lib/plans"
import { createHash } from "node:crypto"

type Refus = { ok: false; phrase: string }
const REFUS_SESSION: Refus = { ok: false, phrase: "Votre session a expiré. Reconnectez-vous puis réessayez." }
const REFUS_ACCES: Refus = { ok: false, phrase: "Cette création est introuvable, ou votre compte n'y a pas accès." }
const REFUS_FORMULE: Refus = { ok: false, phrase: "Le Studio est inclus dans la formule Multi-sites. Vos créations restent consultables, mais aucune nouvelle n'est générée." }
const REFUS_RESEAU: Refus = { ok: false, phrase: "L'enregistrement a échoué. Vérifiez votre connexion puis réessayez." }
const REFUS_ROLE: Refus = { ok: false, phrase: "Votre rôle dans l'équipe permet de consulter le Studio, pas de le modifier. Demandez au propriétaire du compte de vous passer « éditeur »." }
const REFUS_REGLAGES: Refus = { ok: false, phrase: "Le destinataire des récapitulatifs, l'envoi automatique et la mention sanitaire se règlent par le propriétaire du compte ou un administrateur de l'équipe." }
const REFUS_DEBIT: Refus = { ok: false, phrase: "Beaucoup de demandes en peu de temps. Réessayez dans quelques minutes." }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Le rôle de la personne connectée sur ce compte : « owner », son rôle d'équipe, ou null. */
async function roleSur(e: Espace, proprietaire: string): Promise<TeamRole | null> {
  if (proprietaire === e.userId) return "owner"
  // Une équipe ne vaut que si le plan du propriétaire la comprend (même règle que la
  // base, `equipe_ouverte`) : revenu au gratuit, ses membres n'y ont plus accès.
  const { data: plan } = await e.admin.from("profiles").select("plan").eq("id", proprietaire).maybeSingle()
  if (!canTeam((plan as any)?.plan)) return null
  const { data: equipes } = await e.admin.from("teams").select("id").eq("owner_id", proprietaire)
  const ids = (equipes ?? []).map((x: any) => x.id as string)
  if (!ids.length) return null
  const { data: membres } = await e.admin.from("team_members").select("role").eq("user_id", e.userId).in("team_id", ids)
  const roles: TeamRole[] = (membres ?? []).map((x: any) => x.role as TeamRole).filter((r: TeamRole) => r in ROLE_RANK)
  return roles.sort((a: TeamRole, b: TeamRole) => ROLE_RANK[b] - ROLE_RANK[a])[0] ?? null
}
const peutEcrire = async (e: Espace, proprietaire: string) => roleAtLeast(await roleSur(e, proprietaire), "editor")
/** Plafond par compte : vrai si l'opération peut partir. */
const dansLeDebit = (quoi: string, proprietaire: string, max: number) => rateLimit(`studio-${quoi}:${proprietaire}`, max, 3600_000)

async function ouvrir(projetId: string): Promise<{ e: Espace; p: Record<string, any> & { actif: boolean } } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  const p = await projetAccessible(e, projetId)
  if (!p) return REFUS_ACCES
  // Toutes les actions sur un projet écrivent, rendent ou décident : un lecteur s'arrête ici.
  if (!(await peutEcrire(e, p.user_id))) return REFUS_ROLE
  return { e, p }
}

// ── Retouches : bornées, sur des éléments que le modèle connaît ──────────────

const nombre = (v: unknown, min: number, max: number): number | undefined =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v * 1000) / 1000)) : undefined

async function retouchesValides(brut: unknown, modeleId: string, usage: Usage): Promise<Retouches | null> {
  const m = modele(modeleId, usage)
  if (!m || !brut || typeof brut !== "object") return null
  const sortie: Retouches = {}
  for (const [format, parEl] of Object.entries(brut as Record<string, unknown>)) {
    if (!FORMAT_IDS.includes(format as FormatId) || !m.formats.includes(format as FormatId) || !parEl || typeof parEl !== "object") return null
    const ids = new Set(idsDesElements(m, format as FormatId))
    for (const [id, r] of Object.entries(parEl as Record<string, any>)) {
      if (!ids.has(id) || !r || typeof r !== "object") return null
      const propre: Retouche = {}
      const dx = nombre(r.dx, -0.5, 0.5), dy = nombre(r.dy, -0.5, 0.5), ech = nombre(r.echelle, 0.5, 1.8)
      if (dx !== undefined) propre.dx = dx
      if (dy !== undefined) propre.dy = dy
      if (ech !== undefined) propre.echelle = ech
      if (r.masque === true) propre.masque = true
      if (r.align === "left" || r.align === "center" || r.align === "right") propre.align = r.align
      if (r.cadrage && typeof r.cadrage === "object") {
        const x = nombre(r.cadrage.x, 0, 1), y = nombre(r.cadrage.y, 0, 1)
        const zoom = nombre(r.cadrage.zoom, 1, 3)
        if (x !== undefined && y !== undefined) propre.cadrage = { x, y, ...(zoom !== undefined && zoom > 1 ? { zoom } : {}) }
      }
      ;((sortie[format as FormatId] ??= {}) as Record<string, Retouche>)[id] = propre
    }
  }
  return sortie
}

// ── Enregistrer un projet (faits communs et/ou retouches d'un format) ────────

export type EtatProjetVu = {
  version: number; faits: Record<string, string>; retouches: Retouches; etat: string; conflits: { champ: string; studio: string; site: string }[]; modele_id: string
  a_confirmer: string[]; alcool: boolean; relu_version: number | null; alertes: string[]
}
type ReponseProjet = { ok: true; projet: EtatProjetVu } | { ok: false; phrase: string; conflit?: EtatProjetVu }

/** Les formats dont le projet suit déjà les supports (ceux réglés à sa création), sinon ceux du modèle. */
async function formatsSuivis(e: Espace, projetId: string, formatsDuModele: readonly FormatId[]): Promise<FormatId[]> {
  const { data } = await e.admin.from("studio_supports").select("support").eq("projet_id", projetId)
  const suivis = new Set((data ?? []).map((s: any) => s.support))
  const parFormat: Record<string, FormatId> = { story: "story", rappel: "rappel", post: "post", affiche: "a4" }
  const f = [...suivis].map(s => parFormat[s as string]).filter((x): x is FormatId => !!x && formatsDuModele.includes(x))
  return f.length ? f : [...formatsDuModele]
}

const vue = (p: Record<string, any>): EtatProjetVu => ({
  version: p.version, faits: p.faits, retouches: p.retouches ?? {}, etat: p.etat, conflits: p.conflits ?? [], modele_id: p.modele_id,
  a_confirmer: p.a_confirmer ?? [], alcool: !!p.alcool, relu_version: p.relu_version ?? null, alertes: p.alertes ?? [],
})

/** Depuis la naissance de la création (mesure : jamais de contenu, une durée). */
const depuisLaNaissance = (p: Record<string, any>) => { const t = Date.parse(p.cree_le ?? ""); return Number.isFinite(t) ? Date.now() - t : null }

/** La date ou l'heure changée APRÈS une confirmation : une correction (mesure seulement). */
async function noterCorrectionDeDate(e: Espace, p: Record<string, any>, version: number) {
  try {
    const { data } = await e.admin.from("studio_evenements").select("id").eq("projet_id", p.id).eq("nom", "date_confirmee").limit(1)
    if (data?.length) await noterEvenement(e.admin, evenement("date_corrigee", `corrige:${p.id}:${version}`, p.user_id, { projet_id: p.id, usage: p.usage }))
  } catch { /* la mesure ne casse rien */ }
}

async function ecrireProjet(e: Espace, p: Record<string, any>, versionAttendue: number, patch: Record<string, unknown>): Promise<ReponseProjet> {
  // L'état n'est jamais saisi : il se calcule (conflit, retrait, date à confirmer, relecture).
  const fusion = { conflits: [], a_confirmer: [], ...p, ...patch, version: versionAttendue + 1 } as unknown as Projet
  patch = { ...patch, etat: etatDuProjet(fusion) }
  const { data, error } = await e.admin.from("studio_projets").update({ ...patch, version: versionAttendue + 1, maj_le: new Date().toISOString() })
    .eq("id", p.id).eq("version", versionAttendue).select("*")
  if (error) return REFUS_RESEAU
  if (!data?.length) {
    const { data: distant } = await e.supabase.from("studio_projets").select("*").eq("id", p.id).maybeSingle()
    return { ok: false, phrase: "Cette création a été modifiée ailleurs entre-temps. Voici la version enregistrée ; vos changements sont gardés à côté.", conflit: distant ? vue(distant) : undefined }
  }
  const neuf = data[0]
  // Les supports déjà publiés passent « à relire » : le fichier diffusé n'est pas touché.
  const m = modele(neuf.modele_id, neuf.usage)
  if (m) await assurerSupports(e.admin, neuf.id, neuf.user_id, await formatsSuivis(e, neuf.id, m.formats), neuf.version, neuf)
  return { ok: true, projet: vue(neuf) }
}

export async function enregistrerProjet(projetId: string, versionAttendue: number, changements: { faits?: Record<string, unknown>; retouches?: unknown }): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  if (!Number.isInteger(versionAttendue)) return REFUS_ACCES
  const m = modele(p.modele_id, p.usage)
  if (!m) return REFUS_ACCES
  const patch: Record<string, unknown> = {}
  let confirmeeEnTapant = false, corrigee = false
  if (changements.faits) {
    const faits = { ...p.faits }
    for (const [k, v] of Object.entries(changements.faits)) {
      const champ = m.champs.find(c => c.id === k)
      // L'éditeur renvoie TOUS les faits, y compris ceux que le serveur pose
      // (statut, QR, photo et son attestation…) : inchangés, ils passent ;
      // modifiés, ils sont refusés — seul le serveur les écrit.
      if (!champ && v === (p.faits?.[k] ?? undefined)) continue
      if (!champ) return { ok: false, phrase: "Ce champ n'existe pas dans ce modèle." }
      const ok = faitValide(champ, v)
      if (ok === null) return { ok: false, phrase: `« ${champ.libelle} » : ${champ.type === "date" ? "choisissez une date valide." : champ.facultatif ? `${champ.max} signes au plus.` : `obligatoire, ${champ.max} signes au plus.`}` }
      faits[k] = ok
    }
    if (p.usage === "fermeture" && faits.debut && faits.fin && faits.fin < faits.debut) return { ok: false, phrase: "Le dernier jour fermé doit venir après le premier." }
    patch.faits = faits
    // Un fait corrigé qui tranche un conflit le fait disparaître.
    patch.conflits = (p.conflits ?? []).filter((c: any) => !(c.champ in (changements.faits ?? {})))
    // Une date que le gérant TAPE lui-même est confirmée par lui.
    // Une date ou une heure que le gérant TAPE lui-même est confirmée par lui.
    const tapes = ["date", "heure"].filter(c => faits[c] !== p.faits[c])
    if (tapes.some(c => (p.a_confirmer ?? []).includes(c))) { patch.a_confirmer = (p.a_confirmer ?? []).filter((c: string) => !tapes.includes(c)); confirmeeEnTapant = true }
    else if (tapes.length) corrigee = true
    // P0.1 : un texte corrigé qui parle d'alcool est repéré ; la mention ne se vide pas.
    const a = alcoolApresCorrection({ usage: p.usage, alcoolAvant: !!p.alcool, faits, porteMention: m.champs.some(c => c.id === "mention"), mentionVideeExpres: "mention" in changements.faits })
    if (!a.ok) return { ok: false, phrase: a.phrase }
    patch.faits = a.faits
    if (a.alcool && !p.alcool) patch.alcool = true
  }
  if (changements.retouches !== undefined) {
    const r = await retouchesValides(changements.retouches, p.modele_id, p.usage)
    if (!r) return { ok: false, phrase: "Cette retouche n'est pas valide pour ce modèle." }
    patch.retouches = r
  }
  const rep = await ecrireProjet(e, p, versionAttendue, patch)
  if (rep.ok && confirmeeEnTapant) await noterEvenement(e.admin, evenement("date_confirmee", `confirme:${p.id}:${rep.projet.version}`, p.user_id, { projet_id: p.id, usage: p.usage, origine: "saisie", duree_ms: depuisLaNaissance(p) }))
  else if (rep.ok && corrigee) await noterCorrectionDeDate(e, p, rep.projet.version)
  return rep
}

export async function trancherConflit(projetId: string, versionAttendue: number, champ: string, choix: "studio" | "site"): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (choix !== "studio" && choix !== "site") return REFUS_ACCES
  const r = resoudreConflit(p as unknown as Projet, champ, choix)
  return ecrireProjet(e, p, versionAttendue, { faits: r.faits, conflits: r.conflits, etat: r.etat })
}

/** Le gérant confirme ce que le Studio a lu dans le texte de sa page (date, heure) ou la nouvelle date d'un report. */
export async function confirmerLaDate(projetId: string, versionAttendue: number): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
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
  if (!r) return { ok: false, phrase: decision.choix === "reporter" ? "Choisissez la nouvelle date." : "Cette création n'attend pas de décision." }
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
 * La photo et le QR d'une création : choisis PARMI ce que le serveur calcule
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
  if (!ctx && !sansPage) return { ok: false, phrase: "Cette création n'est rattachée à aucune de vos pages : le QR et les photos de la page viennent de la page. Vous pouvez importer une photo." }
  if (choix.photo !== undefined) {
    if (choix.photo && !importee && !ctx?.photos.includes(choix.photo)) return { ok: false, phrase: "Cette photo n'est pas publiée sur votre page." }
    // P0.1 : une photo n'entre qu'avec l'attestation de droits du gérant, pour CE média.
    if (choix.photo && choix.attestation !== true && faits.photo_droits !== choix.photo) return { ok: false, phrase: "Confirmez vos droits sur cette photo, ou utilisez l'annonce sans photo." }
    faits.photo = choix.photo
    if (choix.photo) { faits.photo_droits = choix.photo; faits.photo_droits_le = faits.photo_droits === p.faits?.photo_droits ? (p.faits?.photo_droits_le ?? "") : isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT)) }
    else { delete faits.photo_droits; delete faits.photo_droits_le }
  }
  // Le logo (v514) : l'image de profil de la page, lue ICI — jamais une adresse reçue du navigateur.
  if (choix.logo !== undefined) {
    if (choix.logo && !ctx?.identite.logo) return { ok: false, phrase: "Votre page n'a pas d'image de profil utilisable (JPEG ou PNG) : ajoutez-la dans votre page, puis revenez." }
    faits.logo = choix.logo ? ctx!.identite.logo : ""
  }
  if (choix.qr !== undefined) {
    if (choix.qr && !ctx?.destination) return { ok: false, phrase: "Publiez d'abord votre page : un QR imprimé vers une page non publiée ne mènerait nulle part." }
    faits.qr = choix.qr ? ctx!.destination!.qr : ""
  }
  return ecrireProjet(e, p, versionAttendue, { faits })
}

/** « Avant de publier » d'une création qui a déjà une photo : attester les droits, ou la retirer. */
export async function attesterPhoto(projetId: string, versionAttendue: number, choix: "droits" | "sans"): Promise<ReponseProjet> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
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
  if (!m || m.id !== modeleId) return { ok: false, phrase: "Ce modèle n'existe pas pour cette création." }
  const { retouches } = changerDeModele(p.retouches ?? {}, m)
  return ecrireProjet(e, p, versionAttendue, { modele_id: m.id, modele_version: m.version, retouches })
}

// ── Exports ──────────────────────────────────────────────────────────────────

export async function genererExport(projetId: string, format: string, relancer = false, ecran = 1): Promise<{ ok: true; export: EtatExport } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  if (!o.p.actif) return REFUS_FORMULE
  if (!FORMAT_IDS.includes(format as FormatId)) return { ok: false, phrase: "Format inconnu." }
  if (!Number.isInteger(ecran) || ecran < 1 || ecran > 99) return { ok: false, phrase: "Écran inconnu." }
  // Comme la préparation groupée (assurerExportsDuProjet) : rien ne se rend pour ce qui n'est plus annoncé.
  if (o.p.etat === "source_annulee") return { ok: false, phrase: "Cette annonce n'est plus sur votre page : décidez d'abord quoi annoncer." }
  if (o.p.etat === "ecarte") return { ok: false, phrase: "Création mise de côté : aucun fichier n'est produit." }
  if (!(await dansLeDebit("rendu", o.p.user_id, 60))) return REFUS_DEBIT
  const r = await assurerExport(o.e.admin, projetId, format as FormatId, {}, relancer, ecran)
  revalidatePath(`/dashboard/studio/${projetId}`)
  return { ok: true, export: r }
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
  if (!m || !supportsAttendus(m.formats).includes(support)) return { ok: false, phrase: "Support inconnu pour cette création." }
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
  const DEJA_PRIS = { ok: false as const, phrase: "Une autre déclaration vient d'arriver sur ce support. Rouvrez la création." }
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
  if (!m || !supportsAttendus(m.formats).includes("story")) return { ok: false, phrase: "Cette création n'a pas de story d'annonce." }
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

export async function dupliquerProjet(projetId: string): Promise<{ ok: true; id: string } | Refus> {
  const o = await ouvrir(projetId)
  if ("ok" in o) return o
  const { e, p } = o
  if (!p.actif) return REFUS_FORMULE
  const copie: Projet = {
    ...(p as unknown as Projet),
    source_type: "manuel", source_cle: `manuel-${crypto.randomUUID()}`, revision_source: 0,
    faits_origine: { ...p.faits }, conflits: [], alertes: [], version: 1, etat: "pret", relu_version: null,
  }
  const { data, error } = await e.admin.from("studio_projets").insert({ ...versLigne(copie), user_id: p.user_id, page_id: p.page_id }).select("id").maybeSingle()
  if (error || !data) return REFUS_RESEAU
  const m = modele(p.modele_id, p.usage)
  // Les statuts de publication et d'envoi repartent de zéro.
  if (m) await assurerSupports(e.admin, data.id, p.user_id, await formatsSuivis(e, p.id, m.formats), 1, copie)
  revalidatePath("/dashboard/studio")
  return { ok: true, id: data.id }
}

export async function creerManuellement(usage: string, modeleId: string, faitsBruts: Record<string, unknown>, opts: { pageId?: string | null; qr?: boolean; photo?: string; attestation?: boolean } = {}): Promise<{ ok: true; id: string } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!e.acces) return REFUS_FORMULE
  if (!(await peutEcrire(e, e.proprietaire))) return REFUS_ROLE
  if (!(await dansLeDebit("creation", e.proprietaire, 30))) return REFUS_DEBIT
  if (!USAGES_STUDIO.includes(usage as Usage)) return { ok: false, phrase: "Cet usage n'est pas encore disponible." }
  if (usage === "programme") return { ok: false, phrase: "Un programme se compose depuis les soirées de votre page : utilisez « Depuis ma page »." }
  const m = modele(modeleId, usage as Usage)
  if (!m) return { ok: false, phrase: "Modèle introuvable." }
  const { data: prefs } = await e.supabase.from("studio_preferences").select("*").eq("user_id", e.proprietaire).maybeSingle()
  // L'identité vient de la PAGE choisie (chaque établissement garde la sienne) ;
  // à défaut, de la dernière création, puis d'une identité neutre lisible.
  const ctx = opts.pageId ? await contexteDeLaPage(e, opts.pageId, preferencesLues(prefs).instagram) : null
  if (opts.pageId && !ctx) return REFUS_ACCES
  const faits: Record<string, string> = {}
  for (const c of m.champs) {
    // Nom, adresse, compte : repris de la page quand le gérant les laisse vides.
    const brutDuChamp = faitsBruts[c.id] ?? ""
    const repris = ctx && (c.id === "nom" || c.id === "adresse" || c.id === "instagram") && !String(brutDuChamp).trim() ? ctx.identite[c.id] : brutDuChamp
    const v = faitValide(c, repris)
    if (v === null) return { ok: false, phrase: `« ${c.libelle} » : ${c.type === "date" ? "choisissez une date valide." : `obligatoire, ${c.max} signes au plus.`}` }
    faits[c.id] = v
  }
  if (usage === "fermeture" && faits.fin && faits.debut && faits.fin < faits.debut) return { ok: false, phrase: "Le dernier jour fermé doit venir après le premier." }
  if (usage === "soiree") faits.statut = "prevue"
  const { data: brut } = ctx ? { data: null } : await e.supabase.from("studio_projets").select("identite").eq("user_id", e.proprietaire).order("maj_le", { ascending: false }).limit(1).maybeSingle()
  const identite = ctx?.identite ?? brut?.identite ?? { nom: faits.nom ?? "", adresse: faits.adresse ?? "", instagram: faits.instagram ?? "", couleurs: { fond: "#111111", surface: "#1a1a1a", texte: "#f5f0e6", primaire: "#c9a84c", accent: "#c9a84c", discret: "#b8b2a4" }, police: "serif", logo: "", photo: "" }
  if (ctx) {
    if (ctx.identite.logo) faits.logo = ctx.identite.logo
    if (opts.photo) { if (!ctx.photos.includes(opts.photo)) return { ok: false, phrase: "Cette photo n'est pas publiée sur votre page." }; if (opts.attestation !== true) return { ok: false, phrase: "Confirmez vos droits sur cette photo, ou utilisez l'annonce sans photo." }; faits.photo = opts.photo; faits.photo_droits = opts.photo; faits.photo_droits_le = isoDuJour(dateChezLeCommerce(new Date(), FUSEAU_DEFAUT)) }
    if (opts.qr) { if (!ctx.destination) return { ok: false, phrase: "Publiez d'abord votre page : le QR mènerait à une page non publiée." }; faits.qr = ctx.destination.qr }
  } else if (opts.photo || opts.qr) return { ok: false, phrase: "Choisissez la page dont viennent la photo et le QR." }
  const p = projetNeuf({ ch: { usage: usage as "fermeture", cle: `manuel-${crypto.randomUUID()}`, genre: "ajout", avant: null, apres: null, champs: [] }, revision: 0, identite, modeleId: m.id, modeleVersion: m.version, faits, mentionAlcool: preferencesLues(prefs).mentionAlcool })
  const { data, error } = await e.admin.from("studio_projets").insert({ ...versLigne({ ...p, source_type: "manuel" }), user_id: e.proprietaire, page_id: ctx?.pageId ?? null }).select("id").maybeSingle()
  if (error || !data) return REFUS_RESEAU
  const formats = (preferencesLues(prefs).formats[usage as Usage] ?? []).filter(f => m.formats.includes(f))
  await assurerSupports(e.admin, data.id, e.proprietaire, formats.length ? formats : m.formats, 1, p)
  await noterEvenement(e.admin, evenement("preparation_demarree", `prep:manuel:${data.id}`, e.proprietaire, { origine: "manuel", usage }))
  revalidatePath("/dashboard/studio")
  return { ok: true, id: data.id }
}

// ── Préparations : confirmer une proposition, lancer à la demande ────────────

export async function confirmerProposition(tacheId: string): Promise<{ ok: true; statut: string } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(tacheId)) return REFUS_ACCES
  const { data: t } = await e.supabase.from("studio_jobs").select("id, user_id, statut").eq("id", tacheId).maybeSingle()
  if (!t) return REFUS_ACCES
  if (!(await peutEcrire(e, t.user_id))) return REFUS_ROLE
  if (!(await dansLeDebit("preparation", t.user_id, 20))) return REFUS_DEBIT
  const { data: prof } = await e.admin.from("profiles").select("plan").eq("id", t.user_id).maybeSingle()
  const { canStudio } = await import("@/lib/plans")
  if (!canStudio(prof?.plan)) return REFUS_FORMULE
  const r = await executerTache(e.admin, tacheId, new Date(), envDuServeur(), {}, { confirmee: true })
  revalidatePath("/dashboard/studio")
  return { ok: true, statut: r.statut }
}

export async function preparerDepuisLaPage(pageId: string, quoi: string = "fermeture", cle?: string, dureeDuChoixMs?: number): Promise<{ ok: true; projets: string[] } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(pageId)) return REFUS_ACCES
  // La page doit appartenir à l'espace (lecture des BLOCS sous RLS : une page publiée d'autrui n'en donne aucun).
  const { data: page } = await e.supabase.from("pages").select("id, user_id").eq("id", pageId).maybeSingle()
  const { data: bloc } = await e.supabase.from("blocks").select("id").eq("page_id", pageId).limit(1).maybeSingle()
  if (!page || !bloc) return REFUS_ACCES
  // La lecture sous RLS ne suffit pas : la page doit être celle d'un compte où l'on peut ÉCRIRE.
  if (!(await peutEcrire(e, page.user_id))) return REFUS_ROLE
  if (quoi !== "fermeture" && quoi !== "soirees" && quoi !== "horaires") return REFUS_ACCES
  if (cle !== undefined && (quoi !== "soirees" || typeof cle !== "string" || !cle || cle.length > 200)) return REFUS_ACCES
  if (!(await dansLeDebit("preparation", page.user_id, 20))) return REFUS_DEBIT
  // Mesure : la soirée choisie avait-elle déjà sa création ? (la contrainte unique empêche le doublon ; on compte l'évitement)
  let existait = false
  if (cle) {
    const { data: deja } = await e.admin.from("studio_projets").select("id").eq("user_id", page.user_id).eq("page_id", pageId).eq("usage", "soiree").in("source_cle", [cle, cleDansLaPage(pageId, cle)]).order("maj_le", { ascending: false }).limit(1)
    existait = !!deja?.length
  }
  const r = await preparerALaDemande(e.admin, pageId, new Date(), envDuServeur(), {}, quoi as ALaDemande, { cle })
  if (cle && r.raison === "aucune_soiree") return { ok: false, phrase: "Cette soirée n'est plus annoncée sur votre page publiée." }
  if (r.raison === "formule") return REFUS_FORMULE
  if (r.raison === "aucune_fermeture") return { ok: false, phrase: "Votre page n'annonce aucune fermeture datée à venir. Annoncez-la depuis Ma carte ou l'éditeur, publiez, puis revenez ici." }
  if (r.raison === "aucune_soiree") return { ok: false, phrase: "Votre page n'annonce aucune soirée datée à venir. Ajoutez-la avec sa date (« 12/12 » ou « 12 décembre ») dans un bloc « Programme », « Infos événement » ou une timeline, publiez, puis revenez ici. Une heure seule (« 21h ») décrit le déroulé d'une soirée, pas une soirée." }
  if (r.raison === "aucun_horaire") return { ok: false, phrase: "Votre page n'affiche pas d'horaires. Ajoutez un bloc « Horaires », publiez, puis revenez ici." }
  if (r.raison === "page") return { ok: false, phrase: "Publiez d'abord la page : le Studio part de ce que vos clients voient." }
  if (cle && r.projets[0]) {
    // Durée mesurée par le navigateur (de l'affichage de la liste au choix) : bornée, jamais crue au-delà d'une heure.
    const duree = typeof dureeDuChoixMs === "number" && Number.isFinite(dureeDuChoixMs) && dureeDuChoixMs >= 0 && dureeDuChoixMs <= 3600_000 ? dureeDuChoixMs : null
    await noterEvenement(e.admin, evenement("soiree_choisie", `choix:${r.projets[0]}:${Date.now()}`, page.user_id, { projet_id: r.projets[0], usage: "soiree", origine: existait ? "existante" : "nouvelle", duree_ms: duree }))
  }
  revalidatePath("/dashboard/studio")
  return { ok: true, projets: r.projets }
}

/**
 * P1.5 : les soirées à venir que la page publiée annonce, pour en choisir UNE ;
 * chacune dit si sa création existe déjà (on l'ouvre au lieu d'en refaire une).
 * Rien n'est écrit. Titre et date seulement : le reste du texte ne sort pas.
 */
export async function soireesDeMaPage(pageId: string): Promise<{ ok: true; soirees: { cle: string; titre: string; date: string; projetId: string | null }[] } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(pageId)) return REFUS_ACCES
  const { data: page } = await e.supabase.from("pages").select("id, user_id").eq("id", pageId).maybeSingle()
  const { data: bloc } = await e.supabase.from("blocks").select("id").eq("page_id", pageId).limit(1).maybeSingle()
  if (!page || !bloc) return REFUS_ACCES
  if (!(await peutEcrire(e, page.user_id))) return REFUS_ROLE
  const { data: src } = await e.admin.from("studio_sources").select("faits").eq("page_id", pageId).maybeSingle()
  const aujourdhui = isoDuJour(dateChezLeCommerce(new Date(), (src?.faits as FaitsPublies | null)?.fuseau ?? FUSEAU_DEFAUT))
  const lues = ((src?.faits as FaitsPublies | null)?.soirees ?? []).filter(s => s.cle && s.statut !== "annulee" && (!s.date || s.date >= aujourdhui)).slice(0, 30)
  if (!lues.length) return { ok: true, soirees: [] }
  const cles = lues.map(s => cleDansLaPage(pageId, s.cle!))
  const { data: projets } = await e.admin.from("studio_projets").select("id, source_cle").eq("user_id", page.user_id).eq("page_id", pageId).eq("usage", "soiree").in("source_cle", cles)
  return { ok: true, soirees: lues.map((s, i) => ({ cle: s.cle!, titre: s.titre || "Soirée", date: s.date ?? "", projetId: (projets ?? []).find((x: { id: string; source_cle: string }) => x.source_cle === cles[i])?.id ?? null })) }
}

export async function envoyerLeRecap(tacheId: string): Promise<{ ok: true; statut: string; raison?: string } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!UUID.test(tacheId)) return REFUS_ACCES
  const { data: t } = await e.supabase.from("studio_jobs").select("id, user_id").eq("id", tacheId).maybeSingle()
  if (!t) return REFUS_ACCES
  if (!(await peutEcrire(e, t.user_id))) return REFUS_ROLE
  const { data: prof } = await e.admin.from("profiles").select("plan").eq("id", t.user_id).maybeSingle()
  const { canStudio } = await import("@/lib/plans")
  if (!canStudio(prof?.plan)) return REFUS_FORMULE
  if (!(await dansLeDebit("envoi", t.user_id, 10))) return REFUS_DEBIT
  const r = await preparerRecap(e.admin, tacheId, envDuServeur(), {}, true)
  revalidatePath("/dashboard/studio")
  return { ok: true, statut: r.statut, raison: r.raison }
}

// ── Préférences ──────────────────────────────────────────────────────────────

// ── Confirmer une autre adresse que celle de connexion ──────────────────────

export type ConfirmationDemandee = "envoyee" | "coupee" | "limite" | "sans_secret" | "echec"

/** Le lien part vers l'adresse à confirmer — seulement si les envois sont ouverts (`STUDIO_ENVOI=1`). */
async function demanderConfirmation(e: Espace, adresse: string): Promise<ConfirmationDemandee> {
  const env = envDuServeur()
  const secret = secretDuStudio()
  const lien = lienDeConfirmation(env.appUrl, e.proprietaire, adresse, new Date(), secret)
  if (!lien) return "sans_secret"
  if (env.envoi !== "1" || !env.resendKey) return "coupee"
  if (!(await rateLimit(`studio-destinataire:${e.proprietaire}`, 5, 3600_000))) return "limite"
  // Et par adresse visée, tous comptes confondus : une boîte ne reçoit pas plus de 3 demandes par jour.
  const cible = createHash("sha256").update(adresse.trim().toLowerCase()).digest("hex").slice(0, 32)
  if (!(await rateLimit(`studio-destinataire-cible:${cible}`, 3, 86_400_000))) return "limite"
  const { data: page } = await e.admin.from("pages").select("title").eq("user_id", e.proprietaire).eq("status", "published").order("created_at", { ascending: true }).limit(1).maybeSingle()
  const m = emailDeConfirmation({ commerce: page?.title ?? "", lien })
  const heure = Math.floor(Date.now() / 3600_000) // une clé par heure : un renvoi volontaire plus tard repart
  try {
    const r = await envoyerParDefaut(env, { from: env.from, to: adresse, subject: m.sujet, html: m.html }, { idempotencyKey: `studio-dest-${empreinteDuLien(e.proprietaire, adresse, 0, secret).slice(0, 24)}-${heure}` })
    return r.erreur ? "echec" : "envoyee"
  } catch { return "echec" }
}

/** Renvoyer le lien de confirmation à l'adresse enregistrée (si elle n'est pas confirmée). */
export async function renvoyerConfirmation(): Promise<{ ok: true; confirmation: ConfirmationDemandee } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!e.acces) return REFUS_FORMULE
  if (!roleAtLeast(await roleSur(e, e.proprietaire), "admin")) return REFUS_REGLAGES
  const { data } = await e.supabase.from("studio_preferences").select("destinataire, destinataire_confirme_le").eq("user_id", e.proprietaire).maybeSingle()
  if (!data?.destinataire || !emailValide(data.destinataire)) return { ok: false, phrase: "Aucune adresse à confirmer." }
  if (data.destinataire_confirme_le) return { ok: false, phrase: "Cette adresse est déjà confirmée." }
  return { ok: true, confirmation: await demanderConfirmation(e, data.destinataire) }
}

export async function enregistrerPreferences(entree: { modes?: Record<string, unknown>; formats?: Record<string, unknown>; modeles?: Record<string, unknown>; destinataire?: string; envoiAuto?: boolean; instagram?: string; mentionAlcool?: boolean }): Promise<{ ok: true; destinataireConfirme: boolean; confirmation?: ConfirmationDemandee } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  if (!e.acces) return REFUS_FORMULE
  const role = await roleSur(e, e.proprietaire)
  if (!roleAtLeast(role, "editor")) return REFUS_ROLE
  const { data: actuel } = await e.supabase.from("studio_preferences").select("*").eq("user_id", e.proprietaire).maybeSingle()
  // Les réglages d'ENVOI (à qui, quand, avec quelle mention) : admin ou propriétaire seulement.
  const change = (a: unknown, b: unknown) => a !== undefined && a !== b
  const actuelDest = String(actuel?.destinataire ?? "").trim().toLowerCase()
  if ((entree.destinataire !== undefined && entree.destinataire.trim().toLowerCase() !== actuelDest)
    || change(entree.envoiAuto, actuel?.envoi_auto ?? false)
    ) {
    if (!roleAtLeast(role, "admin")) return REFUS_REGLAGES
  }
  const base = preferencesLues(actuel)
  const modes: Record<string, Mode> = { ...base.modes } as Record<string, Mode>
  const formats: Record<string, FormatId[]> = { ...base.formats } as Record<string, FormatId[]>
  const modeles: Record<string, string> = { ...base.modeles } as Record<string, string>
  for (const u of USAGES_STUDIO) {
    const m = entree.modes?.[u]
    if (m !== undefined) { if (!USAGES_ACTIFS.includes(u) || !MODES.includes(m as Mode)) return { ok: false, phrase: "Mode inconnu." }; modes[u] = m as Mode }
    const f = entree.formats?.[u]
    if (f !== undefined) {
      if (!Array.isArray(f) || !f.every(x => FORMAT_IDS.includes(x as FormatId))) return { ok: false, phrase: "Format inconnu." }
      formats[u] = [...new Set(f as FormatId[])]
    }
    const id = entree.modeles?.[u]
    if (id !== undefined) { const mod = modele(String(id), u); if (!mod || mod.id !== id) return { ok: false, phrase: "Modèle inconnu." }; modeles[u] = mod.id }
  }
  let destinataire = actuel?.destinataire ?? null
  let confirme = actuel?.destinataire_confirme_le ?? null
  let aConfirmer = false
  if (entree.destinataire !== undefined) {
    const d = entree.destinataire.trim()
    if (d && !emailValide(d)) return { ok: false, phrase: "Cette adresse e-mail n'est pas valide." }
    // La casse d'une adresse ne change pas son destinataire : pas de nouvelle confirmation pour « Gerant@ » → « gerant@ ».
    if (d.toLowerCase() !== (destinataire ?? "").toLowerCase()) {
      destinataire = d || null
      // Seule l'adresse de connexion du PROPRIÉTAIRE (vérifiée à l'inscription) est confirmée
      // d'office. Toute autre adresse — celle d'un membre comprise — attend le clic de sa
      // destinataire (lien signé).
      confirme = d && role === "owner" && d.toLowerCase() === e.email.toLowerCase() ? new Date().toISOString() : null
      aConfirmer = !!d && !confirme
    }
  }
  // Validé tel quel : un compte trop long est refusé, jamais tronqué en un AUTRE compte.
  const insta = entree.instagram !== undefined ? entree.instagram.trim().replace(/^@/, "") : actuel?.instagram ?? null
  if (insta && !/^[A-Za-z0-9._]{1,30}$/.test(insta)) return { ok: false, phrase: "Ce compte Instagram n'est pas valide." }
  const ligne = {
    user_id: e.proprietaire, modes, formats, modeles, destinataire, destinataire_confirme_le: confirme,
    envoi_auto: entree.envoiAuto ?? actuel?.envoi_auto ?? false, instagram: insta || null, updated_at: new Date().toISOString(),
    // La mention sanitaire n'est plus réglable (P0.1) : la colonne garde sa valeur, sans effet.
  }
  const { error } = actuel
    ? await e.admin.from("studio_preferences").update(ligne).eq("user_id", e.proprietaire)
    : await e.admin.from("studio_preferences").insert(ligne)
  if (error) return REFUS_RESEAU
  const confirmation = aConfirmer && destinataire ? await demanderConfirmation(e, destinataire) : undefined
  revalidatePath("/dashboard/studio")
  return { ok: true, destinataireConfirme: !!confirme, ...(confirmation ? { confirmation } : {}) }
}
