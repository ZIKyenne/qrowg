// exemplesDeMetier.ts — l'exemple des métiers sans cuisine ni comptoir (v582).
//
// La galerie montrait encore, chez un barbier ou un chocolatier, « Cuisine jusqu'à 22h. », « Le cocktail de la
// maison », « Serveur ou serveuse », « Un dîner pour deux » et « Votre soirée chez nous » : cinq annonces qui
// gardaient l'exemple d'un bar. Treize styles portent maintenant le leur pour ces cinq annonces.
// Ce ne sont que des EXEMPLES d'aperçu, écrits à la main : rien n'est enregistré. Module PUR.

/** Les quatre lignes d'horaires d'un genre de commerce : (jours, heures) × 4. */
const HEURES = {
  boutique: ["Lundi", "Fermé", "Du mardi au vendredi", "9h30 - 19h", "Samedi", "9h30 - 18h", "Dimanche", "Fermé"],
  matin: ["Lundi", "Fermé", "Du mardi au vendredi", "8h - 13h, 15h30 - 19h30", "Samedi", "8h - 19h30", "Dimanche", "8h - 13h"],
  salle: ["Du lundi au jeudi", "7h - 22h", "Vendredi", "7h - 20h", "Samedi", "9h - 18h", "Dimanche", "9h - 13h"],
} as const

/**
 * h : le genre d'horaires · note : la ligne sous les horaires · lieu : où déposer un CV, où se renseigner ·
 * n : la nouveauté (nom, phrase, prix) · r : le poste (intitulé, phrase) · c : le lot du jeu concours ·
 * v : la privatisation ou la commande (titre, phrase, capacité, et l'étiquette si ce n'est pas « Privatisation »).
 */
export type Metier = {
  h: keyof typeof HEURES; note: string; lieu: string
  n: readonly [string, string, string]; r: readonly [string, string]; c: string
  v: readonly [titre: string, phrase: string, capacite: string, surtitre?: string]
}

const SUR_COMMANDE = "Sur commande"

