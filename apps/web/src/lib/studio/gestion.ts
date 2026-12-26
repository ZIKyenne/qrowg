// gestion.ts — gérer ses créations (v527) : les nommer, les copier, retrouver
// une version précédente. Module PUR (importé côté navigateur et serveur).
//
// Le nom donné par le gérant vit dans les faits (`intitule`) : aucune colonne
// de plus, et tout lecteur de titre passe déjà par `titreDuProjet`. Il ne
// change pas l'image : le ranger ne crée pas de version.

import type { Usage } from "./changements"
import { jourEcrit, modele, type FaitsProjet } from "./modeles"
import { CHAMPS_DE } from "./champs"
import { titreDuProjet } from "./titres"

export const INTITULE_MAX = 60

/** Le nom tel qu'il sera rangé : une ligne, sans caractère de contrôle ; null s'il est invalide ou trop long. */
export function nettoyerIntitule(v: unknown): string | null {
  if (typeof v !== "string") return null
  const t = v.replace(/[\u0000-\u001F\u007F]+/g, " ").replace(/\s+/g, " ").trim()
  return t.length > INTITULE_MAX ? null : t
}

/** Les faits avec ce nom ; un nom vide rend le nom automatique. */
export function faitsRenommes(faits: FaitsProjet, intitule: string): FaitsProjet {
  const { intitule: _ancien, ...reste } = faits
  return intitule ? { ...reste, intitule } : reste
}

/** Le nom d'une copie : celui de l'original suivi de « (copie) », dans la limite d'un nom. */
export function nomDeLaCopie(titre: string): string {
  const suffixe = " (copie)"
  const base = titre.trim().replace(/( \(copie\))+$/, "")
  const place = INTITULE_MAX - suffixe.length
  return `${base.length > place ? `${base.slice(0, place - 1).trimEnd()}…` : base}${suffixe}`
}

/** E7 : l'annonce porte UNE date (soirée, match) — elle peut être refaite pour une autre. */
export function aUneDate(usage: Usage): boolean {
  return (CHAMPS_DE[usage] ?? []).some(c => c.id === "date" && c.type === "date")
}

/**
 * L4 : « la même soirée, la semaine d'après » — le même jour de la semaine que `date`, le premier APRÈS
 * aujourd'hui (une soirée d'il y a trois semaines revient au prochain vendredi, pas à un vendredi passé).
 * null : date invalide. Sans jour du commerce lisible, la semaine qui suit la date.
 */
