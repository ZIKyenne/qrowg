// UNE LECTURE RATÉE N'EST PAS UNE LISTE VIDE (v591).
//
// Le client de la base ne lève pas : il rend `{ data: null, error }`. Écrire `data ?? []` sans regarder `error`,
// c'est montrer « vous n'avez rien » à quelqu'un dont on n'a simplement pas pu lire les annonces — sur une panne
// d'une seconde, le gérant croyait ses annonces perdues, et l'écran de premier usage s'ouvrait à leur place.

/** Vrai si l'une de ces lectures a échoué : l'écran doit le dire, pas afficher du vide. */
export const uneLectureARate = (...lectures: ({ error?: unknown; data?: unknown } | null | undefined)[]): boolean => lectures.some(l => !!l?.error)

/** La phrase qu'on montre alors — elle dit d'abord que rien n'est perdu. */
export const PHRASE_LECTURE_RATEE = "Vos annonces n'ont pas pu être lues. Elles ne sont pas perdues : réessayez dans un instant."
