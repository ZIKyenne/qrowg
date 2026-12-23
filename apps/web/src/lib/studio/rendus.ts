import "server-only"

// rendus.ts — les fichiers d'une création (J12 : sorti de moteur.ts).
//
//   assurerExport           (projet, version, format, écran) → fichier privé, une fois
//   assurerExportsDuProjet  tous les fichiers d'une version
//   reprendreExports        filet : fichiers en échec ou abandonnés en cours
//   purgerAnciensFichiers   les fichiers des versions remplacées, après 30 jours
//
// Un export prêt n'est jamais refait ; un export en échec se relance SEUL.

import { accesAuStudio, REFUS_IMPRIMEUR_EN_ESSAI } from "./acces"
import { avecFiligrane, cheminDuFichier, fichierDEssai } from "./filigrane"
import { modele, sceneDuProjet, ecransDu } from "./modeles"
import { baseDuNom, nomDeFichier } from "./projets"
import { PAPIERS, estUnPapier, type FichierId, type FormatId } from "./scene"
import { evenement, noterEvenement, noterExportReussi } from "./mesures"
import { qrDeConfiance } from "./destination"
import { qrDuTirage, tiragesOuverts } from "./tirages"
import { echecAttendu } from "./causeDEchec"
import { bilanDeLEssai, lireLEssai, REFUS_ESSAI_TERMINE } from "./essai"
import { enParallele } from "./enParallele"
import { BUCKET, COLONNES_PROJET, TENTATIVES_MAX, abandonne, court, envDuServeur, planDe, rendreParDefaut, signaler, type Base, type Dependances } from "./socle"

/** J2 : deux rendus à la fois — chacun tient une image entière en mémoire. */
export const RENDUS_SIMULTANES = 2

export type EtatExport = { format: FichierId; ecran?: number; statut: "pret" | "echec" | "en_cours"; fichier: string | null; erreur?: string | null }

/** Fige la version courante du projet (immuable : un second appel ne la réécrit pas). */
async function figerVersion(admin: Base, p: any) {
  const { data } = await admin.from("studio_versions").select("version").eq("projet_id", p.id).eq("version", p.version).maybeSingle()
  if (data) return
  await admin.from("studio_versions").insert({ projet_id: p.id, version: p.version, user_id: p.user_id, modele_id: p.modele_id, modele_version: p.modele_version, faits: p.faits, retouches: p.retouches, identite: p.identite })
}

