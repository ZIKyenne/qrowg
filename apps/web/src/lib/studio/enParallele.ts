// enParallele.ts — faire une liste de travaux `largeur` par `largeur` (J2).
//
// Les rendus d'une création se faisaient l'un derrière l'autre : six formats
// attendaient chacun leur tour. Deux à la fois suffit à diviser l'attente sans
// doubler la mémoire de pointe d'une fonction serveur (chaque rendu tient une
// image entière). `arreter` est consulté avant de COMMENCER chaque travail :
// ceux déjà partis vont au bout. Les résultats gardent l'ordre de la liste ;
// un travail non commencé n'a pas de résultat. Module PUR.

export async function enParallele<T, R>(
  liste: readonly T[],
  largeur: number,
  travail: (x: T, i: number) => Promise<R>,
  arreter: () => boolean = () => false,
): Promise<R[]> {
  const resultats: (R | undefined)[] = new Array(liste.length)
  const faits: boolean[] = new Array(liste.length).fill(false)
  let suivant = 0
  const ouvrier = async () => {
    while (suivant < liste.length && !arreter()) {
      const i = suivant++
      resultats[i] = await travail(liste[i], i)
      faits[i] = true
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(largeur, liste.length)) }, ouvrier))
  return resultats.filter((_, i) => faits[i]) as R[]
}
