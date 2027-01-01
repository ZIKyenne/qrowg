import "server-only"

// ecriture.ts — les rouages des actions du Studio : qui a le droit d'écrire,
// ce qu'une retouche ou un texte doit respecter, et l'écriture conditionnée à
// la version lue. Sorti d'actions.ts (cliquet de taille des fichiers).
//
// CE FICHIER N'EST PAS UN FICHIER D'ACTIONS : rien d'ici n'est appelable depuis
// le navigateur. Une fonction comme `ecrireProjet` exportée d'un fichier
// « use server » deviendrait une porte ouverte ; ici elle reste interne au
// serveur, et les actions (actions.ts) sont les seules à l'appeler, après
// leurs propres contrôles.

import { espaceStudio, projetAccessible, planDuCompte, type Espace } from "@/lib/studio/espace"
import { assurerSupports, COLONNES_SUPPORT } from "@/lib/studio/moteur"
import { surLaLigneLue } from "@/lib/studio/verrou"
import { modele, faitValide, idsDesElements } from "@/lib/studio/modeles"
import { alcoolApresCorrection, etatDuProjet, type Projet } from "@/lib/studio/projets"
import { LEGENDE_MAX, rangerLaLegende } from "@/lib/studio/legendePerso"
import { rangerLesLibertes } from "@/lib/studio/libertes"
import { couleursSures } from "@/lib/studio/scene"
import { FORMAT_IDS, type FormatId, type Retouche, type Retouches } from "@/lib/studio/scene"
import type { Usage } from "@/lib/studio/changements"
import { rateLimit } from "@/lib/rateLimit"
import { evenement, noterEvenement } from "@/lib/studio/mesures"
import { roleAtLeast, ROLE_RANK, type TeamRole } from "@/lib/team"
import { canTeam } from "@/lib/plans"
import { PHOTO_MAX_OCTETS, prefixeDesImages } from "@/lib/studio/photo"
import { refusDuPoidsImporte } from "@/lib/studio/photoImportee"

/** `pause` : refus du plafond horaire — rien n'est cassé, il suffit d'attendre (v607). */
export type Refus = { ok: false; phrase: string; pause?: true }
export const REFUS_SESSION: Refus = { ok: false, phrase: "Votre session a expiré. Reconnectez-vous puis réessayez." }
export const REFUS_ACCES: Refus = { ok: false, phrase: "Cette annonce est introuvable, ou votre compte n'y a pas accès." }
export const REFUS_FORMULE: Refus = { ok: false, phrase: "Le Studio est inclus dans la formule Établissement. Vos annonces restent consultables, mais aucune nouvelle n'est générée." }
export const REFUS_RESEAU: Refus = { ok: false, phrase: "L'enregistrement a échoué. Vérifiez votre connexion puis réessayez." }
export const REFUS_ROLE: Refus = { ok: false, phrase: "Votre rôle dans l'équipe permet de consulter le Studio, pas de le modifier. Demandez au propriétaire du compte de vous passer « éditeur »." }
export const REFUS_REGLAGES: Refus = { ok: false, phrase: "Le destinataire des récapitulatifs et l'envoi automatique se règlent par le propriétaire du compte ou un administrateur de l'équipe." }
export const REFUS_DEBIT: Refus = { ok: false, phrase: "Beaucoup de demandes en peu de temps. Réessayez dans quelques minutes.", pause: true }
export { UUID } from "@/lib/studio/identifiant"

