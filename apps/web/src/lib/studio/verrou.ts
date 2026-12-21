/**
 * LE VERROU D'UNE ÉCRITURE (v616, B10). Toute écriture des faits d'une création
 * part de la ligne qu'elle vient de lire. Le numéro de version ne suffit pas à la
 * garder : la légende seule et le renommage écrivent SANS changer de version (les
 * fichiers prêts le restent). Deux écritures lues sur la même version passaient
 * alors l'une après l'autre, et la seconde effaçait la première (un nom donné
 * depuis la liste pendant l'enregistrement d'une légende disparaissait).
 *
 * Le second verrou est `maj_le`, que TOUTE écriture remet à l'heure : si la ligne
 * a bougé depuis la lecture, l'écriture ne touche rien et le refus « modifiée
 * ailleurs » revient — rien n'est écrasé en silence.
 */

type Filtrable = { eq: (colonne: string, valeur: any) => any } // eslint-disable-line @typescript-eslint/no-explicit-any

/** Une ligne lue de `studio_projets` : son id, sa version et son `maj_le` (les autres colonnes n'importent pas). */
export type LigneLue = Readonly<Record<string, unknown>>

/** Le filtre « cette ligne, telle que lue » : même id, version attendue, même `maj_le`. */
export function surLaLigneLue<Q extends Filtrable>(q: Q, lue: LigneLue, version: number = Number(lue.version)): Q {
  const r = q.eq("id", lue.id).eq("version", version)
  // `maj_le` est « not null » en base ; une ligne lue sans lui (colonnes choisies) garde le seul verrou de version.
  return (typeof lue.maj_le === "string" && lue.maj_le ? r.eq("maj_le", lue.maj_le) : r) as Q
}
