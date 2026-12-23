// purgeDesPhotos.ts — J8 : une photo importée que plus rien ne porte depuis 90 jours s'en va seule.
//
// Décision du 23 déc. (point 16). Le gérant pouvait déjà retirer ses photos à la main (v676) ;
// celles qu'il oublie ne s'accumulent plus. La règle, au moindre doute, garde la photo :
//
//   · âge lu dans le NOM (`studio-<instant>-…`, posé par le serveur à l'envoi), jamais deviné ;
//   · « porte » = la fonction `studio_photos_utilisees` (migration 20261224090000) trouve le nom
//     dans une ligne quelconque — page, bloc, QR, création, version… La bibliothèque d'images
//     du builder liste tout le dossier : une photo importée a pu finir sur une page ;
//   · fonction absente ou en erreur : rien n'est retiré (le cron reste vert, la purge inerte) ;
//   · borné : quelques dossiers par jour, à tour de rôle, et 100 fichiers au plus.

import { estUnNomDImport } from "./photoImportee"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Base = any

export const PHOTOS_GARDEES_JOURS = 90
export const DOSSIERS_PAR_PASSAGE = 40
export const PHOTOS_PAR_PASSAGE = 100
const SEAU = "page-assets"
const JOUR = 86_400_000
const DOSSIER = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** L'instant d'import écrit dans le nom, ou null. Pure. */
export function importeeLe(nom: unknown): number | null {
  if (!estUnNomDImport(nom)) return null
  const t = Number(nom.split("-")[1])
  return Number.isFinite(t) ? t : null
}

/** Assez ancienne pour être examinée (90 jours pleins). Une date à venir n'est jamais ancienne. Pure. */
export function assezAncienne(nom: unknown, maintenant: Date, jours = PHOTOS_GARDEES_JOURS): boolean {
  const t = importeeLe(nom)
  return t !== null && t <= maintenant.getTime() && maintenant.getTime() - t >= jours * JOUR
}

/** Les dossiers visités aujourd'hui : une fenêtre qui tourne d'un jour à l'autre, tous vus en ⌈n/taille⌉ jours. Pure. */
export function dossiersDuJour(dossiers: readonly string[], maintenant: Date, taille = DOSSIERS_PAR_PASSAGE): string[] {
  const tries = [...new Set(dossiers.filter(d => DOSSIER.test(d)))].sort()
  if (tries.length <= taille) return tries
  const tours = Math.ceil(tries.length / taille)
  const debut = (Math.floor(maintenant.getTime() / JOUR) % tours) * taille
  return tries.slice(debut, debut + taille)
}

export type BilanPhotos = { examinees: number; retirees: number; inerte: boolean }

/** Retire les photos importées de plus de 90 jours que plus rien ne porte. Jamais bloquant. */
export async function purgerPhotosImportees(admin: Base, maintenant: Date, max = PHOTOS_PAR_PASSAGE): Promise<BilanPhotos> {
  const b: BilanPhotos = { examinees: 0, retirees: 0, inerte: false }
  const { data: racine, error } = await admin.storage.from(SEAU).list("", { limit: 1000, sortBy: { column: "name", order: "asc" } })
  if (error || !Array.isArray(racine)) return b
  for (const dossier of dossiersDuJour(racine.map((f: { name?: unknown }) => String(f?.name ?? "")), maintenant)) {
    if (b.retirees >= max) break
    const { data: fichiers, error: e } = await admin.storage.from(SEAU).list(dossier, { limit: 100, search: "studio-", sortBy: { column: "name", order: "asc" } })
    if (e || !Array.isArray(fichiers)) continue
    const anciens = fichiers.map((f: { name?: unknown }) => f?.name).filter((n: unknown): n is string => assezAncienne(n, maintenant)).slice(0, max - b.retirees)
    if (!anciens.length) continue
    b.examinees += anciens.length
    const { data: portees, error: refus } = await admin.rpc("studio_photos_utilisees", { noms: anciens })
    // Sans la fonction (ou au moindre souci), on ne sait pas : on garde tout, et on s'arrête là.
    if (refus || !Array.isArray(portees)) { b.inerte = true; return b }
    const gardees = new Set(portees.map(String))
    const aRetirer = anciens.filter(n => !gardees.has(n)).map(n => `${dossier}/${n}`)
    if (!aRetirer.length) continue
    const { error: stockage } = await admin.storage.from(SEAU).remove(aRetirer)
    if (!stockage) b.retirees += aRetirer.length
  }
  return b
}
