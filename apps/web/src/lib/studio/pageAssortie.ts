// pageAssortie.ts — le thème de page assorti à un style d'affiche (v706).
//
// Les trois collections du Studio (Signature, Avant-garde, Éditions) ont chacune leur thème de page dans
// l'éditeur (catégorie « Signature QRowg », clés `sig_…`) : mêmes couleurs, même ton. La fiche d'un style le
// dit, pour qu'un commerce ait une page et des affiches qui se répondent. Module PUR, sans le registre des
// thèmes de page (trop lourd pour la galerie) : la correspondance est vérifiée par un test.

const ASSORTIS = [
  "monogramme", "bauhaus", "riso", "velours", "beton", "aurore", "terrazzo", "ligne-claire",
  "art-deco", "sceau", "chrome", "botanique", "lino", "constellation", "sorbet", "manifeste",
  "carte-postale", "memphis", "marbre", "faience", "vitrail", "origami", "contraste", "halo",
  "scrapbook", "neobrut", "plaque", "laureat", "instantane", "glitch", "bento", "relief",
  "verre", "enquete", "pellicule", "cassette", "terminal", "aquarelle", "vichy", "indigo",
  "bon", "solari", "apothicaire", "tarot", "partition", "ballons", "noren", "egaliseur",
  "boussole", "echantillon", "flechettes", "metre", "varsity", "chantier", "patchwork", "regence",
  "paddock", "plan", "recu", "braise", "green", "terre-battue", "casino", "piscine",
  "officine", "garage", "hublot", "route", "patte", "rideau", "bivouac", "guidon",
  "comptine", "haras", "swell", "auvent", "ring", "etude", "pixel", "patinoire",
  "miel", "bleu-de-travail", "rayonnage", "flotteur", "quadri", "pouls", "argile", "souffle",
  "galette", "chandeleur", "muguet", "tendresse", "cravate", "rentree", "patrimoine", "degriffe",
  "bouillon", "poke", "four", "brochette", "plateau", "infusion", "bocal", "gaufre",
  "shaker", "skyline", "sousbock", "zinc", "planche", "petanque", "babyfoot", "presse",
  "lavande", "colombage", "pommier", "volcan", "maquis", "camargue", "beffroi", "calanque",
  "chapiteau", "aquarium", "prises", "trampoline", "canopee", "bassecour", "pagaie", "des",
  "tuile", "vitre", "parquet", "carreau", "haie", "carton", "cheminee", "boulon",
  "bobine", "moulure", "eponge", "toupie", "onde", "cartable", "parapluie", "cadran",
  "divan", "spirale", "empreinte", "assiette", "berceau", "bulle", "pastel", "galet",
  "couchette", "bouee", "volant", "trottinette", "colis", "maillot", "borne", "barriere",
  "luth", "rabot", "fauteuil", "reliure", "enclume", "bougie", "maroquin", "panier",
  "cep", "arrosoir", "fraise", "olive", "cepe", "confiture", "moulin", "oeuf",
  "sauna", "montgolfiere", "fleuret", "echiquier", "magie", "girafe", "grotte", "regard",
  "hommage", "interprete", "diagnostic", "polyglotte", "theiere", "plongeoir", "panneau", "helice",
  "cupcake", "cookie", "nougat", "bagel", "hotdog", "cornet", "burrito", "whisky",
  "optotype", "radio", "sourire", "meridien", "vertebre", "hochet", "cubes", "gyrophare",
  "chausson", "cible", "arceau", "ovale", "piste", "palmes", "dossard", "filet",
  "peigne", "sifflet", "niche", "fer", "nichoir", "pelote", "terrarium", "gamelle",
  "pancarte", "trousseau", "talon", "coffre", "mousse", "badge", "chevalet", "loupe",
  "lanterne", "baguettes", "dolsot", "tuktuk", "maki", "grenade", "kilim", "churrasco",
  "oreiller", "abatjour", "credence", "canape", "voilage", "plaid", "monstera", "frange",
  "boule", "macaron", "broche", "beignet", "barbe", "huitre", "escargot", "magret",
  "coque", "clavier", "cartouche", "antenne", "aiguille", "lame", "ampoule", "robinet",
  "alliance", "piecemontee", "fairepart", "smoking", "voile", "photomaton", "platine", "chandelier",
  "kiosque", "piano", "micro", "doudou", "pantoufle", "eclaboussure", "chevre", "portant",
  "parebrise", "campingcar", "remorque", "pompe", "echafaudage", "niveau", "tampon", "selle",
  "drone", "filament", "robot", "fibre", "curseur", "clap", "hashtag", "thermostat",
  "portail", "benne", "pelleteuse", "puits", "cloture", "pergola", "gouttiere", "piege",
  "edredon", "cabane", "roulotte", "yourte", "peniche", "tiny", "boiteacles", "transat",
  "parachute", "soufflerie", "elastique", "luge", "jetski", "cockpit", "quad", "traineau",
  "maillet", "verresouffle", "dentelle", "cannage", "buste", "casse", "gant", "embauchoir",
  "paindepices", "madeleine", "canele", "kouign", "berlingot", "praline", "pruneau", "chataigne",
  "donjon", "phare", "orgue", "carillon", "buis", "audioguide", "porcelaine", "enluminure",
  "fossile", "lunette", "amphore", "eprouvette", "locomotive", "papillon", "wagonnet", "maquette",
  "telepherique", "refuge", "piolet", "sonnaille", "thermes", "bucheron", "pedalo", "belvedere",
  "parvis", "tournevis", "brouette", "guirlande", "echelle", "marelle", "gramophone", "cerfvolant",
] as const

/** La clé du thème de page assorti à ce style (`sig_art_deco`…), ou null quand il n'en a pas. */
export function themeDePageAssorti(styleId: string): string | null {
  return (ASSORTIS as readonly string[]).includes(styleId) ? `sig_${styleId.replace(/-/g, "_")}` : null
}

/** La phrase de la fiche : où trouver le thème assorti dans l'éditeur. */
export function phraseDeLaPageAssortie(styleId: string, nom: string): string | null {
  return themeDePageAssorti(styleId) ? `Votre page peut porter le même style : dans l'éditeur, Thème → Signature QRowg → « ${nom} ».` : null
}

export const STYLES_ASSORTIS: readonly string[] = ASSORTIS
