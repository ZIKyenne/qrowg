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
const MENTION: Champ = { id: "mention", libelle: "Mention sanitaire", type: "long", facultatif: true, aide: "Ajoutée d'office quand l'annonce parle d'alcool : vous pouvez la reformuler, pas la retirer. QRowg ne vérifie pas la conformité de l'annonce à la loi.", max: limite("studioMessage") }
const PRIX: Champ = { id: "prix", libelle: "Prix", type: "texte", facultatif: true, aide: "Laissé vide, il n'apparaît pas.", max: limite("studioTitre") }
const MESSAGE: Champ = { id: "message", libelle: "Message", type: "long", facultatif: true, aide: "Quelques phrases sous le titre, à leur place.", max: limite("studioMessage") }
/** v848 : « Description » et « Message » se ressemblaient (soirée, plat) — un seul « Texte sous le titre » ; l'ancien message reste lisible s'il est rempli. */
const MESSAGE_ANCIEN: Champ = { ...MESSAGE, libelle: "Message (ancien champ)", aide: "Ce texte vient d'un ancien champ : déplacez-le dans « Texte sous le titre » puis videz celui-ci.", ancien: true }
/** Le texte libre (v526) : une ligne à soi, dans la voix du titre, que l'on déplace du doigt sur l'image. */
export const LIBRE: Champ = { id: "libre", libelle: "Ligne en plus", type: "texte", facultatif: true, aide: "Une ligne de plus, à vous : « Entrée libre », « Sur réservation »… Laissée vide, elle n'apparaît pas. Sur l'image, touchez-la pour la déplacer.", max: limite("studioTitre") }

const CHAMPS_PLAT: Champ[] = [
  { id: "surtitre", libelle: "Petit titre au-dessus", type: "texte", aide: "« Plat du jour », « Formule midi », « Suggestion »…", max: limite("studioTitre") },
  { id: "titre", libelle: "Nom du plat ou de la formule", type: "texte", max: limite("studioNom") },
  { id: "description", libelle: "Texte sous le titre", type: "long", facultatif: true, aide: "Quelques phrases pour présenter, en vos mots. Laissé vide, rien n'apparaît.", max: limite("studioMessage") },
  PRIX,
  { id: "quand", libelle: "Quand", type: "texte", facultatif: true, aide: "« Ce midi », « Du lundi au vendredi »… Laissé vide, rien n'est affiché.", max: limite("studioTitre") },
  MESSAGE_ANCIEN, LIBRE, MENTION, ...IDENTITE,
]

const CHAMPS_COCKTAIL: Champ[] = [
  { id: "surtitre", libelle: "Petit titre au-dessus", type: "texte", aide: "« Nouveauté », « Cocktail du mois », « Sans alcool »…", max: limite("studioTitre") },
  { id: "titre", libelle: "Nom", type: "texte", max: limite("studioNom") },
  { id: "description", libelle: "Ce qu'il y a dedans", type: "long", facultatif: true, max: limite("studioMessage") },
  PRIX, MESSAGE, LIBRE, MENTION, ...IDENTITE,
]

const CHAMPS_RECRUTEMENT: Champ[] = [
  { id: "surtitre", libelle: "Petit titre au-dessus", type: "texte", max: limite("studioTitre") },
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
  { id: "message", libelle: "Message", type: "long", facultatif: true, aide: "Quelques phrases sous le titre, à leur place.", max: limite("studioMessage") },
  LIBRE,
  { id: "nom", libelle: "Nom du commerce", type: "texte", max: limite("studioNom") },
  { id: "adresse", libelle: "Adresse", type: "texte", facultatif: true, max: limite("studioAdresse") },
  { id: "instagram", libelle: "Compte Instagram", type: "texte", facultatif: true, max: limite("studioInstagram") },
]