/** `format` : un format de l'éditeur, ou un papier tiré de l'affiche A4 (v530) — même scène, autre feuille. */
export async function assurerExport(admin: Base, projetId: string, format: FichierId, deps: Dependances = {}, ecran = 1): Promise<EtatExport> {
  const papier = estUnPapier(format) ? format : undefined
  const deScene: FormatId = estUnPapier(format) ? "a4" : format
  const { data: p } = await admin.from("studio_projets").select(COLONNES_PROJET).eq("id", projetId).maybeSingle()
  if (!p) return { format, ecran, statut: "echec", fichier: null, erreur: "Projet introuvable." }
  const m = modele(p.modele_id, p.usage)
  if (!m || !m.formats.includes(deScene)) return { format, ecran, statut: "echec", fichier: null, erreur: "Format indisponible pour ce modèle." }
  const ecrans = ecransDu(m, deScene, p.faits)
  if (!Number.isInteger(ecran) || ecran < 1 || ecran > ecrans) return { format, ecran, statut: "echec", fichier: null, erreur: "Cet écran n'existe pas pour cette version." }
  await figerVersion(admin, p)

  // v541 : en essai, le fichier porte un filigrane et le fichier d'imprimeur reste à la formule.
  const env = envDuServeur()
  const essai = accesAuStudio(await planDe(admin, p.user_id), env.essai) !== "complet"
  if (essai && papier && PAPIERS[papier].imprimeur) return { format, ecran, statut: "echec", fichier: null, erreur: REFUS_IMPRIMEUR_EN_ESSAI }
  const { data: ex } = await admin.from("studio_exports").select("id, statut, fichier, chemin, tentatives, maj_le").eq("projet_id", projetId).eq("version", p.version).eq("format", format).eq("ecran", ecran).maybeSingle()
  // Un fichier rendu en essai, pour un compte passé à la formule depuis : il se refait, sans filigrane.
  const aRefaire = ex?.statut === "pret" && !essai && fichierDEssai(ex.chemin) ? (ex.chemin as string) : null
  if (ex?.statut === "pret" && !aRefaire) return { format, ecran, statut: "pret", fichier: ex.fichier }
  // K3 : l'essai fini, un fichier déjà prêt reste téléchargeable ; aucun nouveau n'est préparé.
  if (essai) { const lu = await lireLEssai(admin, p.user_id); if (lu && bilanDeLEssai(lu, new Date()).termine) return { format, ecran, statut: "echec", fichier: null, erreur: REFUS_ESSAI_TERMINE } }
  // Un rendu en cours depuis moins de 3 minutes appartient à un autre traitement —
  // « relancer » compris : relancer reprend un échec, il ne double pas un rendu en cours.
  if (ex?.statut === "en_cours" && Date.now() - Date.parse(ex.maj_le ?? 0) < 180_000) return { format, ecran, statut: "en_cours", fichier: null }

  let id = ex?.id as string | undefined
  const tentative = (ex?.tentatives ?? 0) + 1
  if (!id) {
    const { data: cree, error } = await admin.from("studio_exports").insert({ projet_id: projetId, user_id: p.user_id, version: p.version, format, ecran, statut: "en_cours", tentatives: 1 }).select("id").maybeSingle()
    if (error || !cree) return { format, ecran, statut: "en_cours", fichier: null }
    id = cree.id
  } else {
    await admin.from("studio_exports").update({ statut: "en_cours", tentatives: (ex.tentatives ?? 0) + 1, erreur: null, maj_le: new Date().toISOString() }).eq("id", id)
  }

  const debut = Date.now()
  const mesure = (nom: "export_reussi" | "export_echoue", octets?: number) =>
    evenement(nom, `export:${id}:${tentative}`, p.user_id, { projet_id: p.id, usage: p.usage, format, duree_ms: Date.now() - debut, octets })
  try {
    // Le QR imprimé ne mène que chez QRowg, quoi que contienne la ligne.
    let faits = p.faits?.qr && !qrDeConfiance(p.faits.qr, env.appUrl) ? { ...p.faits, qr: "" } : p.faits
    // v539 : l'affiche (A4 et ses autres papiers) porte SON QR, pour compter ses scans à part.
    // Sans drapeau, ou si le tirage ne peut pas être fait, elle garde le QR de la page.
    if (deScene === "a4" && faits?.qr && !essai && tiragesOuverts(env.tirages)) {
      const duTirage = await qrDuTirage(admin, p, env.appUrl, await planDe(admin, p.user_id))
      if (duTirage && qrDeConfiance(duTirage, env.appUrl)) faits = { ...faits, qr: duTirage }
    }
    const composee = sceneDuProjet(m, deScene, faits, p.identite, p.retouches, { ecran, aConfirmer: p.a_confirmer ?? [] })
    const f = await (deps.rendre ?? rendreParDefaut)(essai ? avecFiligrane(composee) : composee, papier)
    const fichier = nomDeFichier(baseDuNom(p), format, p.version, f.extension, ecran, ecrans)
    const chemin = cheminDuFichier(p.user_id, p.id, p.version, fichier, essai)
    const { error } = await admin.storage.from(BUCKET).upload(chemin, f.octets, { contentType: f.type, upsert: true })
    if (error) throw new Error(error.message)
    // Non inscrit, le visuel n'est pas téléchargeable : il n'est pas « prêt » (v507).
    const { error: inscription } = await admin.from("studio_exports").update({ statut: "pret", chemin, fichier, octets: f.octets.length, erreur: null, maj_le: new Date().toISOString() }).eq("id", id)
    if (inscription) throw new Error(inscription.message)
    if (aRefaire && aRefaire !== chemin) await admin.storage.from(BUCKET).remove([aRefaire]).catch(() => {})
    await noterExportReussi(admin, mesure("export_reussi", f.octets.length), new Date())
    return { format, ecran, statut: "pret", fichier }
  } catch (e) {
    await admin.from("studio_exports").update({ statut: "echec", erreur: court(e), maj_le: new Date().toISOString() }).eq("id", id)
    await noterEvenement(admin, mesure("export_echoue"))
    if (!echecAttendu(court(e))) {
      await signaler(admin, `rendu ${format}`, e)
      if (abandonne(tentative)) await signaler(admin, `rendu ${format} abandonné`, `${tentative} tentatives, plus de reprise`)
    }
    return { format, ecran, statut: "echec", fichier: null, erreur: court(e) }
  }
}