export const METIERS: Record<string, Metier> = {
  salon: { h: "boutique", note: "Sur rendez-vous.", lieu: "au salon", n: ["Le soin à la kératine", "Brillance pendant trois mois.", "55 €"], r: ["Coiffeur ou coiffeuse", "Du mardi au samedi."], c: "Une coupe et un soin", v: ["Le salon pour vous", "Mariages, anniversaires, entre amies.", "Jusqu'à 6 personnes"] },
  barbier: { h: "boutique", note: "Sans rendez-vous.", lieu: "au salon", n: ["Le rasage à l'ancienne", "Coupe-chou et serviette chaude.", "25 €"], r: ["Barbier ou barbière", "Du mardi au samedi."], c: "Un an de coupes", v: ["Le salon rien que pour vous", "Mariages, enterrements de vie de garçon.", "Jusqu'à 6 personnes"] },
  petale: { h: "boutique", note: "Livraison jusqu'à 18h.", lieu: "en boutique", n: ["Le bouquet de saison", "Renoncules, anémones, eucalyptus.", "32 €"], r: ["Fleuriste", "Du mardi au samedi, CAP souhaité."], c: "Un bouquet par mois", v: ["Atelier floral privé", "Anniversaires, équipes, entre amis.", "Jusqu'à 8 personnes"] },
  cacao: { h: "boutique", note: "Ouvert le dimanche en décembre.", lieu: "en boutique", n: ["La tablette du mois", "Noisettes du Piémont, fleur de sel.", "7 €"], r: ["Vendeur ou vendeuse", "Du mardi au samedi, en boutique."], c: "Un coffret de fêtes", v: ["Atelier chocolat privé", "Anniversaires, équipes, entre amis.", "Jusqu'à 10 personnes"] },
  cagette: { h: "matin", note: "Marché le samedi matin.", lieu: "en boutique", n: ["Les pommes du verger", "Cueillies à deux pas d'ici.", "3,50 €"], r: ["Vendeur ou vendeuse", "Les matins, du mardi au samedi."], c: "Un panier garni", v: ["Vos paniers d'entreprise", "Fruits, légumes, produits fermiers.", "Deux jours avant", SUR_COMMANDE] },
  tonus: { h: "salle", note: "Cours collectifs dès 18h.", lieu: "à l'accueil", n: ["Le cours de boxe", "Cardio et gainage, tous niveaux.", "12 €"], r: ["Coach sportif", "Cours collectifs, soirs et week-ends."], c: "Trois mois d'abonnement", v: ["La salle pour votre équipe", "Séminaires, défis, cours privés.", "Jusqu'à 30 personnes"] },
  maree: { h: "matin", note: "Arrivage chaque matin.", lieu: "à l'étal", n: ["Les Saint-Jacques", "Pêchées en plongée, en coquille.", "39 €/kg"], r: ["Écailler ou écaillère", "Du mardi au samedi, dès 6h."], c: "Un plateau pour deux", v: ["Vos plateaux de fête", "Huîtres, crustacés, coquillages.", "La veille avant midi", SUR_COMMANDE] },
  boucher: { h: "matin", note: "Commandes par téléphone.", lieu: "en boutique", n: ["La saucisse au piment", "Faite maison, à griller.", "18 €/kg"], r: ["Boucher ou bouchère", "Du mardi au samedi, CAP exigé."], c: "Un colis barbecue", v: ["Vos repas de fête", "Rôtis, volailles, plateaux garnis.", "Trois jours avant", SUR_COMMANDE] },
  fromager: { h: "matin", note: "Plateaux sur commande.", lieu: "en boutique", n: ["Le chèvre frais", "De la ferme voisine, cette semaine.", "5 €"], r: ["Vendeur ou vendeuse", "Du mardi au samedi."], c: "Un plateau de fromages", v: ["Vos plateaux de fromages", "Cinq, sept ou dix fromages affinés.", "Deux jours avant", SUR_COMMANDE] },
  fournil: { h: "matin", note: "Pain chaud dès 8h.", lieu: "en boutique", n: ["Le pain aux noix", "Levain naturel, cuit sur pierre.", "4,20 €"], r: ["Boulanger ou boulangère", "Fournée du matin, dès 4h."], c: "Un mois de baguettes", v: ["Vos buffets et goûters", "Pains surprise, mini-viennoiseries.", "Deux jours avant", SUR_COMMANDE] },
  kraft: { h: "boutique", note: "Apportez vos bocaux.", lieu: "en boutique", n: ["Le granola maison", "Avoine, noisettes, miel du coin.", "3,90 €"], r: ["Vendeur ou vendeuse", "Temps partiel, du mardi au samedi."], c: "Un panier de vrac", v: ["Vos cadeaux d'entreprise", "Paniers garnis, bocaux, coffrets.", "Une semaine avant", SUR_COMMANDE] },
  ticket: { h: "boutique", note: "Nocturne le jeudi.", lieu: "en boutique", n: ["La nouvelle collection", "Arrivée ce matin, pièces uniques.", "Dès 15 €"], r: ["Vendeur ou vendeuse", "Temps partiel, samedis compris."], c: "Un bon d'achat de 50 €", v: ["La boutique pour vous", "Ventes privées, soirées entre amis.", "Jusqu'à 20 personnes"] },
  atelier: { h: "boutique", note: "Adhésion à la journée.", lieu: "à l'accueil", n: ["La découpe laser", "Bois, carton, cuir : venez essayer.", "10 € l'heure"], r: ["Animateur ou animatrice", "Ateliers du mercredi et du samedi."], c: "Un an d'adhésion", v: ["L'atelier pour votre équipe", "Séminaires, anniversaires, stages.", "Jusqu'à 15 personnes"] },
}

/** Ce que le métier d'un style change aux faits d'exemple de ces cinq annonces ; un style de bar ou de table : rien. */
export function exempleDuMetier(id: string, usage: string): Record<string, string> {
  const m = METIERS[id]
  if (!m) return {}
  if (usage === "horaires") {
    const h = HEURES[m.h]
    return { note: m.note, h1_jours: h[0], h1_heures: h[1], h2_jours: h[2], h2_heures: h[3], h3_jours: h[4], h3_heures: h[5], h4_jours: h[6], h4_heures: h[7] }
  }
  if (usage === "cocktail") return { titre: m.n[0], description: m.n[1], prix: m.n[2] }
  if (usage === "recrutement") return { titre: m.r[0], description: m.r[1], contact: `CV ${m.lieu}` }
  if (usage === "concours") return { titre: m.c }
  if (usage === "privatisation") return { ...(m.v[3] ? { surtitre: m.v[3] } : {}), titre: m.v[0], description: m.v[1], capacite: m.v[2], contact: `Renseignements ${m.lieu}` }
  return {}
}
