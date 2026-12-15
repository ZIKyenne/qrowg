// modeles.ts — la galerie du Studio : modèles versionnés, champs, compositions.
//
// Un modèle a une identité (`id`) et une VERSION. Un projet retient la version
// qui l'a produit : améliorer un modèle dans la galerie ne change pas une
// affiche déjà imprimée. La mise à niveau d'un projet est un geste explicite.
//
// Chaque modèle déclare :
//   · ses usages et ses formats ;
//   · ses champs éditables (onglet « Texte ») — communs à tous les formats ;
//   · une composition PROPRE à chaque format (une story n'est pas une affiche
//     étirée : zones masquées par Instagram, lecture à distance pour l'A4) ;
//   · pour un programme, le nombre de soirées par écran : au-delà, la liste se
//     découpe en plusieurs écrans (« 1/2 », « 2/2 ») plutôt que de rapetisser.
// Les éléments décoratifs complexes sont verrouillés par défaut. Module PUR.

import { composer, couleursSures, type Element, type FormatId, type Retouches, type Scene } from "./scene"
import type { Identite } from "./identite"
import { couleursPapier } from "./papier"
import type { Usage } from "./changements"
import { limite } from "@/lib/limitesDeSaisie"
import { avecLogo, avecPiedQr, cadreClassique, joindre, utile, type Champ, type Modele } from "./gabarit"
import { MODELES_CARTE } from "./modelesCarte"
import { modelesDesThemes, THEMES } from "./banque"

export type { Champ, Modele } from "./gabarit"

// ── Dates en français, lues dans le jour du commerce (minuit UTC du jour local) ──

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
const JOURS_COURTS = ["Dim.", "Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam."]
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
const jourIso = (iso: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "")
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null
}
const num = (n: number) => (n === 1 ? "1er" : String(n))
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** « mercredi 24 décembre » */
export function jourEcrit(iso: string, avecJour = true): string {
  const d = jourIso(iso)
  if (!d) return ""
  return `${avecJour ? JOURS[d.getUTCDay()] + " " : ""}${num(d.getUTCDate())} ${MOIS[d.getUTCMonth()]}`
}

/** « Ven. 19 déc. » */
export function jourCourt(iso: string): string {
  const d = jourIso(iso)
  return d ? `${JOURS_COURTS[d.getUTCDay()]} ${num(d.getUTCDate())} ${MOIS_COURTS[d.getUTCMonth()]}` : ""
}

/** « Mercredi 24 décembre », « Du 24 au 26 décembre », « Du 24 décembre au 2 janvier ». */
export function periodeEcrite(debut: string, fin: string): string {
  const d = jourIso(debut), f = jourIso(fin || debut)
  if (!d || !f) return ""
  if (d.getTime() === f.getTime()) return majuscule(jourEcrit(debut))
  if (d.getUTCMonth() === f.getUTCMonth() && d.getUTCFullYear() === f.getUTCFullYear())
    return `Du ${JOURS[d.getUTCDay()]} ${num(d.getUTCDate())} au ${jourEcrit(fin)}`
  return `Du ${jourEcrit(debut)} au ${jourEcrit(fin)}`
}

export type FaitsProjet = Record<string, string>

/** Ce que le rendu doit savoir en plus des faits. */
export type Contexte = { ecran?: number; parEcran?: number; aConfirmer?: readonly string[] }

/** La phrase de date d'une soirée, selon son sort. Une nouvelle date non confirmée ne s'affiche pas. */
export function dateDeLaSoiree(f: FaitsProjet, aConfirmer: readonly string[] = []): string {
  const quand = (iso: string) => joindre(majuscule(jourEcrit(iso)), f.heure)
  if (f.statut === "annulee") return f.date ? `Prévue le ${jourEcrit(f.date)}` : ""
  if (f.statut === "reportee") {
    if (!f.date || aConfirmer.includes("date")) return "Nouvelle date à venir"
    return `Nouvelle date : ${quand(f.date)}`
  }
  return f.date ? quand(f.date) : ""
}

export const etiquetteDeSoiree = (f: FaitsProjet) => (f.statut === "annulee" ? "Annulée" : f.statut === "reportee" ? "Reportée" : f.surtitre || "Soirée")

