// conseil.ts — les styles de la banque qui vont avec CETTE page (v460).
//
// Quatorze styles, c'est beaucoup à parcourir : le Studio en met trois en tête,
// chacun avec SA raison, tirée de ce que la page dit vraiment — le métier lu
// dans le nom du commerce ou le titre de la page, la clarté du fond, la teinte
// de la couleur principale, une photo publiée. Rien n'est deviné au-delà : une
// page sans indice n'a pas de conseil (liste vide), plutôt qu'un conseil au
// hasard présenté comme personnel. Module PUR.

import type { Identite } from "../identite"
import { THEMES } from "./themes"

export type Conseil = { id: string; raison: string }

/** Un métier reconnu, et les styles pensés pour lui, du plus au moins indiqué. */
type Secteur = { pour: string; motif: RegExp; styles: readonly string[] }

// Ordre : du plus précis au plus général (« bar à cocktails » avant « bar »).
const SECTEURS: readonly Secteur[] = [
  // La collection Commune (v828).
  { pour: "les mairies", motif: /\b(mairies? d\w*|hotels? de ville|conseils? municipa\w*|services? municipaux|etat civil|communautes? de communes)\b/, styles: ["parvis", "tricolore", "beffroi"] },
  { pour: "les recycleries", motif: /\b(ressourceries?|recycleries?|repair ?cafes?|ateliers? de reparation|reemploi)\b/, styles: ["tournevis", "boulon", "kraft"] },
  { pour: "les jardins partagés", motif: /\b(jardins? partages?|jardins? familiaux|jardins? ouvriers|potagers? collectifs?|compostage)\b/, styles: ["brouette", "arrosoir", "terroir"] },
  { pour: "les salles des fêtes", motif: /\b(salles? des fetes|maisons? de quartier|centres? sociaux|centre social|foyers? ruraux|foyer rural)\b/, styles: ["guirlande", "ballons", "fanfare"] },
  { pour: "les pompiers", motif: /\b(sapeurs?-pompiers|pompiers|casernes? de pompiers|bals? des pompiers|amicales? des pompiers)\b/, styles: ["echelle", "gyrophare", "tribune"] },
  { pour: "les centres de loisirs", motif: /\b(centres? de loisirs|centres? aeres?|accueils? (de loisirs|periscolaires?)|periscolaires?)\b/, styles: ["marelle", "ballons", "comptine"] },
  { pour: "les antiquaires", motif: /\b(antiquites|brocante d.art|salles? des ventes|commissaires?-priseurs?|objets? anciens|encheres)\b/, styles: ["gramophone", "regence", "monogramme"] },
  { pour: "les cerfs-volants", motif: /\b(cerfs?-volants?|fetes? du vent|festivals? du vent|kites?)\b/, styles: ["cerfvolant", "plage", "soleil"] },
  // La collection Altitude (v826).
  { pour: "les téléphériques", motif: /\b(telepheriques?|funiculaires?|remontees? mecaniques?|telecabines?|telesieges?)\b/, styles: ["telepherique", "piste", "chalet"] },
  { pour: "les refuges de montagne", motif: /\b(refuges? (de montagne|gardes?|d.altitude)|gites? d.etape|cabanes? d.altitude)\b/, styles: ["refuge", "chalet", "bivouac"] },
  { pour: "l'alpinisme", motif: /\b(alpinis\w*|haute montagne|guides? de (haute )?montagne|compagnies? des guides|cascades? de glace|cordees?)\b/, styles: ["piolet", "relief", "boussole"] },
  { pour: "la transhumance", motif: /\b(transhumances?|estives?|bergeries?|pastoralisme|elevages? ovins?)\b/, styles: ["sonnaille", "chevre", "terroir"] },
  { pour: "les thermes", motif: /\b(thermes|thermal\w*|cures? thermales?|curistes?|stations? thermales?)\b/, styles: ["thermes", "sauna", "aurore"] },
  { pour: "les bûcherons et élagueurs", motif: /\b(bucherons?|elagu\w*|abattages? d.arbres|bois de chauffage|travaux forestiers)\b/, styles: ["bucheron", "rabot", "haie"] },
  { pour: "les bases de loisirs", motif: /\b(pedalos?|bases? de loisirs?|plans? d.eau|locations? de barques?|lacs? de baignade)\b/, styles: ["pedalo", "plage", "bouee"] },
  { pour: "les belvédères", motif: /\b(belvederes?|points? de vue|tables? d.orientation|panoramas?)\b/, styles: ["belvedere", "relief", "carte-postale"] },
  // La collection Découvertes (v824).
  { pour: "les fossiles et la paléontologie", motif: /\b(fossiles?|paleontolog\w*|dinosaures?|histoire naturelle|museums?)\b/, styles: ["fossile", "grotte", "rayonnage"] },
  { pour: "l'astronomie", motif: /\b(astronom\w*|telescopes?|lunettes? astronomiques?|soirees? d.observation)\b/, styles: ["lunette", "constellation", "minuit"] },
  { pour: "l'archéologie", motif: /\b(archeolog\w*|fouilles?|sites? antiques?|gallo-romain\w*)\b/, styles: ["amphore", "relief", "editorial"] },
  { pour: "les ateliers scientifiques", motif: /\b(ateliers? scientifiques?|fetes? de la science|culture scientifique|experiences? scientifiques?|petits? chimistes?|sciences? pour enfants)\b/, styles: ["eprouvette", "cubes", "ballons"] },
  { pour: "les trains touristiques", motif: /\b(trains? touristiques?|trains? a vapeur|chemins? de fer touristiques?|locomotives?|musees? du rail|velorails?)\b/, styles: ["locomotive", "metro", "solari"] },
  { pour: "les papillons", motif: /\b(papillons?|insectariums?|serres? tropicales?)\b/, styles: ["papillon", "botanique", "petale"] },
  { pour: "la mine", motif: /\b(musees? de la mine|anciennes? mines?|mines? de charbon|patrimoine minier|visites? de (la )?mine|carreaux? de mine|mineurs? de fond|terrils?)\b/, styles: ["wagonnet", "grotte", "beton"] },
  { pour: "le modélisme", motif: /\b(modelisme|maquettistes?|maquettes?|trains? miniatures?|reseaux? miniatures?|dioramas?)\b/, styles: ["maquette", "cubes", "toupie"] },
  // La collection Patrimoine (v822).
  { pour: "les châteaux forts", motif: /\b(chateaux? forts?|forteresses?|donjons?|citadelles?|chateaux? medievaux|fetes? medievales?)\b/, styles: ["donjon", "relief", "regence"] },
  { pour: "les phares", motif: /\b(phares?|gardiens? de phare)\b/, styles: ["phare", "mariniere", "relief"] },
  { pour: "les orgues", motif: /\b(orgues?|organistes?|facteurs? d'orgues?)\b/, styles: ["orgue", "partition", "luth"] },
  { pour: "les carillons", motif: /\b(carillons?|carillonneurs?|fonderies? de cloches?|clochers?)\b/, styles: ["carillon", "partition", "regence"] },
  { pour: "les jardins remarquables", motif: /\b(jardins? remarquables?|jardins? a la francaise|topiaires?|parcs? de chateaux?|roseraies?)\b/, styles: ["buis", "jardin", "haie"] },
  { pour: "les visites guidées", motif: /\b(visites? guidees?|guides? conferenciers?|guides? touristiques?|balades? commentees?)\b/, styles: ["audioguide", "galerie", "editorial"] },
  { pour: "la porcelaine", motif: /\b(porcelain\w*)\b/, styles: ["porcelaine", "marbre", "regence"] },
  { pour: "l'enluminure", motif: /\b(enlumin\w*|scriptoriums?)\b/, styles: ["enluminure", "editorial", "rayonnage"] },
  // La collection Douceurs de France (v820).
  { pour: "le pain d'épices", motif: /\b(pains? d'epices?|nonnettes?)\b/, styles: ["paindepices", "fournil", "terroir"] },
  { pour: "les madeleines", motif: /\b(madeleines? (artisanales?|de commercy|au beurre)|madeleineries?|biscuiteries? de madeleines?)\b/, styles: ["madeleine", "fournil", "kraft"] },
  { pour: "les canelés", motif: /\b(caneles?)\b/, styles: ["canele", "dragee", "fournil"] },
  { pour: "les gâteaux bretons", motif: /\b(kouign[- ]?amanns?|kouigns?|gateaux? bretons?|palets? bretons?)\b/, styles: ["kouign", "breizh", "fournil"] },
  { pour: "les berlingots", motif: /\b(berlingots?|sucres? d'orge|bonbons? cuits?)\b/, styles: ["berlingot", "dragee", "sorbet"] },
  { pour: "les pralines", motif: /\b(pralines?|praslines?)\b/, styles: ["praline", "dragee", "fournil"] },
  { pour: "les pruneaux", motif: /\b(pruneaux?|prunes? d'ente)\b/, styles: ["pruneau", "terroir", "kraft"] },
  { pour: "les châtaignes", motif: /\b(chataign\w*|marrons? (chauds?|glaces?)|creme de marrons?|castaneicult\w*)\b/, styles: ["chataigne", "terroir", "kraft"] },
  // La collection Mains d'or (v818).
  { pour: "les tailleurs de pierre", motif: /\b(tailleurs? de pierre|taille de pierre|pierre de taille|marbriers? de batiment|graveurs? sur pierre)\b/, styles: ["maillet", "marbre", "beton"] },
  { pour: "les souffleurs de verre", motif: /\b(souffleurs? de verre|verre souffle|verriers?|verre file|perliers?)\b/, styles: ["verresouffle", "verre", "aurore"] },
  { pour: "les dentellières", motif: /\b(dentell\w*|broderies? d'art|brodeuses? d'art)\b/, styles: ["dentelle", "petale", "regence"] },
  { pour: "les canneurs et rempailleurs", motif: /\b(cannag\w*|canneurs?|rempaill\w*|restaurat\w* de sieges?)\b/, styles: ["cannage", "fauteuil", "panier"] },
  { pour: "les sculpteurs", motif: /\b(sculpt\w*|fondeurs? d'art|fonderies? d'art)\b/, styles: ["buste", "argile", "galerie"] },
  { pour: "les typographes", motif: /\b(typograph\w*|letterpress|imprimeries? typographiques?|papeteries? d'art|papetiers? d'art)\b/, styles: ["casse", "kraft", "editorial"] },
  { pour: "les gantiers", motif: /\b(gantiers?|ganteries?|gants? sur mesure)\b/, styles: ["gant", "maroquin", "fauteuil"] },
  { pour: "les bottiers", motif: /\b(bottiers?|chausseurs? sur mesure|souliers? sur mesure|chaussures? sur mesure|chaussures? faites? main)\b/, styles: ["embauchoir", "talon", "maroquin"] },
  // La collection Sensations (v816).
  { pour: "le parachutisme", motif: /\b(parachut\w*|sauts? en tandem|skydiv\w*|ecoles? de chute libre)\b/, styles: ["parachute", "montgolfiere", "relief"] },
  { pour: "les souffleries", motif: /\b(souffleries?|simulateurs? de chute( libre)?|chute libre indoor|vols? indoor)\b/, styles: ["soufflerie", "neon", "piscine"] },
  { pour: "le saut à l'élastique", motif: /\b(sauts? a l.elastique|bungee\w*|benji|sauts? pendulaires?)\b/, styles: ["elastique", "relief", "canopee"] },
  { pour: "les luges sur rail", motif: /\b(luges?|bobsleighs?|toboggans? geants?)\b/, styles: ["luge", "relief", "chalet"] },
  { pour: "les jet-skis", motif: /\b(jet-?skis?|motos? des mers|motos? marines?|bouees? tractees?|flyboards?|ski nautique|teleskis? nautiques?)\b/, styles: ["jetski", "swell", "plage"] },
  { pour: "les simulateurs de pilotage", motif: /\b(simulateurs?|stages? de pilotage|pilotage sur circuit|drift)\b/, styles: ["cockpit", "arcade", "route"] },
  { pour: "les randonnées en quad", motif: /\b(quads?|buggys?|buggies|ssv)\b/, styles: ["quad", "relief", "route"] },
  { pour: "les chiens de traîneau", motif: /\b(traineaux?|chiens? de traineau|mushing|mushers?|cani-?rando\w*|motoneiges?|raquettes? a neige|sorties? en raquettes?)\b/, styles: ["traineau", "chalet", "relief"] },
  // La collection Nuits insolites (v814).
  { pour: "les chambres d'hôtes", motif: /\b(chambres? d'hotes|bed and breakfast)\b/, styles: ["edredon", "colombage", "salon"] },
  { pour: "les cabanes perchées", motif: /\b(cabanes? dans les arbres|cabanes? perchees?|hebergements? perches?|nuits? en foret)\b/, styles: ["cabane", "canopee", "bivouac"] },
  { pour: "les roulottes", motif: /\b(roulottes?)\b/, styles: ["roulotte", "forain", "chapiteau"] },
  { pour: "les yourtes", motif: /\b(yourtes?|tipis?)\b/, styles: ["yourte", "bivouac", "terroir"] },
  { pour: "les péniches", motif: /\b(peniches?|bateaux? habitables?|croisieres? fluviales?)\b/, styles: ["peniche", "guinguette", "bouee"] },
  { pour: "les tiny houses", motif: /\b(tiny ?houses?|micro-?maisons?|mini-?maisons?)\b/, styles: ["tiny", "chalet", "kraft"] },
  { pour: "les locations saisonnières", motif: /\b(locations? saisonnieres?|conciergeries? de vacances|meubles? de tourisme|appartements? meubles?)\b/, styles: ["boiteacles", "riviera", "suisse"] },
  { pour: "les résidences de vacances", motif: /\b(residences? de vacances|villages? de vacances|residences? de tourisme|locations? avec piscine)\b/, styles: ["transat", "riviera", "piscine"] },
  // La collection Dehors (v812).
  { pour: "les portails et automatismes", motif: /\b(portails?|automatismes?|motorisations? de portails?|portes? de garage|visiophones?)\b/, styles: ["portail", "beton", "suisse"] },
  { pour: "les débarras", motif: /\b(debarras|vide-?maisons?|encombrants|bennes?)\b/, styles: ["benne", "carton", "chantier"] },
  { pour: "les terrassiers", motif: /\b(terrassement\w*|terrassiers?|mini-?pelles?|assainissement|viabilisation)\b/, styles: ["pelleteuse", "chantier", "beton"] },
  { pour: "les puisatiers", motif: /\b(puisatiers?|forages? d'eau|forages?|puits|recuperation d'eau de pluie|arrosage automatique)\b/, styles: ["puits", "arrosoir", "terroir"] },
  { pour: "les poseurs de clôtures", motif: /\b(clotures?|grillages?|palissades?|brise-?vues?|portillons?)\b/, styles: ["cloture", "haie", "jardin"] },
  { pour: "les pergolas", motif: /\b(pergolas?|carports?|voiles? d'ombrage|abris? de jardin)\b/, styles: ["pergola", "auvent", "jardin"] },
  { pour: "les gouttières", motif: /\b(gouttieres?|demoussage|nettoyages? de toitures?)\b/, styles: ["gouttiere", "tuile", "chantier"] },
  { pour: "les nuisibles", motif: /\b(deratis\w*|desinsectis\w*|nuisibles|frelons?|guepes|punaises? de lit)\b/, styles: ["piege", "enquete", "bleu-de-travail"] },
  // La collection Numérique (v810).
  { pour: "les télépilotes", motif: /\b(drones?|telepilot\w*|prises? de vues? aeriennes?|vues? aeriennes?)\b/, styles: ["drone", "relief", "montgolfiere"] },
  { pour: "l'impression 3D", motif: /\b(impressions? 3d|imprimantes? 3d|prototypag\w*|modelisation 3d)\b/, styles: ["filament", "pixel", "bauhaus"] },
  { pour: "la robotique pour enfants", motif: /\b(robotique|robots?|ateliers? de code|cours de code|programmation pour enfants|coding)\b/, styles: ["robot", "pixel", "toupie"] },
  { pour: "les installateurs de fibre", motif: /\b(fibres? optiques?|raccordements? fibre|cablages? reseaux?|courant faible)\b/, styles: ["fibre", "terminal", "bleu-de-travail"] },
  { pour: "les agences web", motif: /\b(agences? web|creations? de sites?|sites? internet|webdesign\w*|referencement)\b/, styles: ["curseur", "suisse", "terminal"] },
  { pour: "les vidéastes", motif: /\b(videast\w*|montages? videos?|films? d'entreprise|captations? videos?)\b/, styles: ["clap", "cinema", "pellicule"] },
  { pour: "les community managers", motif: /\b(community manag\w*|reseaux sociaux|createurs? de contenu|influenc\w*)\b/, styles: ["hashtag", "pop", "bulle"] },
  { pour: "les pompes à chaleur", motif: /\b(pompes? a chaleur|thermostats?|chaudieres?|chauffage thermodynamique)\b/, styles: ["thermostat", "bleu-de-travail", "chantier"] },
  // La collection Routes et façades (v808).
  { pour: "les poseurs de pare-brise", motif: /\b(pare-?brises?|vitrages? automobiles?|impacts? sur pare-brise)\b/, styles: ["parebrise", "garage", "route"] },
  { pour: "les camping-cars et vans", motif: /\b(camping-?cars?|vans? amenages?|fourgons? amenages?|vanlife)\b/, styles: ["campingcar", "bivouac", "route"] },
  { pour: "la location de remorques", motif: /\b(remorques?|location d'utilitaires?|utilitaires? de location|attelages?)\b/, styles: ["remorque", "colis", "chantier"] },
  { pour: "les stations-services", motif: /\b(stations?-services?|stations? service|carburants?|lavages? auto|gonflage)\b/, styles: ["pompe", "garage", "route"] },
  { pour: "les façadiers", motif: /\b(ravalement\w*|facadiers?|echafaudages?|enduits? de facade|nettoyages? de facades?)\b/, styles: ["echafaudage", "chantier", "beton"] },
  { pour: "les plaquistes", motif: /\b(plaquistes?|platri\w*|cloisons?|faux plafonds?|isolation interieure|amenagements? de combles)\b/, styles: ["niveau", "chantier", "bleu-de-travail"] },
  { pour: "les graveurs", motif: /\b(graveurs?|gravures? laser|tampons? encreurs?|tampons?|plaques? gravees?)\b/, styles: ["tampon", "sceau", "kraft"] },
  { pour: "les selliers", motif: /\b(selli\w*|sellerie\w*|garnisseurs?)\b/, styles: ["selle", "maroquin", "haras"] },
  // La collection Voisinage (v806).
  { pour: "les kiosques", motif: /\b(kiosques?|marchands? de journaux|maisons? de la presse|relais presse|journaux)\b/, styles: ["kiosque", "gazette", "presse"] },
  { pour: "les professeurs de piano", motif: /\b(cours de piano|professeurs? de piano|accordeurs?|magasins? de pianos?)\b/, styles: ["piano", "partition", "editorial"] },
  { pour: "les cours de chant", motif: /\b(cours de chant|coachs? vocaux?|coach vocal|studios? d'enregistrement|technique vocale)\b/, styles: ["micro", "karaoke", "jazz"] },
  { pour: "la garde d'enfants", motif: /\b(gardes? d'enfants|assistantes? maternelles?|nounous?|baby-?sitt\w*)\b/, styles: ["doudou", "berceau", "comptine"] },
  { pour: "l'aide à domicile", motif: /\b(auxiliaires? de vie|services? aux seniors|portage de repas|maintien a domicile)\b/, styles: ["pantoufle", "tendresse", "theiere"] },
  { pour: "le paintball", motif: /\b(paintball|airsoft)\b/, styles: ["eclaboussure", "chantier", "arcade"] },
  { pour: "les fermes pédagogiques", motif: /\b(chevrer\w*|chevres?|chevreaux?|fromages? de chevre)\b/, styles: ["chevre", "bassecour", "terroir"] },
  { pour: "les dépôts-ventes", motif: /\b(depots?-ventes?|depots? ventes?|vide-?dressings?|boutiques? solidaires?|trocs?)\b/, styles: ["portant", "degriffe", "kraft"] },
  // La collection Cérémonies (v804).
  { pour: "les alliances", motif: /\b(alliances?|bagues? de fiancailles|fiancailles)\b/, styles: ["alliance", "marbre", "monogramme"] },
  { pour: "les pièces montées", motif: /\b(pieces? montees?|wedding cakes?|gateaux? de mariage|croquembouches?)\b/, styles: ["piecemontee", "dragee", "regence"] },
  { pour: "les faire-part", motif: /\b(faire-part|calligraph\w*|cartons? d'invitation|papeteries? de fete)\b/, styles: ["fairepart", "calepin", "monogramme"] },
  { pour: "la location de costumes", motif: /\b(smokings?|location de costumes?|costumes? de ceremonie|tenues? de soiree)\b/, styles: ["smoking", "cravate", "palace"] },
  { pour: "les robes de mariée", motif: /\b(robes? de mariees?|boutiques? de mariees?|essayages? de mariee|voiles? de mariee)\b/, styles: ["voile", "dragee", "monogramme"] },
  { pour: "les photomatons", motif: /\b(photomatons?|bornes? photos?|photobooths?|selfie box)\b/, styles: ["photomaton", "instantane", "pellicule"] },
  { pour: "les DJ et l'animation", motif: /\b(dj|disc-?jockeys?|animations? de soirees?|sonorisation)\b/, styles: ["platine", "disco", "vinyle"] },
  { pour: "les salles de réception", motif: /\b(salles? de reception|salles? de mariage|domaines? pour evenements?|location de salles?)\b/, styles: ["chandelier", "palace", "monogramme"] },
  // La collection Dépannage (v802).
  { pour: "les réparateurs de téléphones", motif: /\b(smartphones?|reparations? d'ecrans?|ecrans? casses?|telephonie mobile|changements? de batterie)\b/, styles: ["coque", "bento", "suisse"] },
  { pour: "le dépannage informatique", motif: /\b(depannages? informatiques?|ordinateurs?|pc portables?|maintenance informatique|assistance informatique|reparations? de pc)\b/, styles: ["clavier", "terminal", "bento"] },
  { pour: "l'encre et le toner", motif: /\b(cartouches?|toners?|encres? d'imprimante|recharges? d'encre)\b/, styles: ["cartouche", "quadri", "riso"] },
  { pour: "les antennistes", motif: /\b(antennist\w*|antennes?|paraboles?|satellites?|reception tv|installateurs? tv)\b/, styles: ["antenne", "chantier", "bleu-de-travail"] },
  { pour: "les retouches express", motif: /\b(ourlets?|ajustements? de vetements|ateliers? de retouches?|retouches? en 24 ?h)\b/, styles: ["aiguille", "metre", "bobine"] },
  { pour: "les couteliers", motif: /\b(affut\w*|aiguis\w*|couteli\w*|coutellerie|remouleurs?)\b/, styles: ["lame", "enclume", "atelier"] },
  { pour: "les éclairagistes", motif: /\b(eclairagist\w*|domotique|ampoules?|eclairages? led|maisons? connectees?)\b/, styles: ["ampoule", "abatjour", "art-deco"] },
  { pour: "la robinetterie", motif: /\b(robinet\w*|sanitaires?|chauffe-eau|ballons? d'eau chaude|detartrage)\b/, styles: ["robinet", "carreau", "bleu-de-travail"] },
  // La collection Gourmets (v800).
  { pour: "les glaciers artisans", motif: /\b(glaces? artisanales?|cremes? glacees?|bars? a glaces?|sorbetier\w*)\b/, styles: ["boule", "sorbet", "dragee"] },
  { pour: "les maisons de macarons", motif: /\b(macarons?|macaronn\w*)\b/, styles: ["macaron", "dragee", "regence"] },
  { pour: "les rôtisseries", motif: /\b(rotisser\w*|poulets? rotis?|poulets? a la broche|cochons? de lait)\b/, styles: ["broche", "boucher", "bistrot"] },
  { pour: "les beignets", motif: /\b(donuts?|doughnuts?|beignets?|boules? de berlin)\b/, styles: ["beignet", "pop", "gaufre"] },
  { pour: "la confiserie foraine", motif: /\b(barbes? a papa|pop-?corn|pommes? d'amour|chichis?|confiseries? foraines?)\b/, styles: ["barbe", "forain", "gaufre"] },
  { pour: "les ostréiculteurs", motif: /\b(ostreicult\w*|cabanes? a huitres|degustations? d'huitres|conchylicult\w*|bars? a huitres|parcs? a huitres)\b/, styles: ["huitre", "maree", "mariniere"] },
  { pour: "les héliciculteurs", motif: /\b(escargot\w*|helicicult\w*)\b/, styles: ["escargot", "terroir", "bistrot"] },
  { pour: "le foie gras", motif: /\b(foie gras|magrets?|confits? de canard|elevages? de canards|palmipedes?|conserveries? du sud-ouest)\b/, styles: ["magret", "terroir", "grand-cru"] },
  // La collection Intérieurs (v798).
  { pour: "la literie", motif: /\b(literie|matelas|sommiers?|couettes?|oreillers?|conseils? sommeil)\b/, styles: ["oreiller", "berceau", "zen"] },
  { pour: "les luminaires", motif: /\b(luminaires?|eclairagist\w*|lampes?|abat-?jour\w*)\b/, styles: ["abatjour", "bougie", "galerie"] },
  { pour: "les cuisinistes", motif: /\b(cuisinist\w*|cuisines? (equipees?|sur mesure|amenagees?)|plans? de travail|electromenager)\b/, styles: ["credence", "suisse", "beton"] },
  { pour: "les magasins de meubles", motif: /\b(magasins? de meubles|ameublement|canapes?|salons? de jardin|mobilier (design|contemporain|de maison)|meubles? design)\b/, styles: ["canape", "fauteuil", "velours"] },
  { pour: "les rideaux et stores", motif: /\b(rideaux|voilages?|tringles?|stores? (interieurs?|bannes?|venitiens?|enrouleurs?))\b/, styles: ["voilage", "fauteuil", "velours"] },
  { pour: "le linge de maison", motif: /\b(linge de maison|linges? de lit|nappes?|plaids?|draps?|serviettes? de bain)\b/, styles: ["plaid", "indigo", "kraft"] },
  { pour: "les plantes d'intérieur", motif: /\b(plantes? d'interieur|plantes? vertes|jungle urbaine|monsteras?|cactus|succulentes?)\b/, styles: ["monstera", "botanique", "jardin"] },
  { pour: "les tapis", motif: /\b(tapis|marchands? de tapis|tisserand\w*|revetements? de sol)\b/, styles: ["frange", "kilim", "zellige"] },
  // La collection Tables du monde (v796).
  { pour: "les restaurants chinois", motif: /\b(restaurants? chinois|traiteurs? (chinois|asiatiques?)|cuisine chinoise|cantonais\w*|sichuan\w*|canard laque|nouvel an (chinois|lunaire)|wok)\b/, styles: ["lanterne", "zen", "sceau"] },
  { pour: "les restaurants vietnamiens", motif: /\b(vietnamien\w*|pho|bo ?buns?|banh ?mis?|nems?)\b/, styles: ["baguettes", "zen", "noren"] },
  { pour: "les restaurants coréens", motif: /\b(coreen\w*|bibimbap|kimchi|k-?food|tteokbokki)\b/, styles: ["dolsot", "zen", "pop"] },
  { pour: "les restaurants thaïs", motif: /\b(thai\w*|thailand\w*|pad ?thai|tom ?yum)\b/, styles: ["tuktuk", "curry", "zen"] },
  { pour: "les bars à sushis", motif: /\b(makis?|sashimis?|temakis?|chirashis?|california ?rolls?)\b/, styles: ["maki", "zen", "noren"] },
  { pour: "les restaurants libanais", motif: /\b(levant\w*|manakish|manaeesh|zaatar|traiteurs? libanais|patisseries? libanaises?|epiceries? libanaises?)\b/, styles: ["grenade", "zellige", "brochette"] },
  { pour: "les restaurants turcs", motif: /\b(turc|turque|turquie|anatoli\w*|pide|lahmacun|baklavas?|loukoums?)\b/, styles: ["kilim", "zellige", "brochette"] },
  { pour: "les restaurants brésiliens", motif: /\b(bresil\w*|brasil\w*|churrasc\w*|rodizio|feijoada|acai)\b/, styles: ["churrasco", "braise", "tropique"] },
  // La collection Guichets (v794).
  { pour: "les agences immobilières", motif: /\b(agences? immobilieres?|agences? immo|mandataires? immobiliers?|gestion locative|syndics?( de copropriete)?|transactions? immobilieres?|chasseurs? d'appartements?)\b/, styles: ["pancarte", "plan", "suisse"] },
  { pour: "les clés minute", motif: /\b(cle(f|s|fs)? minute|reproductions? de cle(f|s|fs)?|doubles? de cle(f|s|fs)?)\b/, styles: ["trousseau", "metre", "kraft"] },
  { pour: "les cordonniers", motif: /\b(cordonn\w*|talons? minute|ressemelage|cirages?)\b/, styles: ["talon", "metre", "maroquin"] },
  { pour: "les banques", motif: /\b(banques?|bancaires?|caisses? d'epargne|credit (agricole|mutuel|lyonnais)|gestion de patrimoine|conseillers? financiers?|courtiers? en credit|bureaux? de change)\b/, styles: ["coffre", "monogramme", "etude"] },
  { pour: "le lavage auto", motif: /\b(lavages? auto\w*|stations? de lavage|car ?wash|detailing|lustrage|lavage de voitures?)\b/, styles: ["mousse", "garage", "hublot"] },
  { pour: "l'intérim et le recrutement", motif: /\b(interim\w*|recrut\w*|agences? d'emploi|job ?datings?|missions? locales?|chasseurs? de tetes)\b/, styles: ["badge", "suisse", "editorial"] },
  { pour: "la formation professionnelle", motif: /\b(centres? de formation|formations? professionnelles?|organismes? de formation|bilans? de competences|cpf|seminaires?)\b/, styles: ["chevalet", "suisse", "calepin"] },
  { pour: "les généalogistes et détectives", motif: /\b(genealog\w*|detectives? prives?|enquetes? privees?|agences? de recherches?|heritiers?)\b/, styles: ["loupe", "enquete", "etude"] },
  // La collection Compagnons (v792).
  { pour: "le toilettage", motif: /\b(toilett\w*|toiletteurs?)\b/, styles: ["peigne", "patte", "bulle"] },
  { pour: "l'éducation canine", motif: /\b(educat\w* canins?|clubs? canins?|comportementalist\w*|agility|cours de chiots|dressage canin)\b/, styles: ["sifflet", "patte", "kraft"] },
  { pour: "les pensions pour animaux", motif: /\b(pensions? (canines?|felines?|pour animaux|pour chiens|pour chats)|gardes? d'animaux|pet-?sitt\w*|dog-?sitt\w*|promeneurs? de chiens)\b/, styles: ["niche", "patte", "kraft"] },
  { pour: "les maréchaux-ferrants", motif: /\b(marechal\w*|ferrants?|ferrures?|pareurs?|podologues? equins?)\b/, styles: ["fer", "haras", "enclume"] },
  { pour: "les oiseaux", motif: /\b(ornitholog\w*|oiselleri\w*|nichoirs?|lpo|graineteri\w*|oiseaux|faune sauvage)\b/, styles: ["nichoir", "jardin", "botanique"] },
  { pour: "les bars à chats", motif: /\b(bars? a chats|cafes? (a |des )?chats|chatteries?|cat ?cafes?|protection feline|refuges? pour chats)\b/, styles: ["pelote", "patte", "moka"] },
  { pour: "les nouveaux animaux de compagnie", motif: /\b(nac|terrari\w*|reptiles?|amphibiens?|serpents?|geckos?)\b/, styles: ["terrarium", "aquarium", "patte"] },
  { pour: "les animaleries", motif: /\b(animaleries?|croquettes?|accessoires pour animaux|epiceries? pour animaux|jardineries? animalieres?)\b/, styles: ["gamelle", "patte", "kraft"] },
  // La collection Clubs (v790).
  { pour: "les écoles de danse", motif: /\b(ecoles? de danse|studios? de danse|cours de danse|ballets?|danse classique|danse contemporaine|barre au sol|danseu\w*)\b/, styles: ["chausson", "regence", "aurore"] },
  { pour: "le tir à l'arc", motif: /\b(tir a l'arc|archers?|archerie|tir sportif|sarbacanes?|stands? de tir)\b/, styles: ["cible", "green", "tribune"] },
  { pour: "le basket", motif: /\b(basket-?ball|basket clubs?|clubs? de basket|ecoles? de basket|basket 3x3|3x3|playgrounds?|basket)\b/, styles: ["arceau", "tribune", "beton"] },
  { pour: "les clubs de rugby", motif: /\b(clubs? de rugby|ecoles? de rugby|rugby[ -]clubs?|rugby a (xiii|xv|toucher|sept|7)|rugby feminin)\b/, styles: ["ovale", "tribune", "varsity"] },
  { pour: "le ski", motif: /\b(ecoles? de ski|moniteurs? de ski|location de skis?|skis?|stations? de ski|sports d'hiver|snowboard\w*)\b/, styles: ["piste", "chalet", "boussole"] },
  { pour: "la plongée", motif: /\b(plongee sous-?marine|clubs? de plongee|centres? de plongee|baptemes? de plongee|plongeurs?|apnee|chasse sous-?marine|randonnee palmee)\b/, styles: ["palmes", "maree", "piscine"] },
  { pour: "la course à pied", motif: /\b(running|marathons?|semi-?marathons?|courses? a pied|athletisme|joggings?|courses? solidaires?)\b/, styles: ["dossard", "tonus", "tribune"] },
  { pour: "le volley", motif: /\b(volley\w*|beach-?volley|sandball)\b/, styles: ["filet", "plage", "tribune"] },
  // La collection Cabinets (v788).
  { pour: "l'ophtalmologie", motif: /\b(ophtalmo\w*|orthopti\w*|basse vision|examens? de (la )?vue|centres? de (la )?vision)\b/, styles: ["optotype", "pouls", "suisse"] },
  { pour: "la radiologie", motif: /\b(radiolog\w*|imageries? medicales?|echograph\w*|irm|mammograph\w*)\b/, styles: ["radio", "pouls", "suisse"] },
  { pour: "l'orthodontie", motif: /\b(orthodont\w*|aligneurs?|blanchiments? dentaires?|centres? dentaires?)\b/, styles: ["sourire", "pouls", "suisse"] },
  { pour: "l'acupuncture", motif: /\b(acupunct\w*|auriculo\w*|moxibustion|medecines? (traditionnelles? )?chinoises?)\b/, styles: ["meridien", "zen", "aurore"] },
  { pour: "la chiropraxie", motif: /\b(chiropra\w*|etiopath\w*|posturolog\w*|therapies? manuelles?)\b/, styles: ["vertebre", "pouls", "suisse"] },
  { pour: "la pédiatrie", motif: /\b(pediatr\w*|puericultric\w*|consultations? (des|du) (tout-petits|nourrissons?)|portage bebe|ateliers? portage)\b/, styles: ["hochet", "comptine", "ballons"] },
  { pour: "la psychomotricité", motif: /\b(psychomot\w*|ergotherap\w*|neuropsycholog\w*|graphomotricite)\b/, styles: ["cubes", "comptine", "pouls"] },
  { pour: "le transport sanitaire", motif: /\b(ambulanc\w*|vsl|transports? sanitaires?|transports? medica\w*|taxis? conventionnes?)\b/, styles: ["gyrophare", "route", "pouls"] },
  // La collection Gourmandises (v786).
  { pour: "les cupcakes", motif: /\b(cupcakes?|cake ?design\w*|layer ?cakes?|gateaux? d'anniversaire)\b/, styles: ["cupcake", "dragee", "ballons"] },
  { pour: "les cookies", motif: /\b(cookies?|biscuiteries?|biscuits? artisanaux)\b/, styles: ["cookie", "kraft", "brunch"] },
  { pour: "les nougats", motif: /\b(nougat\w*|calissons?|pains? d'epices?)\b/, styles: ["nougat", "dragee", "terroir"] },
  { pour: "les bagels", motif: /\b(bagels?|delis?|sandwicheries?)\b/, styles: ["bagel", "brunch", "metro"] },
  { pour: "les hot-dogs", motif: /\b(hot-?dogs?|hot dogs?)\b/, styles: ["hotdog", "diner", "snack"] },
  { pour: "le fish and chips", motif: /\b(fish ?(and|&|n) ?chips|baraques? a frites|cornets? de frites)/, styles: ["cornet", "maree", "snack"] },
  { pour: "les burritos", motif: /\b(burritos?|quesadillas?|tex-?mex|nachos)\b/, styles: ["burrito", "fiesta", "pop"] },
  { pour: "les bars à whisky", motif: /\b(whiske?y\w*|single ?malts?|bars? a whisky|spiritueux|bourbons?)\b/, styles: ["whisky", "cuivre", "palace"] },
  // La collection Confiance (v784).
  { pour: "les pompes funèbres", motif: /\b(pompes? funebres?|funerai\w*|obseques|marbreries? funeraires?|contrats? obseques)\b/, styles: ["hommage", "zen", "editorial"] },
  { pour: "les traducteurs", motif: /\b(traduct\w*|interpret(e|es|ariat)|traductions? assermentees?|sous-?titrage)\b/, styles: ["interprete", "suisse", "editorial"] },
  { pour: "les diagnostics immobiliers", motif: /\b(diagnosti\w*|dpe|audits? energetiques?|renovations? energetiques?)\b/, styles: ["diagnostic", "plan", "suisse"] },
  { pour: "les écoles de langues", motif: /\b(ecoles? de langues?|cours d'(anglais|espagnol|allemand|italien|chinois)|sejours? linguistiques?|centres? de langues?)\b/, styles: ["polyglotte", "cartable", "solari"] },
  { pour: "l'aide à domicile", motif: /\b(aides? a domicile|auxiliaires? de vie|residences? seniors?|maisons? de retraite|ehpad|portages? de repas|accueils? de jour)\b/, styles: ["theiere", "salon", "aurore"] },
  { pour: "les piscinistes", motif: /\b(piscinist\w*|constructions? de piscines?|entretiens? de piscines?|abris de piscine)\b/, styles: ["plongeoir", "piscine", "egee"] },
  { pour: "le photovoltaïque", motif: /\b(panneaux? solaires?|photovolta\w*|autoconsommation|energies? solaires?)\b/, styles: ["panneau", "borne", "soleil"] },
  { pour: "la climatisation", motif: /\b(climatis\w*|clims?|pompes? a chaleur|frigorist\w*)\b/, styles: ["helice", "suisse", "beton"] },
  // La collection Échappées (v782).
  { pour: "les saunas et hammams", motif: /\b(saunas?|hammams?|bains? nordiques?|spas? nordiques?|bains? a remous|jacuzzis?)\b/, styles: ["sauna", "zen", "aurore"] },
  { pour: "les baptêmes de l'air", motif: /\b(montgolfi\w*|baptemes? de l.air|ulm|parapent\w*|aeroclubs?|vols? en planeur)\b/, styles: ["montgolfiere", "relief", "solari"] },
  { pour: "l'escrime", motif: /\b(escrim\w*|fleurets?|salles? d'armes|maitres? d'armes)\b/, styles: ["fleuret", "suisse", "tribune"] },
  { pour: "les clubs d'échecs", motif: /\b(echecs|echiquiers?|clubs? d'echecs)\b/, styles: ["echiquier", "billard", "editorial"] },
  { pour: "les magiciens", motif: /\b(magici\w*|illusionnist\w*|mentalist\w*|spectacles? de magie|close-?up)\b/, styles: ["magie", "chapiteau", "minuit"] },
  { pour: "les parcs animaliers", motif: /\b(zoos?|parcs? animaliers?|parcs? zoologiques?|safaris?|reserves? africaines?)\b/, styles: ["girafe", "bassecour", "jardin"] },
  { pour: "les grottes et la spéléologie", motif: /\b(grottes?|gouffres?|speleo\w*|canyoning|via ferrata|cavernes?)\b/, styles: ["grotte", "relief", "beton"] },
  { pour: "la beauté du regard", motif: /\b(cils|extensions? de cils|rehaussements? de cils|sourcils|bars? a sourcils|maquill\w*|microblading)\b/, styles: ["regard", "salon", "chrome"] },
  // La collection Récolte (v780).
  { pour: "les vignerons", motif: /\b(vignerons?|vignobles?|domaines? viticoles?|viticult\w*|oenotouris\w*|vendanges?)\b/, styles: ["cep", "terroir", "palace"] },
  { pour: "les jardineries", motif: /\b(jardineries?|graineteries?|semences?|plants? potagers?|rempotages?)\b/, styles: ["arrosoir", "haie", "jardin"] },
  { pour: "les cueillettes", motif: /\b(cueillettes?|fraiseraies?|fruits? rouges|ventes? a la ferme)\b/, styles: ["fraise", "cagette", "primeur"] },
  { pour: "les huileries", motif: /\b(huileries?|moulins? a huile|huiles? d'olive|oleicult\w*)\b/, styles: ["olive", "egee", "terroir"] },
  { pour: "les champignons et la truffe", motif: /\b(champignon\w*|mycolog\w*|trufficult\w*|truffieres?|marches? aux truffes)\b/, styles: ["cepe", "relief", "terroir"] },
  { pour: "les confituriers", motif: /\b(confitur\w*|conserveries?|marmelades?)\b/, styles: ["confiture", "bocal", "vichy"] },
  { pour: "les meuneries", motif: /\b(meuneries?|minoteries?|meuniers?|farines?|moulins? a (vent|eau))\b/, styles: ["moulin", "fournil", "terroir"] },
  { pour: "les œufs fermiers", motif: /\b(oeufs?|poulaillers?|poules? pondeuses|elevages? de poules)\b|œufs?\b/, styles: ["oeuf", "bassecour", "terroir"] },
  // La collection Établi (v778).
  { pour: "les luthiers", motif: /\b(luthi\w*|lutheri\w*|guitares?|reparations? d'instruments?|instruments? de musique)\b/, styles: ["luth", "partition", "jazz"] },
  { pour: "les ébénistes", motif: /\b(ebenist\w*|marquet\w*|restaurat\w* de meubles?|meubles? sur mesure|tourneurs? sur bois)\b/, styles: ["rabot", "parquet", "atelier"] },
  { pour: "les tapissiers", motif: /\b(tapissi\w*|refection de (fauteuils?|sieges?|canapes?)|garnissage)\b/, styles: ["fauteuil", "regence", "velours"] },
  { pour: "les relieurs", motif: /\b(relieurs?|reliures?|restauration de livres|papeteries? d'art)\b/, styles: ["reliure", "editorial", "calepin"] },
  { pour: "les ferronniers", motif: /\b(ferronn\w*|forgerons?|coutel\w*|metalliers?|marechal?-ferrants?|stages? de forge)\b/, styles: ["enclume", "boulon", "beton"] },
  { pour: "les bougies artisanales", motif: /\b(bougies?|cierg\w*|fondants? parfumes?|parfums? d'interieur)\b/, styles: ["bougie", "miel", "salon"] },
  { pour: "les maroquiniers", motif: /\b(maroquin\w*|travail du cuir|articles? (de|en) cuir|sacs? en cuir|ateliers? du cuir)\b/, styles: ["maroquin", "monogramme", "velours"] },
  { pour: "les vanniers", motif: /\b(vanni\w*|vanneri\w*|osier|paniers? garnis|paniers? en osier)\b/, styles: ["panier", "terroir", "kraft"] },
  // La collection En route (v776).
  { pour: "les auberges de jeunesse", motif: /\b(auberges? de jeunesse|hostels?|dortoirs?)\b/, styles: ["couchette", "carte-postale", "bivouac"] },
  { pour: "les sorties en mer", motif: /\b(croisieres?|sorties? en mer|locations? de bateaux|permis (bateau|cotier)|bateaux?-ecoles?|ports? de plaisance|capitainerie|voiliers?)\b/, styles: ["bouee", "maree", "mariniere"] },
  { pour: "la location de voitures", motif: /\b(locations? de (voitures?|vehicules?|utilitaires?)|loueurs? de voitures|chauffeurs? prives?|transport de personnes|navettes? aeroport)\b/, styles: ["volant", "route", "paddock"] },
  { pour: "les trottinettes électriques", motif: /\b(trottinettes?|scooters? electriques?|gyropodes?|gyroroues?|mobilite (douce|electrique))\b/, styles: ["trottinette", "guidon", "pixel"] },
  { pour: "les points relais", motif: /\b(points? relais|relais colis|envois? de colis|consignes? a colis|colis)\b/, styles: ["colis", "carton", "kraft"] },
  { pour: "le flocage", motif: /\b(flocage|floqu\w*|marquage textile|textiles? personnalises?|t-?shirts? personnalises?)\b/, styles: ["maillot", "varsity", "tribune"] },
  { pour: "la recharge électrique", motif: /\b(bornes? de recharge|recharge electrique|vehicules? electriques?|voitures? electriques?|irve)\b/, styles: ["borne", "garage", "suisse"] },
  { pour: "les parkings", motif: /\b(parkings?|stationnements?|parcs? de stationnement|garages? souterrains?)\b/, styles: ["barriere", "metro", "plaque"] },
  // La collection Soins doux (v774).
  { pour: "les psychologues", motif: /\b(psycholog\w*|psychotherap\w*|psychanalys\w*|psychiatr\w*)\b/, styles: ["divan", "aurore", "zen"] },
  { pour: "l'hypnose", motif: /\b(hypno\w*)\b/, styles: ["spirale", "minuit", "aurore"] },
  { pour: "la réflexologie", motif: /\b(reflexolog\w*|shiatsu|massages? des pieds)\b/, styles: ["empreinte", "zen", "salon"] },
  { pour: "les diététiciennes", motif: /\b(dieteti\w*|nutritionnist\w*|reequilibrage alimentaire)\b/, styles: ["assiette", "jardin", "pouls"] },
  { pour: "les sages-femmes", motif: /\b(sages?-femmes?|preparation a la naissance|doulas?|allaitement|maternites?)\b/, styles: ["berceau", "comptine", "dragee"] },
  { pour: "les orthophonistes", motif: /\b(orthophon\w*|logoped\w*|begaiement)\b/, styles: ["bulle", "cartable", "onde"] },
  { pour: "l'art-thérapie", motif: /\b(art-?therap\w*|therapie par l'art|musicotherap\w*)\b/, styles: ["pastel", "aquarelle", "jardin"] },
  { pour: "la médiation familiale", motif: /\b(mediat\w* familia\w*|conseill\w* conjuga\w*|therapies? de couples?|therapeutes? familia\w*|coachs? parenta\w*)\b/, styles: ["galet", "zen", "aurore"] },
  // La collection Proximité (v771).
  { pour: "les ateliers de couture", motif: /\b(couturi\w*|ateliers? de couture|cours de couture|tricot\w*|crochet|laines? a tricoter|boutiques? de laine)\b/, styles: ["bobine", "metre", "calepin"] },
  { pour: "les encadreurs", motif: /\b(encadreurs?|encadrement|dorure|doreurs?)\b/, styles: ["moulure", "galerie", "editorial"] },
  { pour: "les entreprises de ménage", motif: /\b(nettoyage|menage|aides? menageres?|repassage|conciergeries?|entretien de (locaux|bureaux))\b/, styles: ["eponge", "hublot", "suisse"] },
  { pour: "les magasins de jouets", motif: /\b(jouets?|jouetteries?|jeux d'eveil|peluches?|puericulture)\b/, styles: ["toupie", "ballons", "comptine"] },
  { pour: "les audioprothésistes", motif: /\b(audioprothes\w*|audition|auditifs?|appareils? auditifs?|acoustici\w*)\b/, styles: ["onde", "pouls", "suisse"] },
  { pour: "le soutien scolaire", motif: /\b(soutien scolaire|cours particuliers|aide aux devoirs|accompagnement scolaire|tutorat|stages? de revisions?)\b/, styles: ["cartable", "calepin", "editorial"] },
  { pour: "les assurances", motif: /\b(assuranc\w*|assureurs?|courtiers?|mutuelles?|prevoyance)\b/, styles: ["parapluie", "suisse", "editorial"] },
  { pour: "les horlogers", motif: /\b(horlog\w*|reparation de montres|montres? et bijoux|pendules?)\b/, styles: ["cadran", "marbre", "monogramme"] },
  // La collection Maison (v769).
  { pour: "les couvreurs", motif: /\b(couvreurs?|toitures?|charpent\w*|zingu\w*|ardoisiers?)\b/, styles: ["tuile", "chantier", "terroir"] },
  { pour: "les vitriers", motif: /\b(vitriers?|vitrerie|miroitiers?|miroiterie|double vitrage|verandas?|verrieres?|fenetres? (pvc|alu\w*|sur mesure)|menuiseries? alu\w*|volets? roulants?)\b/, styles: ["vitre", "suisse", "beton"] },
  { pour: "les parqueteurs", motif: /\b(parquets?|parqueteurs?|ponceurs?|poncage|revetements? de sols?|poseurs? de sols?)\b/, styles: ["parquet", "metre", "kraft"] },
  { pour: "les carreleurs", motif: /\b(carreleurs?|carrelages?|faienc\w*|mosaist\w*|salles? de bains?)\b/, styles: ["carreau", "zellige", "suisse"] },
  { pour: "les paysagistes", motif: /\b(paysagist\w*|jardiniers?|elag\w*|espaces? verts|entretien de jardins?|taille de haies?)\b/, styles: ["haie", "jardin", "terroir"] },
  { pour: "les déménageurs", motif: /\b(demenag\w*|garde-?meubles?|self-?stockage|monte-?meubles?)\b/, styles: ["carton", "route", "kraft"] },
  { pour: "les ramoneurs", motif: /\b(ramon\w*|poeles? a (bois|granules?)|poeliers?|granules? de bois|fumist\w*|cheminees?)\b/, styles: ["cheminee", "braise", "chalet"] },
  { pour: "les quincailleries", motif: /\b(quincaill\w*|droguer\w*|visserie|outillages?|magasins? de bricolage)\b/, styles: ["boulon", "bleu-de-travail", "chantier"] },
  // La collection Sorties (v766).
  { pour: "les cirques", motif: /\b(cirques?|chapiteaux?|jongl\w*|acrobat\w*|clowns?|arts? du cirque)\b/, styles: ["chapiteau", "forain", "carnaval"] },
  { pour: "les aquariums", motif: /\b(aquariums?|aquariophil\w*|oceanari\w*|centres? de la mer)\b/, styles: ["aquarium", "maree", "swell"] },
  { pour: "les salles d'escalade", motif: /\b(escalade|salles? de blocs?|grimpe|grimpeurs?|via ferrata)\b/, styles: ["prises", "beton", "contraste"] },
  { pour: "les parcs de trampolines", motif: /\b(trampolines?|jump ?parks?|parcs? de jeux|aires? de jeux|structures? gonflables?)\b/, styles: ["trampoline", "ballons", "pop"] },
  { pour: "l'accrobranche", motif: /\b(accrobranch\w*|tyroliennes?|parcs? aventure|parcours aventure|ponts? de singe)\b/, styles: ["canopee", "bivouac", "relief"] },
  { pour: "les fermes pédagogiques", motif: /\b(fermes? pedagogiques?|mini-?fermes?|basses?-cours?|chevr\w*|poulaillers?)\b/, styles: ["bassecour", "terroir", "cagette"] },
  { pour: "le canoë-kayak", motif: /\b(cano[eë]s?|kayaks?|canoe-kayak|rafting|barques?|descentes? de riviere)\b/, styles: ["pagaie", "flotteur", "maree"] },
  { pour: "les jeux de société", motif: /\b(jeux de societe|ludoth\w*|jeux de plateau|board ?games?|jeux? de role)\b/, styles: ["des", "arcade", "memphis"] },
  // La collection Régions (v764).
  { pour: "les tables provençales", motif: /\b(provenc\w*|lavandes?|bastides?|mas provencal|luberon)\b/, styles: ["lavande", "riviera", "soleil"] },
  { pour: "les tables alsaciennes", motif: /\b(alsac\w*|winstubs?|tartes? flambees?|flammekueche|choucroutes?|kougelhopf|bretzels?)\b/, styles: ["colombage", "baviere", "chalet"] },
  { pour: "les tables normandes", motif: /\b(normand\w*|normandie|vergers?|pommiers?|pays d.auge|calvados)\b/, styles: ["pommier", "terroir", "cagette"] },
  { pour: "les tables auvergnates", motif: /\b(auvergn\w*|aveyron\w*|burons?|truffade|aligot|puys?|massif central|cantal)\b/, styles: ["volcan", "chalet", "terroir"] },
  { pour: "les tables corses", motif: /\b(corses?|corsica|ajaccio|bastia|figatellu|fiadone)\b/, styles: ["maquis", "egee", "terroir"] },
  { pour: "la Camargue", motif: /\b(camargu\w*|manades?|gardians?|flamants?|salins?|saintes-maries)\b/, styles: ["camargue", "soleil", "riviera"] },
  { pour: "les tables du Nord", motif: /\b(estaminets?|ch.tis?|flandres?|flamand\w*|braderies?|carbonades?|welsh|lillois\w*|beffrois?)\b/, styles: ["beffroi", "bistrot", "ardoise"] },
  { pour: "les tables marseillaises", motif: /\b(marseill\w*|calanques?|cabanons?|bouillabaisses?|vieux-port|massilia)\b/, styles: ["calanque", "riviera", "maree"] },
  // La collection Comptoir de bar (v762).
  { pour: "la mixologie", motif: /\b(mixolog\w*|shakers?|bartenders?|barmans?|barmaids?)\b/, styles: ["shaker", "palace", "minuit"] },
  { pour: "les bars panoramiques", motif: /\b(skybars?|sky ?bars?|toits?-terrasses?|bars? panoramiques?|terrasses? panoramiques?)\b/, styles: ["skyline", "minuit", "soleil"] },
  { pour: "les bars à bières", motif: /\b(bars? a bieres?|sous-bocks?|tireuses?|houblons?|biereries?)\b/, styles: ["sousbock", "cuivre", "pub"] },
  { pour: "les bars-tabacs et cafés PMU", motif: /\b(bar-?tabacs?|bars? tabacs?|cafe-?tabacs?|tabac|pmu|zinc|cafes? du commerce|turf)\b/, styles: ["zinc", "ardoise", "bistrot"] },
  { pour: "les bars à planches et afterworks", motif: /\b(planches? (?:a partager|aperitives?|apero)|bars? a planches|afterworks?|aperos?)\b/, styles: ["planche", "bistrot", "terroir"] },
  { pour: "la pétanque", motif: /\b(petanque|boulodromes?|boules lyonnaises|cochonnets?|doublettes?|triplettes?)\b/, styles: ["petanque", "guinguette", "tricolore"] },
  { pour: "le baby-foot", motif: /\b(baby-?foot|babyfoot|foosball)\b/, styles: ["babyfoot", "tribune", "arcade"] },
  { pour: "les bars à jus", motif: /\b(bars? a jus|jus (?:frais|presses?|de fruits)|smoothies?|extracteurs?|vitamin\w*)\b/, styles: ["presse", "sorbet", "tropique"] },
  // La collection Comptoirs (v760).
  { pour: "les nouilles et bouillons", motif: /\b(nouilles?|soba|bouillons?|soupes? du (?:jour|midi))\b/, styles: ["bouillon", "noren", "zen"] },
  { pour: "les bars à poke et bowls", motif: /\b(pokes?|poke ?bowls?|buddha ?bowls?|bowls?|bars? a salades?|salad ?bars?)\b/, styles: ["poke", "jardin", "suisse"] },
  { pour: "les pizzas au feu de bois", motif: /\b(four a bois|feu de bois|napolitaines?|napoli\w*|camions? pizza)\b/, styles: ["four", "trattoria", "braise"] },
  { pour: "les grills orientaux et mezze", motif: /\b(brochett\w*|yakitori|chawarma|shawarma|mezzes?|mezes?|falafels?|houmous)\b/, styles: ["brochette", "egee", "braise"] },
  { pour: "les cantines et selfs", motif: /\b(cantines? scolaires?|selfs?|restauration (?:collective|scolaire)|restaurants? (?:scolaires?|d.entreprise|inter-?entreprises?|universitaires?)|plateaux?-repas)\b/, styles: ["plateau", "rentree", "calepin"] },
  { pour: "les thés et tisanes", motif: /\b(tisaner\w*|tisanes?|infusions?|maisons? de the|thes? en vrac|matcha|bars? a the)\b/, styles: ["infusion", "jardin", "zen"] },
  { pour: "le vrac et le zéro déchet", motif: /\b(vrac|zero dechet|bocal|bocaux|conserver\w*|biocoop)\b/, styles: ["bocal", "kraft", "cagette"] },
  { pour: "les gaufres et goûters", motif: /\b(gaufr\w*|churros|bubble ?waffles?|gouters?)\b/, styles: ["gaufre", "pop", "forain"] },
  // La collection Métiers (v756).
  { pour: "les apiculteurs", motif: /\b(apicult\w*|miell\w*|miels?|ruchers?|pains? d.epices)\b/, styles: ["miel", "terroir", "fournil"] },
  { pour: "les artisans dépanneurs", motif: /\b(plomb\w*|electricien\w*|electricite generale|serrur\w*|chauffagist\w*|multiservices?|artisans? du batiment)\b/, styles: ["bleu-de-travail", "chantier", "garage"] },
  { pour: "les bibliothèques", motif: /\b(biblioth\w*|mediath\w*|cafes?-lectures?|clubs? de lecture)\b/, styles: ["rayonnage", "editorial", "calepin"] },
  { pour: "la pêche", motif: /\b(pecheurs?|clubs? de peche|magasins? de peche|peche a la ligne|carpistes?|etangs? de peche|aappma)\b/, styles: ["flotteur", "guinguette", "mariniere"] },
  { pour: "les imprimeurs et graphistes", motif: /\b(imprimer\w*|imprimeurs?|reprographie|serigraph\w*|graphistes?|agences? de communication)\b/, styles: ["quadri", "riso", "bauhaus"] },
  { pour: "les cabinets de soins", motif: /\b(kines?|kinesitherap\w*|osteopath\w*|dentist\w*|cabinets? (?:medicaux|medical|dentaires?|infirmiers?)|infirmi\w*|medecins?|maisons? de sante|podolog\w*)\b/, styles: ["pouls", "officine", "suisse"] },
  { pour: "les céramistes", motif: /\b(ceramiq\w*|ceramist\w*|poteries?|potiers?|modelage|tour de potier)\b/, styles: ["argile", "terrazzo", "kraft"] },
  { pour: "le qi gong et les retraites", motif: /\b(qi ?gong|tai[ -]?chi|yoga nidra|retraites? de yoga|ashtanga|vinyasa|respiration)\b/, styles: ["souffle", "zen", "aurore"] },
  // La collection Services (v754).
  { pour: "les crèches et l'éveil", motif: /\b(creches?|micro-creches?|assistantes? maternelles?|haltes?-garderies?|eveil musical|bebes?)\b/, styles: ["comptine", "ballons", "sorbet"] },
  { pour: "l'équitation", motif: /\b(equitation|equestres?|poney-?clubs?|poneys?|haras|hippiques?|selleries?|cavaliers?)\b/, styles: ["haras", "chalet", "terroir"] },
  { pour: "le surf et la glisse nautique", motif: /\b(surf\w*|paddle|kitesurf|bodyboard|wakeboard)\b/, styles: ["swell", "plage", "soleil"] },
  { pour: "les marchés couverts et producteurs", motif: /\b(marches? couverts?|marches? de producteurs|amaps?|halles? gourmandes?|producteurs locaux)\b/, styles: ["auvent", "primeur", "cagette"] },
  { pour: "la boxe et les arts martiaux", motif: /\b(boxe|boxing|mma|arts martiaux|dojos?|judo|karate|taekwondo|kick-?boxing|jiu-?jitsu)\b/, styles: ["ring", "tonus", "beton"] },
  { pour: "les notaires et avocats", motif: /\b(notaires?|notariales?|avocats?|experts?-comptables?|huissiers?|commissaires? de justice|juridiques?)\b/, styles: ["etude", "monogramme", "sceau"] },
  { pour: "les jeux vidéo et l'e-sport", motif: /\b(jeux video|retrogaming|consoles?|manettes?|gamers?)\b/, styles: ["pixel", "arcade", "glitch"] },
  { pour: "les patinoires", motif: /\b(patinoires?|hockey|patinage|patins? a glace)\b/, styles: ["patinoire", "chalet", "noel"] },
  // La collection Quartier (v752).
  { pour: "les pharmacies", motif: /\b(pharmacies?|parapharmac\w*|officines?|pharmaciens?)\b/, styles: ["officine", "apothicaire", "jardin"] },
  { pour: "les garages et l'automobile", motif: /\b(garages?|garagistes?|carrosser\w*|controle technique|centres? auto|pneus?|depann\w*|mecaniciens?)\b/, styles: ["garage", "chantier", "paddock"] },
  { pour: "les laveries et pressings", motif: /\b(laveries?|lavomatic|pressings?|blanchisser\w*|lavage a sec)\b/, styles: ["hublot", "sorbet", "calepin"] },
  { pour: "les auto-écoles", motif: /\b(auto-?ecoles?|moto-?ecoles?|permis de conduire|code de la route|taxis?|vtc)\b/, styles: ["route", "metro", "plaque"] },
  { pour: "les vétérinaires et animaleries", motif: /\b(veterinair\w*|toilett\w*|animaler\w*|canins?|felins?|pensions? pour animaux)\b/, styles: ["patte", "kraft", "jardin"] },
  { pour: "les théâtres", motif: /\b(theatres?|cafe-theatre|improvisation|impro|compagnies? de theatre|comedie)\b/, styles: ["rideau", "billet", "velours"] },
  { pour: "les campings", motif: /\b(campings?|glampings?|bases? de loisirs?|colonies? de vacances|mobil-?homes?)\b/, styles: ["bivouac", "relief", "chalet"] },
  { pour: "les vélos", motif: /\b(velos?|cycl\w*|bicyclettes?|vtt|biclou)\b/, styles: ["guidon", "varsity", "retro"] },
  // La collection Fabrique (v719).
  { pour: "la voile et les chasses au trésor", motif: /\b(ecoles? de voile|clubs? nautiques?|capitaineri\w*|chasses? au tresor)\b/, styles: ["boussole", "maree", "breizh"] },
  { pour: "les peintres en bâtiment", motif: /\b(peintres? en batiment|peintures? et decoration|magasins? de peinture|architectes? d.interieur|decorat\w*)\b/, styles: ["echantillon", "bauhaus", "suisse"] },
  { pour: "les bars à fléchettes", motif: /\b(flechettes?|darts|lancer de haches?|tir a l.arc)\b/, styles: ["flechettes", "billard", "pub"] },
  { pour: "les retoucheries et la menuiserie", motif: /\b(retouch\w*|menuisi\w*|bricolage|tailleurs?|cordonni\w*)\b/, styles: ["metre", "kraft", "atelier"] },
  { pour: "les bars étudiants", motif: /\b(etudiants?|bde|campus|universit\w*|college)\b/, styles: ["varsity", "tribune", "pop"] },
  { pour: "le bâtiment", motif: /\b(chantiers?|btp|macon\w*|gros oeuvre|travaux publics|renovation)\b/, styles: ["chantier", "beton", "suisse"] },
  { pour: "le patchwork et les tissus", motif: /\b(patchwork|quilt\w*|courtepointes?|boutiques? de tissus)\b/, styles: ["patchwork", "indigo", "kraft"] },
  { pour: "les salons de thé raffinés", motif: /\b(regence|tapissi\w*|antiquai\w*|hotels? particuliers?|the de l.apres-midi)\b/, styles: ["regence", "salon", "palace"] },
  // La collection Terrains (v750).
  { pour: "les circuits et le karting", motif: /\b(karting|circuits?|paddock|sports? mecaniques?|grand prix|motos?|motards?)\b/, styles: ["paddock", "metro", "tribune"] },
  { pour: "les architectes et l'immobilier neuf", motif: /\b(architect\w*|bureaux? d.etudes|geometres?|urbanis\w*|maisons? temoins?)\b/, styles: ["plan", "suisse", "beton"] },
  { pour: "les supérettes et tabacs-presse", motif: /\b(superettes?|tabacs?|presse|bureaux? de tabac|commerces? de proximite|depannage)\b/, styles: ["recu", "kraft", "neobrut"] },
  { pour: "les grills et barbecues", motif: /\b(barbecues?|bbq|grill|grills|smokehouse|braseros?|steakhouse|braises?)\b/, styles: ["braise", "boucher", "bistrot"] },
  { pour: "le golf", motif: /\b(golfs?|practices?|mini-golf|putting|club-house)\b/, styles: ["green", "laureat", "palace"] },
  { pour: "le tennis et le padel", motif: /\b(tennis|padel|squash|badminton|terre battue)\b/, styles: ["terre-battue", "tonus", "tribune"] },
  { pour: "les casinos et soirées poker", motif: /\b(casinos?|poker|black.?jack|roulette|belote|tables? de jeu)\b/, styles: ["casino", "billard", "velours"] },
  { pour: "les piscines et la natation", motif: /\b(piscines?|natation|aquagym|aquatiques?|nageurs?|plongee)\b/, styles: ["piscine", "egee", "plage"] },
  // La collection Escales (v717) : en tête, des motifs étroits — « agence » ou « gare » seuls restent aux voisins.
  { pour: "les bons et idées cadeaux", motif: /\b(bons? cadeaux?|cartes? cadeaux?|idees? cadeaux?|paquets? cadeaux?)\b/, styles: ["bon", "dragee", "kraft"] },
  { pour: "les agences de voyages", motif: /\b(agences? de voyages?|voyagistes?|tour-?operat\w*|auberges? de jeunesse)\b/, styles: ["solari", "carte-postale", "metro"] },
  { pour: "les savonneries et tisaneries", motif: /\b(apothicair\w*|savonneri\w*|savons? a froid|drogueri\w*|tisaneri\w*)\b/, styles: ["apothicaire", "kraft", "botanique"] },
  { pour: "la voyance et l'astrologie", motif: /\b(tarots?|voyan\w*|astrolog\w*|esoteri\w*|cartomanc\w*)\b/, styles: ["tarot", "constellation", "minuit"] },
  { pour: "les écoles de musique", motif: /\b(ecoles? de musique|conservatoires?|chorales?|luthi\w*|solfege|recitals?)\b/, styles: ["partition", "jazz", "editorial"] },
  { pour: "les anniversaires et fêtes d'enfants", motif: /\b(anniversaires?|fetes? d.enfants|ballons|cotillons)\b/, styles: ["ballons", "fiesta", "pop"] },
  { pour: "les cantines japonaises", motif: /\b(udon|onigiri|donburi|cantines? japonaises?|noren)\b/, styles: ["noren", "zen", "sceau"] },
  { pour: "les podcasts et soirées électro", motif: /\b(podcasts?|studios? d.enregistrement|radios? associatives?|beatmak\w*|electro)\b/, styles: ["egaliseur", "halo", "neon"] },
  // La collection Signature (v698) : des métiers précis, qu'aucun secteur plus large ne lisait.
  { pour: "les galas et grandes réceptions", motif: /\b(gala|grand hotel|receptions?|mariages?|traiteur de prestige)\b/, styles: ["monogramme", "palace", "galerie"] },
  { pour: "les galeries et lieux d'exposition", motif: /\b(galerie|expositions?|musee|vernissages?|design)\b/, styles: ["bauhaus", "ligne-claire", "galerie"] },
  { pour: "les festivals et fanzines", motif: /\b(festivals?|fanzines?|risograph\w*|serigraph\w*)\b/, styles: ["riso", "affiche", "billet"] },
  { pour: "les tables romantiques", motif: /\b(romanti\w*|amoureux|tete a tete)\b/, styles: ["velours", "billetdoux", "minuit"] },
  { pour: "les skateshops et lieux bruts", motif: /\b(skate\w*|streetwear|entrepot|warehouse|hangar)\b/, styles: ["beton", "metro", "affiche"] },
  { pour: "le bien-être", motif: /\b(meditation|bien[ -]etre|sophrolog\w*|naturopath\w*|reiki)\b/, styles: ["aurore", "zen", "salon"] },
  { pour: "les gelaterias et bars italiens", motif: /\b(gelat\w*|cicchetti|aperitivo|espresso bar|terrazzo)\b/, styles: ["terrazzo", "trattoria", "riviera"] },
  { pour: "les agences et créateurs", motif: /\b(agence|createurs?|showroom|studio graphique)\b/, styles: ["ligne-claire", "suisse", "editorial"] },
  // La collection Avant-garde (v700).
  { pour: "les salles de bal et les années folles", motif: /\b(art deco|annees folles|salle de bal|charleston|gatsby)\b/, styles: ["art-deco", "monogramme", "palace"] },
  { pour: "les tables japonaises", motif: /\b(ramen|izakaya|calligraph\w*|estampes?|maison de the)\b/, styles: ["sceau", "zen", "editorial"] },
  { pour: "les ongleries et les nuits chromées", motif: /\b(nail\w*|onglerie|ongles|y2k|chrome)\b/, styles: ["chrome", "bubble", "pop"] },
  { pour: "les tables végétales et les serres", motif: /\b(botaniq\w*|serre|verriere|vegetal\w*)\b/, styles: ["botanique", "jardin", "petale"] },
  { pour: "les ateliers et torréfacteurs", motif: /\b(levain|torrefact\w*|linogravure|vrac|meunerie)\b/, styles: ["lino", "kraft", "fournil"] },
  { pour: "les nuits étoilées", motif: /\b(observatoire|planetarium|etoiles?|constellations?|nuit d.ete)\b/, styles: ["constellation", "minuit", "velours"] },
  { pour: "les goûters et confiseries", motif: /\b(sorbets?|gouters?|confiseri\w*|bonbons?)\b/, styles: ["sorbet", "dragee", "bubble"] },
  { pour: "les lieux engagés", motif: /\b(associations?|militant\w*|citoyen\w*|librairie engagee|manifeste)\b/, styles: ["manifeste", "affiche", "tribune"] },
  // La collection Éditions (v703).
  { pour: "les maisons d'hôtes et le voyage", motif: /\b(maisons? d.hotes|chambres? d.hotes|office de tourisme|gites?|carte postale|voyageurs?)\b/, styles: ["carte-postale", "riviera", "breizh"] },
  { pour: "les soirées années 80 et les jeux", motif: /\b(annees 80|memphis|flipper|ludotheque|jeux de societe)\b/, styles: ["memphis", "arcade", "pop"] },
  { pour: "les bijouteries et maisons fines", motif: /\b(bijout\w*|joaill\w*|marbre|haute coiffure|parfumerie)\b/, styles: ["marbre", "monogramme", "palace"] },
  { pour: "les tables portugaises et la faïence", motif: /\b(faience|azulejos?|portugais\w*|pastel de nata|sardin\w*)\b/, styles: ["faience", "maree", "zellige"] },
  { pour: "les lieux médiévaux et les abbayes", motif: /\b(vitra(il|ux)|abbaye|medieva\w*|gothique|monastere|chapelle)\b/, styles: ["vitrail", "grand-cru", "jazz"] },
  { pour: "les papeteries et ateliers de pliage", motif: /\b(origami|papeteri\w*|pliage|gyozas?|dim sum)\b/, styles: ["origami", "zen", "sceau"] },
  { pour: "les food trucks et salles d'escalade", motif: /\b(food ?trucks?|escalade|start-?ups?|salle de bloc)\b/, styles: ["contraste", "snack", "beton"] },
  { pour: "les soirées gaming", motif: /\b(gaming|e-?sport\w*|lumiere noire|laser ?game|realite virtuelle)\b/, styles: ["halo", "arcade", "neon"] },
  // La collection Ateliers (v707).
  { pour: "les loisirs créatifs", motif: /\b(scrapbooking|loisirs creatifs|mercerie|travaux manuels)\b/, styles: ["scrapbook", "calepin", "sorbet"] },
  { pour: "les concept stores et les graphistes", motif: /\b(concept ?stores?|graphistes?|studios? de creation|design store|sneakers?)\b/, styles: ["neobrut", "contraste", "beton"] },
  { pour: "les bouquinistes et les brocantes", motif: /\b(bouquinist\w*|brocantes?|vide-greniers?|antiquair\w*|plaque emaillee)\b/, styles: ["plaque", "gazette", "kraft"] },
  { pour: "les palmarès et remises de prix", motif: /\b(laureats?|remises? des prix|meilleur ouvrier|medaill\w*|palmares)\b/, styles: ["laureat", "monogramme", "palace"] },
  { pour: "les photographes", motif: /\b(photograph\w*|photomaton|polaroids?|studio photo)\b/, styles: ["instantane", "galerie", "editorial"] },
  { pour: "les nuits techno", motif: /\b(techno|cyber\w*|glitch|hackerspace|raves?)\b/, styles: ["glitch", "halo", "neon"] },
  { pour: "les bentos et la réparation", motif: /\b(bentos?|opticien\w*|high-?tech|informatique|reparation de telephones?)\b/, styles: ["bento", "suisse", "beton"] },
  { pour: "la randonnée", motif: /\b(randonn\w*|trails?|plein air|bivouac|sentiers?)\b/, styles: ["relief", "chalet", "jardin"] },
  // La collection Nuancier (v709).
  { pour: "les soins et cosmétiques", motif: /\b(cosmetiqu\w*|soins du visage|clinique esthetique|medecine esthetique|skin ?care)\b/, styles: ["verre", "aurore", "petale"] },
  { pour: "les soirées enquête", motif: /\b(murder ?party|escape ?games?|enquetes?|polar|cluedo)\b/, styles: ["enquete", "minuit", "affiche"] },
  { pour: "les courts métrages et l'argentique", motif: /\b(courts? metrages?|argentique|super ?8|pellicule|laboratoire photo)\b/, styles: ["pellicule", "cinema", "galerie"] },
  { pour: "les mixtapes et le roller", motif: /\b(mixtapes?|cassettes?|roller ?disco|roller ?dance|radio locale)\b/, styles: ["cassette", "disco", "vinyle"] },
  { pour: "les hackathons et écoles de code", motif: /\b(hackathons?|ecoles? de code|codeurs?|developpeurs?|lan ?party)\b/, styles: ["terminal", "arcade", "halo"] },
  { pour: "les ateliers de peinture", motif: /\b(aquarelles?|ateliers? d.art|cours de dessin|peintres?|beaux-arts)\b/, styles: ["aquarelle", "galerie", "petale"] },
  { pour: "les pique-niques et fermes-auberges", motif: /\b(pique-?niques?|bouchons? lyonnais|fermes?-auberges?|confitur\w*|vichy)\b/, styles: ["vichy", "terroir", "guinguette"] },
  { pour: "les créateurs textiles", motif: /\b(sashiko|indigo|broderi\w*|textiles?|couturi\w*)\b/, styles: ["indigo", "zen", "kraft"] },
  { pour: "les cinémas et salles de spectacle", motif: /\b(cinema|cine[ -]?club|cabaret|projection|comedy club)\b/, styles: ["cinema", "billet", "neon"] },
  { pour: "les poissonneries", motif: /\b(poissonn\w*|ecaill\w*|maree|crustaces?|coquillages?)\b/, styles: ["maree", "mariniere", "riviera"] },
  { pour: "les boucheries et rôtisseries", motif: /\b(boucher\w*|charcut\w*|rotisser\w*|viandes?|grillades?)\b/, styles: ["boucher", "bistrot", "terroir"] },
  { pour: "les chocolatiers", motif: /\b(chocolat\w*|cacao|pralin\w*)\b/, styles: ["cacao", "dragee", "palace"] },
  { pour: "les primeurs et maraîchers", motif: /\b(primeurs?|maraicher\w*|fruits et legumes|amap|producteurs?)\b/, styles: ["cagette", "kraft", "terroir"] },
  { pour: "les fleuristes", motif: /\b(fleuris\w*|fleurs?|bouquets?|pepinier\w*)\b/, styles: ["petale", "jardin", "dragee"] },
  { pour: "les fromagers", motif: /\b(fromag\w*|cremer\w*|affineurs?)\b/, styles: ["fromager", "terroir", "kraft"] },
  { pour: "les salles de billard", motif: /\b(billards?|pool|snooker|flechettes?)\b/, styles: ["billard", "pub", "cuivre"] },
  { pour: "les bowlings", motif: /\b(bowlings?|quilles|laser ?game)\b/, styles: ["bowling", "retro", "arcade"] },
  { pour: "les karaokés", motif: /\b(karaokes?|micro ouvert|scene ouverte)\b/, styles: ["karaoke", "neon", "billet"] },
  { pour: "les salles de sport", motif: /\b(fitness|musculation|crossfit|yoga|pilates|salle de sport|gym\w*|coach\w*)\b/, styles: ["tonus", "suisse", "affiche"] },
  { pour: "les soirées quiz", motif: /\b(quiz|quizz|blind ?tests?|culture generale)\b/, styles: ["quiz", "billet", "affiche"] },
  { pour: "les brunchs", motif: /\b(brunchs?|petits?[ -]dejeuners?|breakfast)\b/, styles: ["brunch", "pop", "retro"] },
  { pour: "les diners et tables américaines", motif: /\b(diner|american\w*|americain\w*|milkshakes?|hot ?dogs?|pancakes?)\b/, styles: ["diner", "snack", "pop"] },
  { pour: "les tables indiennes", motif: /\b(indien\w*|curry|tandoori|naans?|pakistanais\w*|sri ?lankais\w*|masala|thali)\b/, styles: ["curry", "zellige", "soleil"] },
  { pour: "les tavernes grecques", motif: /\b(grec|grecque|gyros|souvlaki|taverna|ouzo)\b/, styles: ["egee", "riviera", "mariniere"] },
  { pour: "les tables basques et du Sud-Ouest", motif: /\b(basque|pintxos|bayonne|sud[ -]ouest|landais\w*|gascon\w*)\b/, styles: ["basque", "terroir", "fiesta"] },
  { pour: "les bubble teas et bars à desserts", motif: /\b(bubble ?tea|bubble|boba|mochis?|tapioca|smoothies?|milk ?tea)\b/, styles: ["bubble", "dragee", "pop"] },
  { pour: "les tables africaines", motif: /\b(africain\w*|senegalais\w*|ivoirien\w*|camerounais\w*|maquis|yassa|mafe|ethiopien\w*|afro\w*)\b/, styles: ["wax", "soleil", "tropique"] },
  { pour: "les clubs de jazz et piano-bars", motif: /\b(jazz|blues|swing|piano ?bar|caveau)\b/, styles: ["jazz", "vinyle", "minuit"] },
  { pour: "les bars à jeux et salles d'arcade", motif: /\b(jeux|ludotheque|arcade|gaming|e-?sport|flippers?|retrogaming)\b/, styles: ["arcade", "neon", "pop"] },
  { pour: "les pistes de danse", motif: /\b(disco|discotheque|dancing|dancefloor|dansant\w*)\b/, styles: ["disco", "neon", "billet"] },
  { pour: "les crêperies et tables bretonnes", motif: /\b(creperie|crepes?|galettes?|breton\w*|bretagne|breizh|cidre\w*|fest ?noz)\b/, styles: ["breizh", "mariniere", "terroir"] },
  { pour: "les barbiers et tatoueurs", motif: /\b(barbier|barber\w*|tatou\w*|tattoo|cordonn\w*|tailleur)\b/, styles: ["barbier", "salon", "affiche"] },
  { pour: "les kermesses et fêtes foraines", motif: /\b(kermesse|fete foraine|forain\w*|manege|loto|tombola|comite des fetes)\b/, styles: ["forain", "fiesta", "guinguette"] },
  { pour: "les bars à cocktails", motif: /\b(cocktails?|speakeasy|mixolog\w*)\b/, styles: ["palace", "minuit", "neon"] },
  { pour: "les bars de nuit", motif: /\b(club|boite|discotheque|karaoke|lounge|nightclub)\b/, styles: ["neon", "billet", "soleil"] },
  { pour: "les caves et bars à vin", motif: /\b(cave|caviste|vins?|wine|oenoth\w*)\b/, styles: ["grand-cru", "palace", "galerie"] },
  { pour: "les tables végétales et les fleuristes", motif: /\b(vegetarien\w*|vegan|vegetal\w*|salad\w*|fleuris\w*|jardin\w*|herboris\w*)\b/, styles: ["jardin", "kraft", "terroir"] },
  { pour: "les friperies et dépôts-ventes", motif: /\b(friperie|fripes?|depot ?vente|brocante|vide ?grenier|destockage)\b/, styles: ["ticket", "kraft", "affiche"] },
  { pour: "les tables asiatiques", motif: /\b(sushis?|ramen|japonais\w*|asiatique|thai\w*|vietnamien\w*|chinois\w*|coreen\w*|izakaya|sake|bao|pho|wok)\b/, styles: ["zen", "suisse", "editorial"] },
  { pour: "les tables orientales", motif: /\b(oriental\w*|libanais\w*|marocain\w*|couscous|tajines?|mezzes?|falafels?|turc|turque|syrien\w*)\b/, styles: ["zellige", "riviera", "terroir"] },
  { pour: "les pubs", motif: /\b(pub|irish|irlandais\w*|whisk\w*|ecossais\w*|saint patrick)\b/, styles: ["pub", "ardoise", "cuivre"] },
  { pour: "les guinguettes et terrasses", motif: /\b(guinguette|bal|lampions?|terrasse|fete de village)\b/, styles: ["guinguette", "soleil", "fiesta"] },
  { pour: "les coffee shops", motif: /\b(coffee|barista|torref\w*|espresso|latte)\b/, styles: ["moka", "editorial", "kraft"] },
  { pour: "les bars à tapas et tables mexicaines", motif: /\b(tapas|mexicain\w*|tacos|espagnol\w*|bodega|cantina|taqueria)\b/, styles: ["fiesta", "soleil", "pop"] },
  { pour: "les tables de bord de mer", motif: /\b(creperie|crepes?|port|plage|mer|poissonn\w*|huitres?|fruits de mer|marin\w*)\b/, styles: ["mariniere", "riviera", "soleil"] },
  { pour: "les tables de montagne", motif: /\b(raclette|fondue|chalet|savoyard\w*|montagne|altitude|alpage)\b/, styles: ["chalet", "terroir", "ardoise"] },
  { pour: "les brasseries artisanales", motif: /\b(brasserie artisanale|microbrasserie|brasseur|craft|distillerie|cave a bieres?)\b/, styles: ["cuivre", "kraft", "ardoise"] },
  { pour: "les disquaires et bars musicaux", motif: /\b(disquaire|vinyles?|dj|jazz club|bar musical)\b/, styles: ["vinyle", "billet", "neon"] },
  { pour: "les glaciers et pâtisseries", motif: /\b(glac\w*|patisser\w*|confiser\w*|macarons?|salon de the)\b/, styles: ["dragee", "fournil", "pop"] },
  { pour: "les bars à rhum et tiki bars", motif: /\b(rhum\w*|tiki|tropic\w*|caraib\w*|creole|antillais\w*)\b/, styles: ["tropique", "soleil", "pop"] },
  { pour: "les rooftops et bars d'été", motif: /\b(rooftop|plage|beach|paillote|guinguette)\b/, styles: ["soleil", "tropique", "minuit"] },
  { pour: "les bars sportifs", motif: /\b(sport\w*|match\w*|foot\w*|rugby|supporters?|stade|tribune)\b/, styles: ["tribune", "billet", "affiche"] },
  { pour: "les concerts et soirées", motif: /\b(concerts?|live|theatre|spectacles?|quiz|blind ?test)\b/, styles: ["billet", "affiche", "neon"] },
  { pour: "les bars et pubs", motif: /\b(bar|pub|tavern\w*|bieres?|beer|brewpub)\b/, styles: ["ardoise", "neon", "billet"] },
  { pour: "les bistrots et brasseries", motif: /\b(bistrots?|bistro|brasserie|bouchon|estaminet|comptoir)\b/, styles: ["bistrot", "ardoise", "terroir"] },
  { pour: "les burgers et la street-food", motif: /\b(burgers?|smash|kebab|tacos|food ?truck|street ?food|snack|fast ?food|friterie)\b/, styles: ["snack", "affiche", "pop"] },
  { pour: "les pizzerias et la cuisine italienne", motif: /\b(pizz\w*|trattoria|osteria|italien\w*|pasta)\b/, styles: ["trattoria", "riviera", "affiche"] },
  { pour: "les épiceries et torréfacteurs", motif: /\b(epicerie|torref\w*|vrac|primeur|fromag\w*)\b/, styles: ["kraft", "terroir", "fournil"] },
  { pour: "les boulangeries et traiteurs", motif: /\b(boulang\w*|patisser\w*|fournil|traiteur|boucherie)\b/, styles: ["fournil", "terroir", "editorial"] },
  { pour: "les brunchs et glaciers", motif: /\b(brunch|glac\w*|crepe\w*|creperie|gaufres?|bubble|donuts?)\b/, styles: ["pop", "retro", "soleil"] },
  { pour: "les cafés", motif: /\b(cafe|coffee|salon de the|tea ?room)\b/, styles: ["editorial", "gazette", "fournil"] },
  { pour: "les tables gastronomiques", motif: /\b(gastronom\w*|bistronom\w*|fine dining)\b/, styles: ["galerie", "palace", "editorial"] },
  { pour: "les hôtels", motif: /\b(hotel|resort)\b/, styles: ["palace", "galerie", "editorial"] },
  { pour: "les coiffeurs et instituts", motif: /\b(coiff\w*|barbier|barber\w*|onglerie|esthetique|institut|spa)\b/, styles: ["salon", "suisse", "galerie"] },
  { pour: "les librairies", motif: /\b(librairie|bouquin\w*|presse|journaux)\b/, styles: ["gazette", "editorial", "suisse"] },
  { pour: "les boutiques", motif: /\b(boutique|concept ?store|fleuris\w*)\b/, styles: ["editorial", "suisse", "galerie"] },
  // v561 — des mots très communs (« atelier », « gare ») : après les métiers, pour ne leur prendre aucun conseil.
  { pour: "les tiers-lieux et ateliers", motif: /\b(tiers ?lieu\w*|atelier\w*|friche|coworking|fablab|makers?|cafe ?velo)\b/, styles: ["atelier", "metro", "suisse"] },
  { pour: "les cantines", motif: /\b(cantine|refectoire)\b/, styles: ["calepin", "ardoise", "bistrot"] },
  { pour: "les buffets de gare et food courts", motif: /\b(gare|station|food ?court|halle\w*|metro)\b/, styles: ["metro", "affiche", "suisse"] },
  { pour: "les restaurants", motif: /\b(restaurant|resto|cuisine|table)\b/, styles: ["plein-cadre", "riviera", "ardoise"] },
]

const POIDS_SECTEUR = [6, 4.5, 3]

/** Minuscules sans accents : « Boîte » et « boite » se valent. */
export const normaliser = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

/** Le premier métier reconnu dans ces textes, sinon null. */
export function secteurLu(textes: readonly string[]): Secteur | null {
  const t = normaliser(textes.filter(Boolean).join(" · "))
  return t.trim() ? SECTEURS.find(s => s.motif.test(t)) ?? null : null
}

function rvb(hex: string): [number, number, number] | null {
  const h = hex.trim().replace(/^#/, "")
  const p = h.length === 3 ? h.split("").map(c => c + c).join("") : h
  if (!/^[0-9a-f]{6}$/i.test(p)) return null
  return [0, 2, 4].map(i => parseInt(p.slice(i, i + 2), 16) / 255) as [number, number, number]
}

/** Luminance relative (WCAG). */
export function luminance(hex: string): number | null {
  const c = rvb(hex)
  if (!c) return null
  const [r, g, b] = c.map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Teinte (0-360) d'une couleur franche ; null pour un gris, un noir, un blanc. */
export function teinte(hex: string): number | null {
  const c = rvb(hex)
  if (!c) return null
  const max = Math.max(...c), min = Math.min(...c), d = max - min
  const l = (max + min) / 2
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  if (s < 0.25 || l < 0.12 || l > 0.92) return null
  const [r, g, b] = c
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return (h * 60 + 360) % 360
}

const ecart = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d }
const sombre = (hex: string) => { const l = luminance(hex); return l === null ? null : l < 0.18 }

/**
 * Les styles conseillés pour cette page, au plus `max`, chacun avec sa raison.
 * `textes` : ce qui nomme le commerce (nom, titre de la page). Vide si rien ne
 * permet de conseiller.
 */
export function stylesConseilles(identite: Pick<Identite, "nom" | "couleurs" | "photo">, textes: readonly string[] = [], max = 3): Conseil[] {
  const secteur = secteurLu([identite.nom, ...textes])
  const pageSombre = sombre(identite.couleurs.fond)
  const teintePage = teinte(identite.couleurs.primaire)
  const scores = THEMES.map((t, rang) => {
    let score = 0
    const raisons: { poids: number; texte: string }[] = []
    const r = secteur ? secteur.styles.indexOf(t.id) : -1
    if (secteur && r >= 0) { score += POIDS_SECTEUR[r]; raisons.push({ poids: POIDS_SECTEUR[r], texte: `Pensé pour ${secteur.pour}` }) }
    // Un style sans palette prend les couleurs de la page : rien à rapprocher.
    const teinteStyle = t.palette ? teinte(t.palette.primaire) : null
    if (teintePage !== null && teinteStyle !== null) {
      const e = ecart(teintePage, teinteStyle)
      if (e <= 25) { score += 2; raisons.push({ poids: 2, texte: "Proche de la couleur de votre page" }) }
      else if (e <= 45) score += 0.75
    }
    const styleSombre = t.palette ? sombre(t.palette.fond) : null
    if (pageSombre !== null && styleSombre !== null && styleSombre === pageSombre) { score += 1.25; raisons.push({ poids: 1.25, texte: pageSombre ? "Fond sombre, comme votre page" : "Fond clair, comme votre page" }) }
    if (identite.photo && t.id === "plein-cadre") { score += 2.5; raisons.push({ poids: 2.5, texte: "Met en valeur la photo de votre page" }) }
    raisons.sort((a, b) => b.poids - a.poids)
    return { id: t.id, score, rang, raison: raisons[0]?.texte ?? "", fort: !!secteur && r >= 0 || raisons.some(x => x.poids >= 2) }
  })
  // Un conseil se mérite : le métier, la couleur ou la photo. La seule clarté du fond ne suffit pas.
  return scores.filter(s => s.fort).sort((a, b) => b.score - a.score || a.rang - b.rang).slice(0, max).map(({ id, raison }) => ({ id, raison }))
}
