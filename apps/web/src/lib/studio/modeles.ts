// modeles.ts — la galerie du Studio : modèles versionnés, champs, compositions.
//
// Un modèle a une identité (`id`) et une VERSION. Un projet retient la version
// qui l'a produit : améliorer un modèle dans la galerie ne change pas une
// affiche déjà imprimée. La mise à niveau d'un projet est un geste explicite.
//
// Chaque modèle déclare :
//   · ses usages et ses formats ;
//   · ses champs éditables (« Infos de l'annonce ») — communs à tous les formats ;
//   · une composition PROPRE à chaque format (une story n'est pas une affiche
//     étirée : zones masquées par Instagram, lecture à distance pour l'A4).
// Les éléments décoratifs complexes sont verrouillés par défaut. Module PUR.

import { FORMATS, composer, type Element, type FormatId, type Retouches, type Scene } from "./scene"
import type { Identite } from "./identite"
import type { Usage } from "./changements"
import { limite } from "@/lib/limitesDeSaisie"

export type Champ = { id: string; libelle: string; type: "texte" | "long" | "date"; facultatif?: boolean; aide?: string; max: number }

export type Modele = {
  id: string
  version: number
  nom: string
  usage: Usage
  famille: "graphique" | "message"
  description: string
  formats: FormatId[]
  champs: Champ[]
  disposition: (format: FormatId) => Element[]
}

// ── Dates en français, lues dans le jour du commerce (minuit UTC du jour local) ──

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
const jourIso = (iso: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "")
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null
}
const num = (n: number) => (n === 1 ? "1er" : String(n))

/** « mercredi 24 décembre » */
export function jourEcrit(iso: string, avecJour = true): string {
  const d = jourIso(iso)
  if (!d) return ""
  return `${avecJour ? JOURS[d.getUTCDay()] + " " : ""}${num(d.getUTCDate())} ${MOIS[d.getUTCMonth()]}`
}

/** « Mercredi 24 décembre », « Du 24 au 26 décembre », « Du 24 décembre au 2 janvier ». */
export function periodeEcrite(debut: string, fin: string): string {
  const d = jourIso(debut), f = jourIso(fin || debut)
  if (!d || !f) return ""
  if (d.getTime() === f.getTime()) { const t = jourEcrit(debut); return t.charAt(0).toUpperCase() + t.slice(1) }
  if (d.getUTCMonth() === f.getUTCMonth() && d.getUTCFullYear() === f.getUTCFullYear())
    return `Du ${JOURS[d.getUTCDay()]} ${num(d.getUTCDate())} au ${jourEcrit(fin)}`
  return `Du ${jourEcrit(debut)} au ${jourEcrit(fin)}`
}

export type FaitsProjet = Record<string, string>

/** Les textes affichés, tirés des faits communs. Un fait vide reste vide : rien n'est inventé. */
export function textesDesFaits(usage: Usage, f: FaitsProjet): Record<string, string> {
  const t: Record<string, string> = { ...f }
  if (usage === "fermeture") {
    t.periode = periodeEcrite(f.debut ?? "", f.fin ?? "")
    t.reouverture_phrase = f.reouverture ? `Réouverture ${jourEcrit(f.reouverture)}` : ""
    t.signature = [f.nom, f.instagram].filter(Boolean).join("  ·  ")
  }
  return t
}

/** La légende Instagram : faits seulement, aucune promesse ajoutée. */
export function legende(usage: Usage, f: FaitsProjet): string {
  const t = textesDesFaits(usage, f)
  if (usage === "fermeture") {
    const unJour = !f.fin || f.fin === f.debut
    const lignes = [
      `${f.surtitre || "Fermeture exceptionnelle"}`,
      unJour ? `Nous serons fermés ${jourEcrit(f.debut)}.` : `Nous serons fermés du ${jourEcrit(f.debut)} au ${jourEcrit(f.fin)}.`,
      t.reouverture_phrase ? `${t.reouverture_phrase}.` : "",
      f.message ? `\n${f.message}` : "",
      [f.nom, f.adresse].filter(Boolean).length ? `\n${[f.nom, f.adresse].filter(Boolean).join(" · ")}` : "",
    ]
    return lignes.filter(Boolean).join("\n").trim()
  }
  return ""
}

// ── Fermeture exceptionnelle ─────────────────────────────────────────────────

