// partsArrondies — des pourcentages entiers dont la somme tombe juste.
//
// v1421 : « Pages les plus vues » affichait 67 % et 34 % (133 et 67 vues sur
// 200) : chaque part arrondie seule, 66,5 → 67 et 33,5 → 34, un total de 101 %.
// Méthode des plus forts restes : on prend la partie entière de chaque part,
// puis on distribue les points manquants aux plus gros restes (à égalité, la
// ligne la mieux classée d'abord). Des lignes qui couvrent tout le total font
// toujours 100 ; un extrait (les cinq premières pages) fait l'arrondi de sa
// propre somme.

export function partsArrondies(nombres: readonly number[], total?: number): number[] {
  const somme = total ?? nombres.reduce((t, n) => t + n, 0)
  if (!(somme > 0)) return nombres.map(() => 0)
  const exactes = nombres.map(n => (Math.max(0, n) / somme) * 100)
  const parts = exactes.map(Math.floor)
  const cible = Math.round(exactes.reduce((t, x) => t + x, 0))
  let manque = cible - parts.reduce((t, p) => t + p, 0)
  const ordre = exactes
    .map((x, i) => ({ i, reste: x - Math.floor(x) }))
    .sort((a, b) => b.reste - a.reste || a.i - b.i)
  for (const { i } of ordre) {
    if (manque <= 0) break
    parts[i] += 1
    manque -= 1
  }
  return parts
}
