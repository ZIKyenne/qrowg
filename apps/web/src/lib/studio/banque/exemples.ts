// exemples.ts — le contenu d'exemple de chaque style de la banque (v576).
//
// Un nouveau venu qui parcourt la galerie lisait « Soirée années 80-90 » sur les quatre-vingts styles :
// un style de crêperie, de barbier ou de fromager montrait la même soirée dansante. Chaque style porte
// maintenant un exemple qui parle de son métier : une soirée, un plat, trois dates, une offre.
// Ce ne sont que des EXEMPLES d'aperçu : rien n'est enregistré, et ce que le gérant saisit passe devant.
// Module PUR.

import { exempleDuMetier } from "./exemplesDeMetier"

/**
 * s : le rendez-vous (titre, phrase, heure si ce n’est pas 21h, `true` si ce n’est pas une soirée) · p : le plat ou le
 * produit (nom, phrase, prix) · d : deux autres dates du programme · o : l’offre (titre, phrase).
 */
type Rdv = readonly [titre: string, phrase: string, heure?: string, deJour?: boolean]
type Exemple = { s: Rdv; p: readonly [string, string, string]; d: readonly [string, string]; o: readonly [string, string] }

const E = (s: Rdv, p: Exemple["p"], d: Exemple["d"], o: Exemple["o"]): Exemple => ({ s, p, d, o })

