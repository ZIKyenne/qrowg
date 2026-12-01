// plancheDeQr.ts — fabriquer la planche, sans navigateur.
//
// Le dessin d'une planche de QR tient en trois décisions : combien par feuille
// (impositionLayout), à quelle résolution (300 points par pouce), et quoi faire
// quand un QR manque. Les deux premières étaient déjà des moteurs purs ; la
// troisième vivait dans le composant, où personne ne pouvait la jouer.
//
// Le PDF est INJECTÉ : le moteur ne connaît que six gestes (`Feuille`), et le
// composant lui passe jsPDF. C'est ce qui rend la planche jouable en node — le
// dépôt n'a pas de testing-library, les écrans se jouent au navigateur
// (e2e/*.spec.ts) et les moteurs ici.

import { impositionLayout } from "./impositionLayout"

/** Ce que le moteur demande à un PDF — rien de plus. */
export type Feuille = {
  addPage: () => void
  addImage: (donnees: string, format: string, x: number, y: number, w: number, h: number) => void
  setDrawColor: (gris: number) => void
  setLineWidth: (mm: number) => void
  rect: (x: number, y: number, w: number, h: number) => void
}

export type Ligne = { value: string; label?: string }

export type Commande = {
  lignes: readonly Ligne[]
  pageMm: { w: number; h: number }
  tailleMm: number
  traitsDeCoupe: boolean
  margeMm?: number
  gouttiereMm?: number
}

export type Resultat =
  | { ok: true; posees: number; pages: number }
  | { ok: false; refus: string; posees: number; demandes: number }

/**
 * La résolution d'un QR imprimé : 300 points par pouce, la définition d'un
 * imprimeur. Un QR de 40 mm fait donc 472 px — pas les 512 px du téléchargement
 * à l'écran, qui seraient flous à 50 mm. Bornée : jamais sous 256 px (illisible
 * même petit), jamais au-dessus de 2 400 (une feuille de 50 QR y passerait la
 * minute).
 */
export function pxPourImpression(mm: number, dpi = 300): number {
  if (!Number.isFinite(mm) || mm <= 0) return 256
  return Math.min(2400, Math.max(256, Math.round((mm / 25.4) * dpi)))
}

/**
 * Dessine la planche. Rend `ok: false` dès qu'un seul QR manque : une feuille à
 * trous est du papier gâché, et le commerçant ne verrait le trou qu'après
 * l'impression. Mieux vaut ne rien télécharger et le dire.
 */
export async function fabriquerLaPlanche(
  feuille: Feuille,
  c: Commande,
  dessiner: (valeur: string, taillePx: number) => Promise<string | null>,
): Promise<Resultat> {
  const demandes = c.lignes.length
  if (!demandes) return { ok: false, refus: "Collez d'abord votre liste.", posees: 0, demandes: 0 }

  const grille = impositionLayout({
    count: demandes, pageW: c.pageMm.w, pageH: c.pageMm.h, cell: c.tailleMm,
    margin: c.margeMm ?? 10, gutter: c.gouttiereMm ?? 5,
  })
  const px = pxPourImpression(c.tailleMm)

  let page = 0
  let posees = 0
  for (let n = 0; n < demandes && n < grille.cells.length; n++) {
    const cell = grille.cells[n]
    // La page 0 est déjà ouverte par le PDF : on n'en ajoute une qu'au passage.
    if (cell.page > page) { feuille.addPage(); page = cell.page }
    const image = await dessiner(c.lignes[n].value, px)
    if (image) {
      feuille.addImage(image, "PNG", cell.x, cell.y, grille.cellW, grille.cellH)
      posees++
    }
    if (c.traitsDeCoupe) {
      feuille.setDrawColor(180)
      feuille.setLineWidth(0.1)
      feuille.rect(cell.x, cell.y, grille.cellW, grille.cellH)
    }
  }

  if (posees < demandes) {
    return {
      ok: false,
      refus: posees === 0
        ? "Aucun QR n'a pu être dessiné. Réessayez dans un instant."
        : `${demandes - posees} QR sur ${demandes} n'ont pas pu être dessinés : la planche n'a pas été téléchargée.`,
      posees, demandes,
    }
  }
  return { ok: true, posees, pages: grille.pages }
}

/** Ce que le moteur demande à une archive ZIP — un seul geste. */
export type Archive = {
  file: (nom: string, contenu: Blob) => void
}

/**
 * L’autre sortie du lot : un fichier par ligne, dans une archive. Le
 * commerçant qui confie ses QR à un imprimeur lui envoie des fichiers, pas une
 * planche déjà composée.
 *
 * Même règle que la planche : un seul QR manquant et RIEN ne part. Une archive
 * à trous se découvre à l’ouverture, souvent chez l’imprimeur.
 */
export async function fabriquerLeLot(
  archive: Archive,
  lignes: readonly Ligne[],
  noms: readonly string[],
  dessiner: (valeur: string) => Promise<Blob | null>,
): Promise<Resultat> {
  const demandes = lignes.length
  if (!demandes) return { ok: false, refus: "Collez d’abord votre liste.", posees: 0, demandes: 0 }
  if (noms.length !== demandes) return { ok: false, refus: "Un nom de fichier manque. Réessayez.", posees: 0, demandes }

  let posees = 0
  for (let n = 0; n < demandes; n++) {
    const blob = await dessiner(lignes[n].value)
    if (!blob) continue
    archive.file(noms[n], blob)
    posees++
  }
  if (posees < demandes) {
    return {
      ok: false,
      refus: posees === 0
        ? "Aucun QR n’a pu être dessiné. Réessayez dans un instant."
        : `${demandes - posees} QR sur ${demandes} n’ont pas pu être dessinés : l’archive n’a pas été téléchargée.`,
      posees, demandes,
    }
  }
  return { ok: true, posees, pages: 0 }
}

/** Le nom de l’archive : le nombre de QR. */
export function nomDuLot(combien: number): string {
  return `qrowg-lot-${combien}.zip`
}

/** Ce que l'écran annonce pour l'archive : combien de fichiers, et lesquels. */
export function phraseDuLot(combien: number, ext: "png" | "svg"): string {
  if (combien <= 0) return "Collez votre liste pour voir combien de fichiers cela fait."
  const nom = ext === "svg" ? "SVG (vectoriel)" : "PNG"
  return `${combien} fichier${combien > 1 ? "s" : ""} ${nom} dans une archive, nommés d'après vos étiquettes.`
}

/** Le nom du fichier : le format de la feuille et le nombre de QR. */
export function nomDeLaPlanche(plancheId: string, combien: number): string {
  return `qrowg-planche-${plancheId}-${combien}.pdf`
}

/** Ce que l'écran annonce avant de lancer : combien de feuilles à imprimer. */
export function phraseDeLaPlanche(combien: number, perPage: number, pages: number, labelFeuille: string): string {
  if (combien <= 0) return "Collez votre liste pour voir combien de feuilles cela fait."
  return `${combien} QR · ${perPage} par feuille ${labelFeuille} · ${pages} feuille${pages > 1 ? "s" : ""} à imprimer.`
}
