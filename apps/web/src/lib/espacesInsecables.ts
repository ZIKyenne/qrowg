// Typographie française : « ? », « ! », « : » et « ; » ne doivent jamais partir seuls
// à la ligne. L'espace qui les précède devient insécable (U+00A0), ce qui colle le
// signe au mot. v1428 : « Est-ce que je vois les statistiques de scans ? » laissait
// le « ? » seul sur la dernière ligne de la FAQ de l'accueil, sur téléphone.
// Pur, idempotent : un texte déjà corrigé ressort identique.
export function espacesInsecables(texte: string): string {
  return texte.replace(/ ([?!:;])/g, "\u00a0$1")
}