export const EXEMPLES: Record<string, Exemple> = {
  // ── Les styles d'origine
  neon: E(["Nuit électro", "Deux DJ jusqu'à la fermeture."], ["Burger de minuit", "Servi jusqu'à 1h.", "12 €"], ["Soirée karaoké", "Blind test géant"], ["Deux pour un", "Sur les softs, avant 22h."]),
  affiche: E(["Concert rock", "Trois groupes de la région."], ["Hot-dog maison", "Oignons frits, moutarde douce.", "8 €"], ["Scène ouverte", "Soirée tribute"], ["Prévente à 8 €", "Au comptoir jusqu'à vendredi."]),
  palace: E(["Soirée piano-bar", "Standards et tenue de soirée."], ["Tartare au couteau", "Préparé devant vous.", "24 €"], ["Dîner aux chandelles", "Soirée dégustation"], ["L'heure dorée", "Planche offerte pour deux verres."]),
  ardoise: E(["Soirée jeux de société", "Cinquante jeux sur les tables."], ["Bœuf bourguignon", "Mijoté depuis ce matin.", "15 €"], ["Quiz du mardi", "Concert acoustique"], ["Formule du midi", "Plat et café, du lundi au vendredi."]),
  editorial: E(["Rencontre d'auteur", "Lecture, puis dédicace.", "18h30"], ["Tartine avocat, œuf mollet", "Pain au levain du matin.", "11 €"], ["Atelier d'écriture", "Club de lecture"], ["Café gourmand", "Trois douceurs, un café."]),
  pop: E(["Soirée bonbons", "Musique des années 2000."], ["Gaufre de Liège", "Chantilly et fruits rouges.", "6 €"], ["Karaoké géant", "Soirée déguisée"], ["Goûter à 5 €", "Une gaufre, une boisson."]),
  suisse: E(["Vernissage", "Les artistes seront présents.", "18h30"], ["Quiche du jour", "Salade de saison.", "9,50 €"], ["Projection-débat", "Atelier affiche"], ["Carte de fidélité", "Le dixième café offert."]),
  terroir: E(["Dîner des producteurs", "Cinq fermes à la table."], ["Poulet fermier rôti", "Pommes grenaille au thym.", "17 €"], ["Marché du soir", "Veillée contes"], ["Panier de saison", "Sept légumes du coin."]),
  soleil: E(["Terrasse au couchant", "Transats et musique douce.", "19h"], ["Salade de la mer", "Poulpe, agrumes, fenouil.", "16 €"], ["Soirée guitare", "Barbecue du dimanche"], ["Formule terrasse", "Planche et deux boissons."]),
  retro: E(["Bal des années 60", "Twist, rock et jupes à pois."], ["Œufs mimosa", "Comme chez mamie.", "6 €"], ["Ciné-club", "Soirée vinyles"], ["Menu d'antan", "Entrée, plat, dessert."]),
  galerie: E(["Dîner à quatre mains", "Deux chefs, sept assiettes."], ["Saint-Jacques snackées", "Topinambour et noisette.", "28 €"], ["Accords mets et thés", "Soirée truffe"], ["Menu découverte", "Cinq services, au gré du marché."]),
  billet: E(["Concert de printemps", "Places limitées, prévente ouverte."], ["Assiette du concert", "Servie avant le lever de rideau.", "13 €"], ["Soirée stand-up", "Scène ouverte"], ["Deux places, un prix", "Le jeudi, en prévente."]),
  riviera: E(["Soirée italienne", "Antipasti et chansons de Naples."], ["Linguine aux palourdes", "Ail, persil, citron.", "18 €"], ["Aperitivo du jeudi", "Dîner sur la terrasse"], ["Aperitivo", "Une boisson, le buffet offert."]),
  fournil: E(["Atelier pain au levain", "Repartez avec votre miche.", "10h", true], ["Fougasse aux olives", "Sortie du four à 11h.", "4,50 €"], ["Galette des rois", "Matinée viennoiseries"], ["La fournée du soir", "Deux baguettes, la troisième offerte."]),
  "grand-cru": E(["Soirée accords", "Cinq assiettes, cinq cuvées."], ["Planche du caviste", "Fromages affinés, charcuterie.", "18 €"], ["Rencontre vigneron", "Atelier dégustation"], ["Coffret découverte", "Trois bouteilles choisies."]),
  snack: E(["Soirée burgers", "Le géant à partager."], ["Smash burger", "Double steak, cheddar fondu.", "11,90 €"], ["Défi piment", "Soirée frites à volonté"], ["Menu étudiant", "Burger, frites, boisson."]),
  salon: E(["Soirée bien-être", "Soins découverte et conseils.", "18h"], ["Coupe et brushing", "Sur rendez-vous.", "38 €"], ["Atelier coiffure", "Journée des mariées"], ["Offre duo", "Venez à deux, le second soin à moitié prix."]),
  // ── La suite
  bistrot: E(["Soirée chansons françaises", "On pousse les tables à 21h."], ["Œuf mayo, poireaux vinaigrette", "Le classique du comptoir.", "7 €"], ["Dîner du marché", "Soirée belote"], ["Plat du jour et café", "Du lundi au vendredi."]),
  kraft: E(["Atelier zéro déchet", "Fabriquez vos produits maison.", "14h", true], ["Soupe du marché", "Légumes de la semaine.", "7,50 €"], ["Troc de graines", "Dégustation de thés"], ["Vrac du mois", "Moins 10 % sur les fruits secs."]),
  minuit: E(["Nuit du jazz", "Trio sur scène dès 22h."], ["Assiette de minuit", "Fromages, fruits secs, pain chaud.", "14 €"], ["Soirée soul", "Session acoustique"], ["Avant minuit", "L'assiette offerte pour deux verres."]),
  tropique: E(["Soirée des îles", "Colliers de fleurs et ukulélé."], ["Poisson coco-citron vert", "Riz parfumé, mangue fraîche.", "16 €"], ["Cours de salsa", "Soirée tiki"], ["Jus pressés", "Le second à moitié prix."]),
  tribune: E(["Soirée des supporters", "Écran géant et pronostics."], ["Planche du match", "Frites, wings, sauces maison.", "15 €"], ["Finale sur grand écran", "Quiz sport"], ["Mi-temps gourmande", "La planche à prix doux."]),
  gazette: E(["Café des lecteurs", "On commente l'actualité du quartier.", "9h", true], ["Croque-monsieur", "Jambon à l'os, comté.", "9 €"], ["Revue de presse", "Soirée mots croisés"], ["Le journal et le café", "Le matin, jusqu'à 10h."]),
  mariniere: E(["Soirée fruits de mer", "Plateaux à partager."], ["Moules marinières, frites", "Arrivage du matin.", "14,50 €"], ["Retour de pêche", "Chants de marins"], ["Plateau du vendredi", "Huîtres, bulots, crevettes."]),
  vinyle: E(["Soirée vinyles", "Apportez vos 33 tours."], ["Croque du disquaire", "Servi jusqu'à minuit.", "9 €"], ["Écoute d'album", "Bourse aux disques"], ["Jour du disque", "Moins 10 % sur l'occasion."]),
  dragee: E(["Goûter d'anniversaire", "Bougies, ballons et gâteau.", "15h", true], ["Tarte au citron meringuée", "Faite ce matin.", "5,50 €"], ["Atelier macarons", "Tea time du dimanche"], ["Boîte de six", "Six macarons au prix de cinq."]),
  chalet: E(["Soirée raclette", "Fromage à volonté."], ["Tartiflette au reblochon", "Salade verte, charcuterie.", "16 €"], ["Soirée fondue", "Veillée au coin du feu"], ["Menu montagnard", "Soupe, plat, tarte aux myrtilles."]),
  cuivre: E(["Visite de la brasserie", "Du grain au verre, avec le brasseur.", "18h"], ["Flammekueche", "Lardons, oignons, crème.", "12 €"], ["Soirée brassage", "Quiz des brasseurs"], ["Planche du brasseur", "Bretzel, fromages, charcuterie."]),
  fiesta: E(["Noche latina", "Initiation salsa à 20h."], ["Tacos al pastor", "Ananas rôti, coriandre.", "11 €"], ["Soirée tapas", "Fête des couleurs"], ["Mardi tacos", "Trois tacos au prix de deux."]),
  // ── Du monde
  trattoria: E(["Soirée pâtes fraîches", "Façonnées devant vous."], ["Lasagnes de la nonna", "Gratinées au four.", "14 €"], ["Pizza à quatre mains", "Dîner sicilien"], ["Menu pizza", "Pizza, dessert, café."]),
  zen: E(["Soirée ramen", "Bouillon mijoté douze heures."], ["Ramen au porc chashu", "Œuf mariné, nori.", "14,50 €"], ["Atelier sushi", "Cérémonie du thé"], ["Bento du midi", "Plat, riz, soupe miso."]),
  pub: E(["Soirée irlandaise", "Violons et danses jusqu'à minuit."], ["Fish and chips", "Sauce tartare maison.", "14 €"], ["Quiz du jeudi", "Session folk"], ["Menu du pub", "Plat et dessert du jour."]),
  moka: E(["Atelier barista", "Apprenez le cœur dans la mousse.", "10h", true], ["Cookie tout chocolat", "Encore tiède.", "3,50 €"], ["Dégustation de cafés", "Matinée latte art"], ["Café et cookie", "Le duo du goûter."]),
  guinguette: E(["Bal musette", "Accordéon au bord de l'eau."], ["Friture de la rivière", "Citron, sauce tartare.", "13 €"], ["Bal du samedi", "Pique-nique géant"], ["Formule guinguette", "Friture, frites, dessert."]),
  zellige: E(["Soirée orientale", "Musique et thé à la menthe."], ["Tajine d'agneau aux pruneaux", "Amandes grillées, semoule.", "17 €"], ["Couscous royal", "Soirée contes"], ["Couscous du vendredi", "À partager, thé offert."]),
  // ── Objets
  ticket: E(["Braderie d'hiver", "Tout doit partir avant samedi.", "10h", true], ["Formule casse-croûte", "Sandwich, boisson, café.", "8 €"], ["Vide-dressing", "Vente au kilo"], ["Moins 30 %", "Sur tout le rayon vestes."]),
  cinema: E(["Ciné-club du jeudi", "Un classique, puis on en parle."], ["Assiette de l'entracte", "Servie avant la séance.", "11 €"], ["Nuit du court métrage", "Séance en plein air"], ["Séance à deux", "La seconde place à moitié prix."]),
  jardin: E(["Atelier bouquets", "Fleurs de saison, à emporter.", "10h", true], ["Bol de légumes rôtis", "Houmous, graines, herbes.", "12,50 €"], ["Troc de plantes", "Brunch végétal"], ["Bouquet du samedi", "Composé le matin même."]),
  calepin: E(["Repas de quartier", "Chacun apporte un plat.", "12h", true], ["Hachis parmentier", "Salade verte.", "9,50 €"], ["Atelier cuisine", "Goûter partagé"], ["Menu de la semaine", "Entrée, plat, dessert."]),
  metro: E(["Soirée afterwork", "Dès la sortie des bureaux.", "18h"], ["Sandwich du quai", "Prêt en deux minutes.", "7,50 €"], ["Marché de créateurs", "Petit-déjeuner express"], ["Formule express", "Sandwich, boisson, à emporter."]),
  atelier: E(["Atelier réparation", "Apportez ce qui ne marche plus.", "14h", true], ["Plat du jour de la cantine", "Fait maison, à partager.", "10 €"], ["Initiation sérigraphie", "Soirée des adhérents"], ["Journée découverte", "Un poste de travail offert."]),
  // ── De saison
  noel: E(["Marché de Noël", "Créateurs, chocolat chaud et marrons.", "14h", true], ["Bûche pralinée", "Sur commande jusqu'au 22.", "24 €"], ["Goûter du père Noël", "Concert de chorale"], ["Coffret de fêtes", "Prêt à glisser sous le sapin."]),
  reveillon: E(["Réveillon du 31", "Dîner, cotillons et piste de danse."], ["Menu de la Saint-Sylvestre", "Six services.", "89 €"], ["Dîner de gala", "Brunch du 1er janvier"], ["Réservez tôt", "Votre table avant le 20 décembre."]),
  billetdoux: E(["Dîner de la Saint-Valentin", "Menu à deux, aux chandelles."], ["Cœur coulant chocolat", "À partager.", "9 €"], ["Atelier chocolat à deux", "Soirée slow"], ["Menu duo", "Deux menus, un dessert offert."]),
  trefle: E(["Saint-Patrick", "Musique irlandaise toute la soirée."], ["Irish stew", "Agneau, pommes de terre, carottes.", "15 €"], ["Concert folk", "Quiz irlandais"], ["Tout en vert", "Venez en vert, le dessert est offert."]),
  frisson: E(["Nuit d'Halloween", "Concours du meilleur costume."], ["Velouté de la sorcière", "Potimarron, châtaignes.", "8 €"], ["Soirée film d'horreur", "Escape game géant"], ["Bonbons ou un sort", "Un sachet offert aux déguisés."]),
  plage: E(["Soirée les pieds dans le sable", "DJ au coucher du soleil."], ["Glace deux boules", "Douze parfums maison.", "4,50 €"], ["Tournoi de beach-volley", "Feu d'artifice"], ["Formule transat", "Transat, boisson fraîche, glace."]),
  // ── De sortie
  disco: E(["Nuit disco", "Paillettes et boule à facettes."], ["Assiette du danseur", "Servie jusqu'à 2h.", "12 €"], ["Soirée années 80", "Bal des célibataires"], ["Entrée offerte", "Avant 23h, en tenue disco."]),
  jazz: E(["Quartet de jazz", "Deux sets, 21h et 22h30."], ["Assiette du caveau", "Rillettes, pain grillé.", "13 €"], ["Jam session", "Soirée piano solo"], ["Concert et dîner", "La formule du jeudi."]),
  breizh: E(["Fest-noz", "Sonneurs et danses bretonnes."], ["Galette complète", "Œuf, jambon, emmental.", "9,50 €"], ["Soirée crêpes", "Contes de Bretagne"], ["Formule crêperie", "Une galette, une crêpe, une bolée."]),
  arcade: E(["Tournoi de jeux vidéo", "Inscription sur place, lots à gagner."], ["Menu du joueur", "Burger, frites, soda.", "13 €"], ["Soirée flipper", "Nuit rétro-gaming"], ["Heure de jeu offerte", "Pour deux heures achetées."]),
  barbier: E(["Journée des barbus", "Taille de barbe sans rendez-vous.", "10h", true], ["Coupe et barbe", "Serviette chaude comprise.", "35 €"], ["Journée flash tattoo", "Soirée rasage à l'ancienne"], ["Père et fils", "Deux coupes, le prix d'une et demie."]),
  forain: E(["Grande kermesse", "Jeux, tombola et barbe à papa.", "14h", true], ["Barquette de frites", "Sauce au choix.", "3,50 €"], ["Loto du comité", "Concours de pétanque"], ["Carnet de dix tickets", "Le onzième offert."]),
  // ── Du calendrier
  carnaval: E(["Bal masqué", "Venez déguisés, on s'occupe du reste.", "20h"], ["Beignets de carnaval", "Sucre glace, faits ce matin.", "4 €"], ["Défilé des enfants", "Soirée cotillons"], ["Le plus beau costume", "Un dîner pour deux à gagner."]),
  paques: E(["Chasse aux œufs", "Dans le jardin, pour petits et grands.", "11h", true], ["Agneau de sept heures", "Flageolets, jus au thym.", "19 €"], ["Brunch de Pâques", "Atelier chocolat"], ["Menu de Pâques", "Entrée, agneau, nid en chocolat."]),
  fanfare: E(["Fête de la musique", "Quatre groupes en terrasse.", "18h"], ["Sandwich de la fête", "À emporter devant la scène.", "7 €"], ["Scène ouverte", "Fanfare du quartier"], ["Scène libre", "Inscrivez votre groupe au comptoir."]),
  tricolore: E(["Bal du 14 Juillet", "Lampions, orchestre et feu d'artifice.", "20h"], ["Moules-frites du bal", "Servies sur la place.", "12 €"], ["Retraite aux flambeaux", "Concours de pétanque"], ["Table sur la place", "Réservez la vôtre pour le feu."]),
  baviere: E(["Soirée bavaroise", "Orchestre, bretzels et grandes tablées."], ["Choucroute garnie", "Cinq viandes, moutarde douce.", "17 €"], ["Concours de bretzels", "Soirée fanfare"], ["Tablée de huit", "Le plateau de bretzels offert."]),
  primeur: E(["Soirée des vendanges", "Les vignerons viennent raconter l'année."], ["Saucisson chaud, pommes vapeur", "Le plat du troisième jeudi.", "14 €"], ["Rencontre vigneron", "Dîner d'automne"], ["Mâchon du matin", "Charcuterie, fromage, pain frais."]),
  // ── De table
  diner: E(["Soirée rock'n'roll", "Juke-box et piste de danse."], ["Pancakes au sirop d'érable", "Trois étages, beurre salé.", "9 €"], ["Concours de milkshakes", "Soirée voitures anciennes"], ["Menu du diner", "Burger, frites, milkshake."]),
  curry: E(["Soirée Bollywood", "Danse et cuisine du Nord de l'Inde."], ["Poulet tikka masala", "Riz basmati, naan au fromage.", "14,50 €"], ["Thali du dimanche", "Fête des lumières"], ["Thali complet", "Cinq currys, riz, naan."]),
  egee: E(["Soirée grecque", "Bouzouki et assiettes à partager."], ["Moussaka maison", "Aubergines, agneau, béchamel.", "15 €"], ["Mezzés à volonté", "Danse sirtaki"], ["Assiette de mezzés", "Six mezzés, pain pita chaud."]),
  basque: E(["Soirée pintxos", "Le comptoir se couvre à 19h.", "19h"], ["Axoa de veau", "Piment d'Espelette, riz.", "16 €"], ["Chants basques", "Finale de pelote"], ["Cinq pintxos", "Au prix de quatre, le jeudi."]),
  bubble: E(["Atelier bubble tea", "Composez le vôtre.", "15h", true], ["Mochi glacé", "Mangue, matcha ou sésame.", "4,50 €"], ["Nouveaux parfums", "Goûter kawaii"], ["Le second à moitié prix", "Le mercredi après 16h."]),
  wax: E(["Soirée afrobeat", "DJ et piste de danse."], ["Poulet yassa", "Oignons confits, citron, riz.", "14 €"], ["Dîner sénégalais", "Défilé de créateurs"], ["Assiette découverte", "Trois plats à partager."]),
  // ── De loisir
  billard: E(["Tournoi de billard", "Inscription au comptoir, seize joueurs.", "20h"], ["Croque du joueur", "Servi à la table.", "8,50 €"], ["Initiation snooker", "Soirée fléchettes"], ["Heure creuse", "La table à moitié prix avant 18h."]),
  bowling: E(["Soirée strike", "Musique, lumières et pistes ouvertes."], ["Hot-dog de la piste", "Oignons frits, cornichons.", "6,50 €"], ["Tournoi par équipes", "Anniversaire des enfants"], ["Deux parties", "La troisième offerte."]),
  brunch: E(["Brunch du dimanche", "Buffet salé et sucré, de 11h à 15h.", "11h", true], ["Œufs Bénédicte", "Saumon fumé, sauce hollandaise.", "13,50 €"], ["Brunch en musique", "Atelier pancakes"], ["Formule brunch", "Boisson chaude, jus, assiette."]),
  karaoke: E(["Soirée karaoké", "Dix mille titres, un seul micro."], ["Planche des chanteurs", "À partager entre deux chansons.", "15 €"], ["Battle de chansons", "Spécial années 90"], ["Salle privée", "La première heure offerte."]),
  tonus: E(["Portes ouvertes", "Cours d'essai toute la journée.", "9h", true], ["Séance d'essai", "Avec un coach.", "Offerte"], ["Défi 30 jours", "Stage de yoga"], ["Parrainage", "Un mois offert pour vous deux."]),
  quiz: E(["Grand quiz du jeudi", "Équipes de quatre, lots à gagner."], ["Planche des champions", "À partager en équipe.", "16 €"], ["Blind test", "Quiz cinéma"], ["Équipe complète", "La planche offerte à quatre."]),
  // ── De commerce
  maree: E(["Arrivage du jour", "Du bateau à l'étal.", "9h", true], ["Bar de ligne", "Pêché cette nuit.", "32 € le kilo"], ["Dégustation d'huîtres", "Atelier filets"], ["Plateau de fruits de mer", "Sur commande, la veille."]),
  boucher: E(["Soirée côte de bœuf", "Maturée quarante jours.", "19h30"], ["Rôti de bœuf", "Prêt à cuire.", "29 € le kilo"], ["Atelier découpe", "Journée du terroir"], ["Colis barbecue", "Saucisses, brochettes, côtes."]),
  cacao: E(["Atelier chocolat", "Tempérez, moulez, repartez avec.", "15h", true], ["Tablette noire 70 %", "Fèves du Pérou.", "6,50 €"], ["Dégustation de crus", "Atelier truffes"], ["Ballotin de fêtes", "Vingt-quatre chocolats choisis."]),
  cagette: E(["Marché des producteurs", "Douze fermes sur la place.", "8h", true], ["Panier de saison", "Sept légumes, deux fruits.", "15 €"], ["Fête de la courge", "Atelier conserves"], ["Fraises du matin", "Deux barquettes, la troisième offerte."]),
  petale: E(["Atelier couronnes", "Fleurs séchées, à emporter.", "14h", true], ["Bouquet du jour", "Composé ce matin.", "25 €"], ["Fête des mères", "Atelier terrarium"], ["Abonnement fleurs", "Un bouquet chaque vendredi."]),
  // ── La collection Signature (v698)
  monogramme: E(["Dîner de gala", "Tenue de soirée, sept services.", "20h"], ["Homard bleu rôti", "Beurre noisette, agrumes.", "48 €"], ["Soirée piano", "Bal du réveillon"], ["Le menu du chef", "Mignardises offertes au salon."]),
  bauhaus: E(["Nuit de l'affiche", "Vingt affiches, un artiste présent.", "18h30"], ["Tartine de la galerie", "Ricotta, figues, noisettes.", "11 €"], ["Atelier sérigraphie", "Projection architecture"], ["Le carnet de l'expo", "Offert dès deux entrées."]),
  riso: E(["Concert dans la cour", "Trois groupes, un fanzine offert."], ["Bagel du disquaire", "Pastrami, cornichons, moutarde.", "9 €"], ["Bourse aux vinyles", "Atelier fanzine"], ["Le vinyle du mois", "À 15 € tout le mois."]),
  velours: E(["Nuit des amoureux", "Bougies, jazz et dîner à deux.", "20h30"], ["Pavé de bœuf aux morilles", "Purée au beurre fumé.", "26 €"], ["Dîner aux bougies", "Soirée cabaret"], ["Dessert à deux", "Le second dessert offert."]),
  beton: E(["Soirée électro", "Un DJ, des murs bruts, jusqu'à 2h.", "22h"], ["Smash burger du dépôt", "Double steak, oignons grillés.", "12 €"], ["Battle de skate", "Marché des créateurs"], ["Burger du lundi", "Le menu à 10 € tout le soir."]),
  aurore: E(["Yoga au lever du jour", "Tapis fournis, thé offert.", "8h", true], ["Bol açaï", "Granola maison, fruits frais.", "10 €"], ["Atelier méditation", "Brunch détox"], ["Carte de dix cours", "La onzième séance offerte."]),
  terrazzo: E(["Soirée all'italiana", "Cicchetti et musique au comptoir.", "18h30"], ["Pizza burrata", "Tomates confites, basilic.", "15 €"], ["Soirée gelato", "Dégustation d'espressos"], ["Pause gelato", "Deux boules, la troisième offerte."]),
  "ligne-claire": E(["Lancement de la collection", "Les créateurs seront présents.", "19h"], ["Flat white", "Lait d'avoine possible.", "4,50 €"], ["Rencontre design", "Atelier typographie"], ["Carte membre", "10 % toute l'année."]),
  // ── La collection Avant-garde (v700)
  "art-deco": E(["Bal des années folles", "Orchestre swing et tenue de rigueur.", "21h"], ["Sole meunière", "Pommes vapeur, beurre citronné.", "34 €"], ["Thé dansant", "Soirée charleston"], ["Le dîner du paquebot", "Trois plats, le café au salon."]),
  sceau: E(["Atelier calligraphie", "Pinceaux et encre fournis.", "15h"], ["Ramen tonkotsu", "Bouillon mijoté douze heures.", "16 €"], ["Atelier origami", "Initiation aux sushis"], ["Le bento du samedi", "Le thé vert offert."]),
  chrome: E(["Nuit future", "Deux DJ, lumières argent.", "23h"], ["Bubble tea mangue", "Perles de tapioca, lait d'avoine.", "6 €"], ["Tournoi rétro-gaming", "Soirée paillettes"], ["Pose d'ongles chromés", "La seconde main à moitié prix."]),
  botanique: E(["Dîner sous la verrière", "Cinq plats du potager.", "20h"], ["Risotto aux herbes du jardin", "Petits pois, menthe, parmesan.", "21 €"], ["Atelier bouturage", "Marché aux plantes"], ["La carte du jardin", "Une infusion maison offerte."]),
  lino: E(["Fournée du samedi", "Le levain sort du four à 7h.", "7h", true], ["Pain au levain", "Farine de meule, cuisson au bois.", "5 €"], ["Atelier linogravure", "Torréfaction en direct"], ["La carte du boulanger", "Le dixième pain offert."]),
  constellation: E(["Nuit des étoiles", "Télescopes sur la terrasse.", "22h"], ["Daurade rôtie aux agrumes", "Purée de panais, noisettes.", "29 €"], ["Observation de la lune", "Concert au clair de lune"], ["Dîner à la belle étoile", "Le dessert offert sur la terrasse."]),
  sorbet: E(["Goûter des enfants", "Ateliers cornets et maquillage.", "15h30"], ["Coupe trois sorbets", "Framboise, mangue, citron vert.", "7 €"], ["Atelier pâte à choux", "Anniversaire gourmand"], ["Le cornet du mercredi", "Une boule offerte pour deux."]),
  manifeste: E(["Débat citoyen", "Entrée libre, micro ouvert.", "19h"], ["Soupe du jour solidaire", "Le pain du quartier inclus.", "6 €"], ["Lecture publique", "Assemblée du quartier"], ["Le carnet du lecteur", "Un livre offert pour trois achetés."]),
  // ── La collection Éditions (v703)
  "carte-postale": E(["Soirée des voyageurs", "Récits et diaporama au salon.", "19h"], ["Galette du voyageur", "Jambon, œuf, comté affiné.", "11 €"], ["Carnets de voyage", "Atelier aquarelle"], ["La carte du voyageur", "Le café offert au troisième passage."]),
  memphis: E(["Nuit Memphis", "Tubes, jeux et paillettes.", "21h"], ["Croque arc-en-ciel", "Pain de mie, trois fromages.", "9 €"], ["Tournoi de flipper", "Atelier bracelets"], ["Le jeu du mercredi", "Une partie offerte pour deux."]),
  marbre: E(["Dégustation de macarons", "Douze parfums, un thé offert.", "16h"], ["Saint-Honoré vanille", "Crème légère, caramel craquant.", "8 €"], ["Atelier entremets", "Vitrine de Noël"], ["Coffret du pâtissier", "Un macaron offert par coffret."]),
  faience: E(["Marché du port", "Poissons du matin, coquillages.", "8h", true], ["Sardines grillées", "Pain de campagne, citron.", "13 €"], ["Fête de la sardine", "Atelier azulejos"], ["Le pastel de nata", "Le second à moitié prix."]),
  vitrail: E(["Concert d'orgue", "Bach et improvisations.", "20h30"], ["Potée du monastère", "Chou, lard fumé, saucisse.", "17 €"], ["Veillée des contes", "Nuit des chandelles"], ["Le dîner des moines", "La soupe offerte aux groupes."]),
  origami: E(["Atelier pliage", "Papiers fournis, tous âges.", "14h"], ["Gyozas du chef", "Porc, ciboule, sauce ponzu.", "9 €"], ["Calligraphie du dimanche", "Exposition de papiers"], ["Le carnet plié", "Offert dès 20 € d'achat."]),
  contraste: E(["Lancement du burger", "Le premier servi à 19h pile.", "19h"], ["Burger double cheddar", "Pain brioché, sauce maison.", "13 €"], ["Bloc de nuit", "Vente de friperie"], ["Frites à volonté", "Le mardi, avec tout burger."]),
  halo: E(["Nuit gaming", "Écrans géants et tournois.", "20h"], ["Nachos néon", "Cheddar fondu, guacamole.", "8 €"], ["Battle de danse", "Soirée lumière noire"], ["Partie offerte", "Pour toute réservation de groupe."]),
  // ── La collection Ateliers (v707)
  scrapbook: E(["Atelier collage", "Papiers, ciseaux et goûter.", "15h"], ["Tartine du carnet", "Pain de mie, confiture maison.", "5 €"], ["Heure du conte", "Atelier masques"], ["Carte du collectionneur", "Le dixième atelier offert."]),
  neobrut: E(["Session skate nocturne", "Musique et rampe éclairée.", "20h"], ["Wrap du studio", "Poulet, chou rouge, sauce yaourt.", "9 €"], ["Drop de sneakers", "Atelier sérigraphie"], ["Code DESIGN", "−10 % sur la nouvelle collection."]),
  plaque: E(["Balade du vieux quartier", "Départ devant la mairie.", "10h"], ["Croque du coin de rue", "Jambon, béchamel, comté.", "7 €"], ["Grande brocante", "Visite des passages"], ["Le café du matin", "Offert avec la viennoiserie."]),
  laureat: E(["Remise des prix", "Les lauréats montent sur scène.", "18h"], ["Pain primé", "Médaille d'or du concours.", "4 €"], ["Finale du tournoi", "Gala des champions"], ["Le prix du public", "Votez pour votre favori."]),
  instantane: E(["Photomaton géant", "Des souvenirs à emporter.", "21h"], ["Gâteau de l'instant", "Vanille, framboise fraîche.", "6 €"], ["Expo des clichés", "Atelier argentique"], ["Tirage offert", "Pour toute séance photo."]),
  glitch: E(["Nuit techno", "Trois DJ, lumières stroboscopiques.", "23h"], ["Bao de minuit", "Porc laqué, pickles, coriandre.", "7 €"], ["Rave du dimanche", "Tournoi rétrogaming"], ["Entrée réduite", "Avant minuit, sur présentation."]),
  bento: E(["Démo des nouveautés", "Essayez avant d'acheter.", "14h"], ["Bento de la semaine", "Riz, saumon, légumes croquants.", "13 €"], ["Lancement nouveauté", "Conférence tech"], ["Diagnostic gratuit", "Sur tous les appareils."]),
  relief: E(["Rando au lever du jour", "Départ du parking du col.", "6h"], ["Sandwich du randonneur", "Pain de campagne, tomme, noix.", "8 €"], ["Sortie trail", "Nuit en bivouac"], ["Carte des sentiers", "Offerte avec le pique-nique."]),
  // ── La collection Nuancier (v709)
  verre: E(["Journée bien-être", "Soins express et thé offert.", "10h"], ["Bowl détox", "Quinoa, avocat, grenade.", "12 €"], ["Atelier soin du visage", "Masterclass maquillage"], ["Premier soin offert", "Pour toute nouvelle cliente."]),
  enquete: E(["Murder party", "Qui a volé la recette ?", "20h"], ["Assiette de l'inspecteur", "Terrine, pickles, pain grillé.", "11 €"], ["Escape game géant", "Soirée polar"], ["Indice offert", "Une enquête gratuite pour six."]),
  pellicule: E(["Nuit du court métrage", "Douze films, un seul vote.", "20h30"], ["Popcorn maison", "Caramel au beurre salé.", "4 €"], ["Ciné-débat", "Cycle noir et blanc"], ["Place à 5 €", "Le mardi, pour tous les films."]),
  cassette: E(["Soirée mixtape", "Apportez vos cassettes.", "21h"], ["Hot-dog des années 80", "Saucisse fumée, oignons.", "7 €"], ["Roller disco", "Blind test des années 80"], ["Face B offerte", "Un deuxième jeu pour un acheté."]),
  terminal: E(["Hackathon du week-end", "48 heures pour coder.", "9h"], ["Pizza du développeur", "Tomate, mozzarella, basilic.", "10 €"], ["Atelier Python", "LAN party"], ["Café à volonté", "Pour les inscrits au hackathon."]),
  aquarelle: E(["Cours de peinture", "Pinceaux et papier fournis.", "14h"], ["Tarte aux fruits rouges", "Crème vanille, fraises.", "6 €"], ["Vernissage", "Atelier bouquet"], ["Le carnet offert", "Dès trois cours réservés."]),
  vichy: E(["Grand pique-nique", "Apportez votre panier.", "12h"], ["Quiche de la ferme", "Lardons, comté, salade.", "9 €"], ["Marché fermier", "Concours de confitures"], ["Pot de confiture offert", "Dès 30 € d'achat."]),
  indigo: E(["Atelier sashiko", "Broderie japonaise, fil fourni.", "15h"], ["Thé et wagashi", "Douceur de haricot rouge.", "7 €"], ["Expo textile", "Marché des créateurs"], ["Kit de broderie", "Offert au deuxième atelier."]),
  bon: E(["Atelier paquets cadeaux", "Papier, ruban et bolduc fournis.", "16h"], ["Coffret gourmand", "Thé, biscuits et confiture.", "29 €"], ["Bons à offrir", "Du montant de votre choix"], ["Emballage offert", "Pour tout bon cadeau acheté."]),
  solari: E(["Soirée destination Lisbonne", "Fado, pasteis et cartes postales.", "20h"], ["Assiette du voyageur", "Trois spécialités du monde.", "16 €"], ["Départs de printemps", "Séjours à prix doux"], ["Valise à gagner", "Tirage au sort à la fin du mois."]),
  apothicaire: E(["Atelier savon à froid", "Huiles, moules et recettes.", "14h"], ["Tisane du soir", "Tilleul, verveine, fleur d'oranger.", "5 €"], ["Savons de saison", "Lavande et miel du pays"], ["Échantillon offert", "Pour tout coffret de trois savons."]),
  tarot: E(["Soirée tarot", "Tirages et thé aux épices.", "19h"], ["Infusion des astres", "Hibiscus, cannelle, orange.", "6 €"], ["Pleine lune", "Lectures en tête à tête"], ["Bougie offerte", "Pour toute lecture du mois."]),
  partition: E(["Récital de piano", "Chopin, Satie et Debussy.", "18h"], ["Goûter de l'entracte", "Brioche et chocolat chaud.", "6 €"], ["Portes ouvertes", "Inscriptions de la rentrée"], ["Cours d'essai", "Offert pour toute inscription."]),
  ballons: E(["Anniversaire des enfants", "Jeux, gâteau et maquillage.", "15h"], ["Gâteau arc-en-ciel", "Six étages de couleurs.", "24 €"], ["Fête du mercredi", "Goûter et grands jeux"], ["Ballon offert", "À chaque enfant de la fête."]),
  noren: E(["Atelier onigiri", "Riz, nori et garnitures.", "11h"], ["Udon au bouillon", "Bouillon dashi, poireau, tempura.", "13 €"], ["Midi au comptoir", "Bols chauds du jour"], ["Thé vert offert", "Avec chaque bol de udon."]),
  egaliseur: E(["Nuit des platines", "Trois DJ jusqu'à l'aube.", "23h"], ["Bol énergie", "Avocat, quinoa, graines.", "11 €"], ["Enregistrement live", "Podcast en public"], ["Vestiaire offert", "Avant minuit, sur présentation."]),
  boussole: E(["Chasse au trésor du port", "Énigmes, cartes et coffre à trouver.", "10h"], ["Galette du matelot", "Sarrasin, œuf, jambon fumé.", "11 €"], ["Baptêmes de voile", "Tous les samedis matin"], ["Carte marine offerte", "Pour tout stage de trois jours."]),
  echantillon: E(["Atelier nuancier", "Choisir ses couleurs avec un pro.", "10h"], ["Pot découverte", "Cinquante centilitres, mat velouté.", "9 €"], ["Couleur du mois", "Vert sauge en vitrine"], ["Conseil déco offert", "Pour tout achat de cinq litres."]),
  flechettes: E(["Tournoi de fléchettes", "En équipes de deux, inscription au bar.", "20h30"], ["Planche du joueur", "Charcuterie, fromages, cornichons.", "15 €"], ["Ligue du jeudi", "Classement à l'ardoise"], ["Jeu de fléchettes offert", "Au vainqueur de la semaine."]),
  metre: E(["Atelier ourlets", "Machine, fil et conseils fournis.", "14h"], ["Retouche express", "Ourlet de pantalon en une heure.", "12 €"], ["Sur mesure", "Mesures sans rendez-vous"], ["Retouche offerte", "Pour toute veste faite sur mesure."]),
  varsity: E(["Soirée de rentrée", "Quiz, musique et jeux d'équipes.", "21h"], ["Bagel du campus", "Saumon, cream cheese, aneth.", "8 €"], ["Semaine d'intégration", "Toutes les associations"], ["Carte étudiante", "Dix pour cent sur toute la carte."]),
  chantier: E(["Portes ouvertes du chantier", "Visite de la maison témoin.", "9h"], ["Devis rénovation", "Visite et chiffrage sous huit jours.", "0 €"], ["Fin des travaux", "Réouverture en mars"], ["Diagnostic offert", "Pour toute rénovation de façade."]),
  patchwork: E(["Atelier patchwork", "Tissus, gabarits et thé compris.", "14h30"], ["Thé et scone", "Crème épaisse, confiture maison.", "7 €"], ["Bourse aux tissus", "Coupons à petits prix"], ["Gabarit offert", "À chaque nouvelle inscrite."]),
  regence: E(["Thé de l'après-midi", "Trois étages de douceurs.", "16h"], ["Millefeuille vanille", "Feuilleté caramélisé, crème légère.", "9 €"], ["Salon privatisable", "Pour vos réceptions"], ["Macaron offert", "Avec chaque thé de l'après-midi."]),
  paddock: E(["Grand Prix sur écran géant", "Départ en direct, pronostics au bar.", "14h"], ["Assiette du pilote", "Burger, frites, sauce barbecue.", "14 €"], ["Course d'endurance", "Équipes de trois pilotes"], ["Tour offert", "Pour toute session de deux tours."]),
  plan: E(["Portes ouvertes de l'agence", "Plans, maquettes et café.", "10h"], ["Étude de faisabilité", "Visite et esquisse sous dix jours.", "350 €"], ["Nouveau programme", "Douze logements neufs"], ["Visite conseil offerte", "Pour tout projet d'extension."]),
  recu: E(["Nocturne du jeudi", "Ouvert jusqu'à 22h.", "22h"], ["Panier du soir", "Pain, fromage, fruits du jour.", "9,90 €"], ["Nouveau rayon", "Produits du coin"], ["Deux achetés, un offert", "Sur tous les produits laitiers."]),
  braise: E(["Soirée barbecue", "Côtes, saucisses et maïs grillé.", "19h30"], ["Côte de bœuf", "Maturée, cuite à la braise.", "48 €"], ["Grill en terrasse", "Tous les soirs d'été"], ["Dessert offert", "Pour toute côte à partager."]),
  green: E(["Compétition du dimanche", "Stableford, départs en shotgun.", "8h30"], ["Club sandwich", "Poulet, bacon, frites maison.", "13 €"], ["Initiation au golf", "Clubs et balles prêtés"], ["Seau de balles offert", "Pour toute carte de practice."]),
  "terre-battue": E(["Tournoi de printemps", "Simples et doubles, tous niveaux.", "9h"], ["Salade du club", "Poulet, avocat, graines grillées.", "12 €"], ["Padel en nocturne", "Terrains éclairés"], ["Cordage offert", "Pour tout achat de raquette."]),
  casino: E(["Soirée poker", "Tournoi à table, cave de départ.", "21h"], ["Plateau du croupier", "Huîtres, saumon fumé, blinis.", "29 €"], ["Nuit du réveillon", "Tables de jeux ouvertes"], ["Coupe offerte", "Pour toute réservation de table."]),
  piscine: E(["Soirée aquagym", "En musique, tous niveaux.", "19h"], ["Bowl de la plage", "Riz, saumon, mangue, sésame.", "12 €"], ["Bébés nageurs", "Le samedi matin"], ["Dix entrées, onze nages", "La onzième est offerte."]),
  officine: E(["Journée dépistage", "Tension, glycémie, sans rendez-vous.", "9h"], ["Coffret hiver", "Baume, tisane et vitamine C.", "19 €"], ["Vaccination antigrippe", "Sans rendez-vous"], ["Conseil peau offert", "Pour tout soin du visage."]),
  garage: E(["Contrôle hivernal", "Pneus, batterie, éclairage.", "8h"], ["Vidange complète", "Huile, filtres et contrôle.", "89 €"], ["Pneus neige", "Montage en une heure"], ["Lavage offert", "Pour toute révision complète."]),
  hublot: E(["Nocturne de la laverie", "Ouverte jusqu'à 22h.", "22h"], ["Lavage et pliage", "Votre linge prêt le soir.", "12 €"], ["Couettes et rideaux", "Grandes machines"], ["Séchage offert", "Pour deux lavages le mardi."]),
  route: E(["Stage code en une semaine", "Cours et examens blancs.", "9h"], ["Forfait vingt heures", "Code compris, payable en trois fois.", "990 €"], ["Conduite accompagnée", "Dès quinze ans"], ["Évaluation offerte", "Pour toute inscription ce mois-ci."]),
  patte: E(["Journée adoption", "Avec le refuge du quartier.", "10h"], ["Toilettage complet", "Bain, coupe et griffes.", "45 €"], ["Rappel des vaccins", "Sur rendez-vous"], ["Friandises offertes", "Pour toute première visite."]),
  rideau: E(["Première de la saison", "Une comédie en trois actes.", "20h30"], ["Planche des coulisses", "Charcuterie, fromage, pain.", "12 €"], ["Cours d'impro", "Le jeudi soir"], ["Place à moitié prix", "La deuxième, sur les matinées."]),
  bivouac: E(["Veillée au coin du feu", "Chansons et marshmallows.", "21h"], ["Planche du randonneur", "Saucisson, tomme, pain de campagne.", "14 €"], ["Ouverture de la saison", "Emplacements libres"], ["Nuit offerte", "Pour six nuits réservées."]),
  galette: E(["Tirage des rois", "Galette, couronne, jus de pomme.", "16h"], ["Galette frangipane", "Pur beurre, fève en porcelaine.", "18 €"], ["Galette briochée", "À la fleur d'oranger"], ["Couronne offerte", "Pour toute galette de six parts."]),
  chandeleur: E(["Soirée crêpes", "Sucrées, salées, à volonté.", "19h"], ["Crêpe sucre et citron", "Pâte du jour, beurre salé.", "4 €"], ["Atelier crêpes", "Pour les enfants"], ["Chocolat chaud offert", "Pour deux crêpes commandées."]),
  muguet: E(["Marché du 1er Mai", "Brins de muguet et plants.", "8h"], ["Assiette printanière", "Asperges, œuf mollet, herbes.", "14 €"], ["Brins porte-bonheur", "Dès l'ouverture"], ["Brin offert", "Pour tout bouquet acheté."]),
  tendresse: E(["Brunch des mamans", "Viennoiseries et jus pressés.", "11h"], ["Coffret douceur", "Chocolats, thé, petit mot.", "24 €"], ["Atelier bouquet", "Le samedi après-midi"], ["Fleur offerte", "À chaque maman ce dimanche."]),
  cravate: E(["Tournoi de pétanque", "En triplettes, lots pour les papas.", "15h"], ["Planche du papa", "Saucisson, comté, pain grillé.", "15 €"], ["Rasage à l'ancienne", "Sur rendez-vous"], ["Café gourmand offert", "Pour tous les papas ce dimanche."]),
  rentree: E(["Forum des associations", "Inscriptions et démonstrations.", "10h"], ["Kit de rentrée", "Cahiers, stylos, trousse.", "19 €"], ["Cours de rattrapage", "Dès le premier septembre"], ["Agenda offert", "Pour toute liste complète."]),
  patrimoine: E(["Visite guidée", "Les coulisses du monument.", "14h"], ["Goûter d'autrefois", "Pain d'épices, jus de pomme.", "6 €"], ["Ouverture exceptionnelle", "Le clocher et la crypte"], ["Entrée libre", "Pendant tout le week-end."]),
  degriffe: E(["Nocturne Black Friday", "Ouvert jusqu'à 23h.", "18h"], ["Menu express", "Burger, frites, boisson.", "9,90 €"], ["Vente privée", "Sur invitation"], ["Trente pour cent de remise", "Sur toute la boutique ce vendredi."]),
  bouillon: E(["Soirée ramen maison", "Bouillon mijoté depuis douze heures.", "19h"], ["Ramen shoyu", "Chashu, œuf mariné, nori.", "14 €"], ["Atelier gyoza", "Midi nouilles sautées"], ["Bol du midi à 11 €", "Ramen, gyoza et thé glacé."]),
  poke: E(["Bowl party du jeudi", "Composez votre bol, on s'occupe du reste.", "12h"], ["Poke saumon avocat", "Riz vinaigré, edamame, sésame.", "12,50 €"], ["Atelier sushi bowl", "Midi végétal"], ["Le cinquième bol offert", "Avec la carte de fidélité du comptoir."]),
  four: E(["Soirée pizza au feu de bois", "Le four chauffe dès 18h.", "19h"], ["Margherita napolitaine", "Fior di latte, basilic frais.", "11 €"], ["Pizza du chef", "Démonstration pâte"], ["Deux pizzas, une offerte", "Le mardi, à emporter."]),
  brochette: E(["Soirée mezze", "Houmous, taboulé, falafels à partager.", "19h30"], ["Brochettes d'agneau", "Grillées au charbon, riz pilaf.", "16 €"], ["Grill du vendredi", "Midi chawarma"], ["Assiette mezze pour deux", "Huit petits plats, le pain chaud."]),
  plateau: E(["Semaine du goût", "Une saveur nouvelle chaque jour.", "12h"], ["Lasagnes de légumes", "Salade verte, compote maison.", "5,80 €"], ["Repas à thème", "Menu végétarien"], ["Menu complet à 6 €", "Entrée, plat, dessert et pain."]),
  infusion: E(["Cérémonie du thé", "Matcha fouetté au bambou.", "16h"], ["Infusion des jardins", "Verveine, tilleul, fleur d'oranger.", "4,50 €"], ["Atelier tisanes", "Dégustation de thés"], ["Thé du mois", "Cent grammes achetés, vingt offerts."]),
  bocal: E(["Matinée des bocaux", "Venez avec vos bocaux vides.", "10h"], ["Granola maison au poids", "Avoine, noisettes, miel du coin.", "2,40 €"], ["Marché du vrac", "Troc de bocaux"], ["Bocal offert", "Pour vos trois premiers pleins."]),
  gaufre: E(["Goûter du mercredi", "Gaufres, chocolat chaud, jeux.", "16h"], ["Gaufre chantilly fraises", "Pâte levée, sucre perlé.", "6,50 €"], ["Stand de churros", "Crêpes à la demande"], ["Gaufre et chocolat chaud", "Six euros pour les deux."]),
  shaker: E(["Masterclass du barman", "Les gestes du shaker, en petit comité.", "19h"], ["Signature sans alcool", "Yuzu, basilic, eau pétillante.", "8 €"], ["Nuit des créations", "Concours de mixologie"], ["La signature du mois", "Moitié prix le mercredi soir."]),
  skyline: E(["Coucher de soleil en haut", "La ville à vos pieds, DJ dès 19h.", "19h"], ["Planche du toit", "Burrata, focaccia, tomates confites.", "18 €"], ["Nuit des lumières", "Brunch panoramique"], ["Table au bord du toit", "Réservée pour vous dès 18h."]),
  sousbock: E(["Soirée des brasseurs", "Rencontre avec trois artisans.", "19h"], ["Bretzel géant", "Moutarde à l'ancienne, cornichons.", "7 €"], ["Quiz du comptoir", "Concert de la cave"], ["Un sous-bock, un tampon", "Le dixième passage vous est offert."]),
  zinc: E(["Tiercé du dimanche", "Café croissant devant les courses.", "10h"], ["Croque du comptoir", "Jambon, comté, salade verte.", "8,50 €"], ["Belote du jeudi", "Loto de la saint-Jean"], ["Café à un euro", "Au comptoir, avant neuf heures."]),
  planche: E(["Afterwork du jeudi", "Planches à partager dès 18h.", "18h"], ["Planche mixte", "Charcuterie, trois fromages, olives.", "19 €"], ["Soirée fromages affinés", "Tapas du vendredi"], ["Planche offerte", "Pour une table de six réservée."]),
  petanque: E(["Concours de pétanque", "Doublettes, inscriptions au bar.", "14h"], ["Pan bagnat du boulodrome", "Thon, œuf, olives, poivrons.", "8 €"], ["Triplette du dimanche", "Tournoi des familles"], ["Mène offerte", "Boules prêtées, terrain réservé."]),
  babyfoot: E(["Tournoi de baby-foot", "Équipes de deux, inscriptions au bar.", "20h"], ["Hot-dog de la partie", "Saucisse fumée, oignons frits.", "6 €"], ["Nuit des jeux de comptoir", "Revanche du vendredi"], ["Baby-foot offert", "Une partie avec chaque formule du soir."]),
  presse: E(["Matinée vitaminée", "Jus pressés devant vous.", "9h"], ["Jus orange carotte", "Gingembre, pressé à la minute.", "5,50 €"], ["Atelier smoothie", "Brunch vitaminé"], ["Deux jus pour sept euros", "Toute la journée du samedi."]),
  lavande: E(["Dîner provençal", "Tapenade, daube, tarte au citron.", "20h"], ["Daube provençale", "Olives noires, polenta crémeuse.", "17 €"], ["Marché de Provence", "Soirée santons"], ["Panier du Midi", "Huile d'olive et savon offerts."]),
  colombage: E(["Soirée tartes flambées", "À volonté, tout droit sortie du four.", "19h"], ["Baeckeoffe du dimanche", "Trois viandes, pommes, poireaux.", "19 €"], ["Marché de l'Avent", "Atelier bredele"], ["Kougelhopf offert", "Pour toute commande de vingt euros."]),
  pommier: E(["Fête de la pomme", "Pressoir, jus frais, tartes.", "15h"], ["Poulet vallée d'Auge", "Crème, pommes poêlées, riz.", "18 €"], ["Cueillette au verger", "Teurgoule du dimanche"], ["Tarte normande offerte", "Pour quatre couverts réservés."]),
  volcan: E(["Veillée auvergnate", "Truffade, contes et bourrée.", "19h30"], ["Truffade du buron", "Tomme fraîche, salade, jambon cru.", "16 €"], ["Rando des puys", "Plateau de fromages AOP"], ["Saint-nectaire offert", "Pour un repas complet commandé."]),
  maquis: E(["Soirée polyphonies", "Chants corses et assiette de l'île.", "20h"], ["Veau aux olives", "Herbes du maquis, pâtes fraîches.", "19 €"], ["Marché de l'île", "Fiadone du dimanche"], ["Assiette corse offerte", "Pour toute table de quatre."]),
  camargue: E(["Journée de la manade", "Tri des taureaux, repas au mas.", "11h"], ["Gardiane de taureau", "Riz de Camargue, olives.", "18 €"], ["Balade à cheval", "Course camarguaise"], ["Riz de Camargue offert", "Un sachet pour chaque table de deux."]),
  beffroi: E(["Grande braderie", "Moules-frites et chineurs du Nord.", "9h"], ["Carbonade flamande", "Pain d'épices, frites maison.", "16 €"], ["Bal du carnaval", "Repas des géants"], ["Gaufre fourrée offerte", "Avec chaque menu du Nord."]),
  calanque: E(["Soirée bouillabaisse", "Le poisson du matin, la rouille maison.", "20h"], ["Soupe de poissons", "Rouille, croûtons, gruyère.", "14 €"], ["Sortie en mer", "Pique-nique au cabanon"], ["Navette offerte", "Du Vieux-Port au cabanon, le dimanche."]),
  chapiteau: E(["Grande parade du cirque", "Jongleurs, clowns et acrobates.", "15h"], ["Barbe à papa géante", "Sucre filé à la minute.", "4 €"], ["Stage de jonglage", "Spectacle des élèves"], ["Place enfant offerte", "Pour deux places adultes."]),
  aquarium: E(["Nocturne de l'aquarium", "Les méduses sous la lumière bleue.", "19h"], ["Menu du petit plongeur", "Nuggets de poisson, compote.", "8 €"], ["Repas des requins", "Atelier petits biologistes"], ["Pass famille", "Le quatrième billet offert."]),
  prises: E(["Contest de bloc", "Trois niveaux, finale le soir.", "18h"], ["Bowl du grimpeur", "Quinoa, patate douce, houmous.", "11 €"], ["Initiation en famille", "Soirée voies nouvelles"], ["Séance découverte", "Chaussons et baudrier prêtés."]),
  trampoline: E(["Soirée trampoline fluo", "Musique et lumière noire.", "20h"], ["Crêpe du sauteur", "Pâte à tartiner, banane.", "4,50 €"], ["Anniversaire rebond", "Cours de freestyle"], ["Une heure achetée", "La demi-heure suivante offerte."]),
  canopee: E(["Parcours au crépuscule", "Lampes frontales fournies.", "19h"], ["Sandwich du forestier", "Pain de campagne, jambon, comté.", "7,50 €"], ["Tyrolienne géante", "Parcours des petits"], ["Groupe de dix", "Le guide vous est offert."]),
  bassecour: E(["Journée à la ferme", "Traite, poules et petits lapins.", "10h"], ["Goûter fermier", "Yaourt de la ferme, confiture.", "5 €"], ["Nourrir les animaux", "Balade en poney"], ["Œufs du jour offerts", "Une boîte de six par famille."]),
  pagaie: E(["Descente de la rivière", "Huit kilomètres, retour en navette.", "10h"], ["Panini du bord de l'eau", "Tomate, mozzarella, pesto.", "6,50 €"], ["Balade en paddle", "Initiation kayak"], ["Gilet et navette compris", "Pour toute location à la journée."]),
  des: E(["Nuit des jeux de plateau", "Deux cents boîtes à découvrir.", "19h"], ["Croque des joueurs", "Jambon, emmental, salade.", "8 €"], ["Tournoi de stratégie", "Initiation jeu de rôle"], ["Table de jeu offerte", "Pour une commande de quatre plats."]),
  cep: E(["Portes ouvertes au domaine", "Dégustation des cuvées au chai.", "11h"], ["Coffret de trois cuvées", "Rouge, blanc et rosé du domaine.", "45 €"], ["Visite des vignes", "Vendanges participatives"], ["Verre gravé offert", "Pour tout coffret acheté au domaine."]),
  arrosoir: E(["Atelier de rempotage", "Apportez vos plantes, on rempote.", "14h"], ["Plants de tomates anciennes", "Douze variétés, le plateau de six.", "9 €"], ["Graines potagères", "Conseils de saison"], ["Terreau offert", "Pour tout rempotage en atelier."]),
  fraise: E(["Ouverture de la cueillette", "Fraises, framboises et groseilles.", "9h"], ["Panier de fraises cueillies", "Un kilo, cueilli le matin même.", "8 €"], ["Cueillette en famille", "Vente directe"], ["Barquette offerte", "Pour toute cueillette en famille."]),
  olive: E(["Dégustation d'huiles", "Trois huiles du moulin, pain frais.", "17h"], ["Huile vierge extra", "Première pression à froid, 50 cl.", "18 €"], ["Visite du moulin", "Tapenades maison"], ["Bidon d'un litre offert", "Pour cinq litres commandés."]),
  cepe: E(["Sortie mycologique", "Cueillette guidée en forêt.", "8h"], ["Panier de cèpes frais", "Cueillis ce matin, le demi-kilo.", "22 €"], ["Truffes de saison", "Champignons séchés"], ["Bocal de cèpes offert", "Pour toute sortie réservée à deux."]),
  confiture: E(["Atelier confitures d'été", "Abricots du verger, pots à emporter.", "15h"], ["Coffret de trois confitures", "Fraise, abricot et mirabelle.", "16 €"], ["Gelées et marmelades", "Paniers garnis"], ["Quatrième pot offert", "Pour trois pots achetés."]),
  moulin: E(["Visite du moulin à vent", "Les meules tournent devant vous.", "10h"], ["Farine de blé ancien", "Moulue sur meule de pierre, 1 kg.", "4 €"], ["Farines de seigle", "Pains au levain"], ["Recette de pain offerte", "Avec tout sac de cinq kilos."]),
  oeuf: E(["Visite du poulailler", "Les poules en plein air, à la ferme.", "10h"], ["Boîte de douze œufs", "Pondus cette semaine, plein air.", "4 €"], ["Œufs extra-frais", "Distributeur 24 h sur 24"], ["Treizième œuf offert", "Pour toute boîte de douze."]),
  luth: E(["Atelier portes ouvertes", "Guitares en cours, bois en séchage.", "14h"], ["Réglage complet", "Frettes, action et cordes neuves.", "65 €"], ["Guitares sur mesure", "Restauration d'anciens"], ["Jeu de cordes offert", "Pour tout réglage complet."]),
  rabot: E(["Démonstration de marqueterie", "Placage et filets en direct.", "15h"], ["Restauration d'une commode", "Décapage, recollage et vernis.", "380 €"], ["Meubles sur mesure", "Tournage sur bois"], ["Devis à domicile offert", "Pour tout meuble à restaurer."]),
  fauteuil: E(["Atelier de garnissage", "Crin, sangles et clous dorés.", "10h"], ["Réfection d'un fauteuil", "Garniture et tissu au choix.", "290 €"], ["Chaises et banquettes", "Choix de tissus"], ["Housse de coussin offerte", "Pour toute réfection de siège."]),
  reliure: E(["Initiation à la reliure", "Un carnet cousu main à emporter.", "14h"], ["Reliure d'un livre ancien", "Plein cuir, titre à l'or.", "120 €"], ["Restauration de livres", "Boîtes et étuis"], ["Marque-page en cuir offert", "Pour toute reliure commandée."]),
  enclume: E(["Stage de forge d'un jour", "Votre premier couteau forgé.", "9h"], ["Couteau de cuisine forgé", "Lame carbone, manche en olivier.", "160 €"], ["Rampes et garde-corps", "Affûtage de lames"], ["Étui en cuir offert", "Pour tout couteau commandé."]),
  bougie: E(["Atelier bougie parfumée", "Coulez la vôtre, parfum au choix.", "16h"], ["Bougie en verre soufflé", "Cire de soja, cinquante heures.", "28 €"], ["Fondants parfumés", "Parfums d'intérieur"], ["Recharge à moitié prix", "En rapportant votre verre vide."]),
  maroquin: E(["Atelier de couture sellier", "Un porte-cartes cousu à la main.", "10h"], ["Sac besace en cuir", "Cuir pleine fleur, cousu main.", "240 €"], ["Ceintures sur mesure", "Réparation de sacs"], ["Initiales gravées offertes", "Pour tout sac commandé."]),
  panier: E(["Démonstration de vannerie", "Tressage d'osier sous vos yeux.", "11h"], ["Panier de marché", "Osier local, anse renforcée.", "45 €"], ["Paniers garnis", "Cours de vannerie"], ["Prénom tressé offert", "Pour tout panier sur commande."]),
  couchette: E(["Veillée des routards", "Récits de route et cartes du monde.", "20h"], ["Nuit en dortoir", "Six lits, petit-déjeuner compris.", "29 €"], ["Chambres privées", "Cuisine partagée"], ["Draps fournis", "Pour toute nuit réservée en ligne."]),
  bouee: E(["Sortie en mer du soir", "Deux heures, gilets fournis.", "19h"], ["Location de bateau", "Sans permis, la demi-journée.", "140 €"], ["Permis côtier", "Balade aux îles"], ["Sortie pêche offerte", "Pour le permis passé chez nous."]),
  volant: E(["Essais des citadines", "Trois modèles électriques à tester.", "9h"], ["Citadine pour le week-end", "Du vendredi soir au lundi matin.", "89 €"], ["Utilitaires 12 m³", "Navettes aéroport"], ["Kilométrage illimité", "Pour toute location de trois jours."]),
  trottinette: E(["Balade électrique en ville", "Casque prêté, guide compris.", "17h"], ["Location à la journée", "Batterie pleine, antivol fourni.", "25 €"], ["Révision batterie", "Pneus increvables"], ["Casque offert", "Pour toute location à la journée."]),
  colis: E(["Nouveaux horaires du relais", "Retraits jusqu'à vingt heures.", "8h"], ["Envoi d'un colis", "Jusqu'à deux kilos, suivi compris.", "6,90 €"], ["Retrait de colis", "Consigne automatique"], ["Carton d'envoi offert", "Pour tout envoi à l'étranger."]),
  maillot: E(["Flocage du club en direct", "Apportez vos maillots, on floque.", "10h"], ["Maillot floqué", "Nom et numéro au dos.", "35 €"], ["Broderie de logos", "Tenues d'équipe"], ["Numéro offert", "Pour dix maillots commandés."]),
  borne: E(["Démonstration de recharge", "Essai sur trois modèles électriques.", "10h"], ["Pose d'une borne", "Sept kilowatts, pose comprise.", "990 €"], ["Audit électrique", "Prime à l'installation"], ["Étude du tableau offerte", "Pour tout devis signé ce mois-ci."]),
  barriere: E(["Ouverture du nouveau parking", "Deux cents places en centre-ville.", "7h"], ["Abonnement mensuel", "Accès jour et nuit, place couverte.", "79 €"], ["Places pour vélos", "Recharge électrique"], ["Mois offert aux riverains", "Sur justificatif de domicile."]),
  divan: E(["Groupe de parole du jeudi", "Six personnes, une heure trente.", "18h30"], ["Consultation individuelle", "Cinquante minutes, en cabinet.", "60 €"], ["Thérapie de l'adolescent", "Consultations en visio"], ["Premier entretien offert", "Pour faire connaissance sans engagement."]),
  spirale: E(["Séance collective anti-stress", "Hypnose en groupe, tenue confortable.", "19h"], ["Séance arrêt du tabac", "Une heure trente, suivi compris.", "120 €"], ["Gestion des émotions", "Sommeil et confiance"], ["Échange découverte offert", "Vingt minutes au téléphone."]),
  empreinte: E(["Atelier automassage des pieds", "Huiles et serviettes fournies.", "14h"], ["Séance de réflexologie", "Une heure, plantaire et palmaire.", "55 €"], ["Réflexologie plantaire", "Shiatsu sur futon"], ["Bon cadeau offert", "Pour trois séances réservées."]),
  assiette: E(["Atelier lecture d'étiquettes", "Décrypter ses courses en groupe.", "10h"], ["Bilan nutritionnel", "Une heure, programme personnalisé.", "50 €"], ["Rééquilibrage alimentaire", "Suivi sportif"], ["Suivi par message offert", "Pendant le premier mois."]),
  berceau: E(["Préparation à la naissance", "Huit séances, en couple.", "18h"], ["Consultation allaitement", "À domicile, dans la semaine.", "45 €"], ["Atelier portage", "Rééducation du périnée"], ["Écharpe prêtée", "Pour tout atelier portage."]),
  bulle: E(["Atelier jeux de langage", "Pour les quatre à six ans.", "14h"], ["Bilan orthophonique", "Sur prescription, une heure.", "40 €"], ["Rééducation du langage", "Bégaiement et voix"], ["Exercices offerts", "Des fiches pour la maison."]),
  pastel: E(["Atelier peinture intuitive", "Pas besoin de savoir dessiner.", "15h"], ["Séance d'art-thérapie", "Une heure trente, matériel fourni.", "45 €"], ["Ateliers enfants", "Expression par le collage"], ["Carnet de croquis offert", "Pour un cycle de cinq séances."]),
  galet: E(["Soirée parents sereins", "Écoute et outils concrets.", "20h"], ["Séance de médiation", "Une heure trente, à deux.", "70 €"], ["Thérapie de couple", "Coaching parental"], ["Premier rendez-vous offert", "Pour comprendre la démarche."]),
  bobine: E(["Atelier couture débutant", "Machines prêtées, tissus fournis.", "14h"], ["Ourlet de rideau", "Mesure et pose à domicile.", "25 €"], ["Cours de tricot", "Laines et patrons"], ["Bobine de fil offerte", "Pour tout cours réservé."]),
  moulure: E(["Vernissage de l'atelier", "Cadres anciens, dorure à la feuille.", "18h"], ["Encadrement d'affiche", "Baguette chêne, verre anti-reflet.", "65 €"], ["Marie-louise sur mesure", "Restauration de dorures"], ["Passe-partout offert", "Pour tout encadrement sur mesure."]),
  eponge: E(["Grand ménage de printemps", "Équipe de deux, produits fournis.", "8h"], ["Ménage de trois heures", "Produits et matériel fournis.", "66 €"], ["Repassage à domicile", "Nettoyage fin de chantier"], ["Première heure offerte", "Pour tout contrat à l'année."]),
  toupie: E(["Matinée jeux d'éveil", "Jouets en bois à essayer sur place.", "10h"], ["Toupie en bois peinte", "Fabriquée dans le Jura.", "12 €"], ["Jouets en bois", "Peluches et doudous"], ["Paquet cadeau offert", "Pour tout jouet acheté."]),
  onde: E(["Journée de l'audition", "Bilan auditif gratuit, vingt minutes.", "9h"], ["Embouts sur mesure", "Moulés en cabine, prêts en 8 jours.", "49 €"], ["Essai d'appareils", "Protections pour musiciens"], ["Piles offertes", "Un an de piles pour tout appareil."]),
  cartable: E(["Stage de révisions du bac", "Petits groupes, cinq matinées.", "9h"], ["Heure de soutien", "Maths, français ou anglais.", "28 €"], ["Aide aux devoirs", "Méthodologie et brevet"], ["Bilan de rentrée offert", "Pour toute inscription au trimestre."]),
  parapluie: E(["Bilan assurance habitation", "Comparer ses contrats en une heure.", "10h"], ["Assurance habitation", "Studio ou T2, prix par mois.", "9 €"], ["Mutuelle santé", "Assurance auto et moto"], ["Premier mois offert", "Pour tout nouveau contrat signé."]),
  cadran: E(["Atelier de l'horloger", "Démontage d'un mouvement mécanique.", "15h"], ["Changement de pile", "Étanchéité contrôlée, sur place.", "12 €"], ["Révision complète", "Bracelets cuir et acier"], ["Bracelet offert", "Pour toute révision complète."]),
  tuile: E(["Diagnostic toiture gratuit", "Photos par drone, devis sur place.", "9h"], ["Démoussage de toiture", "Hydrofuge compris, prix au m².", "12 €"], ["Toits en ardoise", "Zinguerie et gouttières"], ["Visite de contrôle offerte", "Pour tout chantier signé avant mars."]),
  vitre: E(["Atelier double vitrage", "Comparer les verres, sans engagement.", "10h"], ["Remplacement de vitre", "Simple vitrage, pose comprise.", "89 €"], ["Fenêtres sur mesure", "Vérandas et verrières"], ["Volet roulant offert", "Pour quatre fenêtres commandées."]),
  parquet: E(["Ponçage en démonstration", "Machines et vitrificateurs en magasin.", "14h"], ["Point de Hongrie en chêne", "Huilé naturel, prix au m².", "79 €"], ["Rénovation de parquet", "Escaliers et lambourdes"], ["Plinthes offertes", "Pour toute pose de plus de 30 m²."]),
  carreau: E(["Salon de la salle de bain", "Faïence et douche à l'italienne.", "10h"], ["Carreaux de ciment", "Motifs anciens, prix au m².", "64 €"], ["Douche à l'italienne", "Crédences sur mesure"], ["Joints offerts", "Pour toute pose de carrelage ce mois-ci."]),
  haie: E(["Taille des haies d'automne", "Devis gratuit, passage rapide.", "8h"], ["Entretien au forfait", "Tonte, taille et ramassage.", "45 €"], ["Création de jardins", "Élagage en hauteur"], ["Déchets verts évacués", "Offert pour tout contrat à l'année."]),
  carton: E(["Déménagement de printemps", "Visite technique et devis gratuits.", "8h"], ["Kit de vingt cartons", "Adhésif et papier bulle inclus.", "39 €"], ["Garde-meubles sécurisé", "Monte-meubles en location"], ["Cartons livrés offerts", "Pour tout déménagement réservé."]),
  cheminee: E(["Campagne de ramonage", "Certificat remis le jour même.", "8h"], ["Ramonage conduit bois", "Hérisson, aspiration, certificat.", "75 €"], ["Poêles à granulés", "Inserts et foyers fermés"], ["Contrôle du tirage offert", "Pour tout ramonage avant novembre."]),
  boulon: E(["Matinée des bricoleurs", "Conseils et démonstrations d'outils.", "9h"], ["Coffret de visserie", "Six cents vis et chevilles.", "24,90 €"], ["Reproduction de clés", "Affûtage de lames"], ["Affûtage offert", "Pour un achat de plus de 30 €."]),
  miel: E(["Visite du rucher", "Combinaison prêtée, dégustation.", "10h"], ["Tartine miel et noix", "Pain de campagne, miel de châtaigne.", "5 €"], ["Récolte d'été", "Miel de lavande"], ["Pot de 250 g offert", "Pour trois pots achetés."]),
  "bleu-de-travail": E(["Matinée conseil rénovation", "Devis et conseils sans rendez-vous.", "8h"], ["Remplacement de chauffe-eau", "Pose et mise en service.", "390 €"], ["Dépannage urgent", "Sept jours sur sept"], ["Déplacement offert", "Pour tout devis signé ce mois-ci."]),
  rayonnage: E(["Heure du conte", "Pour les quatre à huit ans.", "16h"], ["Café et madeleine", "Au coin lecture.", "3 €"], ["Club de lecture", "Le premier jeudi"], ["Carte gratuite", "Pour les moins de dix-huit ans."]),
  flotteur: E(["Concours de pêche", "Lâcher de truites, lots à gagner.", "7h"], ["Friture de l'étang", "Ablettes, frites, sauce tartare.", "12 €"], ["Initiation des jeunes", "Cannes prêtées"], ["Carte à la journée", "Moitié prix le mercredi."]),
  quadri: E(["Atelier sérigraphie", "Imprimez votre propre affiche.", "14h"], ["Cartes de visite", "Cinq cents, papier 350 g.", "39 €"], ["Impression grand format", "En vingt-quatre heures"], ["Maquette offerte", "Pour tout flyer en mille exemplaires."]),
  pouls: E(["Journée prévention du dos", "Bilan postural sans rendez-vous.", "9h"], ["Séance de kiné", "Prise en charge, carte Vitale.", "16 €"], ["Nouvelle praticienne", "Ostéopathie"], ["Bilan offert", "Pour tout nouveau patient sportif."]),
  argile: E(["Atelier tour de potier", "Deux heures, terre et cuisson.", "10h"], ["Bol émaillé", "Pièce unique, grès de Puisaye.", "28 €"], ["Cuisson raku", "Démonstration publique"], ["Cuisson offerte", "Pour toute inscription au stage."]),
  souffle: E(["Matinée qi gong", "En plein air, tous niveaux.", "9h"], ["Infusion du studio", "Verveine, citronnelle, gingembre.", "4 €"], ["Retraite de printemps", "Trois jours au calme"], ["Séance d'essai offerte", "Pour toute première venue."]),
  comptine: E(["Matinée portes ouvertes", "Visite des salles et goûter.", "10h"], ["Goûter des petits", "Compote, biscuit, lait tiède.", "3 €"], ["Éveil musical", "Le mercredi matin"], ["Adaptation offerte", "Pour toute inscription en janvier."]),
  haras: E(["Concours du dimanche", "Saut d'obstacles, buvette.", "9h"], ["Panier du cavalier", "Sandwich, fruit, boisson.", "8 €"], ["Baptême à poney", "Dès trois ans"], ["Leçon d'essai offerte", "Pour toute nouvelle carte."]),
  swell: E(["Session coucher de soleil", "Cours collectif, planche fournie.", "18h"], ["Poke de la plage", "Thon, avocat, mangue, riz.", "13 €"], ["Stage d'été", "Cinq matinées"], ["Combinaison offerte", "Pour tout stage de cinq jours."]),
  auvent: E(["Grand marché du samedi", "Vingt étals, musique et dégustation.", "8h"], ["Panier de la halle", "Légumes du coin, œufs, fromage.", "15 €"], ["Nocturne gourmande", "Le premier vendredi"], ["Bouquet offert", "Pour tout panier réservé."]),
  ring: E(["Gala de boxe", "Six combats, écran géant.", "20h"], ["Assiette du champion", "Poulet grillé, riz, légumes.", "13 €"], ["Cours d'essai", "Gants prêtés"], ["Mois d'essai offert", "Pour toute inscription annuelle."]),
  etude: E(["Permanence du samedi", "Questions de succession, sans frais.", "9h"], ["Premier rendez-vous", "Trente minutes pour votre projet.", "0 €"], ["Signature à distance", "Actes électroniques"], ["Simulation offerte", "Pour tout projet d'achat."]),
  pixel: E(["Tournoi du samedi", "Seize joueurs, lots à gagner.", "14h"], ["Menu joueur", "Burger, frites, boisson.", "11 €"], ["Nuit rétrogaming", "Consoles d'époque"], ["Continue offerte", "Pour toute heure réservée."]),
  patinoire: E(["Soirée disco sur glace", "Lumières et tubes des années 80.", "20h"], ["Crêpe chocolat", "Avec un chocolat chaud.", "5 €"], ["Initiation au hockey", "Crosses prêtées"], ["Patins offerts", "Pour toute entrée avant 15h."]),
  guidon: E(["Sortie du dimanche", "Quarante kilomètres, tous niveaux.", "9h"], ["Révision complète", "Freins, câbles, transmission.", "59 €"], ["Atelier réparation", "Le samedi matin"], ["Chambre à air offerte", "Pour toute révision ce mois-ci."]),
  fromager: E(["Soirée fondue", "Trois fromages d'alpage.", "19h30"], ["Plateau du fromager", "Cinq fromages affinés.", "22 €"], ["Dégustation d'alpage", "Atelier raclette"], ["Comté 24 mois", "La part à prix doux cette semaine."]),
}

