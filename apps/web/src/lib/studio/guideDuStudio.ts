// guideDuStudio.ts — v831 : savoir où l'on est, où l'on va, et tout ce que le Studio sait faire.
//
// Demande du 26 déc. : « tout doit être parfaitement compréhensible, savoir où on va, tout ce qu'on
// peut faire avec l'outil ». Trois étapes (créer, habiller, publier), une phrase par onglet, et la
// liste de ce que fait le Studio — rien qui ne soit réellement ouvert : l'envoi par e-mail n'y entre
// que s'il est disponible. Module PUR : les nombres viennent de la banque, jamais écrits à la main.

import { COLLECTIONS } from "./modeles"
import { USAGES_STUDIO } from "./preferences"

export type OngletDeLAccueil = "creations" | "creer" | "modeles" | "identite"

/** Ce que fait chaque onglet de l'accueil, en une phrase lue sous les onglets. */
export const PHRASE_DES_ONGLETS: Record<OngletDeLAccueil, string> = {
  creations: "Vos annonces : ce qui est à publier, ce qui arrive, ce qui est fait.",
  creer: "Une nouvelle annonce : choisissez ce que vous annoncez, remplissez, c'est prêt.",
  modeles: "L'allure de vos annonces : choisissez un style, à ses couleurs ou aux vôtres.",
  identite: "Ce qui vaut pour toutes vos annonces : couleurs, formats, logo, écran de la salle.",
}

export type EtapeDuGuide = { numero: number; titre: string; detail: string; onglet: OngletDeLAccueil }

/** Les trois étapes, chacune menant à son onglet. */
export const ETAPES_DU_STUDIO: readonly EtapeDuGuide[] = [
  { numero: 1, titre: "Créer une annonce", detail: "Une soirée, le menu du jour, une fermeture…", onglet: "creer" },
  { numero: 2, titre: "Choisir son style", detail: "Un style tout prêt, à vos couleurs si vous voulez.", onglet: "modeles" },
  { numero: 3, titre: "Publier", detail: "Télécharger, partager, imprimer : tout est prêt.", onglet: "creations" },
]

/** Tout ce que fait le Studio, phrase par phrase. `envoi` : le récapitulatif par e-mail est ouvert. */
export function ceQueFaitLeStudio({ envoi = false }: { envoi?: boolean } = {}): string[] {
  return [
    `${USAGES_STUDIO.length} sortes d'annonces : soirée, menu du jour, plat, horaires, fermeture, programme, recrutement…`,
    `${COLLECTIONS.length} styles prêts à l'emploi, classés par ambiance et par métier, avec ceux qui conviennent à votre page en tête.`,
    "Tous les styles aux couleurs de votre page, d'un geste (onglet Styles).",
    "Votre texte modifiable à tout moment : touchez un texte de l'aperçu pour le changer.",
    "Votre photo, votre logo et le QR de votre page sur l'affiche.",
    "Chaque annonce en story, post, carré, affiche A4 et écran 16:9, sans rien refaire.",
    "Les fichiers à télécharger, à partager depuis le téléphone, ou à envoyer à un imprimeur.",
    "Le calendrier du mois : ce qui est prévu et ce qui reste à publier.",
    "Des annonces préparées toutes seules quand votre page change (nouveau plat, nouvel horaire).",
    "Une boucle de vos annonces pour l'écran de votre salle.",
    ...(envoi ? ["Un récapitulatif par e-mail de ce qui est prêt à publier."] : []),
    "Enregistrement automatique, Annuler / Rétablir, et l'historique des versions de chaque annonce.",
  ]
}