/** Les textes affichés, tirés des faits communs. Un fait vide reste vide : rien n'est inventé. */
export function textesDesFaits(usage: Usage, f: FaitsProjet, ctx: Contexte = {}): Record<string, string> {
  const t: Record<string, string> = { ...f }
  t.signature = joindre(f.nom, f.instagram)
  if (usage === "fermeture") {
    t.periode = periodeEcrite(f.debut ?? "", f.fin ?? "")
    t.reouverture_phrase = f.reouverture ? `Réouverture ${jourEcrit(f.reouverture)}` : ""
  }
  if (usage === "soiree") {
    t.etiquette = etiquetteDeSoiree(f)
    t.date_phrase = dateDeLaSoiree(f, ctx.aConfirmer)
    t.initialement = f.statut === "reportee" && f.date_initiale ? `Initialement le ${jourEcrit(f.date_initiale)}` : ""
    t.infos = f.statut === "annulee" ? "" : joindre(f.prix, f.lieu)
    // LA TUILE CALENDRIER (v517) : seulement pour une date ferme. Annulée, reportée ou à
    // confirmer, la soirée garde sa phrase (« Nouvelle date à venir », « Prévue le… »).
    const jour = f.statut === "annulee" || f.statut === "reportee" || (ctx.aConfirmer ?? []).includes("date") ? null : jourIso(f.date ?? "")
    t.cal_jour = jour ? majuscule(JOURS[jour.getUTCDay()]) : ""
    t.cal_num = jour ? String(jour.getUTCDate()) : ""
    t.cal_mois = jour ? majuscule(MOIS[jour.getUTCMonth()]) : ""
    t.cal_heure = jour ? f.heure ?? "" : ""
    t.rappel_titre = f.statut === "annulee" ? "Annulée" : "Ce soir"
    t.rappel_heure = f.statut === "annulee" ? "" : f.heure ? `Dès ${f.heure.split("–")[0].trim()}` : ""
  }
  if (usage === "programme") {
    const n = Math.max(0, Math.min(+f.nombre || 0, 99))
    const par = Math.max(1, ctx.parEcran ?? (n || 1))
    const ecrans = Math.max(1, Math.ceil(n / par))
    const ecran = Math.min(Math.max(1, ctx.ecran ?? 1), ecrans)
    t.pagination = ecrans > 1 ? `${ecran}/${ecrans}` : ""
    for (let i = 1; i <= par; i++) {
      const k = (ecran - 1) * par + i
      const date = f[`e${k}_date`] ?? ""
      const statut = f[`e${k}_statut`] ?? ""
      t[`l${i}_date`] = k <= n ? jourCourt(date) : ""
      t[`l${i}_titre`] = k <= n ? f[`e${k}_titre`] ?? "" : ""
      t[`l${i}_info`] = k > n ? "" : statut === "annulee" ? "Annulée" : statut === "reportee" ? "Reportée" : f[`e${k}_heure`] ?? ""
    }
  }
  if (usage === "horaires") t.effet = f.date_effet ? `À partir du ${jourEcrit(f.date_effet, false)}` : ""
  if (usage === "plat") t.details = joindre(f.quand, f.prix)
  if (usage === "cocktail") t.details = f.prix ?? ""
  if (usage === "recrutement") t.details = joindre(f.contrat, f.debut)
  // La phrase du QR : ce que le client trouvera en scannant (jamais une promesse).
  t.qr_phrase = f.qr ? `Scannez pour retrouver ${(f.nom ?? "").trim() || "notre page"}` : ""
  return t
}

