// theme.ts — le vocabulaire d'un style de la banque : ce qu'un thème déclare (palette, polices, voix de chaque
// texte, décor, mise en page) et où il peut poser la photo. Sorti de composition.ts en v579 : le moteur qui
// compose garde le calcul, ce fichier garde le contrat. Aucune logique ici. Module PUR.

import type { Element, FormatId, Role } from "../scene"
import type { JeuDePolices, PoliceId } from "../typo"
import type { Couleurs } from "../identite"

/** Où un style peut poser la photo du commerce (v518). */
export const PLACES_DE_PHOTO = ["haut", "medaillon", "plein", "bord"] as const
export type PlaceDePhoto = (typeof PLACES_DE_PHOTO)[number]
/** Le rendu de la photo choisi par le gérant : en couleurs, en noir et blanc, ou teintée à la couleur du style. */
export const EFFETS_DE_PHOTO = ["couleur", "nb", "teinte"] as const

export type RoleTexte = "etiquette" | "hero" | "titre" | "cle" | "sous" | "texte" | "discret" | "signature"

export type StyleTexte = {
  police: "titre" | "corps" | "accent"
  /** Corps en fraction de la largeur du format. */
  taille: number
  poids?: 400 | 600
  couleur: Role
  majuscules?: boolean
  espacement?: number
  interligne?: number
  lueur?: Role
  ombre?: Role
  /** Titre en bloc (v519) : les lignes courtes grossissent jusqu'à la largeur de la plus longue (rapport maximal). */
  bloc?: number
  /** Une ligne du titre dans une autre police. */
  accentue?: { police: PoliceId; ligne: "premiere" | "derniere" }
}

/** Une zone en fractions du format. */
export type Boite = { x: number; y: number; w: number; h: number }

/** `plein` : en story, les bornes d'un cadre qui va de bord à bord (absent ailleurs). */
export type CtxDecor = { photo: boolean; zone: Boite; haut: number; bas: number; plein?: { y0: number; y1: number } }

export type Ambiance = "Vos couleurs" | "Élégant" | "Festif" | "Brut" | "Chaleureux" | "Minimal" | "Rétro" | "Photo" | "De saison"

