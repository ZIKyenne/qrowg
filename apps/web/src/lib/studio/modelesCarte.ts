// modelesCarte.ts — les familles « à la demande » de la galerie : plat du jour
// ou formule, cocktail ou nouveauté, recrutement — et la seconde mise en page
// du programme.
//
// Chaque famille a un modèle GRAPHIQUE (cadre, typographie centrée) et un
// modèle PHOTO ou MESSAGE (texte aligné à gauche, photo du commerce en grand
// quand elle existe). Un modèle photo sans photo reste une annonce complète :
// la composition remonte, rien n'est laissé en blanc à la place de l'image.
// Un fait absent (tarif, horaire, date de début) n'apparaît pas : rien n'est
// inventé pour remplir la case. Module PUR.

import type { Element, FormatId } from "./scene"
import { utile, type Champ, type Modele } from "./gabarit"
import { limite } from "@/lib/limitesDeSaisie"

const IDENTITE: Champ[] = [
  { id: "nom", libelle: "Nom du commerce", type: "texte", max: limite("studioNom") },
  { id: "adresse", libelle: "Adresse", type: "texte", facultatif: true, max: limite("studioAdresse") },
  { id: "instagram", libelle: "Compte Instagram", type: "texte", facultatif: true, max: limite("studioInstagram") },
]
const MENTION: Champ = { id: "mention", libelle: "Mention sanitaire", type: "long", facultatif: true, aide: "Ajoutée d'office quand l'annonce parle d'alcool (réglable dans les Réglages du Studio). QRowg ne vérifie pas la conformité de l'annonce à la loi.", max: limite("studioMessage") }
const PRIX: Champ = { id: "prix", libelle: "Prix", type: "texte", facultatif: true, aide: "Laissé vide, il n'apparaît pas.", max: limite("studioTitre") }
const MESSAGE: Champ = { id: "message", libelle: "Message", type: "long", facultatif: true, max: limite("studioMessage") }

const CHAMPS_PLAT: Champ[] = [
  { id: "surtitre", libelle: "Étiquette", type: "texte", aide: "« Plat du jour », « Formule midi », « Suggestion »…", max: limite("studioTitre") },
  { id: "titre", libelle: "Nom du plat ou de la formule", type: "texte", max: limite("studioNom") },
  { id: "description", libelle: "Description", type: "long", facultatif: true, max: limite("studioMessage") },
  PRIX,
  { id: "quand", libelle: "Quand", type: "texte", facultatif: true, aide: "« Ce midi », « Du lundi au vendredi »… Laissé vide, rien n'est affiché.", max: limite("studioTitre") },
  MESSAGE, MENTION, ...IDENTITE,
]

const CHAMPS_COCKTAIL: Champ[] = [
  { id: "surtitre", libelle: "Étiquette", type: "texte", aide: "« Nouveauté », « Cocktail du mois », « Sans alcool »…", max: limite("studioTitre") },
  { id: "titre", libelle: "Nom", type: "texte", max: limite("studioNom") },
  { id: "description", libelle: "Ce qu'il y a dedans", type: "long", facultatif: true, max: limite("studioMessage") },
  PRIX, MESSAGE, MENTION, ...IDENTITE,
]

const CHAMPS_RECRUTEMENT: Champ[] = [
  { id: "surtitre", libelle: "Étiquette", type: "texte", max: limite("studioTitre") },
  { id: "titre", libelle: "Poste", type: "texte", max: limite("studioNom") },
  { id: "contrat", libelle: "Contrat", type: "texte", facultatif: true, aide: "« CDI · 35 h », « Extra du week-end »… Laissé vide, rien n'est affiché.", max: limite("studioTitre") },
  { id: "debut", libelle: "Début", type: "texte", facultatif: true, aide: "« Dès janvier », « Immédiat »…", max: limite("studioTitre") },
  { id: "description", libelle: "Missions et profil", type: "long", facultatif: true, max: limite("studioMessage") },
  { id: "contact", libelle: "Comment postuler", type: "texte", aide: "« CV au comptoir », une adresse e-mail…", max: limite("studioAdresse") },
  ...IDENTITE,
]