/** La légende Instagram : faits seulement, aucune promesse ajoutée. */
export function legende(usage: Usage, f: FaitsProjet, aConfirmer: readonly string[] = []): string {
  const t = textesDesFaits(usage, f, { aConfirmer })
  const pied = [f.mention ? `\n${f.mention}` : "", joindre(f.nom, f.adresse) ? `\n${[f.nom, f.adresse].filter(Boolean).join(" · ")}` : ""]
  if (usage === "fermeture") {
    const unJour = !f.fin || f.fin === f.debut
    const lignes = [
      `${f.surtitre || "Fermeture exceptionnelle"}`,
      unJour ? `Nous serons fermés ${jourEcrit(f.debut)}.` : `Nous serons fermés du ${jourEcrit(f.debut)} au ${jourEcrit(f.fin)}.`,
      t.reouverture_phrase ? `${t.reouverture_phrase}.` : "",
      f.message ? `\n${f.message}` : "",
      pied[1],
    ]
    return lignes.filter(Boolean).join("\n").trim()
  }
  if (usage === "soiree") {
    const entete = f.statut === "annulee" ? `ANNULÉ — ${f.titre}` : f.statut === "reportee" ? `REPORTÉ — ${f.titre}` : f.titre
    return [entete, t.date_phrase, t.initialement, f.statut === "annulee" ? "" : f.description, t.infos, f.message ? `\n${f.message}` : "", ...pied]
      .filter(Boolean).join("\n").trim()
  }
  if (usage === "programme") {
    const n = Math.min(+f.nombre || 0, 99)
    const lignes = Array.from({ length: n }, (_, i) => {
      const k = i + 1
      const info = f[`e${k}_statut`] === "annulee" ? "annulée" : f[`e${k}_statut`] === "reportee" ? "reportée" : f[`e${k}_heure`]
      return `${jourCourt(f[`e${k}_date`] ?? "")} · ${f[`e${k}_titre`] ?? ""}${info ? ` · ${info}` : ""}`
    })
    return [f.titre, "", ...lignes, f.message ? `\n${f.message}` : "", ...pied].filter((l, i) => l || i === 1).join("\n").trim()
  }
  if (usage === "horaires") {
    const n = Math.min(+f.nombre || 0, 7)
    const lignes = Array.from({ length: n }, (_, i) => `${f[`h${i + 1}_jours`]} : ${f[`h${i + 1}_heures`]}`)
    return [f.surtitre || "Nos horaires", t.effet, "", ...lignes, f.note ? `\n${f.note}` : "", f.message ? `\n${f.message}` : "", ...pied].filter((l, i) => l || i === 2).join("\n").replace(/\n{3,}/g, "\n\n").trim()
  }
  if (usage === "plat" || usage === "cocktail") {
    return [joindre(f.surtitre, f.titre).replace("  ·  ", " — "), f.description, t.details, f.message ? `\n${f.message}` : "", ...pied].filter(Boolean).join("\n").trim()
  }
  if (usage === "recrutement") {
    return [joindre(f.surtitre, f.titre).replace("  ·  ", " : "), t.details, f.description ? `\n${f.description}` : "", f.contact ? `\n${f.contact}` : "", f.message ? `\n${f.message}` : "", ...pied].filter(Boolean).join("\n").trim()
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
      { id: "cadre", libelle: "Cadre", genre: "cadre", ...cadreClassique(format, m), bordure: "primaire", epaisseur: 0.006, rayon: 0.01, verrouille: true },
      { id: "surtitre", libelle: "Titre", genre: "texte", champ: "surtitre", x: 0.12, y: haut + h * 0.08, w: 0.76, h: h * 0.08, taille: 0.042, lignes: 2, majuscules: true, espacement: 0.12, poids: 600, couleur: "accent" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.42, y: haut + h * 0.18, w: 0.16, h: 0.003, fond: "primaire", verrouille: true },
      { id: "fermes", libelle: "Annonce", genre: "texte", texte: "Nous serons fermés", x: 0.12, y: haut + h * 0.23, w: 0.76, h: h * 0.07, taille: 0.045, lignes: 1, couleur: "discret" },
      { id: "periode", libelle: "Dates", genre: "texte", serre: "contenu", champ: "periode", x: 0.1, y: haut + h * 0.31, w: 0.8, h: h * 0.26, taille: a4 ? 0.1 : 0.095, lignes: 3, police: "titre", poids: 600, couleur: "texte" },
      { id: "reouverture", libelle: "Réouverture", genre: "texte", serre: "contenu", champ: "reouverture_phrase", siVide: "masquer", x: 0.12, y: haut + h * 0.59, w: 0.76, h: h * 0.07, taille: 0.046, lignes: 2, poids: 600, couleur: "primaire" },
      { id: "message", libelle: "Message", genre: "texte", serre: "contenu", champ: "message", siVide: "masquer", x: 0.14, y: haut + h * 0.68, w: 0.72, h: h * 0.12, taille: 0.036, lignes: 3, couleur: "texte" },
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
      { id: "periode", libelle: "Dates", genre: "texte", serre: "contenu", champ: "periode", x: 0.09, y: haut + h * 0.18, w: 0.84, h: h * 0.34, taille: 0.115, lignes: 4, police: "titre", poids: 600, couleur: "texte", align: "left" },
      { id: "reouverture", libelle: "Réouverture", genre: "texte", serre: "contenu", champ: "reouverture_phrase", siVide: "masquer", x: 0.09, y: haut + h * 0.55, w: 0.84, h: h * 0.08, taille: 0.05, lignes: 2, poids: 600, couleur: "accent", align: "left" },
      { id: "message", libelle: "Message", genre: "texte", serre: "contenu", champ: "message", siVide: "masquer", x: 0.09, y: haut + h * 0.65, w: 0.8, h: h * 0.15, taille: 0.04, lignes: 4, couleur: "texte", align: "left" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.09, y: haut + h * 0.85, w: 0.82, h: 0.002, fond: "discret", verrouille: true },
      { id: "signature", libelle: "Signature", genre: "texte", champ: "signature", x: 0.09, y: haut + h * 0.88, w: 0.82, h: h * 0.07, taille: 0.034, lignes: 2, poids: 600, couleur: "discret", align: "left" },
    ]
  },
}

// ── Soirée ───────────────────────────────────────────────────────────────────

