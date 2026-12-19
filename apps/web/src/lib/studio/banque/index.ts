// La banque de modèles du Studio (v457) : chaque thème décliné sur chaque
// annonce. Identifiant d'un modèle : « <thème>-<annonce> » (« neon-soiree »).
// Les champs saisis restent ceux de l'annonce (communs à tous les modèles de
// l'usage) : changer de style ne fait rien retaper. Module PUR.

import type { FormatId } from "../scene"
import type { Champ, Modele } from "../gabarit"
import type { Usage } from "../changements"
import { PAR_ECRAN, type Theme } from "./composition"
import { composerLeStyle } from "./platLisible"
import { THEMES } from "./themes"

export { THEMES } from "./themes"
export type { Theme, Ambiance } from "./composition"

/** Le carré et l'écran 16:9 (v530) : pour toutes les annonces. */
const PARTOUT: FormatId[] = ["carre", "paysage"]
const FORMATS_DE: Record<Usage, FormatId[]> = {
  promo: ["post", "story", "a4", ...PARTOUT], menu: ["post", "story", "a4", ...PARTOUT], match: ["post", "story", "a4", ...PARTOUT], avis: ["post", "story", "a4", ...PARTOUT],
  concours: ["post", "story", "a4", ...PARTOUT], privatisation: ["post", "story", "a4", ...PARTOUT], annonce: ["post", "story", "a4", ...PARTOUT],
  fermeture: ["story", "post", "a4", ...PARTOUT], soiree: ["post", "story", "rappel", "a4", ...PARTOUT], programme: ["story", "post", "a4", ...PARTOUT],
  horaires: ["post", "story", "a4", ...PARTOUT], plat: ["post", "story", "a4", ...PARTOUT], cocktail: ["post", "story", "a4", ...PARTOUT], recrutement: ["post", "story", "a4", ...PARTOUT],
}

/** Les annonces dans l'ordre où elles sont entrées dans la banque : les sept d'origine, puis celles de la v529. */
const USAGES_DE_LA_BANQUE: Usage[] = ["fermeture", "soiree", "programme", "horaires", "plat", "cocktail", "recrutement", "promo", "menu", "match", "avis", "concours", "privatisation", "annonce"]

/** Les modèles de la banque, à partir des champs de chaque usage (`champs.ts`). */
export function modelesDesThemes(champs: Record<Usage, Champ[]>): Modele[] {
  const sortie: Modele[] = []
  for (const t of THEMES) {
    for (const usage of USAGES_DE_LA_BANQUE) {
      sortie.push({
        id: `${t.id}-${usage}`,
        version: 1,
        nom: t.nom,
        usage,
        famille: t.photo === "plein" ? "photo" : "graphique",
        description: t.description,
        formats: FORMATS_DE[usage],
        champs: champs[usage],
        theme: t.id,
        // Sans palette ni polices : le modèle prend celles de la page (« Encadrée », « Directe »).
        ...(t.palette ? { palette: t.palette } : {}),
        ...(t.polices !== "page" ? { polices: t.polices } : {}),
        ...(usage === "programme" ? { parEcran: PAR_ECRAN } : {}),
        disposition: (format, lignes, opts) => composerLeStyle(t, usage, format, lignes, opts),
      })
    }
  }
  return sortie
}

export const themeDe = (id: string | null | undefined): Theme | null => THEMES.find(t => t.id === id) ?? null