const CHAMPS_PROGRAMME: Champ[] = [
  { id: "titre", libelle: "Titre", type: "texte", max: limite("studioNom") },
  MESSAGE,
  { ...MENTION, aide: "Ajoutée d'office quand une soirée parle d'alcool. QRowg ne vérifie pas la conformité de l'annonce à la loi." },
  ...IDENTITE,
]

const signature = (format: FormatId) => (format === "a4" ? "nom" : "signature")

// ── Composition « graphique » commune : cadre, étiquette, titre, prix ──────

function carteEncadree(format: FormatId, opts: { grosPrix: boolean; double: boolean }): Element[] {
  const { haut, bas } = utile(format)
  const h = bas - haut
  const a4 = format === "a4"
  const els: Element[] = [
    { id: "cadre", libelle: "Cadre", genre: "cadre", x: 0.06, y: haut - 0.01, w: 0.88, h: h + 0.02, bordure: "primaire", epaisseur: 0.006, rayon: 0.01, verrouille: true },
  ]
  if (opts.double) els.push({ id: "cadre_int", libelle: "Cadre intérieur", genre: "cadre", x: 0.085, y: haut + 0.005, w: 0.83, h: h - 0.01, bordure: "discret", epaisseur: 0.002, rayon: 0.008, verrouille: true })
  els.push(
    { id: "surtitre", libelle: "Étiquette", genre: "texte", champ: "surtitre", x: 0.12, y: haut + h * 0.07, w: 0.76, h: h * 0.06, taille: 0.04, lignes: 1, majuscules: true, espacement: 0.14, poids: 600, couleur: "accent" },
    { id: "titre", libelle: "Nom", genre: "texte", champ: "titre", x: 0.11, y: haut + h * 0.15, w: 0.78, h: h * 0.26, taille: a4 ? 0.11 : 0.1, lignes: 3, police: "titre", poids: 600, couleur: "texte" },
    { id: "trait", libelle: "Filet", genre: "trait", x: 0.42, y: haut + h * 0.43, w: 0.16, h: 0.003, fond: "primaire", verrouille: true },
    { id: "description", libelle: "Description", genre: "texte", champ: "description", siVide: "masquer", x: 0.13, y: haut + h * 0.46, w: 0.74, h: h * 0.16, taille: 0.038, lignes: 4, couleur: "texte" },
    { id: "prix", libelle: "Prix", genre: "texte", champ: "prix", siVide: "masquer", x: 0.12, y: haut + h * 0.64, w: 0.76, h: h * 0.09, taille: opts.grosPrix ? 0.08 : 0.06, lignes: 1, police: "titre", poids: 600, couleur: "primaire" },
  )
  return els
}

const pied = (format: FormatId, y: (f: number) => number, w = 0.76, x = 0.12, align: "center" | "left" = "center"): Element[] => [
  { id: "message", libelle: "Message", genre: "texte", champ: "message", siVide: "masquer", x, y: y(0.795), w, h: y(0.85) - y(0.795), taille: 0.03, lignes: 2, couleur: "texte", align },
  { id: "nom", libelle: "Nom du commerce", genre: "texte", champ: signature(format), x, y: y(0.86), w, h: y(0.915) - y(0.86), taille: format === "a4" ? 0.045 : 0.036, lignes: 1, police: "titre", poids: 600, couleur: "texte", align },
  { id: "mention", libelle: "Mention sanitaire", genre: "texte", champ: "mention", siVide: "masquer", x, y: y(0.925), w, h: y(0.975) - y(0.925), taille: 0.022, lignes: 2, couleur: "discret", align },
]

// ── Composition « photo » : la photo en haut, l'annonce dessous ─────────────