const AIDE_PAGE = "Repris de votre page. Pour que le programme suive, corrigez plutôt sur la page puis publiez."
const CHAMPS_SOIREE: Champ[] = [
  { id: "surtitre", libelle: "Étiquette", type: "texte", aide: "Remplacée par « Annulée » ou « Reportée » quand c'est le cas.", max: limite("studioTitre") },
  { id: "titre", libelle: "Nom de la soirée", type: "texte", aide: AIDE_PAGE, max: limite("studioNom") },
  { id: "date", libelle: "Date", type: "date", facultatif: true, max: 10 },
  { id: "heure", libelle: "Heure", type: "texte", facultatif: true, aide: "Laissez vide si elle n'est pas connue : rien ne sera inventé.", max: limite("studioTitre") },
  { id: "description", libelle: "Description", type: "long", facultatif: true, max: limite("studioMessage") },
  { id: "prix", libelle: "Tarif", type: "texte", facultatif: true, aide: "Absent de la page ? Il reste absent de l'affiche.", max: limite("studioTitre") },
  { id: "lieu", libelle: "Lieu", type: "texte", facultatif: true, max: limite("studioAdresse") },
  { id: "message", libelle: "Message", type: "long", facultatif: true, max: limite("studioMessage") },
  { id: "mention", libelle: "Mention sanitaire", type: "long", facultatif: true, aide: "Ajoutée d'office quand l'annonce parle d'alcool (réglable dans les Réglages du Studio). QRowg ne vérifie pas la conformité de l'annonce à la loi.", max: limite("studioMessage") },
  { id: "nom", libelle: "Nom du commerce", type: "texte", max: limite("studioNom") },
  { id: "adresse", libelle: "Adresse", type: "texte", facultatif: true, max: limite("studioAdresse") },
  { id: "instagram", libelle: "Compte Instagram", type: "texte", facultatif: true, max: limite("studioInstagram") },
]

/** La story « jour J » : une seule information, lisible en une seconde. Commune aux modèles de soirée. */
function dispositionRappel(): Element[] {
  const { haut, bas } = utile("rappel")
  const h = bas - haut
  return [
    { id: "cadre", libelle: "Cadre", genre: "cadre", ...cadreClassique("rappel"), bordure: "primaire", epaisseur: 0.006, rayon: 0.01, verrouille: true },
    { id: "rappel_titre", libelle: "Ce soir", genre: "texte", champ: "rappel_titre", x: 0.1, y: haut + h * 0.1, w: 0.8, h: h * 0.2, taille: 0.2, lignes: 1, police: "titre", poids: 600, couleur: "primaire" },
    { id: "titre", libelle: "Nom de la soirée", genre: "texte", serre: "contenu", champ: "titre", x: 0.1, y: haut + h * 0.34, w: 0.8, h: h * 0.24, taille: 0.1, lignes: 3, police: "titre", poids: 600, couleur: "texte" },
    { id: "rappel_heure", libelle: "Heure", genre: "texte", serre: "contenu", champ: "rappel_heure", siVide: "masquer", x: 0.1, y: haut + h * 0.6, w: 0.8, h: h * 0.08, taille: 0.06, lignes: 1, poids: 600, couleur: "accent" },
    { id: "infos", libelle: "Tarif et lieu", genre: "texte", serre: "contenu", champ: "infos", siVide: "masquer", x: 0.1, y: haut + h * 0.69, w: 0.8, h: h * 0.07, taille: 0.038, lignes: 2, couleur: "discret" },
    { id: "mention", libelle: "Mention sanitaire", genre: "texte", serre: "contenu", champ: "mention", siVide: "masquer", x: 0.1, y: haut + h * 0.785, w: 0.8, h: h * 0.065, taille: 0.026, lignes: 2, couleur: "discret" },
    { id: "signature", libelle: "Signature", genre: "texte", champ: "signature", x: 0.1, y: haut + h * 0.88, w: 0.8, h: h * 0.07, taille: 0.036, lignes: 2, poids: 600, couleur: "texte" },
  ]
}

