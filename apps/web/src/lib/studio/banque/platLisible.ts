// UN PLAT SE LIT (v586). Sur un menu, le nom d'un plat s'écrivait à six dixièmes du corps « titre » du style. Chez
// les styles dont ce corps est petit (Plage, Pop, Karaoké, Rétro…), le plat sortait un quart sous le texte courant :
// 28 px sur un post de 1080, quand la moitié de l'image restait libre. Le menu se compose donc deux fois — comme
// avant, puis avec des plats au moins au corps du texte courant — et garde la seconde quand elle ne coûte rien
// d'autre : aucun plat ni prix plus petit, un titre qui n'y laisse pas plus d'un vingtième, et pas plus d'un dixième
// pour les textes qui l'accompagnent (« Ce midi », la formule, la signature).

import type { Element, FormatId } from "../scene"
import type { OptionsDeDisposition } from "../gabarit"
import type { Usage } from "../changements"
import { composerTheme, type Theme } from "./composition"

/** Ce que le titre peut céder pour que les plats se lisent : un vingtième, pas plus. Les autres textes : un dixième. */
export const PART_DU_TITRE = 0.95, PART_DES_AUTRES = 0.9
const DU_PLAT = /^p\d_(nom|prix)$/

const corps = (els: Element[]) => {
  const c = new Map<string, number>()
  for (const e of els) if (e.genre === "texte" && e.taille) c.set(e.id, e.taille)
  return c
}

/** Les plats agrandis valent-ils mieux ? Oui s'ils y gagnent et que rien d'autre n'y perd plus que sa part. */
function vautMieux(sobre: Element[], lisible: Element[]): boolean {
  const avant = corps(sobre), apres = corps(lisible)
  if (avant.size !== apres.size) return false
  let gagne = false
  for (const [id, c] of avant) {
    const n = apres.get(id)
    if (n === undefined) return false
    if (DU_PLAT.test(id)) { if (n < c * 0.999) return false; if (n > c * 1.01) gagne = true }
    else if (n < c * (id === "surtitre" ? PART_DU_TITRE : PART_DES_AUTRES)) return false
  }
  return gagne
}

export function composerLeStyle(t: Theme, usage: Usage, format: FormatId, lignes: number | undefined, opts: OptionsDeDisposition = {}): Element[] {
  if (usage !== "menu") return composerTheme(t, usage, format, lignes, opts)
  const lisible = { ...opts, platLisible: true }
  // L'ÉCRAN SUIT LE CARRÉ : le 16:9 est le carré posé dans l'écran, et rien n'y est plus petit que dans le carré
  // (v584). Il prend donc la décision du carré — sans quoi un plat agrandi dans l'un ne le serait pas dans l'autre.
  if (format === "paysage") return composerTheme(t, usage, format, lignes, vautMieux(composerTheme(t, usage, "carre", lignes, opts), composerTheme(t, usage, "carre", lignes, lisible)) ? lisible : opts)
  const sobre = composerTheme(t, usage, format, lignes, opts), agrandi = composerTheme(t, usage, format, lignes, lisible)
  return vautMieux(sobre, agrandi) ? agrandi : sobre
}