function cartePhoto(format: FormatId, photo: boolean, champInfos: string): Element[] {
  const { haut, bas } = utile(format)
  // Avec photo : l'image prend la moitié haute (bord à bord), le texte la suite.
  // Sans photo : l'annonce occupe toute la hauteur utile.
  const y0 = photo ? Math.max(haut, 0.5) + 0.025 : haut
  const h = bas - y0
  const y = (f: number) => y0 + h * f
  const els: Element[] = []
  if (photo) els.push({ id: "photo", libelle: "Photo", genre: "photo", champ: "photo", siVide: "masquer", x: 0, y: 0, w: 1, h: 0.5 })
  const etiquetteH = photo ? 0.12 : 0.07
  els.push(
    { id: "pastille", libelle: "Fond d'étiquette", genre: "pastille", x: 0.09, y: y(0.02), w: 0.42, h: h * etiquetteH, fond: "primaire", rayon: 0.03, verrouille: true },
    { id: "surtitre", libelle: "Étiquette", genre: "texte", champ: "surtitre", x: 0.11, y: y(0.02), w: 0.38, h: h * etiquetteH, taille: 0.032, lignes: 1, majuscules: true, espacement: 0.08, poids: 600, couleur: "fond", align: "left" },
    { id: "titre", libelle: "Nom", genre: "texte", champ: "titre", x: 0.09, y: y(photo ? 0.17 : 0.12), w: 0.84, h: h * (photo ? 0.28 : 0.3), taille: photo ? 0.085 : 0.11, lignes: photo ? 2 : 4, police: "titre", poids: 600, couleur: "texte", align: "left" },
    { id: "description", libelle: "Description", genre: "texte", champ: "description", siVide: "masquer", x: 0.09, y: y(photo ? 0.47 : 0.45), w: 0.82, h: h * (photo ? 0.18 : 0.2), taille: 0.036, lignes: photo ? 3 : 5, couleur: "texte", align: "left" },
    { id: "infos", libelle: "Prix et horaire", genre: "texte", champ: champInfos, siVide: "masquer", x: 0.09, y: y(photo ? 0.66 : 0.67), w: 0.82, h: h * 0.08, taille: 0.05, lignes: 1, poids: 600, couleur: "accent", align: "left" },
    { id: "trait", libelle: "Filet", genre: "trait", x: 0.09, y: y(0.79), w: 0.82, h: 0.002, fond: "discret", verrouille: true },
    ...pied(format, y, 0.82, 0.09, "left").map(e => (e.id === "message" ? { ...e, y: y(0.745), h: h * 0.04 } : e)),
  )
  return els
}

const plateArdoise: Modele = {
  id: "plat-ardoise",
  version: 1,
  nom: "Ardoise",
  usage: "plat",
  famille: "graphique",
  description: "Le nom du plat en grand, le prix en couleur, cadre aux couleurs du commerce. Lisible depuis la rue en A4.",
  formats: ["post", "story", "a4"],
  champs: CHAMPS_PLAT,
  disposition(format) {
    const { haut, bas } = utile(format)
    const h = bas - haut
    const y = (f: number) => haut + h * f
    return [
      ...carteEncadree(format, { grosPrix: true, double: false }),
      { id: "quand", libelle: "Quand", genre: "texte", champ: "quand", siVide: "masquer", x: 0.12, y: y(0.735), w: 0.76, h: h * 0.05, taille: 0.034, lignes: 1, couleur: "discret" },
      ...pied(format, y),
    ]
  },
}

const platPhoto: Modele = {
  id: "plat-photo",
  version: 1,
  nom: "Photo du plat",
  usage: "plat",
  famille: "photo",
  description: "La photo en grand, le plat et son prix dessous. Sans photo, l'annonce reste complète, alignée à gauche.",
  formats: ["post", "story", "a4"],
  champs: CHAMPS_PLAT,
  disposition: (format, _l, opts) => cartePhoto(format, !!opts?.photo, "details"),
}

const cocktailCarte: Modele = {
  id: "cocktail-carte",
  version: 1,
  nom: "Carte de bar",
  usage: "cocktail",
  famille: "graphique",
  description: "Double cadre, le nom en grand, la composition dessous : la présentation d'une carte de bar.",
  formats: ["post", "story", "a4"],
  champs: CHAMPS_COCKTAIL,
  disposition(format) {
    const { haut, bas } = utile(format)
    const h = bas - haut
    return [...carteEncadree(format, { grosPrix: false, double: true }), ...pied(format, f => haut + h * f)]
  },
}

const cocktailPhoto: Modele = {
  id: "cocktail-photo",
  version: 1,
  nom: "Photo du verre",
  usage: "cocktail",
  famille: "photo",
  description: "La photo du verre en grand, le nom et le prix dessous. Sans photo, l'annonce reste complète.",
  formats: ["post", "story", "a4"],
  champs: CHAMPS_COCKTAIL,
  disposition: (format, _l, opts) => cartePhoto(format, !!opts?.photo, "details"),
}

