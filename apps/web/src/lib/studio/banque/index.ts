// La banque de modèles du Studio (v457) : chaque thème décliné sur chaque
// annonce. Identifiant d'un modèle : « <thème>-<annonce> » (« neon-soiree »).
// Les champs saisis restent ceux de l'annonce (communs à tous les modèles de
// l'usage) : changer de style ne fait rien retaper. Module PUR.

import type { FormatId } from "../scene"
import type { Champ, Modele } from "../gabarit"
import type { Usage } from "../changements"
import { composerTheme, PAR_ECRAN, type Theme } from "./composition"
import { THEMES } from "./themes"

export { THEMES } from "./themes"
export type { Theme, Ambiance } from "./composition"

const FORMATS_DE: Record<Usage, FormatId[]> = {
  promo: ["post", "story", "a4"], menu: ["post", "story", "a4"], match: ["post", "story", "a4"], avis: ["post", "story", "a4"],
  concours: ["post", "story", "a4"], privatisation: ["post", "story", "a4"], annonce: ["post", "story", "a4"],
  fermeture: ["story", "post", "a4"], soiree: ["post", "story", "rappel", "a4"], programme: ["story", "post", "a4"],
  horaires: ["post", "story", "a4"], plat: ["post", "story", "a4"], cocktail: ["post", "story", "a4"], recrutement: ["post", "story", "a4"],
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
        disposition: (format, lignes, opts) => composerTheme(t, usage, format, lignes, opts),
      })
    }
  }
  return sortie
}

export const themeDe = (id: string | null | undefined): Theme | null => THEMES.find(t => t.id === id) ?? null
