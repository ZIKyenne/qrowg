// initiale.ts — la lettre d'un monogramme quand il n'y a pas de logo (v856).
// « Le Bistrot Parisien » donnait « L » : l'article n'est pas le nom. On saute
// les articles et les élisions (Le, La, Les, L', The…) pour garder la lettre du
// vrai nom. Module PUR, partagé par la page publique, son image d'aperçu et l'intro.

const ARTICLES = /^(le|la|les|the|el|il|lo|los|las|un|une|des|du|au|aux)$/i

export function initialeDuNom(nom: string | null | undefined, repli = "?"): string {
  const mots = String(nom ?? "").trim().split(/\s+/).filter(m => /[\p{L}\p{N}]/u.test(m))
  if (!mots.length) return repli
  let mot = mots.find((m, i) => i === mots.length - 1 || !ARTICLES.test(m)) ?? mots[0]
  mot = mot.replace(/^[ldLD]['’](?=\p{L})/u, "")
  const lettre = [...mot].find(c => /[\p{L}\p{N}]/u.test(c))
  return lettre ? lettre.toLocaleUpperCase("fr") : repli
}