const recrutementAffiche: Modele = {
  id: "recrutement-affiche",
  version: 1,
  nom: "Affiche « On recrute »",
  usage: "recrutement",
  famille: "graphique",
  description: "L'annonce en très grand, le poste et le contrat dessous, puis comment postuler. Faite pour la vitrine.",
  formats: ["post", "story", "a4"],
  champs: CHAMPS_RECRUTEMENT,
  disposition(format) {
    const { haut, bas } = utile(format)
    const h = bas - haut
    const y = (f: number) => haut + h * f
    const a4 = format === "a4"
    return [
      { id: "cadre", libelle: "Cadre", genre: "cadre", x: 0.06, y: haut - 0.01, w: 0.88, h: h + 0.02, bordure: "primaire", epaisseur: 0.006, rayon: 0.01, verrouille: true },
      { id: "surtitre", libelle: "Étiquette", genre: "texte", champ: "surtitre", x: 0.1, y: y(0.06), w: 0.8, h: h * 0.12, taille: a4 ? 0.11 : 0.1, lignes: 1, majuscules: true, espacement: 0.04, police: "titre", poids: 600, couleur: "primaire" },
      { id: "titre", libelle: "Poste", genre: "texte", champ: "titre", x: 0.1, y: y(0.2), w: 0.8, h: h * 0.16, taille: 0.075, lignes: 2, police: "titre", poids: 600, couleur: "texte" },
      { id: "details", libelle: "Contrat et début", genre: "texte", champ: "details", siVide: "masquer", x: 0.12, y: y(0.37), w: 0.76, h: h * 0.06, taille: 0.038, lignes: 2, poids: 600, couleur: "accent" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.42, y: y(0.45), w: 0.16, h: 0.003, fond: "primaire", verrouille: true },
      { id: "description", libelle: "Missions et profil", genre: "texte", champ: "description", siVide: "masquer", x: 0.13, y: y(0.48), w: 0.74, h: h * 0.2, taille: 0.034, lignes: 6, couleur: "texte" },
      { id: "contact", libelle: "Comment postuler", genre: "texte", champ: "contact", x: 0.12, y: y(0.7), w: 0.76, h: h * 0.08, taille: 0.04, lignes: 2, poids: 600, couleur: "texte" },
      { id: "nom", libelle: "Nom du commerce", genre: "texte", champ: signature(format), x: 0.12, y: y(0.84), w: 0.76, h: h * 0.06, taille: a4 ? 0.045 : 0.036, lignes: 1, police: "titre", poids: 600, couleur: "texte" },
      { id: "adresse", libelle: "Adresse", genre: "texte", champ: "adresse", siVide: "masquer", x: 0.12, y: y(0.91), w: 0.76, h: h * 0.05, taille: 0.028, lignes: 1, couleur: "discret" },
    ]
  },
}

