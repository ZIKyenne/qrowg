// miseDeCote.ts — E7 (décision du 23 déc.) : mettre une création de côté, ou la reprendre.
//
// Une création mise de côté sort des rappels, de l'écran de la salle et du calendrier ; RIEN n'est supprimé.
// Sa version ne change pas (aucune image nouvelle) : ses fichiers prêts le restent. Ses supports encore « à
// faire » passent « écartés » (raison `creation_ecartee`, moteur.ts) ; la reprendre les fait revenir.
// Reprise, elle retrouve l'état que ses faits lui donnent (à relire, à confirmer, en désaccord…), pas
// forcément « prête ». Module PUR.

import { etatDuProjet, type EtatProjet, type Projet } from "./projets"

export const RAISON_MISE_DE_COTE = "creation_ecartee"
export const RAISON_REPRISE = "creation_reprise"

/** L'état d'une création qu'on met de côté (`deCote`) ou qu'on reprend. */
export function etatApresMiseDeCote(p: Projet, deCote: boolean): EtatProjet {
  if (deCote) return "ecarte"
  return p.etat === "ecarte" ? etatDuProjet({ ...p, etat: "pret" }) : p.etat
}

/**
 * Un support écarté revient-il « à faire » ? Seulement s'il avait été écarté PAR la mise de côté, que la création
 * est reprise, et que rien d'autre ne le retient (le rappel d'une soirée annulée reste retiré).
 */
export function supportRevient(dernierRaison: string | undefined, statut: string, etatProjet: string, rappelDUneSoireeAnnulee: boolean): boolean {
  return statut === "ecarte" && dernierRaison === RAISON_MISE_DE_COTE && etatProjet !== "ecarte" && !rappelDUneSoireeAnnulee
}