/** Le rôle de la personne connectée sur ce compte : « owner », son rôle d'équipe, ou null. */
export async function roleSur(e: Espace, proprietaire: string): Promise<TeamRole | null> {
  if (proprietaire === e.userId) return "owner"
  // Une équipe ne vaut que si le plan du propriétaire la comprend (même règle que la
  // base, `equipe_ouverte`) : revenu au gratuit, ses membres n'y ont plus accès.
  if (!canTeam(await planDuCompte(e, proprietaire))) return null
  const { data: equipes } = await e.admin.from("teams").select("id").eq("owner_id", proprietaire)
  const ids = (equipes ?? []).map((x: any) => x.id as string)
  if (!ids.length) return null
  const { data: membres } = await e.admin.from("team_members").select("role").eq("user_id", e.userId).in("team_id", ids)
  const roles: TeamRole[] = (membres ?? []).map((x: any) => x.role as TeamRole).filter((r: TeamRole) => r in ROLE_RANK)
  return roles.sort((a: TeamRole, b: TeamRole) => ROLE_RANK[b] - ROLE_RANK[a])[0] ?? null
}
export const peutEcrire = async (e: Espace, proprietaire: string) => roleAtLeast(await roleSur(e, proprietaire), "editor")
/** Plafond par compte : vrai si l'opération peut partir. */
export const dansLeDebit = (quoi: string, proprietaire: string, max: number) => rateLimit(`studio-${quoi}:${proprietaire}`, max, 3600_000)

export async function ouvrir(projetId: string): Promise<{ e: Espace; p: Record<string, any> & { actif: boolean } } | Refus> {
  const e = await espaceStudio()
  if (!e) return REFUS_SESSION
  const p = await projetAccessible(e, projetId)
  if (!p) return REFUS_ACCES
  // Toutes les actions sur un projet écrivent, rendent ou décident : un lecteur s'arrête ici.
  if (!(await peutEcrire(e, p.user_id))) return REFUS_ROLE
  return { e, p }
}

// ── Retouches : bornées, sur des éléments que le modèle connaît ──────────────

export const nombre = (v: unknown, min: number, max: number): number | undefined =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v * 1000) / 1000)) : undefined