const recrutementMessage: Modele = {
  id: "recrutement-message",
  version: 1,
  nom: "Annonce directe",
  usage: "recrutement",
  famille: "message",
  description: "Alignée à gauche, une étiquette de couleur, le poste en grand : le ton d'un message à ses clients.",
  formats: ["post", "story", "a4"],
  champs: CHAMPS_RECRUTEMENT,
  disposition(format) {
    const { haut, bas } = utile(format)
    const h = bas - haut
    const y = (f: number) => haut + h * f
    return [
      { id: "pastille", libelle: "Fond d'étiquette", genre: "pastille", x: 0.09, y: y(0.05), w: 0.46, h: h * 0.06, fond: "primaire", rayon: 0.03, verrouille: true },
      { id: "surtitre", libelle: "Étiquette", genre: "texte", champ: "surtitre", x: 0.11, y: y(0.05), w: 0.42, h: h * 0.06, taille: 0.034, lignes: 1, majuscules: true, espacement: 0.08, poids: 600, couleur: "fond", align: "left" },
      { id: "titre", libelle: "Poste", genre: "texte", champ: "titre", x: 0.09, y: y(0.15), w: 0.84, h: h * 0.24, taille: 0.105, lignes: 3, police: "titre", poids: 600, couleur: "texte", align: "left" },
      { id: "details", libelle: "Contrat et début", genre: "texte", champ: "details", siVide: "masquer", x: 0.09, y: y(0.4), w: 0.84, h: h * 0.06, taille: 0.042, lignes: 2, poids: 600, couleur: "accent", align: "left" },
      { id: "description", libelle: "Missions et profil", genre: "texte", champ: "description", siVide: "masquer", x: 0.09, y: y(0.48), w: 0.82, h: h * 0.2, taille: 0.036, lignes: 6, couleur: "texte", align: "left" },
      { id: "contact", libelle: "Comment postuler", genre: "texte", champ: "contact", x: 0.09, y: y(0.7), w: 0.82, h: h * 0.08, taille: 0.04, lignes: 2, poids: 600, couleur: "primaire", align: "left" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.09, y: y(0.82), w: 0.82, h: 0.002, fond: "discret", verrouille: true },
      { id: "signature", libelle: "Signature", genre: "texte", champ: "signature", x: 0.09, y: y(0.85), w: 0.82, h: h * 0.06, taille: 0.034, lignes: 2, poids: 600, couleur: "texte", align: "left" },
      { id: "adresse", libelle: "Adresse", genre: "texte", champ: "adresse", siVide: "masquer", x: 0.09, y: y(0.92), w: 0.82, h: h * 0.05, taille: 0.028, lignes: 1, couleur: "discret", align: "left" },
    ]
  },
}

/** Même découpage que « Programme en liste » : au-delà de quatre soirées (huit en A4), un écran de plus. */
const PAR_ECRAN: Partial<Record<FormatId, number>> = { story: 4, post: 4, a4: 8 }

const programmeAgenda: Modele = {
  id: "programme-agenda",
  version: 1,
  nom: "Agenda",
  usage: "programme",
  famille: "message",
  description: "Aligné à gauche comme un agenda : la date en petites capitales au-dessus du nom de chaque soirée. Découpé en plusieurs écrans au-delà de quatre.",
  formats: ["story", "post", "a4"],
  champs: CHAMPS_PROGRAMME,
  parEcran: PAR_ECRAN,
  disposition(format) {
    const { haut, bas } = utile(format)
    const h = bas - haut
    const max = PAR_ECRAN[format] ?? 4
    const zoneHaut = haut + h * 0.2, zoneBas = haut + h * 0.82
    const pas = (zoneBas - zoneHaut) / max
    const els: Element[] = [
      { id: "titre", libelle: "Titre", genre: "texte", champ: "titre", x: 0.09, y: haut + h * 0.04, w: 0.66, h: h * 0.12, taille: 0.08, lignes: 2, police: "titre", poids: 600, couleur: "texte", align: "left" },
      { id: "pagination", libelle: "Écran", genre: "texte", champ: "pagination", siVide: "masquer", x: 0.75, y: haut + h * 0.06, w: 0.16, h: h * 0.04, taille: 0.03, lignes: 1, poids: 600, couleur: "accent", align: "right" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.09, y: haut + h * 0.17, w: 0.82, h: 0.003, fond: "primaire", verrouille: true },
    ]
    // Peu de soirées : elles restent en haut, au pas d'un écran plein (un agenda ne se centre pas).
    for (let i = 1; i <= max; i++) {
      const y = zoneHaut + (i - 1) * pas
      els.push(
        { id: `l${i}_date`, libelle: `Soirée ${i} — date`, genre: "texte", champ: `l${i}_date`, siVide: "masquer", x: 0.09, y, w: 0.6, h: pas * 0.26, taille: 0.028, lignes: 1, majuscules: true, espacement: 0.1, poids: 600, couleur: "primaire", align: "left" },
        { id: `l${i}_titre`, libelle: `Soirée ${i} — nom`, genre: "texte", champ: `l${i}_titre`, siVide: "masquer", x: 0.09, y: y + pas * 0.26, w: 0.62, h: pas * 0.6, taille: 0.05, lignes: 2, police: "titre", poids: 600, couleur: "texte", align: "left" },
        { id: `l${i}_info`, libelle: `Soirée ${i} — heure`, genre: "texte", champ: `l${i}_info`, siVide: "masquer", x: 0.72, y: y + pas * 0.26, w: 0.19, h: pas * 0.6, taille: 0.034, lignes: 2, poids: 600, couleur: "accent", align: "right" },
      )
    }
    els.push(
      { id: "message", libelle: "Message", genre: "texte", champ: "message", siVide: "masquer", x: 0.09, y: haut + h * 0.83, w: 0.82, h: h * 0.05, taille: 0.03, lignes: 2, couleur: "texte", align: "left" },
      { id: "signature", libelle: "Signature", genre: "texte", champ: signature(format), x: 0.09, y: haut + h * 0.885, w: 0.82, h: h * 0.045, taille: format === "a4" ? 0.042 : 0.034, lignes: 1, poids: 600, couleur: "texte", align: "left" },
      { id: "mention", libelle: "Mention sanitaire", genre: "texte", champ: "mention", siVide: "masquer", x: 0.09, y: haut + h * 0.935, w: 0.82, h: h * 0.045, taille: 0.022, lignes: 2, couleur: "discret", align: "left" },
    )
    return els
  },
}

