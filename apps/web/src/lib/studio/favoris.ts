// L9 — Les favoris de la galerie : garder ses cinq styles.
//
// Cent trente-six styles, c'est beaucoup à reparcourir à chaque annonce. Le
// gérant marque ceux qu'il aime ; la galerie les filtre, le choix du style d'une
// annonce les met devant. Ils vivent dans la mémoire du navigateur : un goût,
// pas une donnée du commerce (rien à migrer, rien à partager avec l'équipe).

export const FAVORIS_MAX = 5
export const CLE_FAVORIS = "studio:favoris-styles"

/** Ce qui a été lu, rendu sûr : des identifiants connus, sans doublon, cinq au plus, dans l'ordre où ils ont été marqués. */
export function favorisLus(brut: unknown, connus: readonly string[]): string[] {
  if (!Array.isArray(brut)) return []
  const ok = new Set(connus)
  return [...new Set(brut.filter((x): x is string => typeof x === "string" && ok.has(x)))].slice(0, FAVORIS_MAX)
}

/** Marquer ou retirer un style. Au-delà de cinq, rien ne change : on dit pourquoi plutôt que d'en oublier un en silence. */
export function basculerFavori(favoris: readonly string[], id: string): { favoris: string[]; plein: boolean } {
  if (favoris.includes(id)) return { favoris: favoris.filter(x => x !== id), plein: false }
  if (favoris.length >= FAVORIS_MAX) return { favoris: [...favoris], plein: true }
  return { favoris: [...favoris, id], plein: false }
}

/** Les favoris d'abord, dans l'ordre où ils ont été marqués ; le reste garde son ordre (tri stable). */
export function favorisDevant<T>(liste: readonly T[], idDe: (t: T) => string | undefined, favoris: readonly string[]): T[] {
  const rang = (t: T) => { const i = favoris.indexOf(idDe(t) ?? ""); return i < 0 ? favoris.length : i }
  return liste.map((t, i) => ({ t, i })).sort((a, b) => rang(a.t) - rang(b.t) || a.i - b.i).map(x => x.t)
}

export const PHRASE_FAVORIS_PLEIN = `Cinq favoris au plus : retirez-en un pour garder celui-ci.`