export type Theme = {
  id: string
  nom: string
  ambiance: Ambiance
  /** Une phrase : le ton du style. */
  description: string
  /** Pour quels commerces il est pensé (affiché dans la galerie). */
  pourQui: string
  /** La palette du style. Absente : le style prend les couleurs de la page. */
  palette?: Couleurs
  /** Les polices du style, ou `page` : la police des titres de la page, DM Sans pour le reste. */
  polices: JeuDePolices | "page"
  textes: Record<RoleTexte, StyleTexte>
  /** Traitement de l'étiquette (« Soirée », « Plat du jour »…). */
  etiquette: { forme: "texte" | "pastille" | "contour" | "filet"; fond?: Role; trait?: Role }
  align: "center" | "left"
  vertical: "centre" | "haut" | "bas"
  /** Filet sous le titre principal. */
  filet?: { couleur: Role; largeur: number; epaisseur?: number }
  /** Lignes de programme et d'horaires : en deux colonnes, ou la date au-dessus. */
  liste: "colonnes" | "empile"
  /** Séparateur entre les lignes d'une liste. */
  separateur?: Role
  /**
   * Ce que devient la photo du commerce. `haut` : un bandeau dans les marges ; `medaillon` : un
   * disque en tête de l'annonce ; `plein` : en grand derrière le texte, sous un voile ; `bord` :
   * de bord à bord en haut, fondue dans le fond.
   */
  photo: PlaceDePhoto
  /**
   * Les places qu'on peut choisir EN PLUS de celle du style, du bandeau et du médaillon (toujours
   * permis : ils restent dans les marges). `plein` et `bord` passent SOUS le décor : ne les
   * ouvrir qu'à un style dont le décor ne couvre pas la photo.
   */
  photosPossibles?: readonly PlaceDePhoto[]
  /** Le rendu de la photo propre au style (absent : en couleurs). */
  photoEffet?: "nb" | "teinte"
  /** Marges intérieures (fractions de la largeur et de la hauteur), éventuellement par format. */
  marge?: { x: number; y: number } | ((f: FormatId) => { x: number; y: number })
  /** Le fond et les ornements. Toujours `decor: true` et verrouillés. */
  decor: (f: FormatId, c: CtxDecor) => Element[]
  /** Échelle générale des corps (thèmes à police très large ou très étroite). */
  echelle?: number
  /** Part de la hauteur libre que la composition cherche à remplir (0,8 par défaut). */
  remplissage?: number
  /** Marge supplémentaire en haut et en bas de la zone de texte (talon d'un billet…). */
  reserve?: { haut?: number; bas?: number } | ((f: FormatId) => { haut?: number; bas?: number })
  /**
   * La STRUCTURE de l'affiche (v515). `pile` : tout s'empile (défaut). `ecarte` :
   * la tête en haut, le reste calé en bas, le vide entre les deux. `colonnes` :
   * le titre sur toute la largeur, puis la date ou le prix à gauche et le texte à
   * droite (une annonce à liste, ou le rappel, reste empilée).
   */
  miseEnPage?: "pile" | "ecarte" | "colonnes"
  /** `ecarte`, en story : la part de la hauteur à remplir, quand le vide de l'affiche y ferait des titres trop petits (v545). */
  remplissageStory?: number
  /** `ecarte` : où la composition se sépare — sous le titre (défaut) ou au-dessus. */
  coupure?: "apres-titre" | "avant-titre"
  /** La date, l'heure ou le prix dans un bloc : aplat (`plein`) ou filet autour (`encadre`). */
  cle?: {
    /**
     * `plein` : un aplat ; `encadre` : un filet autour ; `bandeau` : une bande de bord à bord ;
     * `macaron` (v517) : un disque, dentelé ou non, pour un prix ou une heure COURTS — un texte
     * qui n'y tient pas retombe sur l'aplat.
     */
    forme: "plein" | "encadre" | "bandeau" | "macaron"
    fond?: Role; trait?: Role; texte?: Role
    /** Coins : arrondi complet. */ pilule?: boolean
    /** Sur toute la largeur du texte. */ large?: boolean
    /** Macaron : nombre de dents (0 ou absent : disque lisse). */ dents?: number
  }
  /** Soirée à date ferme (v517) : la date devient une tuile de calendrier (mois, jour, jour de la semaine), l'heure dessous. */
  calendrier?: { fond?: Role; bande?: Role; /** Les seuls formats où la tuile se pose (absent : tous). Ailleurs, la date reste une phrase. */ formats?: readonly FormatId[]; /** Les formats où chaque ligne d'un programme porte sa petite tuile (absent : aucun), jusqu'à trois lignes. */ lignes?: readonly FormatId[] }
  /** Le titre posé sur une bande de couleur, de bord à bord (ou en retrait des bords). */
  bandeau?: { fond: Role; texte: Role; retrait?: number }
  /** La couleur des deux marges de l'écran 16:9 sans photo. Par défaut le FOND du style : l'écran se lit d'un seul tenant (v552). */
  ecran?: Role
  /**
   * Le décor sait se dessiner sur l'ÉCRAN 16:9 entier (v573) : sans photo, il est appelé avec le format
   * « paysage » et va de bord à bord, au lieu d'être coupé aux bords du carré. Le texte garde sa colonne
   * au centre. Dans le décor, toute mesure en fraction de la largeur se multiplie par `U(f)`.
   */
  decorEcran?: true
  /**
   * H2 (v724) : l'écran de la salle en deux panneaux — la tête de l'annonce (surtitre, titre) seule à gauche, sur
   * toute la hauteur, le reste à droite. Chaque panneau est un post recomposé, pas un agrandissement. Sans photo à
   * côté seulement, et si aucun texte n'y est plus petit que dans l'écran d'avant (`composerEnDeux`).
   * Par défaut depuis v725 ; `false` le refuse à un style dont le décor ne se coupe pas en deux.
   */
  ecranEnDeux?: boolean
  /**
   * Sur l'écran 16:9, le menu de ce style reste dans la colonne du milieu (v579) : son décor l'entoure (l'arche de
   * Grand cru) ou tient la droite de l'écran (le soleil de Salon, le disque de Vinyle), deux colonnes le traverseraient.
   */
  menuEnColonne?: true
  /**
   * En story, le décor de ce style reste DANS la zone sûre (la guirlande de Guinguette, juste sous le bandeau
   * d'Instagram) : sa réserve vaut donc aussi en story (v586). Ailleurs, le décor de story vit sous les bandeaux.
   */
  reserveEnStory?: true
  /** Un pictogramme en tête de l'annonce, choisi d'après ses mots (`pictoPour`). Absent quand une photo est posée. */
  picto?: { couleur: Role; /** Côté, en fraction de la largeur (0,11 par défaut). */ cote?: number }
  /** Soirée : la date passe au-dessus du titre. */
  dateEnTete?: boolean
}
