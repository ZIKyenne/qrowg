// barreDActions.ts — la barre « Appeler · Réserver · Itinéraire » des modèles de restauration.
//
// Revue sévère du 30 déc. 2026 : la page d'un bistrot ressemblait à un « lien en bio » — le
// client qui scanne ne trouvait ni « Appeler » ni « Itinéraire » sans faire défiler. Le bloc
// `sticky_bar` existait (barre fixe en bas du téléphone) mais AUCUN modèle ne l'employait.
//
// Même doctrine que `blocJoindre` : on donne la PLACE, jamais l'affirmation. La barre arrive
// sans numéro ni adresse ; elle reste invisible tant qu'ils manquent (`actionsDeBarre`), et
// l'assistant de modèle les reprend des réponses déjà données (téléphone, adresse, lien de
// réservation — voir SHARED dans templateWizard). « Réserver » n'est proposé que si le modèle
// propose déjà une réservation : un kebab n'en a pas.
//
// Module PUR, testable seul.

import type { BlocSimple } from "./blocJoindre"

/** Les blocs qui disent que le commerce prend des réservations. */
const RESERVATION = ["table_booking", "booking_button", "booking_request", "calendly", "creneaux_du_jour"]

/** Les groupes de modèles qui reçoivent la barre. */
export const GROUPES_AVEC_BARRE = ["Restauration"]

export function barreDActions(blocs: readonly BlocSimple[]): BlocSimple {
  const reserve = blocs.some(b => RESERVATION.includes(b.type))
  return {
    type: "sticky_bar",
    content: {
      a1_type: "call", a1_value: "",
      // Chaque case reçoit TOUJOURS la même réponse de l'assistant (a1 = téléphone,
      // a2 = lien de réservation, a3 = adresse) : sans réservation, la case 2 se tait.
      a2_type: reserve ? "reserve" : "none", a2_value: "",
      a3_type: "directions", a3_value: "",
      a4_type: "none", a4_value: "", a5_type: "none", a5_value: "",
      bar_style: "blur", show_labels: "yes", position: "bottom",
    },
  }
}

/** Le modèle, avec sa barre d'actions s'il est de restauration et n'en a pas déjà une. */
export function avecBarreDActions<T extends BlocSimple>(groupe: string, blocs: readonly T[]): (T | BlocSimple)[] {
  if (!GROUPES_AVEC_BARRE.includes(groupe) || blocs.some(b => b.type === "sticky_bar")) return [...blocs]
  return [...blocs, barreDActions(blocs)]
}
