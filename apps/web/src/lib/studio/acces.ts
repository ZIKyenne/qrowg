// acces.ts — qui a droit à quoi dans le Studio (v541, étape 6).
//
// Trois réponses, décidées ICI et nulle part ailleurs :
//   · « complet » : la formule Établissement (`canStudio`). Tout le Studio.
//   · « essai »   : toute autre formule, quand `STUDIO_ESSAI=1`. Le compte voit
//     SES annonces, tirées de SA page, et peut les préparer — chaque fichier
//     porte un filigrane (filigrane.ts). Restent à la formule : le fichier pour
//     l'imprimeur, le QR par affiche, l'écran de la salle, le récapitulatif par
//     e-mail, le programme du mois proposé par le calendrier, et la préparation
//     des fichiers dès la publication (en essai, un fichier se rend quand on
//     l'ouvre : jamais pour un compte qui ne regarde pas).
//   · « aucun »   : toute autre formule sans le drapeau — la démonstration sur
//     un commerce fictif, comme avant.
//
// Sans drapeau, `studioPermis` vaut exactement `canStudio` : rien ne change.
// Pur : le drapeau est donné par l'appelant (le serveur lit `STUDIO_ESSAI`).

import { canStudio } from "@/lib/plans"

export type Acces = "complet" | "essai" | "aucun"

export const essaiOuvert = (drapeau: string | undefined): boolean => drapeau === "1"

export function accesAuStudio(plan: string | null | undefined, drapeau: string | undefined): Acces {
  if (canStudio(plan)) return "complet"
  return essaiOuvert(drapeau) ? "essai" : "aucun"
}

/** Le compte peut-il créer et préparer (avec ou sans filigrane) ? */
export const studioPermis = (plan: string | null | undefined, drapeau: string | undefined): boolean => accesAuStudio(plan, drapeau) !== "aucun"

/** Ce que l'essai laisse à la formule, dit tel quel à l'écran. */
export const PHRASE_DE_L_ESSAI = "Essai du Studio : vos fichiers portent un filigrane. La formule Établissement l'enlève et ajoute le fichier pour l'imprimeur, l'écran de la salle et la préparation dès la publication."
export const REFUS_IMPRIMEUR_EN_ESSAI = "Le fichier pour l'imprimeur fait partie de la formule Établissement."