export function memeJourApres(date: string, aujourdhui: string): string | null {
  if (!dateValide(date)) return null
  const jour = (s: string) => { const [a, m, j] = s.split("-").map(Number); return Date.UTC(a, m - 1, j) }
  const SEMAINE = 7 * 86_400_000
  const ref = dateValide(aujourdhui) ? jour(aujourdhui) : jour(date)
  let t = jour(date)
  if (t <= ref) t += Math.ceil((ref - t + 1) / SEMAINE) * SEMAINE
  // Calcul de calendrier pur (minuits UTC d'une date sans heure) : on relit les champs UTC, sans découper un horodatage.
  const d = new Date(t)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`
}

/** Une date du calendrier, écrite AAAA-MM-JJ, qui existe (pas de 31 février). */
export function dateValide(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  // Le jour existe si le calendrier le rend tel quel (le 30 février deviendrait le 2 mars).
  const [a, m, j] = v.split("-").map(Number)
  const d = new Date(Date.UTC(a, m - 1, j))
  return d.getUTCFullYear() === a && d.getUTCMonth() === m - 1 && d.getUTCDate() === j
}

/**
 * Les faits d'une copie (v527), ou — E7 — d'une copie pour une autre date : « la même soirée, vendredi
 * prochain ». La date choisie remplace l'ancienne, et ce qui appartenait à l'ancienne s'en va : l'état
 * « annulée » ou « reportée », la date initiale d'un report, la date telle que la page l'écrivait.
 * Le nom automatique porte déjà la date : la copie datée n'a pas de « (copie) », sauf nom donné à la main.
 * null : date invalide, ou annonce sans date unique.
 */
export function faitsDeLaCopie(usage: Usage, faits: FaitsProjet, date?: string): FaitsProjet | null {
  if (date === undefined) { const { serie: _r, ...sans } = faits; return faitsRenommes(sans, nomDeLaCopie(titreDuProjet({ usage, faits }))) }
  if (!aUneDate(usage) || !dateValide(date)) return null
  // L5 : une copie ne porte pas la série de l'original (une seule annonce la porte).
  const { statut: _s, date_initiale: _i, date_source: _d, serie: _r, ...reste } = faits
  const datee = { ...reste, date }
  return faits.intitule?.trim() ? faitsRenommes(datee, nomDeLaCopie(faits.intitule)) : faitsRenommes(datee, "")
}

/** Une version figée (celle dont des fichiers ont été préparés), telle que l'éditeur la montre. */
export type VersionVue = { version: number; le: string; modele_id: string; faits: Record<string, string>; retouches: unknown }

/** Les clés qui ne disent rien de l'image : le nom, la légende. */
const HORS_IMAGE = new Set(["intitule", "legende", "legende_source", "serie"])
const cle = (f: FaitsProjet) => JSON.stringify(Object.entries(f).filter(([k, v]) => !HORS_IMAGE.has(k) && v !== "" && v != null).sort(([a], [b]) => (a < b ? -1 : 1)))

/**
 * En quoi une version précédente diffère de l'actuelle, en lignes courtes
 * (trois au plus) : le style, puis les textes tels qu'ILS ÉTAIENT. Tableau
 * vide : l'image était la même.
 */
export function resumeDeVersion(usage: Usage, ancienne: { modele_id: string; faits: FaitsProjet; retouches?: unknown }, actuelle: { modele_id: string; faits: FaitsProjet; retouches?: unknown }): string[] {
  const lignes: string[] = []
  const m = modele(ancienne.modele_id, usage)
  // Un style retiré depuis se lit sous le nom de celui qui le remplace (`modele` le résout).
  if ((m?.id ?? ancienne.modele_id) !== actuelle.modele_id) lignes.push(`Style : ${m?.nom ?? "retiré depuis"}`)
  const champs = m?.champs ?? modele(actuelle.modele_id, usage)?.champs ?? []
  const differents = champs.filter(c => (ancienne.faits[c.id] ?? "") !== (actuelle.faits[c.id] ?? ""))
  for (const c of differents) {
    const v = ancienne.faits[c.id] ?? ""
    lignes.push(`${c.libelle} : ${!v ? "vide" : c.type === "date" ? jourEcrit(v) || v : v.length > 48 ? `${v.slice(0, 47).trimEnd()}…` : v}`)
  }
  if (!lignes.length && (cle(ancienne.faits) !== cle(actuelle.faits) || JSON.stringify(ancienne.retouches ?? {}) !== JSON.stringify(actuelle.retouches ?? {}))) lignes.push("Mise en page différente (photo, couleurs ou placement)")
  return lignes.length > 3 ? [...lignes.slice(0, 2), `et ${lignes.length - 2} autres différences`] : lignes
}

/**
 * Les faits d'une version, prêts à être repris : un texte facultatif ajouté
 * DEPUIS (absent de la version) est vidé — sinon il survivrait au retour.
 */
export function faitsDeLaVersion(usage: Usage, modeleId: string, faits: FaitsProjet): Record<string, string> {
  const vides = Object.fromEntries((modele(modeleId, usage)?.champs ?? []).filter(c => c.facultatif && !(c.id in faits)).map(c => [c.id, ""]))
  const { intitule: _nom, serie: _r, ...reste } = faits as Record<string, string>
  return { ...vides, ...reste }
}

/** « 12 déc. à 18 h 04 » : quand la version a été figée. */
export function dateDeVersion(iso: string, fuseau = "Europe/Paris"): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const j = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: fuseau }).format(d)
  const h = new Intl.DateTimeFormat("fr-FR", { hour: "numeric", minute: "2-digit", hour12: false, timeZone: fuseau }).format(d).replace(":", " h ")
  return `${j} à ${h}`
}
