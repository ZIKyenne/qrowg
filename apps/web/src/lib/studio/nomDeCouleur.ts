// nomDeCouleur.ts — le nom d'une couleur, pour un lecteur d'écran (I6).
//
// Les pastilles de couleur étaient lues « Couleur #a1b2c3 » : un code que
// personne ne voit dans sa tête. On dit la famille (rouge, bleu, gris…) et sa
// nuance (foncé, clair). Approximation volontaire : on nomme ce qu'un œil
// verrait, pas une référence de nuancier.
// Module PUR.

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

/** Teinte (0-360), saturation et luminosité (0-1) d'une couleur hexadécimale ; null si elle n'en est pas une. */
function tsl(hex: string): { t: number; s: number; l: number } | null {
  const m = HEX.exec(hex.trim())
  if (!m) return null
  const h = m[1].length === 3 ? m[1].split("").map(c => c + c).join("") : m[1]
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  if (d === 0) return { t: 0, s: 0, l }
  const s = d / (1 - Math.abs(2 * l - 1))
  const t = max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4)
  return { t: (t + 360) % 360, s, l }
}

/** « rouge foncé », « bleu », « gris clair », « blanc »… ; « couleur inconnue » si la valeur n'est pas une couleur. */
export function nomDeCouleur(hex: string): string {
  const c = tsl(hex)
  if (!c) return "couleur inconnue"
  const { t, s, l } = c
  if (l <= 0.08) return "noir"
  if (l >= 0.95) return "blanc"
  if (s < 0.12) return l < 0.3 ? "gris foncé" : l > 0.75 ? "gris clair" : "gris"
  const famille =
    t < 15 || t >= 345 ? "rouge"
      : t < 40 ? (l < 0.35 ? "brun" : "orange")
        : t < 65 ? (l < 0.45 ? "doré" : "jaune")
          : t < 165 ? "vert"
            : t < 195 ? "turquoise"
              : t < 255 ? "bleu"
                : t < 290 ? "violet"
                  : "rose"
  const nuance = l < 0.35 ? " foncé" : l > 0.75 ? " clair" : ""
  return famille === "brun" || famille === "doré" ? famille : `${famille}${nuance}`
}

/** Les noms d'une rangée de pastilles : deux pastilles du même nom sont numérotées, pour rester distinctes à l'oreille. */
export function nomsDesPastilles(couleurs: readonly string[]): string[] {
  const noms = couleurs.map(nomDeCouleur)
  return noms.map((n, i) => (noms.filter(x => x === n).length > 1 ? `${n} ${noms.slice(0, i + 1).filter(x => x === n).length}` : n))
}