const soireeAffiche: Modele = {
  id: "soiree-affiche",
  version: 1,
  nom: "Affiche de soirée",
  usage: "soiree",
  famille: "graphique",
  description: "Le nom de la soirée en grand, la date en couleur, cadre aux couleurs du commerce.",
  formats: ["post", "story", "rappel", "a4"],
  champs: CHAMPS_SOIREE,
  disposition(format) {
    if (format === "rappel") return dispositionRappel()
    const { haut, bas } = utile(format)
    const h = bas - haut
    const a4 = format === "a4"
    return [
      { id: "cadre", libelle: "Cadre", genre: "cadre", ...cadreClassique(format), bordure: "primaire", epaisseur: 0.006, rayon: 0.01, verrouille: true },
      { id: "etiquette", libelle: "Étiquette", genre: "texte", champ: "etiquette", x: 0.12, y: haut + h * 0.06, w: 0.76, h: h * 0.06, taille: 0.04, lignes: 1, majuscules: true, espacement: 0.14, poids: 600, couleur: "accent" },
      { id: "titre", libelle: "Nom de la soirée", genre: "texte", champ: "titre", x: 0.1, y: haut + h * 0.14, w: 0.8, h: h * 0.27, taille: a4 ? 0.11 : 0.1, lignes: 3, police: "titre", poids: 600, couleur: "texte" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.42, y: haut + h * 0.43, w: 0.16, h: 0.003, fond: "primaire", verrouille: true },
      { id: "date_phrase", libelle: "Date", genre: "texte", serre: "contenu", champ: "date_phrase", siVide: "masquer", x: 0.1, y: haut + h * 0.46, w: 0.8, h: h * 0.1, taille: 0.055, lignes: 2, poids: 600, couleur: "primaire" },
      { id: "initialement", libelle: "Date initiale", genre: "texte", serre: "contenu", champ: "initialement", siVide: "masquer", x: 0.12, y: haut + h * 0.56, w: 0.76, h: h * 0.04, taille: 0.03, lignes: 1, couleur: "discret" },
      { id: "description", libelle: "Description", genre: "texte", serre: "contenu", champ: "description", siVide: "masquer", x: 0.12, y: haut + h * 0.61, w: 0.76, h: h * 0.12, taille: 0.036, lignes: 3, couleur: "texte" },
      { id: "infos", libelle: "Tarif et lieu", genre: "texte", serre: "contenu", champ: "infos", siVide: "masquer", x: 0.12, y: haut + h * 0.74, w: 0.76, h: h * 0.05, taille: 0.034, lignes: 2, couleur: "discret" },
      { id: "message", libelle: "Message", genre: "texte", serre: "contenu", champ: "message", siVide: "masquer", x: 0.12, y: haut + h * 0.79, w: 0.76, h: h * 0.05, taille: 0.03, lignes: 2, couleur: "texte" },
      { id: "nom", libelle: "Nom du commerce", genre: "texte", champ: a4 ? "nom" : "signature", x: 0.12, y: haut + h * 0.86, w: 0.76, h: h * 0.05, taille: a4 ? 0.045 : 0.036, lignes: 1, police: "titre", poids: 600, couleur: "texte" },
      { id: "mention", libelle: "Mention sanitaire", genre: "texte", champ: "mention", siVide: "masquer", x: 0.1, y: haut + h * 0.915, w: 0.8, h: h * 0.065, taille: 0.026, lignes: 2, couleur: "discret" },
    ]
  },
}

const soireeMessage: Modele = {
  id: "soiree-message",
  version: 1,
  nom: "Annonce directe",
  usage: "soiree",
  famille: "message",
  description: "Alignée à gauche, une étiquette de couleur et la date d'abord : le format des annonces de dernière minute.",
  formats: ["post", "story", "rappel", "a4"],
  champs: CHAMPS_SOIREE,
  disposition(format) {
    if (format === "rappel") return dispositionRappel()
    const { haut, bas } = utile(format)
    const h = bas - haut
    return [
      { id: "pastille", libelle: "Fond d'étiquette", genre: "pastille", x: 0.09, y: haut + h * 0.05, w: 0.42, h: h * 0.055, fond: "primaire", rayon: 0.03, verrouille: true },
      { id: "etiquette", libelle: "Étiquette", genre: "texte", champ: "etiquette", x: 0.11, y: haut + h * 0.05, w: 0.38, h: h * 0.055, taille: 0.032, lignes: 1, majuscules: true, espacement: 0.08, poids: 600, couleur: "fond", align: "left" },
      { id: "date_phrase", libelle: "Date", genre: "texte", serre: "contenu", champ: "date_phrase", siVide: "masquer", x: 0.09, y: haut + h * 0.15, w: 0.84, h: h * 0.1, taille: 0.055, lignes: 2, poids: 600, couleur: "accent", align: "left" },
      { id: "titre", libelle: "Nom de la soirée", genre: "texte", serre: "contenu", champ: "titre", x: 0.09, y: haut + h * 0.27, w: 0.84, h: h * 0.3, taille: 0.11, lignes: 4, police: "titre", poids: 600, couleur: "texte", align: "left" },
      { id: "initialement", libelle: "Date initiale", genre: "texte", serre: "contenu", champ: "initialement", siVide: "masquer", x: 0.09, y: haut + h * 0.58, w: 0.84, h: h * 0.04, taille: 0.03, lignes: 1, couleur: "discret", align: "left" },
      { id: "description", libelle: "Description", genre: "texte", serre: "contenu", champ: "description", siVide: "masquer", x: 0.09, y: haut + h * 0.63, w: 0.82, h: h * 0.12, taille: 0.038, lignes: 3, couleur: "texte", align: "left" },
      { id: "infos", libelle: "Tarif et lieu", genre: "texte", serre: "contenu", champ: "infos", siVide: "masquer", x: 0.09, y: haut + h * 0.76, w: 0.82, h: h * 0.05, taille: 0.034, lignes: 2, couleur: "discret", align: "left" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.09, y: haut + h * 0.84, w: 0.82, h: 0.002, fond: "discret", verrouille: true },
      { id: "signature", libelle: "Signature", genre: "texte", champ: "signature", x: 0.09, y: haut + h * 0.86, w: 0.82, h: h * 0.05, taille: 0.034, lignes: 1, poids: 600, couleur: "texte", align: "left" },
      { id: "mention", libelle: "Mention sanitaire", genre: "texte", champ: "mention", siVide: "masquer", x: 0.09, y: haut + h * 0.915, w: 0.82, h: h * 0.065, taille: 0.026, lignes: 2, couleur: "discret", align: "left" },
    ]
  },
}