// ── Horaires permanents ─────────────────────────────────────────────────────

const CHAMPS_HORAIRES: Champ[] = [
  { id: "surtitre", libelle: "Titre", type: "texte", max: limite("studioTitre") },
  { id: "date_effet", libelle: "À partir du", type: "date", facultatif: true, aide: "Votre page ne dit pas quand ces horaires commencent : laissé vide, rien n'est affiché.", max: 10 },
  { id: "note", libelle: "Note", type: "long", facultatif: true, aide: "Reprise de votre bloc Horaires.", max: limite("studioMessage") },
  MESSAGE, ...IDENTITE,
]

/** Sept lignes au plus (une par jour) : chaque ligne garde sa place, les lignes vides disparaissent. */
function lignesDHoraires(format: FormatId, y0: number, y1: number, align: "center" | "left", grand: boolean): Element[] {
  const pas = (y1 - y0) / 7
  const els: Element[] = []
  for (let i = 1; i <= 7; i++) {
    const y = y0 + (i - 1) * pas
    const gauche = align === "left" ? 0.09 : 0.1
    els.push(
      { id: `h${i}_jours`, libelle: `Ligne ${i} — jours`, genre: "texte", champ: `h${i}_jours`, siVide: "masquer", x: gauche, y, w: 0.4, h: pas * 0.85, taille: grand ? 0.042 : 0.036, lignes: 2, poids: 600, couleur: "primaire", align: "left" },
      { id: `h${i}_heures`, libelle: `Ligne ${i} — heures`, genre: "texte", champ: `h${i}_heures`, siVide: "masquer", x: gauche + 0.41, y, w: 0.91 - gauche - 0.41, h: pas * 0.85, taille: grand ? 0.046 : 0.038, lignes: 2, police: grand ? "corps" : "titre", poids: 600, couleur: "texte", align: "right" },
    )
  }
  return els
}

const horairesTableau: Modele = {
  id: "horaires-tableau",
  version: 1,
  nom: "Tableau des horaires",
  usage: "horaires",
  famille: "graphique",
  description: "Les jours à gauche, les heures à droite, les jours identiques regroupés. Cadre aux couleurs du commerce.",
  formats: ["post", "story", "a4"],
  champs: CHAMPS_HORAIRES,
  disposition(format) {
    const { haut, bas } = utile(format)
    const h = bas - haut
    const y = (f: number) => haut + h * f
    return [
      { id: "cadre", libelle: "Cadre", genre: "cadre", x: 0.06, y: haut - 0.01, w: 0.88, h: h + 0.02, bordure: "primaire", epaisseur: 0.006, rayon: 0.01, verrouille: true },
      { id: "surtitre", libelle: "Titre", genre: "texte", champ: "surtitre", x: 0.1, y: y(0.05), w: 0.8, h: h * 0.11, taille: 0.08, lignes: 1, police: "titre", poids: 600, couleur: "texte" },
      { id: "effet", libelle: "À partir du", genre: "texte", champ: "effet", siVide: "masquer", x: 0.12, y: y(0.165), w: 0.76, h: h * 0.05, taille: 0.034, lignes: 1, poids: 600, couleur: "accent" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.42, y: y(0.225), w: 0.16, h: 0.003, fond: "primaire", verrouille: true },
      ...lignesDHoraires(format, y(0.26), y(0.74), "center", false),
      { id: "note", libelle: "Note", genre: "texte", champ: "note", siVide: "masquer", x: 0.12, y: y(0.755), w: 0.76, h: h * 0.07, taille: 0.03, lignes: 2, couleur: "discret" },
      { id: "message", libelle: "Message", genre: "texte", champ: "message", siVide: "masquer", x: 0.12, y: y(0.83), w: 0.76, h: h * 0.04, taille: 0.03, lignes: 1, couleur: "texte" },
      { id: "nom", libelle: "Nom du commerce", genre: "texte", champ: signature(format), x: 0.12, y: y(0.88), w: 0.76, h: h * 0.05, taille: format === "a4" ? 0.045 : 0.036, lignes: 1, police: "titre", poids: 600, couleur: "texte" },
      { id: "adresse", libelle: "Adresse", genre: "texte", champ: "adresse", siVide: "masquer", x: 0.12, y: y(0.935), w: 0.76, h: h * 0.045, taille: 0.026, lignes: 1, couleur: "discret" },
    ]
  },
}

