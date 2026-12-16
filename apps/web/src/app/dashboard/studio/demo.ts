// Données FICTIVES de démonstration du Studio : commerce et annonces d'exemple
// pour la galerie et l'aperçu des formules sans Studio. Jamais présentées comme
// un vrai client. Module PUR.

import type { Identite } from "@/lib/studio/identite"

/** Commerce FICTIF de la démonstration — jamais présenté comme un vrai client. */
export const IDENTITE_DEMO: Identite = {
  nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte", logo: "", photo: "", police: "serif",
  couleurs: { fond: "#14110E", surface: "#1E1A16", texte: "#F4ECDD", primaire: "#C9A84C", accent: "#C9A84C", discret: "#B8AE9C" },
}
/** Faits FICTIFS de la démonstration, un jeu par usage. */
export const FAITS_DEMO: Record<string, Record<string, string>> = {
  fermeture: { surtitre: "Fermeture exceptionnelle", debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", message: "Toute l'équipe vous souhaite de belles fêtes.", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  soiree: { surtitre: "Soirée", titre: "Soirée années 80-90", date: "2026-12-19", heure: "21h", description: "Le DJ de la maison aux platines.", prix: "Entrée libre", lieu: "", statut: "prevue", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  programme: {
    titre: "Programme de décembre", nombre: "3", periode_type: "mois", periode_debut: "2026-12-01", periode_fin: "2026-12-31", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte",
    e1_date: "2026-12-05", e1_titre: "Concert acoustique", e1_heure: "20h", e1_statut: "prevue",
    e2_date: "2026-12-12", e2_titre: "Quiz musical", e2_heure: "21h", e2_statut: "prevue",
    e3_date: "2026-12-19", e3_titre: "Soirée années 80-90", e3_heure: "21h", e3_statut: "prevue",
  },
  plat: { surtitre: "Plat du jour", titre: "Blanquette de veau, riz pilaf", description: "Mijotée depuis ce matin.", prix: "14,50 €", quand: "Ce midi", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  cocktail: { surtitre: "Nouveauté", titre: "Le cocktail de la maison", description: "Sa composition en une ligne.", prix: "9 €", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  horaires: { surtitre: "Nos horaires", nombre: "4", date_effet: "", note: "Cuisine jusqu'à 22h.", message: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte", h1_jours: "Lundi", h1_heures: "Fermé", h2_jours: "Du mardi au vendredi", h2_heures: "12h - 14h, 19h - 23h", h3_jours: "Samedi", h3_heures: "19h - 1h", h4_jours: "Dimanche", h4_heures: "12h - 15h" },
  promo: { surtitre: "Happy hour", titre: "La pinte à 5 €", description: "Sur toutes les pressions.", quand: "Du lundi au vendredi, 17h – 19h", conditions: "", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  menu: { surtitre: "Menu du jour", quand: "Ce midi", p1_nom: "Velouté de potimarron", p1_prix: "6 €", p2_nom: "Blanquette de veau, riz pilaf", p2_prix: "14,50 €", p3_nom: "Tarte aux pommes maison", p3_prix: "6 €", p4_nom: "", p4_prix: "", p5_nom: "", p5_prix: "", p6_nom: "", p6_prix: "", formule: "Entrée + plat : 18 €", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  match: { surtitre: "Match en direct", titre: "La finale", description: "Sur écran géant", date: "2026-12-19", heure: "21h", pratique: "Réservation conseillée", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  avis: { surtitre: "Avis client", titre: "Ici, un avis que vous avez vraiment reçu.", auteur: "Son auteur", source: "", message: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  concours: { surtitre: "Jeu concours", titre: "Un dîner pour deux", description: "Comment participer, en une phrase.", fin: "Jusqu'au 31 décembre", reglement: "Tirage au sort le 2 janvier.", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  privatisation: { surtitre: "Privatisation", titre: "Votre soirée chez nous", description: "Anniversaires, séminaires, afterworks.", capacite: "Jusqu'à 60 personnes", contact: "Renseignements au comptoir", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  annonce: { surtitre: "Information", titre: "Votre annonce", description: "Ce que vous voulez dire, en une ou deux phrases.", important: "", precision: "", message: "", mention: "", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
  recrutement: { surtitre: "On recrute", titre: "Serveur ou serveuse", contrat: "CDI · 35 h", debut: "Dès janvier", description: "Service du soir, du mercredi au samedi.", contact: "CV au comptoir", nom: "Votre commerce", adresse: "Votre adresse", instagram: "@votrecompte" },
}
