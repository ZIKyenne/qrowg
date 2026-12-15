// typo.ts — les polices du Studio, à un seul endroit (v457).
//
// Chaque police a un nom de famille (celui que reçoit le moteur serveur), son
// fichier, SON poids et son style — une police à graisse unique est toujours
// demandée à cette graisse : le navigateur fabriquerait sinon un faux gras que
// le fichier serveur, lui, ne dessine pas (l'aperçu mentirait).
//
// `signe` et `maj` : l'ancienne estimation (largeur moyenne d'un signe). Depuis
// v514 la largeur se MESURE (chasse.ts, metriques.ts) ; ces deux nombres ne
// servent plus à la composition et restent comme repère lisible.
// Module PUR (aucun octet de police ici : voir policesEmbarquees.ts).

export type PoliceId =
  | "cormorant" | "dmsans" | "dmsans-titre" | "dmserif" | "dmserif-i" | "anton" | "archivo" | "caveat" | "pacifico" | "spacemono" | "unbounded"
  // v519 : trois graisses de plus, pour qu'un titre ait une voix (noir, léger, italique).
  | "dmsans-noir" | "cormorant-leger" | "cormorant-i"

export type DefPolice = {
  famille: string
  fichier: string
  poids: 300 | 400 | 600 | 700 | 900
  style: "normal" | "italic"
  signe: number
  /** Facteur des capitales (plus faible pour les polices déjà larges ou condensées). */
  maj: number
  /** Interligne propre à la police (les scripts montent haut, les condensées se serrent). */
  interligne: number
}

export const POLICES: Record<PoliceId, DefPolice> = {
  cormorant: { famille: "Cormorant", fichier: "Cormorant-600.woff", poids: 600, style: "normal", signe: 0.5, maj: 1.22, interligne: 1.14 },
  dmsans: { famille: "DMSans", fichier: "DMSans-600.woff", poids: 600, style: "normal", signe: 0.55, maj: 1.22, interligne: 1.14 },
  // Même fichier que DM Sans 600, mesuré plus large : les très grands titres d'une linéale grasse débordaient (thème Suisse).
  "dmsans-titre": { famille: "DMSans", fichier: "DMSans-600.woff", poids: 600, style: "normal", signe: 0.6, maj: 1.22, interligne: 1.04 },
  dmserif: { famille: "DMSerifDisplay", fichier: "DMSerifDisplay-400.woff", poids: 400, style: "normal", signe: 0.56, maj: 1.2, interligne: 1.08 },
  "dmserif-i": { famille: "DMSerifDisplayItalic", fichier: "DMSerifDisplay-400i.woff", poids: 400, style: "italic", signe: 0.53, maj: 1.2, interligne: 1.08 },
  anton: { famille: "Anton", fichier: "Anton-400.woff", poids: 400, style: "normal", signe: 0.47, maj: 1.12, interligne: 1.04 },
  archivo: { famille: "ArchivoBlack", fichier: "ArchivoBlack-400.woff", poids: 400, style: "normal", signe: 0.71, maj: 1.14, interligne: 1.06 },
  caveat: { famille: "Caveat", fichier: "Caveat-700.woff", poids: 700, style: "normal", signe: 0.44, maj: 1.2, interligne: 1.1 },
  pacifico: { famille: "Pacifico", fichier: "Pacifico-400.woff", poids: 400, style: "normal", signe: 0.62, maj: 1.15, interligne: 1.3 },
  spacemono: { famille: "SpaceMono", fichier: "SpaceMono-700.woff", poids: 700, style: "normal", signe: 0.62, maj: 1.0, interligne: 1.14 },
  "dmsans-noir": { famille: "DMSansNoir", fichier: "DMSans-900.woff", poids: 900, style: "normal", signe: 0.62, maj: 1.2, interligne: 1.0 },
  "cormorant-leger": { famille: "CormorantLeger", fichier: "Cormorant-300.woff", poids: 300, style: "normal", signe: 0.48, maj: 1.22, interligne: 1.1 },
  "cormorant-i": { famille: "CormorantItalique", fichier: "Cormorant-600i.woff", poids: 600, style: "italic", signe: 0.47, maj: 1.22, interligne: 1.14 },
  unbounded: { famille: "Unbounded", fichier: "Unbounded-700.woff", poids: 700, style: "normal", signe: 0.79, maj: 1.1, interligne: 1.08 },
}

export const POLICE_IDS = Object.keys(POLICES) as PoliceId[]

/** Les polices d'une scène, par rôle. */
export type JeuDePolices = { titre: PoliceId; corps: PoliceId; accent: PoliceId }

/** Le jeu des modèles « aux couleurs de la page » : la famille de titre de la page, DM Sans pour le reste. */
export const jeuDeLaPage = (famille: "serif" | "sans"): JeuDePolices =>
  ({ titre: famille === "serif" ? "cormorant" : "dmsans", corps: "dmsans", accent: famille === "serif" ? "cormorant" : "dmsans" })

/**
 * La police réellement demandée pour un texte : DM Sans existe en 400 et 600
 * (le poids du texte décide) ; toute autre police n'a qu'une graisse, la sienne.
 */
export function graisse(id: PoliceId, demande: 400 | 600): { famille: string; poids: number; style: "normal" | "italic" } {
  const p = POLICES[id]
  if (id === "dmsans") return { famille: p.famille, poids: demande, style: "normal" }
  return { famille: p.famille, poids: p.poids, style: p.style }
}