/**
 * Tous les fichiers d'une version : chaque format retenu, chaque écran. Un échec n'arrête pas les autres.
 * `jusqua` (J1) : instant (ms, horloge réelle) après lequel on ne commence plus de rendu — ce qui reste se
 * prépare à l'ouverture de la création (l'éditeur le fait seul, v524) ou au passage suivant.
 */
export async function assurerExportsDuProjet(admin: Base, projetId: string, formats: readonly FormatId[], deps: Dependances = {}, opts: { jusqua?: number } = {}): Promise<EtatExport[]> {
  const { data: p } = await admin.from("studio_projets").select("usage, etat, modele_id, faits").eq("id", projetId).maybeSingle()
  if (!p || p.etat === "source_annulee" || p.etat === "ecarte") return []
  const m = modele(p.modele_id, p.usage)
  if (!m) return []
  // J2 : deux rendus à la fois (ils se faisaient l'un derrière l'autre) ; la version est figée AVANT, une fois.
  const aRendre = formats.filter(x => m.formats.includes(x)).flatMap(f => Array.from({ length: ecransDu(m, f, p.faits) }, (_, i) => ({ f, e: i + 1 })))
  if (!aRendre.length) return []
  const { data: complet } = await admin.from("studio_projets").select(COLONNES_PROJET).eq("id", projetId).maybeSingle()
  if (complet) await figerVersion(admin, complet)
  return enParallele(aRendre, RENDUS_SIMULTANES, ({ f, e }) => assurerExport(admin, projetId, f, deps, e), () => opts.jusqua !== undefined && Date.now() >= opts.jusqua)
}

/**
 * J2 (éditeur) : quelques fichiers d'une même création, deux à la fois, la version figée UNE fois avant.
 * Le navigateur envoie ses actions serveur une à la fois (doc de Next 16, « Sequential dispatch ») : le
 * parallélisme ne peut se faire que dans une seule action. `permis` (le plafond) est consulté pour chacun.
 */
export async function assurerQuelquesExports<R>(admin: Base, projetId: string, demandes: readonly { format: FichierId; ecran: number }[], permis: () => Promise<boolean>, refus: R): Promise<(EtatExport | R)[]> {
  const { data: complet } = await admin.from("studio_projets").select(COLONNES_PROJET).eq("id", projetId).maybeSingle()
  if (complet) await figerVersion(admin, complet)
  return enParallele(demandes, RENDUS_SIMULTANES, async d => ((await permis()) ? assurerExport(admin, projetId, d.format, {}, d.ecran) : refus))
}

/** Délai avant qu'un fichier en échec soit relancé par le filet : laisse à
 *  l'utilisateur qui vient de cliquer « Relancer » le temps de voir le résultat. */
export const EXPORT_REPRISE_APRES_MS = 5 * 60_000

/**
 * Reprend les FICHIERS en échec ou abandonnés en cours de rendu, de la version
 * courante de leur création. Sans ça, une création faite à la demande (aucune
 * tâche de préparation derrière) gardait ses fichiers en échec pour toujours :
 * le filet ne connaissait que les tâches. Borné par `TENTATIVES_MAX`.
 */