const CHAMPS_FERMETURE: Champ[] = [
  { id: "surtitre", libelle: "Titre", type: "texte", max: limite("studioTitre") },
  { id: "debut", libelle: "Premier jour fermé", type: "date", max: 10 },
  { id: "fin", libelle: "Dernier jour fermé", type: "date", max: 10 },
  { id: "reouverture", libelle: "Réouverture", type: "date", facultatif: true, aide: "Laissez vide si vous ne la connaissez pas : elle ne sera pas affichée.", max: 10 },
  { id: "message", libelle: "Message", type: "long", facultatif: true, max: limite("studioMessage") },
  { id: "nom", libelle: "Nom du commerce", type: "texte", max: limite("studioNom") },
  { id: "adresse", libelle: "Adresse", type: "texte", facultatif: true, max: limite("studioAdresse") },
  { id: "instagram", libelle: "Compte Instagram", type: "texte", facultatif: true, max: limite("studioInstagram") },
]

/** Bornes verticales utiles d'un format (hors zones masquées par Instagram). */
const utile = (f: FormatId) => ({ haut: FORMATS[f].zoneHaut + 0.03, bas: 1 - FORMATS[f].zoneBas - 0.03 })

const fermetureAffiche: Modele = {
  id: "fermeture-affiche",
  version: 1,
  nom: "Affiche encadrée",
  usage: "fermeture",
  famille: "graphique",
  description: "Cadre aux couleurs du commerce, dates en grand. Lisible de loin sur une porte.",
  formats: ["story", "post", "a4"],
  champs: CHAMPS_FERMETURE,
  disposition(format) {
    const { haut, bas } = utile(format)
    const a4 = format === "a4"
    const h = bas - haut
    const m = a4 ? 0.06 : 0.06
    return [
      { id: "cadre", libelle: "Cadre", genre: "cadre", x: m, y: haut - 0.01, w: 1 - 2 * m, h: h + 0.02, bordure: "primaire", epaisseur: 0.006, rayon: 0.01, verrouille: true },
      { id: "surtitre", libelle: "Titre", genre: "texte", champ: "surtitre", x: 0.12, y: haut + h * 0.08, w: 0.76, h: h * 0.08, taille: 0.042, lignes: 2, majuscules: true, espacement: 0.12, poids: 600, couleur: "accent" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.42, y: haut + h * 0.18, w: 0.16, h: 0.003, fond: "primaire", verrouille: true },
      { id: "fermes", libelle: "Annonce", genre: "texte", texte: "Nous serons fermés", x: 0.12, y: haut + h * 0.23, w: 0.76, h: h * 0.07, taille: 0.045, lignes: 1, couleur: "discret" },
      { id: "periode", libelle: "Dates", genre: "texte", champ: "periode", x: 0.1, y: haut + h * 0.31, w: 0.8, h: h * 0.26, taille: a4 ? 0.1 : 0.095, lignes: 3, police: "titre", poids: 600, couleur: "texte" },
      { id: "reouverture", libelle: "Réouverture", genre: "texte", champ: "reouverture_phrase", siVide: "masquer", x: 0.12, y: haut + h * 0.59, w: 0.76, h: h * 0.07, taille: 0.046, lignes: 2, poids: 600, couleur: "primaire" },
      { id: "message", libelle: "Message", genre: "texte", champ: "message", siVide: "masquer", x: 0.14, y: haut + h * 0.68, w: 0.72, h: h * 0.12, taille: 0.036, lignes: 3, couleur: "texte" },
      { id: "nom", libelle: "Nom du commerce", genre: "texte", champ: "nom", x: 0.12, y: haut + h * 0.84, w: 0.76, h: h * 0.06, taille: 0.05, lignes: 1, police: "titre", poids: 600, couleur: "texte" },
      { id: "infos", libelle: a4 ? "Adresse" : "Compte", genre: "texte", champ: a4 ? "adresse" : "instagram", siVide: "masquer", x: 0.12, y: haut + h * 0.91, w: 0.76, h: h * 0.05, taille: 0.03, lignes: 1, couleur: "discret" },
    ]
  },
}

