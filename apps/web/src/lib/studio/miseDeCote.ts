// miseDeCote.ts — E7 (décision du 23 déc.) : mettre une création de côté, ou la reprendre.
//
// Une création mise de côté sort des rappels, de l'écran de la salle et du calendrier ; RIEN n'est supprimé.
// Sa version ne change pas (aucune image nouvelle) : ses fichiers prêts le restent. Ses supports encore « à
// faire » passent « écartés » (raison `creation_ecartee`, moteur.ts) ; la reprendre les fait revenir.
// Reprise, elle retrouve l'état que ses faits lui donnent (à relire, à confirmer, en désaccord…), pas
// forcément « prête ». Module PUR.

import { etatDuProjet, NON_SUIVIE, type EtatProjet, type Projet } from "./projets"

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

// ── A7 : « Ne plus suivre cette soirée » ─────────────────────────────────────
// Pour une annonce VENUE DE LA PAGE, supprimer la faisait renaître au prochain changement de la page.
// « Ne plus suivre » la met de côté ET la détache de la page : la trace reste (dans la liste, mise de
// côté), la page ne la modifie plus, rien ne renaît. La reprendre la rattache.

export { NON_SUIVIE }

/** Les alertes d'une annonce qu'on cesse de suivre (`suivre` faux) ou qu'on reprend. Pure. */
export function alertesDuSuivi(alertes: readonly string[] | null | undefined, suivre: boolean): string[] {
  const sans = (alertes ?? []).filter(a => a !== NON_SUIVIE)
  return suivre ? sans : [...sans, NON_SUIVIE]
}

export const nonSuivie = (alertes: readonly string[] | null | undefined): boolean => (alertes ?? []).includes(NON_SUIVIE)

/** Le geste qui remplace « Supprimer » pour une annonce venue de la page, ou null (création à la main : on supprime). Pure. */
export function libelleNePlusSuivre(usage: string, sourceType: string | undefined): string | null {
  if (sourceType !== "page") return null
  return usage === "soiree" ? "Ne plus suivre cette soirée" : "Ne plus suivre cette annonce"
}
