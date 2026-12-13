// clicSansBloc.ts — le type d'un clic dont le bloc n'existe plus.
//
// Depuis le 13 déc. (migration 20261216090000), un clic survit à son bloc :
// `block_id` se vide, le clic reste. Les statistiques lui donnaient alors le type
// de repli « cta_button » : un vieux clic WhatsApp gonflait « Bouton d'action »,
// et comptait comme réussite d'un objectif « bouton d'action ».

export const BLOC_RETIRE = "bloc_retire"
export const LIBELLE_BLOC_RETIRE = "Bloc retiré"

/** Le type du bloc cliqué : le sien, « retiré » s'il n'existe plus, sinon le repli historique. */
export function typeDuClic(c: { block_id?: string | null; blocks?: { type?: string | null } | null }): string {
  return c.blocks?.type || (c.block_id ? "cta_button" : BLOC_RETIRE)
}