export async function retouchesValides(brut: unknown, modeleId: string, usage: Usage): Promise<Retouches | null> {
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
export type ReponseProjet = { ok: true; projet: EtatProjetVu } | { ok: false; phrase: string; conflit?: EtatProjetVu }

/** Les formats dont le projet suit déjà les supports (ceux réglés à sa création), sinon ceux du modèle. */
export async function formatsSuivis(e: Espace, projetId: string, formatsDuModele: readonly FormatId[]): Promise<FormatId[]> {
  return (await supportsEtFormats(e, projetId, formatsDuModele)).formats
}

/** J4 : les supports lus UNE fois, et les formats qui en découlent (assurerSupports les relisait). */
export async function supportsEtFormats(e: Espace, projetId: string, formatsDuModele: readonly FormatId[]): Promise<{ lus: any[]; formats: FormatId[] }> {
  const { data } = await e.admin.from("studio_supports").select(COLONNES_SUPPORT).eq("projet_id", projetId)
  const lus = (data ?? []) as any[]
  return { lus, formats: formatsDesSupports(lus, formatsDuModele) }
}

function formatsDesSupports(data: any[], formatsDuModele: readonly FormatId[]): FormatId[] {
  const suivis = new Set(data.map((s: any) => s.support))
  const parFormat: Record<string, FormatId> = { story: "story", rappel: "rappel", post: "post", affiche: "a4" }
  const f = [...suivis].map(s => parFormat[s as string]).filter((x): x is FormatId => !!x && formatsDuModele.includes(x))
  return f.length ? f : [...formatsDuModele]
}

export const vue = (p: Record<string, any>): EtatProjetVu => ({
  version: p.version, faits: p.faits, retouches: p.retouches ?? {}, etat: p.etat, conflits: p.conflits ?? [], modele_id: p.modele_id,
  a_confirmer: p.a_confirmer ?? [], alcool: !!p.alcool, relu_version: p.relu_version ?? null, alertes: p.alertes ?? [],
})

/** Depuis la naissance de l'annonce (mesure : jamais de contenu, une durée). */
export const depuisLaNaissance = (p: Record<string, any>) => { const t = Date.parse(p.cree_le ?? ""); return Number.isFinite(t) ? Date.now() - t : null }

/** La date ou l'heure changée APRÈS une confirmation : une correction (mesure seulement). */
export async function noterCorrectionDeDate(e: Espace, p: Record<string, any>, version: number) {
  try {
    const { data } = await e.admin.from("studio_evenements").select("id").eq("projet_id", p.id).eq("nom", "date_confirmee").order("id").limit(1)
    if (data?.length) await noterEvenement(e.admin, evenement("date_corrigee", `corrige:${p.id}:${version}`, p.user_id, { projet_id: p.id, usage: p.usage }))
  } catch { /* la mesure ne casse rien */ }
}

/**
 * Seule la légende a changé : l'image est la même, la version aussi — les
 * fichiers déjà prêts le restent et une annonce relue n'est pas à relire.
 * L'écriture garde le verrou de version (rien n'est écrasé à l'aveugle).
 */
export async function ecrireLaLegende(e: Espace, p: Record<string, any>, versionAttendue: number, faits: Record<string, unknown>): Promise<ReponseProjet> {
  const { data, error } = await surLaLigneLue(e.admin.from("studio_projets").update({ faits, maj_le: new Date().toISOString() }), p, versionAttendue).select("*")
  if (error) return REFUS_RESEAU
  if (data?.length) return { ok: true, projet: vue(data[0]) }
  const { data: distant } = await e.supabase.from("studio_projets").select("*").eq("id", p.id).maybeSingle()
  return { ok: false, phrase: "Cette annonce a été modifiée ailleurs entre-temps. Voici la version enregistrée ; vos changements sont gardés à côté.", conflit: distant ? vue(distant) : undefined }
}

export async function ecrireProjet(e: Espace, p: Record<string, any>, versionAttendue: number, patch: Record<string, unknown>): Promise<ReponseProjet> {
  // L'état n'est jamais saisi : il se calcule (conflit, retrait, date à confirmer, relecture).
  const fusion = { conflits: [], a_confirmer: [], ...p, ...patch, version: versionAttendue + 1 } as unknown as Projet
  patch = { ...patch, etat: etatDuProjet(fusion) }
  const { data, error } = await surLaLigneLue(e.admin.from("studio_projets").update({ ...patch, version: versionAttendue + 1, maj_le: new Date().toISOString() }), p, versionAttendue).select("*")
  if (error) return REFUS_RESEAU
  if (!data?.length) {
    const { data: distant } = await e.supabase.from("studio_projets").select("*").eq("id", p.id).maybeSingle()
    return { ok: false, phrase: "Cette annonce a été modifiée ailleurs entre-temps. Voici la version enregistrée ; vos changements sont gardés à côté.", conflit: distant ? vue(distant) : undefined }
  }
  const neuf = data[0]
  // Les supports déjà publiés passent « à relire » : le fichier diffusé n'est pas touché.
  const m = modele(neuf.modele_id, neuf.usage)
  if (m) { const s = await supportsEtFormats(e, neuf.id, m.formats); await assurerSupports(e.admin, neuf.id, neuf.user_id, s.formats, neuf.version, neuf, s.lus) }
  return { ok: true, projet: vue(neuf) }
}

/**
 * Les faits corrigés par le gérant, validés champ par champ contre le modèle.
 * Partagé par l'enregistrement et par le retour à un état précédent.
 */
export function faitsCorriges(p: Record<string, any>, m: NonNullable<ReturnType<typeof modele>>, demandes: Record<string, unknown>): Refus | { patch: Record<string, unknown>; confirmeeEnTapant: boolean; corrigee: boolean } {
  const patch: Record<string, unknown> = {}
  let confirmeeEnTapant = false, corrigee = false
  {
    const faits = { ...p.faits }
    for (const [k, v] of Object.entries(demandes)) {
      if (k === "legende" || k === "legende_source" || k === "police_titre" || k === "accent") continue // rangés plus bas, une fois les faits corrigés
      if (k === "serie") continue // L5 : la série a son propre geste (`mettreEnSerie`) ; celle de la base reste
      if (k === "intitule") continue // le nom de l'annonce a son propre geste (`renommerProjet`) : ici, celui de la base reste
      const champ = m.champs.find(c => c.id === k)
      // L'éditeur renvoie TOUS les faits, y compris ceux que le serveur pose
      // (statut, QR, photo et son attestation…) : inchangés, ils passent ;
      // modifiés, ils sont refusés — seul le serveur les écrit.
      if (!champ && v === (p.faits?.[k] ?? undefined)) continue
      if (!champ) return { ok: false, phrase: "Ce champ n'existe pas dans ce style." }
      const ok = faitValide(champ, v)
      if (ok === null) return { ok: false, phrase: `« ${champ.libelle} » : ${champ.type === "date" ? "choisissez une date valide." : champ.facultatif ? `${champ.max} signes au plus.` : `obligatoire, ${champ.max} signes au plus.`}` }
      faits[k] = ok
    }
    if (p.usage === "fermeture" && faits.debut && faits.fin && faits.fin < faits.debut) return { ok: false, phrase: "Le dernier jour fermé doit venir après le premier." }
    patch.faits = faits
    // Un fait corrigé qui tranche un conflit le fait disparaître.
    patch.conflits = (p.conflits ?? []).filter((c: any) => !(c.champ in (demandes)))
    // Une date que le gérant TAPE lui-même est confirmée par lui.
    // Une date ou une heure que le gérant TAPE lui-même est confirmée par lui.
    const tapes = ["date", "heure"].filter(c => faits[c] !== p.faits[c])
    if (tapes.some(c => (p.a_confirmer ?? []).includes(c))) { patch.a_confirmer = (p.a_confirmer ?? []).filter((c: string) => !tapes.includes(c)); confirmeeEnTapant = true }
    else if (tapes.length) corrigee = true
    // P0.1 : un texte corrigé qui parle d'alcool est repéré ; la mention ne se vide pas.
    // J13 : la légende lue est celle demandée (absente = retour à la proposée), pas l'ancienne.
    const aLire = { ...faits, legende: typeof demandes.legende === "string" ? demandes.legende : "" }
    const a = alcoolApresCorrection({ usage: p.usage, alcoolAvant: !!p.alcool, faits: aLire, porteMention: m.champs.some(c => c.id === "mention"), mentionVideeExpres: "mention" in demandes })
    if (!a.ok) return { ok: false, phrase: a.phrase }
    // Les libertés (v526) : la police du titre parmi celles du style, un accent qui se détache du fond du style.
    const fond = couleursSures(m.palette && a.faits.couleurs !== "page" ? m.palette : p.identite?.couleurs).fond
    const libres = rangerLesLibertes(a.faits, demandes, fond)
    if ("refus" in libres) return { ok: false, phrase: libres.refus as string }
    // La légende écrite par le gérant (v525) : rangée avec la proposée qu'il avait sous les yeux.
    const avecLegende = rangerLaLegende(p.usage, libres, demandes, (patch.a_confirmer as string[] | undefined) ?? p.a_confirmer ?? [])
    if (!avecLegende) return { ok: false, phrase: `La légende : ${LEGENDE_MAX.toLocaleString("fr-FR")} signes au plus.` }
    patch.faits = avecLegende
    if (a.alcool && !p.alcool) patch.alcool = true
  }
  return { patch, confirmeeEnTapant, corrigee }
}

/** Les mesures qui suivent une écriture réussie : date confirmée en la tapant, ou corrigée après coup. */
export async function noterLaDate(e: Espace, p: Record<string, any>, rep: ReponseProjet, f: { confirmeeEnTapant: boolean; corrigee: boolean }) {
  if (rep.ok && f.confirmeeEnTapant) await noterEvenement(e.admin, evenement("date_confirmee", `confirme:${p.id}:${rep.projet.version}`, p.user_id, { projet_id: p.id, usage: p.usage, origine: "saisie", duree_ms: depuisLaNaissance(p) }))
  else if (rep.ok && f.corrigee) await noterCorrectionDeDate(e, p, rep.projet.version)
}

/**
 * G2 (côté serveur) : le poids réel d'une photo importée, lu dans le stockage. Le navigateur la réduit
 * avant l'envoi, mais un client peut déposer autre chose dans son dossier : trop lourde, le fichier
 * sortirait sans elle. Stockage injoignable : la saisie passe (refusDuPoidsImporte).
 */
export async function refusDuPoidsDeLImport(admin: Espace["admin"], url: string): Promise<string | null> {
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