// ── Programme ────────────────────────────────────────────────────────────────

const CHAMPS_PROGRAMME: Champ[] = [
  { id: "titre", libelle: "Titre", type: "texte", max: limite("studioNom") },
  { id: "message", libelle: "Message", type: "long", facultatif: true, max: limite("studioMessage") },
  { id: "mention", libelle: "Mention sanitaire", type: "long", facultatif: true, aide: "Ajoutée d'office quand une soirée parle d'alcool. QRowg ne vérifie pas la conformité de l'annonce à la loi.", max: limite("studioMessage") },
  { id: "nom", libelle: "Nom du commerce", type: "texte", max: limite("studioNom") },
  { id: "adresse", libelle: "Adresse", type: "texte", facultatif: true, max: limite("studioAdresse") },
  { id: "instagram", libelle: "Compte Instagram", type: "texte", facultatif: true, max: limite("studioInstagram") },
]

/** Au-delà de quatre soirées, une story ou un post devient illisible : on passe à l'écran suivant. */
const PAR_ECRAN_PROGRAMME: Partial<Record<FormatId, number>> = { story: 4, post: 4, a4: 8 }

const programmeListe: Modele = {
  id: "programme-liste",
  version: 1,
  nom: "Programme en liste",
  usage: "programme",
  famille: "graphique",
  description: "Les soirées de la période, une par ligne : la date à gauche, le nom en grand. Découpé en plusieurs écrans au-delà de quatre.",
  formats: ["story", "post", "a4"],
  champs: CHAMPS_PROGRAMME,
  parEcran: PAR_ECRAN_PROGRAMME,
  disposition(format, lignes) {
    const { haut, bas } = utile(format)
    const h = bas - haut
    const max = PAR_ECRAN_PROGRAMME[format] ?? 4
    const n = Math.max(1, Math.min(lignes ?? max, max))
    const zoneHaut = haut + h * 0.22, zoneBas = haut + h * 0.82
    const pas = (zoneBas - zoneHaut) / max
    // Les lignes restent au pas d'un écran plein ; peu de soirées → centrées.
    const depart = zoneHaut + ((max - n) * pas) / 2
    const els: Element[] = [
      { id: "cadre", libelle: "Cadre", genre: "cadre", ...cadreClassique(format), bordure: "primaire", epaisseur: 0.006, rayon: 0.01, verrouille: true },
      { id: "titre", libelle: "Titre", genre: "texte", champ: "titre", x: 0.1, y: haut + h * 0.05, w: 0.8, h: h * 0.11, taille: 0.075, lignes: 2, police: "titre", poids: 600, couleur: "texte" },
      { id: "pagination", libelle: "Écran", genre: "texte", champ: "pagination", siVide: "masquer", x: 0.7, y: haut + h * 0.165, w: 0.2, h: h * 0.035, taille: 0.026, lignes: 1, couleur: "discret", align: "right" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.42, y: haut + h * 0.18, w: 0.16, h: 0.003, fond: "primaire", verrouille: true },
    ]
    for (let i = 1; i <= max; i++) {
      const y = depart + (i - 1) * pas
      els.push(
        { id: `l${i}_date`, libelle: `Soirée ${i} — date`, genre: "texte", champ: `l${i}_date`, siVide: "masquer", x: 0.1, y, w: 0.26, h: pas * 0.8, taille: 0.036, lignes: 2, poids: 600, couleur: "primaire", align: "left" },
        { id: `l${i}_titre`, libelle: `Soirée ${i} — nom`, genre: "texte", champ: `l${i}_titre`, siVide: "masquer", x: 0.38, y, w: 0.52, h: pas * 0.52, taille: 0.044, lignes: 2, police: "titre", poids: 600, couleur: "texte", align: "left" },
        { id: `l${i}_info`, libelle: `Soirée ${i} — heure`, genre: "texte", champ: `l${i}_info`, siVide: "masquer", x: 0.38, y: y + pas * 0.52, w: 0.52, h: pas * 0.3, taille: 0.03, lignes: 1, couleur: "discret", align: "left" },
      )
    }
    els.push(
      { id: "message", libelle: "Message", genre: "texte", champ: "message", siVide: "masquer", x: 0.1, y: haut + h * 0.83, w: 0.8, h: h * 0.05, taille: 0.03, lignes: 2, couleur: "texte" },
      { id: "signature", libelle: "Signature", genre: "texte", champ: format === "a4" ? "nom" : "signature", x: 0.1, y: haut + h * 0.885, w: 0.8, h: h * 0.045, taille: format === "a4" ? 0.042 : 0.034, lignes: 1, police: "titre", poids: 600, couleur: "texte" },
      { id: "mention", libelle: "Mention sanitaire", genre: "texte", champ: "mention", siVide: "masquer", x: 0.1, y: haut + h * 0.932, w: 0.8, h: h * 0.06, taille: 0.026, lignes: 2, couleur: "discret" },
    )
    return els
  },
}

