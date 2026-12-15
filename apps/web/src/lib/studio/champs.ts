// champs.ts — ce qu'on saisit pour chaque annonce (onglet « Texte »).
//
// Les champs appartiennent à l'ANNONCE, pas au style : changer de style ne fait
// rien retaper. Ils vivaient dans les modèles d'origine, retirés en v520.
// Un fait facultatif laissé vide n'apparaît pas : rien n'est inventé. Module PUR.

import type { Usage } from "./changements"
import type { Champ } from "./gabarit"
import { limite } from "@/lib/limitesDeSaisie"

const IDENTITE: Champ[] = [
  { id: "nom", libelle: "Nom du commerce", type: "texte", max: limite("studioNom") },
  { id: "adresse", libelle: "Adresse", type: "texte", facultatif: true, max: limite("studioAdresse") },
  { id: "instagram", libelle: "Compte Instagram", type: "texte", facultatif: true, max: limite("studioInstagram") },
]
const MENTION: Champ = { id: "mention", libelle: "Mention sanitaire", type: "long", facultatif: true, aide: "Ajoutée d'office quand l'annonce parle d'alcool (réglable dans les Réglages du Studio). QRowg ne vérifie pas la conformité de l'annonce à la loi.", max: limite("studioMessage") }
const PRIX: Champ = { id: "prix", libelle: "Prix", type: "texte", facultatif: true, aide: "Laissé vide, il n'apparaît pas.", max: limite("studioTitre") }
const MESSAGE: Champ = { id: "message", libelle: "Message", type: "long", facultatif: true, max: limite("studioMessage") }
/** Le texte libre (v526) : une ligne à soi, dans la voix du titre, que l'on déplace du doigt sur l'image. */
export const LIBRE: Champ = { id: "libre", libelle: "Texte libre", type: "texte", facultatif: true, aide: "Une ligne de plus, à vous : « Entrée libre », « Sur réservation »… Laissée vide, elle n'apparaît pas. Sur l'image, touchez-la pour la déplacer.", max: limite("studioTitre") }

const CHAMPS_PLAT: Champ[] = [
  { id: "surtitre", libelle: "Étiquette", type: "texte", aide: "« Plat du jour », « Formule midi », « Suggestion »…", max: limite("studioTitre") },
  { id: "titre", libelle: "Nom du plat ou de la formule", type: "texte", max: limite("studioNom") },
  { id: "description", libelle: "Description", type: "long", facultatif: true, max: limite("studioMessage") },
  PRIX,
  { id: "quand", libelle: "Quand", type: "texte", facultatif: true, aide: "« Ce midi », « Du lundi au vendredi »… Laissé vide, rien n'est affiché.", max: limite("studioTitre") },
  MESSAGE, LIBRE, MENTION, ...IDENTITE,
]

const CHAMPS_COCKTAIL: Champ[] = [
  { id: "surtitre", libelle: "Étiquette", type: "texte", aide: "« Nouveauté », « Cocktail du mois », « Sans alcool »…", max: limite("studioTitre") },
  { id: "titre", libelle: "Nom", type: "texte", max: limite("studioNom") },
  { id: "description", libelle: "Ce qu'il y a dedans", type: "long", facultatif: true, max: limite("studioMessage") },
  PRIX, MESSAGE, LIBRE, MENTION, ...IDENTITE,
]

const CHAMPS_RECRUTEMENT: Champ[] = [
  { id: "surtitre", libelle: "Étiquette", type: "texte", max: limite("studioTitre") },
  { id: "titre", libelle: "Poste", type: "texte", max: limite("studioNom") },
  { id: "contrat", libelle: "Contrat", type: "texte", facultatif: true, aide: "« CDI · 35 h », « Extra du week-end »… Laissé vide, rien n'est affiché.", max: limite("studioTitre") },
  { id: "debut", libelle: "Début", type: "texte", facultatif: true, aide: "« Dès janvier », « Immédiat »…", max: limite("studioTitre") },
  { id: "description", libelle: "Missions et profil", type: "long", facultatif: true, max: limite("studioMessage") },
  { id: "contact", libelle: "Comment postuler", type: "texte", aide: "« CV au comptoir », une adresse e-mail…", max: limite("studioAdresse") },
  LIBRE,
  ...IDENTITE,
]

const CHAMPS_PROGRAMME: Champ[] = [
  { id: "titre", libelle: "Titre", type: "texte", max: limite("studioNom") },
  MESSAGE, LIBRE,
  { ...MENTION, aide: "Ajoutée d'office quand une soirée parle d'alcool. QRowg ne vérifie pas la conformité de l'annonce à la loi." },
  ...IDENTITE,
]

const CHAMPS_FERMETURE: Champ[] = [
  { id: "surtitre", libelle: "Titre", type: "texte", max: limite("studioTitre") },
  { id: "debut", libelle: "Premier jour fermé", type: "date", max: 10 },
  { id: "fin", libelle: "Dernier jour fermé", type: "date", max: 10 },
  { id: "reouverture", libelle: "Réouverture", type: "date", facultatif: true, aide: "Laissez vide si vous ne la connaissez pas : elle ne sera pas affichée.", max: 10 },
  { id: "message", libelle: "Message", type: "long", facultatif: true, max: limite("studioMessage") },
  LIBRE,
  { id: "nom", libelle: "Nom du commerce", type: "texte", max: limite("studioNom") },
  { id: "adresse", libelle: "Adresse", type: "texte", facultatif: true, max: limite("studioAdresse") },
  { id: "instagram", libelle: "Compte Instagram", type: "texte", facultatif: true, max: limite("studioInstagram") },
]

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
  LIBRE,
  { id: "mention", libelle: "Mention sanitaire", type: "long", facultatif: true, aide: "Ajoutée d'office quand l'annonce parle d'alcool (réglable dans les Réglages du Studio). QRowg ne vérifie pas la conformité de l'annonce à la loi.", max: limite("studioMessage") },
  { id: "nom", libelle: "Nom du commerce", type: "texte", max: limite("studioNom") },
  { id: "adresse", libelle: "Adresse", type: "texte", facultatif: true, max: limite("studioAdresse") },
  { id: "instagram", libelle: "Compte Instagram", type: "texte", facultatif: true, max: limite("studioInstagram") },
]

const CHAMPS_HORAIRES: Champ[] = [
  { id: "surtitre", libelle: "Titre", type: "texte", max: limite("studioTitre") },
  { id: "date_effet", libelle: "À partir du", type: "date", facultatif: true, aide: "Votre page ne dit pas quand ces horaires commencent : laissé vide, rien n'est affiché.", max: 10 },
  { id: "note", libelle: "Note", type: "long", facultatif: true, aide: "Reprise de votre bloc Horaires.", max: limite("studioMessage") },
  MESSAGE, LIBRE, ...IDENTITE,
]

export const CHAMPS_DE: Record<Usage, Champ[]> = {
  fermeture: CHAMPS_FERMETURE, soiree: CHAMPS_SOIREE, programme: CHAMPS_PROGRAMME, horaires: CHAMPS_HORAIRES,
  plat: CHAMPS_PLAT, cocktail: CHAMPS_COCKTAIL, recrutement: CHAMPS_RECRUTEMENT,
}