const fermetureMessage: Modele = {
  id: "fermeture-message",
  version: 1,
  nom: "Message direct",
  usage: "fermeture",
  famille: "message",
  description: "Typographie seule, alignée à gauche, comme un mot laissé aux clients.",
  formats: ["story", "post", "a4"],
  champs: CHAMPS_FERMETURE,
  disposition(format) {
    const { haut, bas } = utile(format)
    const h = bas - haut
    return [
      { id: "pastille", libelle: "Étiquette", genre: "pastille", x: 0.09, y: haut + h * 0.06, w: 0.5, h: h * 0.055, fond: "primaire", rayon: 0.03, verrouille: true },
      { id: "surtitre", libelle: "Titre", genre: "texte", champ: "surtitre", x: 0.11, y: haut + h * 0.06, w: 0.46, h: h * 0.055, taille: 0.032, lignes: 1, majuscules: true, espacement: 0.08, poids: 600, couleur: "fond", align: "left" },
      { id: "periode", libelle: "Dates", genre: "texte", champ: "periode", x: 0.09, y: haut + h * 0.18, w: 0.84, h: h * 0.34, taille: 0.115, lignes: 4, police: "titre", poids: 600, couleur: "texte", align: "left" },
      { id: "reouverture", libelle: "Réouverture", genre: "texte", champ: "reouverture_phrase", siVide: "masquer", x: 0.09, y: haut + h * 0.55, w: 0.84, h: h * 0.08, taille: 0.05, lignes: 2, poids: 600, couleur: "accent", align: "left" },
      { id: "message", libelle: "Message", genre: "texte", champ: "message", siVide: "masquer", x: 0.09, y: haut + h * 0.65, w: 0.8, h: h * 0.15, taille: 0.04, lignes: 4, couleur: "texte", align: "left" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.09, y: haut + h * 0.85, w: 0.82, h: 0.002, fond: "discret", verrouille: true },
      { id: "signature", libelle: "Signature", genre: "texte", champ: "signature", x: 0.09, y: haut + h * 0.88, w: 0.82, h: h * 0.07, taille: 0.034, lignes: 2, poids: 600, couleur: "discret", align: "left" },
    ]
  },
}

export const MODELES: readonly Modele[] = [fermetureAffiche, fermetureMessage]

/** Le modèle de repli d'un usage : lisible avec n'importe quelle identité. */
export const MODELE_PAR_DEFAUT: Partial<Record<Usage, string>> = { fermeture: "fermeture-affiche" }

export function modele(id: string | null | undefined, usage?: Usage): Modele | null {
  const m = MODELES.find(x => x.id === id) ?? null
  if (m && (!usage || m.usage === usage)) return m
  const repli = usage ? MODELE_PAR_DEFAUT[usage] : null
  return repli ? MODELES.find(x => x.id === repli) ?? null : null
}

export const modelesDeLUsage = (usage: Usage) => MODELES.filter(m => m.usage === usage)

/** La scène d'un projet sur un format. */
export function sceneDuProjet(m: Modele, format: FormatId, faits: FaitsProjet, identite: Identite, retouches: Retouches = {}): Scene {
  return composer(format, m.disposition(format), textesDesFaits(m.usage, faits), identite, retouches[format] ?? {})
}

/**
 * Changer de modèle : les faits sont repris tels quels ; les retouches de
 * composition ne le sont que pour les éléments que le nouveau modèle connaît.
 * Renvoie aussi ce qui sera perdu, pour le dire AVANT de confirmer.
 */
export function changerDeModele(retouches: Retouches, vers: Modele): { retouches: Retouches; perdues: { format: FormatId; element: string }[] } {
  const garde: Retouches = {}
  const perdues: { format: FormatId; element: string }[] = []
  for (const [format, parEl] of Object.entries(retouches) as [FormatId, Record<string, any>][]) {
    if (!vers.formats.includes(format)) { Object.keys(parEl ?? {}).forEach(element => perdues.push({ format, element })); continue }
    const ids = new Set(vers.disposition(format).map(e => e.id))
    for (const [id, r] of Object.entries(parEl ?? {})) {
      if (ids.has(id)) (garde[format] ??= {})[id] = r
      else perdues.push({ format, element: id })
    }
  }
  return { retouches: garde, perdues }
}

/** Valide un fait saisi au Studio : longueur bornée, date au bon format. null = refus. */
export function faitValide(champ: Champ, v: unknown): string | null {
  if (typeof v !== "string") return null
  const t = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim()
  if (t.length > champ.max) return null
  if (champ.type === "date" && t && !jourIso(t)) return null
  if (!t && !champ.facultatif) return null
  return t
}