/** Les modèles d'origine, aux couleurs et à la police de la page (collections Encadrée et Directe). */
export const MODELES_CLASSIQUES: readonly Modele[] = [fermetureAffiche, fermetureMessage, soireeAffiche, soireeMessage, programmeListe, ...MODELES_CARTE]
const champsDe = (u: Usage) => MODELES_CLASSIQUES.find(m => m.usage === u)!.champs
/** La banque de thèmes (v457) : chaque style décliné sur chaque annonce. */
export const MODELES_THEMES: readonly Modele[] = modelesDesThemes({
  fermeture: champsDe("fermeture"), soiree: champsDe("soiree"), programme: champsDe("programme"), horaires: champsDe("horaires"),
  plat: champsDe("plat"), cocktail: champsDe("cocktail"), recrutement: champsDe("recrutement"),
})
export const MODELES: readonly Modele[] = [...MODELES_CLASSIQUES, ...MODELES_THEMES]

/** Le modèle de repli d'un usage : lisible avec n'importe quelle identité. */
export const MODELE_PAR_DEFAUT: Partial<Record<Usage, string>> = {
  fermeture: "fermeture-affiche", soiree: "soiree-affiche", programme: "programme-liste",
  plat: "plat-ardoise", cocktail: "cocktail-carte", recrutement: "recrutement-affiche", horaires: "horaires-tableau",
}

/**
 * Les collections : un modèle par usage, d'une même famille de style. Choisir
 * une collection règle d'un geste le modèle par défaut de chaque usage ; le
 * gérant peut ensuite en changer un seul. « Encadrée » va aux thèmes à
 * empattements (bistrot, bar à cocktails), « Directe » aux thèmes sans
 * empattements (café, comptoir, fast-food).
 */
export type Collection = {
  id: string; nom: string; description: string; modeles: Partial<Record<Usage, string>>
  /** Banque de thèmes : ambiance et commerces visés (absents pour les deux collections aux couleurs de la page). */
  ambiance?: string; pourQui?: string
}
const USAGES_DES_COLLECTIONS: Usage[] = ["fermeture", "soiree", "programme", "plat", "cocktail", "recrutement", "horaires"]
export const COLLECTIONS: readonly Collection[] = [
  {
    id: "encadree", nom: "Encadrée", description: "Un cadre aux couleurs du commerce, les titres centrés en grand. Le ton d'une affiche de bar.",
    modeles: { fermeture: "fermeture-affiche", soiree: "soiree-affiche", programme: "programme-liste", plat: "plat-ardoise", cocktail: "cocktail-carte", recrutement: "recrutement-affiche", horaires: "horaires-tableau" },
  },
  {
    id: "directe", nom: "Directe", description: "Alignée à gauche, une étiquette de couleur, la photo du commerce quand elle existe. Le ton d'un message aux habitués.",
    modeles: { fermeture: "fermeture-message", soiree: "soiree-message", programme: "programme-agenda", plat: "plat-photo", cocktail: "cocktail-photo", recrutement: "recrutement-message", horaires: "horaires-porte" },
  },
  ...THEMES.map(t => ({
    id: t.id, nom: t.nom, description: t.description, ambiance: t.ambiance, pourQui: t.pourQui,
    modeles: Object.fromEntries(USAGES_DES_COLLECTIONS.map(u => [u, `${t.id}-${u}`])) as Partial<Record<Usage, string>>,
  })),
]

/** La collection conseillée pour une identité (police des titres de la page). */
export const collectionConseillee = (identite: Pick<Identite, "police">): Collection => COLLECTIONS[identite.police === "serif" ? 0 : 1]

/** La collection dont relèvent les modèles par défaut choisis — null s'ils sont panachés. */
export function collectionDes(modeles: Partial<Record<Usage, string>>): Collection | null {
  return COLLECTIONS.find(c => Object.entries(modeles).every(([u, id]) => !id || c.modeles[u as Usage] === id)) ?? null
}

export function modele(id: string | null | undefined, usage?: Usage): Modele | null {
  const m = MODELES.find(x => x.id === id) ?? null
  if (m && (!usage || m.usage === usage)) return m
  const repli = usage ? MODELE_PAR_DEFAUT[usage] : null
  return repli ? MODELES.find(x => x.id === repli) ?? null : null
}

export const modelesDeLUsage = (usage: Usage) => MODELES.filter(m => m.usage === usage)

