// Les faits d'essai des sept annonces de la v529 : un jeu DENSE (tout est rempli,
// au plus long) et un jeu CREUX (le strict nécessaire). Partagés par les bancs
// qui passent chaque annonce dans chaque style. Données de banc, jamais affichées.

const MENTION = "L'abus d'alcool est dangereux pour la santé. À consommer avec modération."

export type Nouvelle = "promo" | "menu" | "match" | "avis" | "concours" | "privatisation" | "annonce"
type Jeu = Record<Nouvelle, Record<string, string>>
/** Le même jeu, chaque annonce complétée (signature, etc.). */
export const signe = (jeu: Jeu, plus: Record<string, string>): Jeu => Object.fromEntries(Object.entries(jeu).map(([u, f]) => [u, { ...f, ...plus }])) as Jeu

export const DENSE_V529: Jeu = {
  promo: { surtitre: "Happy hour de la rentrée", titre: "La pinte de blonde à 5 € et le spritz à 6 €", description: "Sur toutes les pressions de la maison et les cocktails de la carte, au comptoir comme en terrasse.", quand: "Du lundi au vendredi, de 17h à 19h30", conditions: "Hors jours fériés et soirs de match, dans la limite des stocks", message: "Venez tôt, les tables de la terrasse partent vite aux beaux jours.", mention: MENTION },
  menu: {
    surtitre: "Menu du jour de la semaine", quand: "Du lundi au vendredi",
    p1_nom: "Velouté de potimarron, châtaignes et crème de lard fumé", p1_prix: "7,50 €",
    p2_nom: "Œuf parfait, champignons de Paris et noisettes torréfiées", p2_prix: "8,50 €",
    p3_nom: "Blanquette de veau à l'ancienne, riz pilaf et légumes", p3_prix: "16,50 €",
    p4_nom: "Dos de cabillaud, beurre blanc et poireaux fondants", p4_prix: "18,50 €",
    p5_nom: "Tarte aux pommes maison et sa crème crue", p5_prix: "7,50 €",
    p6_nom: "Assiette de trois fromages de la région, pain grillé", p6_prix: "9,50 €",
    formule: "Entrée + plat ou plat + dessert : 21,50 € · les trois : 26 €", message: "Tout est fait maison, avec les produits du marché du matin même.", mention: MENTION,
  },
  match: { surtitre: "Match en direct sur écran géant", titre: "France – Nouvelle-Zélande, la grande finale", description: "Coupe du monde de rugby, toute la soirée", date: "2026-12-19", heure: "Coup d'envoi à 21h10, ouverture dès 19h", pratique: "Réservation conseillée au comptoir · planches et burgers", message: "Maillots bienvenus, ambiance garantie jusqu'au coup de sifflet final.", mention: MENTION },
  avis: { surtitre: "Ils en parlent mieux que nous", titre: "Un accueil comme on n'en fait plus, une cuisine généreuse et des prix doux. On y retourne chaque semaine avec les collègues, sans jamais être déçus !", auteur: "Camille et toute l'équipe du troisième", source: "Avis Google, décembre 2026", message: "Merci à vous, c'est pour ces mots-là que l'on se lève chaque matin." },
  concours: { surtitre: "Grand jeu concours de fin d'année", titre: "Gagnez un dîner pour deux et dix planches à partager", description: "Suivez notre compte, aimez cette publication et invitez en commentaire la personne avec qui vous viendrez dîner.", fin: "Jusqu'au 31 décembre à minuit", reglement: "Tirage au sort le 2 janvier parmi les participants. Jeu gratuit, sans obligation d'achat. Règlement au comptoir.", message: "Bonne chance à toutes et à tous, et merci de votre fidélité cette année.", mention: MENTION },
  privatisation: { surtitre: "Privatisation de la salle voûtée", titre: "Votre soirée chez nous, du cocktail au dernier verre", description: "Anniversaires, séminaires, afterworks, repas de fin d'année : on s'occupe de tout, de la carte à la musique.", capacite: "Jusqu'à 60 personnes assises, 90 debout", contact: "Devis au 03 26 00 00 00 ou à evenements@lecomptoirdesamis.fr", message: "Réservez dès maintenant pour les fêtes, les dernières dates partent vite.", mention: MENTION },
  annonce: { surtitre: "Information importante à noter", titre: "La terrasse rouvre, plus grande et entièrement chauffée", description: "Après deux mois de travaux, quarante places de plus sous la verrière, avec vue sur la place du marché et ses platanes.", important: "Dès le vendredi 9 janvier à midi", precision: "Service en continu de 11h à 23h, tous les jours sauf le lundi", message: "Merci de votre patience pendant les travaux, on a hâte de vous retrouver.", mention: MENTION },
}

export const CREUX_V529: Jeu = {
  promo: { surtitre: "Promo", titre: "-20 %" },
  menu: { surtitre: "Menu", p1_nom: "Croque" },
  match: { surtitre: "Match", titre: "Finale", date: "2026-12-19" },
  avis: { surtitre: "Avis", titre: "Parfait." },
  concours: { surtitre: "Jeu", titre: "Un café", description: "Aimez ce post." },
  privatisation: { surtitre: "À louer", titre: "La salle", contact: "Au comptoir" },
  annonce: { surtitre: "Info", titre: "Ouvert" },
}
