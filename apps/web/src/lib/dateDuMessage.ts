// dateDuMessage.ts — quand un message est arrivé, dit comme on le dirait au comptoir.
//
// 1er janv. 2027 : la boîte de réception écrivait « 1er janv. à 0 h 58 » pour un
// message reçu dans la nuit ; « Aujourd'hui à 0 h 58 » se lit sans calcul. Hier
// pareil. Au-delà, la date courte, avec l'année seulement si elle n'est pas
// l'année en cours (sauf quand l'écran est trop étroit pour l'écrire : `annee: false`).
import { dateLisible } from "./jourDuCommerce"

/** L'heure à la française : « 4 h 57 », pas « 04:57 ». */
export function heureFr(d: Date): string {
  return dateLisible(d, { hour: "2-digit", minute: "2-digit" }).replace(/^0(\d)/, "$1").replace(":", "\u00a0h\u00a0")
}

const JOUR: Intl.DateTimeFormatOptions = { day: "numeric", month: "numeric", year: "numeric" }

export function dateDuMessage(iso: string, { maintenant = new Date(), annee = true }: { maintenant?: Date; annee?: boolean } = {}): string {
  const d = new Date(iso)
  const jour = dateLisible(d, JOUR)
  if (jour === dateLisible(maintenant, JOUR)) return `Aujourd'hui à ${heureFr(d)}`
  if (jour === dateLisible(new Date(maintenant.getTime() - 86_400_000), JOUR)) return `Hier à ${heureFr(d)}`
  const memeAnnee = dateLisible(d, { year: "numeric" }) === dateLisible(maintenant, { year: "numeric" })
  const options: Intl.DateTimeFormatOptions = annee && !memeAnnee
    ? { day: "numeric", month: "short", year: "numeric" }
    : { day: "numeric", month: "short" }
  return `${dateLisible(d, options)} à ${heureFr(d)}`
}

/** « 2 nov. », ou « 2 nov. 2026 » quand ce n'est pas l'année en cours : après le
 *  1er janvier, « Créée le 3 oct. » ne disait plus de quelle année. */
export function dateCourte(iso: string, maintenant = new Date()): string {
  const memeAnnee = dateLisible(iso, { year: "numeric" }) === dateLisible(maintenant, { year: "numeric" })
  return dateLisible(iso, memeAnnee ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" })
}

/** « aujourd'hui », « hier », sinon `dateCourte` : pour « Dernier clic : … ». */
export function jourCourt(iso: string, maintenant = new Date()): string {
  const jour = dateLisible(iso, JOUR)
  if (jour === dateLisible(maintenant, JOUR)) return "aujourd'hui"
  if (jour === dateLisible(new Date(maintenant.getTime() - 86_400_000), JOUR)) return "hier"
  return dateCourte(iso, maintenant)
}

/** Pour une phrase : « Utilisée aujourd'hui », « Utilisée hier », « Utilisée le 2 nov. ». */
export function leJour(iso: string, maintenant = new Date()): string {
  const j = jourCourt(iso, maintenant)
  return j === "aujourd'hui" || j === "hier" ? j : `le ${j}`
}