/** Combien d'écrans pour ce format ? 1, sauf un programme plus long qu'un écran. */
export function ecransDu(m: Modele, format: FormatId, faits: FaitsProjet): number {
  const par = m.parEcran?.[format]
  if (!par) return 1
  return Math.max(1, Math.ceil(Math.min(+faits.nombre || 0, 99) / par))
}

/** La scène d'un projet sur un format (et un écran, pour un programme découpé). */
export function sceneDuProjet(m: Modele, format: FormatId, faits: FaitsProjet, identite: Identite, retouches: Retouches = {}, ctx: Contexte = {}): Scene {
  const par = m.parEcran?.[format]
  const ecrans = ecransDu(m, format, faits)
  const ecran = Math.min(Math.max(1, ctx.ecran ?? 1), ecrans)
  const n = par ? Math.max(1, Math.min(par, (+faits.nombre || 0) - (ecran - 1) * par)) : undefined
  const textes = textesDesFaits(m.usage, faits, { ...ctx, ecran, parEcran: par })
  // Un modèle de la banque a sa palette ; « couleurs de ma page » la remplace par celles de la page.
  const base = couleursDuModele(m, faits, identite)
  const encre = format === "a4" && faits.papier === "clair" ? { ...base, couleurs: couleursPapier(couleursSures(base.couleurs)) } : base
  return composer(format, elementsDuFormat(m, format, faits, n, textes), textes, encre, retouches[format] ?? {}, m.polices)
}

/** L'identité telle que le modèle la peint : sa palette (banque de thèmes), sauf choix des couleurs de la page. */
export function couleursDuModele(m: Modele, faits: FaitsProjet, identite: Identite): Identite {
  return m.palette && faits.couleurs !== "page" ? { ...identite, couleurs: m.palette } : identite
}

/** Les éléments que le modèle pose sur ce format pour ces faits (photo choisie, QR de la page). */
export function elementsDuFormat(m: Modele, format: FormatId, faits: FaitsProjet, lignes?: number, textes: Record<string, string> = textesDesFaits(m.usage, faits)): Element[] {
  const qr = format === "a4" && !!faits.qr
  // La photo choisie EST parfois l'image de profil : on ne la montre pas deux fois.
  const logo = !!(textes.logo ?? "").trim() && textes.logo !== faits.photo
  const pose0 = m.disposition(format, lignes, { photo: !!faits.photo, textes, qr, logo, photoPlace: faits.photo_place, photoEffet: faits.photo_effet })
  // L'effet de la photo (v518) : les styles de la banque le posent eux-mêmes ; un modèle classique le reçoit ici.
  const effet: "nb" | "teinte" | null = faits.photo_effet === "nb" || faits.photo_effet === "teinte" ? faits.photo_effet : null
  const pose = effet && !m.theme ? pose0.map(e => (e.genre === "photo" && e.id === "photo" ? { ...e, effet } : e)) : pose0
  // Le logo : les styles de la banque le posent dans leur pied ; les classiques le reçoivent en tête.
  const base = logo && !m.logoInterne && !pose.some(e => e.id === "logo") ? avecLogo(pose, format) : pose
  // Le QR de la page : sur l'affiche imprimée seulement, quand le gérant l'a choisi.
  return qr && !m.qrInterne ? avecPiedQr(base, format) : base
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
    const ids = new Set(idsDesElements(vers, format))
    for (const [id, r] of Object.entries(parEl ?? {})) {
      if (ids.has(id)) (garde[format] ??= {})[id] = r
      else perdues.push({ format, element: id })
    }
  }
  return { retouches: garde, perdues }
}

/** Tous les éléments qu'un modèle peut poser sur un format (avec ou sans photo, avec le pied QR). */
/**
 * P2 « Appliquer aussi au post » : la retouche d'un élément reportée sur un
 * autre format — échelle et alignement SEULEMENT. Jamais le déplacement ni le
 * masque ni le cadrage : propres à chaque format. Rien si l'élément n'existe
 * pas dans l'autre format, ou s'il n'y a ni échelle ni alignement à reporter.
 */
export function appliquerAussiA(retouches: Retouches, de: FormatId, vers: FormatId, element: string, idsVers: readonly string[]): Retouches | null {
  const r = retouches[de]?.[element]
  if (de === vers || !r || !idsVers.includes(element)) return null
  const reportable = { ...(r.echelle !== undefined ? { echelle: r.echelle } : {}), ...(r.align !== undefined ? { align: r.align } : {}) }
  if (!Object.keys(reportable).length) return null
  const suivant = { ...(retouches[vers]?.[element] ?? {}), ...reportable }
  return { ...retouches, [vers]: { ...(retouches[vers] ?? {}), [element]: suivant } }
}

export function idsDesElements(m: Modele, format: FormatId): string[] {
  const ids = new Set<string>()
  for (const photo of [false, true]) for (const e of m.disposition(format, undefined, { photo })) ids.add(e.id)
  if (format === "a4") { ids.add("qr"); ids.add("qr_phrase") }
  ids.add("logo")
  return [...ids]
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