const AIDE_PAGE = "Repris de votre page. Modifié ici, il ne change que cette annonce : pour que la page suive, corrigez-la puis publiez."
const CHAMPS_SOIREE: Champ[] = [
  { id: "surtitre", libelle: "Petit titre au-dessus", type: "texte", aide: "Devient « Annulée » ou « Reportée » si la soirée est annulée ou reportée.", max: limite("studioTitre") },
  { id: "titre", libelle: "Nom de la soirée", type: "texte", aide: AIDE_PAGE, max: limite("studioNom") },
  { id: "date", libelle: "Date", type: "date", facultatif: true, max: 10 },
  { id: "heure", libelle: "Heure", type: "texte", facultatif: true, aide: "Laissez vide si elle n'est pas connue : rien ne sera inventé.", max: limite("studioTitre") },
  { id: "description", libelle: "Texte sous le titre", type: "long", facultatif: true, aide: "Quelques phrases pour présenter, en vos mots. Laissé vide, rien n'apparaît.", max: limite("studioMessage") },
  { id: "prix", libelle: "Tarif", type: "texte", facultatif: true, aide: "Laissez vide pour ne pas afficher de prix.", max: limite("studioTitre") },
  { id: "lieu", libelle: "Lieu", type: "texte", facultatif: true, max: limite("studioAdresse") },
  MESSAGE_ANCIEN,
  LIBRE,
  { id: "mention", libelle: "Mention sanitaire", type: "long", facultatif: true, aide: "Ajoutée d'office quand l'annonce parle d'alcool : vous pouvez la reformuler, pas la retirer. QRowg ne vérifie pas la conformité de l'annonce à la loi.", max: limite("studioMessage") },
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

// ── Les sept annonces de la v529 : toutes écrites à la main ──────────────────

const ETIQUETTE = (aide: string): Champ => ({ id: "surtitre", libelle: "Petit titre au-dessus", type: "texte", aide, max: limite("studioTitre") })
const DESCRIPTION: Champ = { id: "description", libelle: "Description", type: "long", facultatif: true, max: limite("studioMessage") }

const CHAMPS_PROMO: Champ[] = [
  ETIQUETTE("« Happy hour », « Promotion », « Offre du moment »…"),
  { id: "titre", libelle: "L'offre", type: "texte", aide: "« La pinte à 5 € », « Le deuxième café offert »…", max: limite("studioNom") },
  DESCRIPTION,
  { id: "quand", libelle: "Quand", type: "texte", facultatif: true, aide: "« Du lundi au vendredi, 17h – 19h »… Laissé vide, rien n'est affiché.", max: limite("studioNom") },
  { id: "conditions", libelle: "Conditions", type: "texte", facultatif: true, aide: "« Hors jours fériés », « Dans la limite des stocks »…", max: limite("studioNom") },
  MESSAGE, LIBRE, MENTION, ...IDENTITE,
]

/** Combien de lignes porte un menu du jour. */
export const LIGNES_DE_MENU = 6
const CHAMPS_MENU: Champ[] = [
  { id: "surtitre", libelle: "Titre", type: "texte", aide: "« Menu du jour », « L'ardoise », « Formule midi »…", max: limite("studioTitre") },
  { id: "quand", libelle: "Quand", type: "texte", facultatif: true, aide: "« Ce midi », « Du lundi au vendredi »… Laissé vide, rien n'est affiché.", max: limite("studioTitre") },
  ...Array.from({ length: LIGNES_DE_MENU }, (_, k): Champ[] => [
    { id: `p${k + 1}_nom`, libelle: `Ligne ${k + 1}`, type: "texte", ...(k ? { facultatif: true } : { aide: "Un plat par ligne. Une ligne laissée vide n'apparaît pas." }), max: limite("studioNom") },
    { id: `p${k + 1}_prix`, libelle: `Prix ${k + 1}`, type: "texte", facultatif: true, max: 12 },
  ]).flat(),
  { id: "formule", libelle: "Formule", type: "texte", facultatif: true, aide: "« Entrée + plat : 16 € »… Laissée vide, elle n'apparaît pas.", max: limite("studioNom") },
  MESSAGE, LIBRE, MENTION, ...IDENTITE,
]

/**
 * Les champs tels qu'un formulaire les range : un plat et son prix vont sur la même rangée
 * (douze champs empilés ne se lisaient plus comme un menu). Tout autre champ reste seul.
 */
export function rangees(champs: readonly Champ[]): (Champ | [Champ, Champ])[] {
  const sortie: (Champ | [Champ, Champ])[] = []
  for (const c of champs) {
    const m = /^p(\d)_prix$/.exec(c.id), avant = sortie[sortie.length - 1]
    if (m && avant && !Array.isArray(avant) && avant.id === `p${m[1]}_nom`) sortie[sortie.length - 1] = [avant, c]
    else sortie.push(c)
  }
  return sortie
}

const CHAMPS_MATCH: Champ[] = [
  ETIQUETTE("« Match en direct », « Sur écran géant »…"),
  { id: "titre", libelle: "L'affiche", type: "texte", aide: "« France – Irlande », « La finale »…", max: limite("studioNom") },
  { id: "description", libelle: "Compétition", type: "texte", facultatif: true, aide: "Laissée vide, elle n'apparaît pas.", max: limite("studioNom") },
  { id: "date", libelle: "Date", type: "date", max: 10 },
  { id: "heure", libelle: "Heure", type: "texte", facultatif: true, aide: "« 21h », « Coup d'envoi 21h10 »… Laissée vide, rien n'est inventé.", max: limite("studioTitre") },
  { id: "pratique", libelle: "Infos pratiques", type: "texte", facultatif: true, aide: "« Réservation conseillée », « Entrée libre »…", max: limite("studioNom") },
  MESSAGE, LIBRE, MENTION, ...IDENTITE,
]

const CHAMPS_AVIS: Champ[] = [
  ETIQUETTE("« Avis client », « Ils en parlent », « Merci »…"),
  { id: "titre", libelle: "L'avis", type: "long", aide: "Recopiez un avis réellement reçu, tel qu'il a été écrit, avec l'accord de son auteur. Les guillemets sont ajoutés.", max: limite("studioMessage") },
  { id: "auteur", libelle: "Signé", type: "texte", facultatif: true, aide: "Un prénom suffit. Laissé vide, l'avis n'est pas signé.", max: limite("studioTitre") },
  { id: "source", libelle: "Où il a été laissé", type: "texte", facultatif: true, aide: "« Avis Google », « Livre d'or »…", max: limite("studioTitre") },
  MESSAGE, LIBRE, ...IDENTITE,
]

const CHAMPS_CONCOURS: Champ[] = [
  ETIQUETTE("« Jeu concours », « À gagner »…"),
  { id: "titre", libelle: "Ce qu'on gagne", type: "texte", aide: "« Un dîner pour deux », « Dix places à gagner »…", max: limite("studioNom") },
  { id: "description", libelle: "Comment participer", type: "long", max: limite("studioMessage") },
  { id: "fin", libelle: "Jusqu'à quand", type: "texte", facultatif: true, aide: "« Jusqu'au 31 décembre »… Laissé vide, rien n'est affiché.", max: limite("studioTitre") },
  { id: "reglement", libelle: "Tirage et règlement", type: "texte", facultatif: true, aide: "« Tirage au sort le 2 janvier. Règlement au comptoir. » Le règlement du jeu reste de votre responsabilité.", max: limite("studioAdresse") },
  MESSAGE, LIBRE, MENTION, ...IDENTITE,
]

const CHAMPS_PRIVATISATION: Champ[] = [
  ETIQUETTE("« Privatisation », « Vos événements »…"),
  { id: "titre", libelle: "Titre", type: "texte", aide: "« Votre soirée chez nous », « La salle rien que pour vous »…", max: limite("studioNom") },
  { ...DESCRIPTION, libelle: "Pour quelles occasions" },
  { id: "capacite", libelle: "Capacité", type: "texte", facultatif: true, aide: "« Jusqu'à 60 personnes »… Laissée vide, rien n'est affiché.", max: limite("studioTitre") },
  { id: "contact", libelle: "Comment réserver", type: "texte", aide: "Un numéro, une adresse e-mail, « Au comptoir »…", max: limite("studioAdresse") },
  MESSAGE, LIBRE, MENTION, ...IDENTITE,
]

const CHAMPS_ANNONCE: Champ[] = [
  ETIQUETTE("« Information », « Nouveau », « À noter »…"),
  { id: "titre", libelle: "Titre", type: "texte", max: limite("studioNom") },
  DESCRIPTION,
  { id: "important", libelle: "Ligne mise en avant", type: "texte", facultatif: true, aide: "Une date, un prix, un lieu : ce qu'on doit retenir. Laissée vide, elle n'apparaît pas.", max: limite("studioTitre") },
  { id: "precision", libelle: "Précision", type: "texte", facultatif: true, max: limite("studioNom") },
  MESSAGE, LIBRE, MENTION, ...IDENTITE,
]

export const CHAMPS_DE: Record<Usage, Champ[]> = {
  promo: CHAMPS_PROMO, menu: CHAMPS_MENU, match: CHAMPS_MATCH, avis: CHAMPS_AVIS, concours: CHAMPS_CONCOURS, privatisation: CHAMPS_PRIVATISATION, annonce: CHAMPS_ANNONCE,
  fermeture: CHAMPS_FERMETURE, soiree: CHAMPS_SOIREE, programme: CHAMPS_PROGRAMME, horaires: CHAMPS_HORAIRES,
  plat: CHAMPS_PLAT, cocktail: CHAMPS_COCKTAIL, recrutement: CHAMPS_RECRUTEMENT,
}

/**
 * C7 — un champ dit combien il lui reste, avant que la limite ne coupe sans rien dire. Rien tant qu'il reste plus
 * d'un cinquième (dix signes au moins) : le compteur n'encombre pas un champ qu'on remplit à peine.
 */
export function resteDuChamp(valeur: string, max: number | undefined): string | null {
  if (!max) return null
  const reste = max - [...valeur].length
  if (reste > Math.max(10, Math.ceil(max / 5))) return null
  if (reste <= 0) return `Limite atteinte : ${max} signes.`
  return `Encore ${reste} signe${reste > 1 ? "s" : ""}.`
}

/** C7 — le libellé d'un champ dit s'il est facultatif (comme dans « Créer »). */
export const libelleDuChamp = (c: { libelle: string; facultatif?: boolean }): string => (c.facultatif ? `${c.libelle} (facultatif)` : c.libelle)