const horairesPorte: Modele = {
  id: "horaires-porte",
  version: 1,
  nom: "Affiche de porte",
  usage: "horaires",
  famille: "message",
  description: "Les horaires en gros caractères, alignés comme sur une vitrine : lisibles depuis le trottoir.",
  formats: ["a4", "post", "story"],
  champs: CHAMPS_HORAIRES,
  disposition(format) {
    const { haut, bas } = utile(format)
    const h = bas - haut
    const y = (f: number) => haut + h * f
    return [
      { id: "nom", libelle: "Nom du commerce", genre: "texte", champ: "nom", x: 0.09, y: y(0.03), w: 0.82, h: h * 0.09, taille: 0.075, lignes: 1, police: "titre", poids: 600, couleur: "texte", align: "left" },
      { id: "pastille", libelle: "Fond du titre", genre: "pastille", x: 0.09, y: y(0.14), w: 0.5, h: h * 0.055, fond: "primaire", rayon: 0.03, verrouille: true },
      { id: "surtitre", libelle: "Titre", genre: "texte", champ: "surtitre", x: 0.11, y: y(0.14), w: 0.46, h: h * 0.055, taille: 0.034, lignes: 1, majuscules: true, espacement: 0.08, poids: 600, couleur: "fond", align: "left" },
      // La date d'effet sur SA ligne, sous le titre : à droite de la pastille, « À partir du 5 janvier » se coupait en deux.
      { id: "effet", libelle: "À partir du", genre: "texte", champ: "effet", siVide: "masquer", x: 0.09, y: y(0.205), w: 0.82, h: h * 0.045, taille: 0.03, lignes: 1, poids: 600, couleur: "accent", align: "left" },
      ...lignesDHoraires(format, y(0.27), y(0.8), "left", true),
      { id: "note", libelle: "Note", genre: "texte", champ: "note", siVide: "masquer", x: 0.09, y: y(0.815), w: 0.82, h: h * 0.06, taille: 0.03, lignes: 2, couleur: "discret", align: "left" },
      { id: "trait", libelle: "Filet", genre: "trait", x: 0.09, y: y(0.885), w: 0.82, h: 0.002, fond: "discret", verrouille: true },
      { id: "adresse", libelle: "Adresse", genre: "texte", champ: "adresse", siVide: "masquer", x: 0.09, y: y(0.9), w: 0.82, h: h * 0.045, taille: 0.03, lignes: 1, couleur: "texte", align: "left" },
      { id: "instagram", libelle: "Compte", genre: "texte", champ: "instagram", siVide: "masquer", x: 0.09, y: y(0.945), w: 0.82, h: h * 0.045, taille: 0.028, lignes: 1, couleur: "discret", align: "left" },
    ]
  },
}

export const MODELES_CARTE: readonly Modele[] = [plateArdoise, platPhoto, cocktailCarte, cocktailPhoto, recrutementAffiche, recrutementMessage, programmeAgenda, horairesTableau, horairesPorte]
