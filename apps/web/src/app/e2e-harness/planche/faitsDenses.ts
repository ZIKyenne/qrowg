// Les faits DENSES de la planche (`?dense=1`, v563) : chaque annonce remplie au plus long, pour voir
// à l'œil ce que les bancs mesurent — un décor qui passe sous un titre de trois lignes, un menu de six
// plats, un programme plein. Données de banc, jamais affichées à un client.

import type { Usage } from "@/lib/studio/changements"
import { DENSE_V529 } from "@/lib/studio/annoncesDEssai.test-aide"

const MENTION = "L'abus d'alcool est dangereux pour la santé. À consommer avec modération."

const PROG: Record<string, string> = { titre: "Programme des fêtes de fin d'année", nombre: "8", message: "Réservation conseillée au comptoir.", mention: MENTION }
const NOMS = ["Beaujolais nouveau", "Quiz musical géant", "Karaoké des années 80", "Soirée champagne et huîtres", "Concert acoustique", "Réveillon de la Saint-Sylvestre", "Blind test", "Tournoi de fléchettes"]
NOMS.forEach((t, i) => Object.assign(PROG, { [`e${i + 1}_date`]: `2026-12-${String(i * 3 + 2).padStart(2, "0")}`, [`e${i + 1}_titre`]: t, [`e${i + 1}_heure`]: "21h", [`e${i + 1}_statut`]: "prevue" }))

const HOR: Record<string, string> = { surtitre: "Nos nouveaux horaires", nombre: "7", date_effet: "2027-01-05", note: "Cuisine ouverte jusqu'à 22h, service en terrasse dès les beaux jours.", message: "Merci de votre fidélité !" }
;["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"].forEach((j, i) => Object.assign(HOR, { [`h${i + 1}_jours`]: j, [`h${i + 1}_heures`]: i === 6 ? "Fermé" : "11h30 – 14h30, 18h30 – 23h30" }))

export const FAITS_DENSES: Record<Usage, Record<string, string>> = {
  fermeture: { surtitre: "Fermeture exceptionnelle pour travaux", debut: "2026-12-24", fin: "2027-01-02", reouverture: "2027-01-05", message: "Toute l'équipe vous souhaite de très belles fêtes de fin d'année et vous retrouve avec une nouvelle carte !" },
  soiree: { surtitre: "Soirée spéciale", titre: "Soirée champagne, huîtres et DJ set jusqu'au bout de la nuit", date: "2026-12-19", heure: "21h", description: "Bulles, DJ set et ambiance feutrée. Tenue chic conseillée, places limitées.", prix: "Entrée 15 € avec une coupe", lieu: "Dans la cave voûtée", statut: "prevue", mention: MENTION },
  programme: PROG,
  horaires: HOR,
  plat: { surtitre: "Plat du jour", titre: "Blanquette de veau à l'ancienne, riz pilaf et légumes glacés", description: "Mijotée depuis ce matin, servie avec une salade de saison et le pain de la boulangerie voisine.", prix: "14,50 € · entrée + plat 18 €", quand: "Du lundi au vendredi, le midi" },
  cocktail: { surtitre: "Cocktail du mois", titre: "Spritz rouge à l'orange sanguine et au romarin", description: "Bitter, prosecco, orange sanguine pressée, romarin frais et une pointe de poivre.", prix: "9 € · 6 € à l'happy hour", mention: MENTION },
  recrutement: { surtitre: "On recrute", titre: "Serveur ou serveuse en salle", contrat: "CDI · 35 h · week-ends tournants", debut: "Dès janvier", description: "Service du soir du mercredi au samedi, deux jours de repos consécutifs. Bonne humeur exigée.", contact: "CV au comptoir ou par message" },
  ...DENSE_V529,
}

/** La signature d'un commerce au nom long : c'est elle qui pousse le plus le pied de l'affiche. */
export const SIGNATURE_DENSE = { nom: "Le Comptoir des Amis de la Place du Marché", adresse: "12 rue de Vesle, 51100 Reims", instagram: "@lecomptoirdesamisdelaplace" }