export async function reprendreExports(admin: Base, now: Date, opts: { userId?: string; max?: number; jusqua?: number } = {}, deps: Dependances = {}): Promise<number> {
  let q = admin.from("studio_exports").select("id, projet_id, version, format, ecran, statut, tentatives, maj_le").in("statut", ["echec", "en_cours"]).lt("tentatives", TENTATIVES_MAX)
  if (opts.userId) q = q.eq("user_id", opts.userId)
  const { data } = await q.order("maj_le", { ascending: true }).limit(50)
  const max = opts.max ?? 10
  const versions = new Map<string, number | null>()
  let n = 0
  for (const x of data ?? []) {
    if (n >= max || (opts.jusqua !== undefined && Date.now() >= opts.jusqua)) break
    const age = now.getTime() - Date.parse(x.maj_le ?? 0)
    if (age < (x.statut === "en_cours" ? 600_000 : EXPORT_REPRISE_APRES_MS)) continue
    if (!versions.has(x.projet_id)) {
      const { data: p } = await admin.from("studio_projets").select("version").eq("id", x.projet_id).maybeSingle()
      versions.set(x.projet_id, p?.version ?? null)
    }
    // Une ancienne version ne se refait pas : sa ligne sans fichier ne sert plus à
    // rien, et resterait en tête de cette file à chaque passage.
    if (versions.get(x.projet_id) !== x.version) { await admin.from("studio_exports").delete().eq("id", x.id).neq("statut", "pret"); continue }
    await assurerExport(admin, x.projet_id, x.format as FormatId, deps, x.ecran ?? 1)
    n++
  }
  return n
}

/** Les fichiers d'une ancienne version ne se téléchargent plus (seule la version
 *  courante se diffuse) : passé ce délai, ils sont retirés du stockage. */
export const PURGE_APRES_JOURS = 30

/** J8 : combien de fichiers un passage peut retirer, et combien de lignes il peut parcourir pour les trouver. */
export const PURGE_PAR_PASSAGE = 200
const PAGE_DE_PURGE = 100, PAGES_DE_PURGE = 10

/** Retire les fichiers des versions remplacées depuis plus de trente jours. Borné, et
 *  jamais la version courante : la ligne ne part que si le fichier est parti.
 *  J8 : la lecture avance page par page. Avant, elle relisait chaque jour les 40 plus anciens ;
 *  s'ils étaient tous de versions courantes (des annonces stables), plus rien ne partait. */
export async function purgerAnciensFichiers(admin: Base, now: Date, max = PURGE_PAR_PASSAGE): Promise<number> {
  const avant = new Date(now.getTime() - PURGE_APRES_JOURS * 86_400_000).toISOString()
  const versions = new Map<string, number | null>()
  let n = 0, curseur: string | null = null
  for (let page = 0; page < PAGES_DE_PURGE && n < max; page++) {
    let q = admin.from("studio_exports").select("id, projet_id, version, chemin, maj_le").eq("statut", "pret").lt("maj_le", avant)
    if (curseur) q = q.gt("maj_le", curseur)
    const { data } = await q.order("maj_le", { ascending: true }).limit(PAGE_DE_PURGE)
    const lignes = (data ?? []) as { id: string; projet_id: string; version: number; chemin: string | null; maj_le: string }[]
    for (const x of lignes) {
      if (n >= max) break
      if (!versions.has(x.projet_id)) {
        const { data: p } = await admin.from("studio_projets").select("version").eq("id", x.projet_id).maybeSingle()
        versions.set(x.projet_id, p ? p.version : null)
      }
      const courante = versions.get(x.projet_id)
      if (courante === null || courante === undefined || x.version >= courante) continue
      if (x.chemin) { const { error } = await admin.storage.from(BUCKET).remove([x.chemin]); if (error) continue }
      await admin.from("studio_exports").delete().eq("id", x.id)
      n++
    }
    if (lignes.length < PAGE_DE_PURGE) break
    curseur = lignes[lignes.length - 1].maj_le
  }
  return n
}