/** Un prix de carte (« 14,50 € ») : « 32 € le kilo » ou « Offerte » n’ont pas leur place dans la colonne d’un menu. */
const PRIX_DE_CARTE = /^\d+(,\d+)? €$/
/** Ce que ces styles mettent en avant ne se mange pas à midi : une coupe, un bouquet, une tablette, un menu de réveillon. */
const HORS_CARTE = new Set(["salon", "barbier", "petale", "cacao", "cagette", "noel", "reveillon"])

/**
 * LA LISTE D'UN MÉTIER SANS CUISINE (v580). L'annonce « menu » est une liste à prix : chez un barbier, un fleuriste
 * ou un poissonnier, l'exemple commun (velouté, blanquette, tarte) n'a rien à faire. Titre, moment, trois lignes
 * (nom, prix), et la ligne de formule.
 */
type Liste = readonly [titre: string, quand: string, lignes: readonly [readonly [string, string], readonly [string, string], readonly [string, string]], formule: string]
export const LISTES: Record<string, Liste> = {
  salon: ["Nos prestations", "Sur rendez-vous", [["Coupe et brushing", "38 €"], ["Couleur et soin", "62 €"], ["Soin du visage", "45 €"]], "Coupe + soin : 55 €"],
  barbier: ["Nos tarifs", "Sans rendez-vous", [["Coupe", "22 €"], ["Taille de barbe", "15 €"], ["Coupe et barbe", "35 €"]], "Étudiants : la coupe à 18 €"],
  petale: ["Nos bouquets", "Cette semaine", [["Bouquet du jour", "25 €"], ["Bouquet champêtre", "35 €"], ["Couronne séchée", "42 €"]], "Livraison en ville : 5 €"],
  cacao: ["Nos chocolats", "En boutique", [["Tablette noire 70 %", "6,50 €"], ["Truffes maison", "12 €"], ["Ballotin de vingt-quatre", "28 €"]], "Coffret découverte : 19 €"],
  cagette: ["Au marché", "Cette semaine", [["Panier de saison", "15 €"], ["Œufs fermiers, la douzaine", "4,50 €"], ["Miel de la vallée", "9 €"]], "Panier + œufs : 18 €"],
  noel: ["Carte de Noël", "Jusqu'au 24", [["Bûche pralinée", "24 €"], ["Chocolat chaud maison", "4 €"], ["Pain d'épices", "9 €"]], "Bûche sur commande jusqu'au 22"],
  reveillon: ["Menu du réveillon", "Le 31 décembre", [["Velouté de châtaignes", ""], ["Chapon rôti, gratin dauphinois", ""], ["Bûche glacée", ""]], "Six services : 89 €"],
  tonus: ["Nos formules", "Sans engagement", [["Séance à l'unité", "12 €"], ["Carnet de dix séances", "95 €"], ["Abonnement au mois", "39 €"]], "La séance d'essai est offerte"],
  maree: ["L'étal du jour", "Arrivage du matin", [["Bar de ligne", "32 €/kg"], ["Moules de bouchot", "6 €/kg"], ["Douzaine d'huîtres", "14 €"]], "Plateau de fruits de mer : 39 €"],
  boucher: ["À l'étal", "Cette semaine", [["Rôti de bœuf", "29 €/kg"], ["Saucisses maison", "16 €/kg"], ["Poulet fermier", "12 €/kg"]], "Colis barbecue : 35 €"],
}

