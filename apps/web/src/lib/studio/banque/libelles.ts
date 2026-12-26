// Les noms que l'éditeur donne aux textes d'une annonce (sortis de composition.ts, v588 : le fichier touchait son plafond).
import type { Usage } from "../changements"

export const LIBELLES: Record<string, string> = {
  surtitre: "Titre", etiquette: "Petit titre au-dessus", fermes: "Annonce", periode: "Dates", reouverture: "Réouverture", message: "Message",
  titre: "Titre", date_phrase: "Date", initialement: "Date initiale", description: "Description", infos: "Tarif et lieu",
  prix: "Prix", quand: "Quand", details: "Contrat et début", contact: "Comment postuler", pagination: "Écran",
  effet: "À partir du", note: "Note", rappel_titre: "Ce soir", rappel_heure: "Heure", libre: "Ligne en plus",
  citation: "Avis", auteur: "Signé", source: "Où il a été laissé", conditions: "Conditions", pratique: "Infos pratiques",
  fin: "Jusqu'à quand", reglement: "Tirage et règlement", capacite: "Capacité", important: "Ligne mise en avant", precision: "Précision", formule: "Formule",
}
/** Un même fait ne porte pas le même nom dans toutes les annonces. */
export const LIBELLES_DE: Partial<Record<Usage, Record<string, string>>> = {
  match: { description: "Compétition", titre: "L'affiche" }, privatisation: { contact: "Comment réserver", description: "Occasions" },
  soiree: { description: "Texte sous le titre" }, plat: { description: "Texte sous le titre" }, // v848
  promo: { titre: "L'offre" }, concours: { titre: "Ce qu'on gagne", description: "Comment participer" },
}
