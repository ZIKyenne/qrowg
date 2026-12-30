/**
 * v1384 — Les largeurs des écrans du tableau de bord : trois, plus l'atelier.
 *
 * Avant ce lot, seize largeurs se côtoyaient (560, 640, 680, 720, 760, 800, 820,
 * 860, 900, 960, 1000, 1080, 1100, 1180, 1240, 1280, 1320) : chaque onglet avait
 * inventé la sienne, et la gouttière se comptait tantôt dedans, tantôt dehors.
 * Mesuré à 1280 px : le bouton d'action du titre tombait à 868 px (Messages),
 * 1068 px (Médias), 1148 px (Studio)… d'un onglet à l'autre.
 *
 * Un module à venir choisit son GENRE, jamais un nombre :
 *  · formulaire : on remplit des champs (Compte, Équipe, carte, adresse) ;
 *  · liste      : on lit des lignes (Messages, Redirections, Domaines) ;
 *  · grille     : on parcourt des cartes ou des graphiques (Pages, Médias,
 *                 Statistiques, Studio, Modèles, accueil) ;
 *  · atelier    : un plan de travail plein écran (Atelier d'impression).
 *
 * Les valeurs sont la largeur du CONTENU, gouttières exclues : deux écrans du
 * même genre alignent leur bord droit, qu'ils portent la gouttière eux-mêmes
 * (`colonneAvecGouttiere`) ou la reçoivent d'un parent (`largeurDuContenu`).
 */
export const LARGEUR_DES_ECRANS = { formulaire: 680, liste: 880, grille: 1120, atelier: 1320 } as const

export type GenreDEcran = keyof typeof LARGEUR_DES_ECRANS

/** Colonne dont un parent porte déjà la gouttière (padding). */
export function largeurDuContenu(genre: GenreDEcran): number {
  return LARGEUR_DES_ECRANS[genre]
}

/** Colonne qui porte elle-même la gouttière : le contenu garde la même largeur. */
export function largeurAvecGouttiere(genre: GenreDEcran): string {
  return `calc(${LARGEUR_DES_ECRANS[genre]}px + 2 * var(--qd-gouttiere))`
}