/**
 * Ce que l’exemple d’un style change aux faits d’exemple d’une annonce. Le modèle se nomme « style-annonce » ;
 * un modèle hors de la banque, un style sans exemple ou une annonce qui ne dépend pas du métier : rien.
 */
export function exempleDuStyle(modeleId: string, usage: string): Record<string, string> {
  const id = modeleId.endsWith("-" + usage) ? modeleId.slice(0, -usage.length - 1) : ""
  const e = EXEMPLES[id]
  if (!e) return {}
  const aLaCarte = PRIX_DE_CARTE.test(e.p[2]) && !HORS_CARTE.has(id)
  const [titre, phrase, heure, deJour] = e.s
  if (usage === "soiree") return { titre, description: phrase, ...(heure ? { heure } : {}), ...(deJour ? { surtitre: "Rendez-vous" } : {}) }
  if (usage === "programme") return { e1_titre: e.d[0], e2_titre: e.d[1], e3_titre: titre, ...(heure ? { e3_heure: heure } : {}) }
  if (usage === "plat") return { titre: e.p[0], description: e.p[1], prix: e.p[2], ...(aLaCarte ? {} : { surtitre: "À la une", quand: "" }) }
  if (usage === "menu") {
    const l = LISTES[id]
    if (!l) return aLaCarte ? { p2_nom: e.p[0], p2_prix: e.p[2] } : {}
    return { surtitre: l[0], quand: l[1], ...Object.fromEntries(l[2].flatMap(([nom, prix], i) => [[`p${i + 1}_nom`, nom], [`p${i + 1}_prix`, prix]])), formule: l[3] }
  }
  if (usage === "promo") return { surtitre: "Offre du moment", titre: e.o[0], description: e.o[1], quand: "En ce moment" }
  // Horaires, nouveauté, recrutement, concours, privatisation : seuls les métiers sans cuisine ni comptoir (v582).
  return exempleDuMetier(id, usage)
}
