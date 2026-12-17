// filigrane.ts — la marque d'un fichier d'essai (v541, étape 6).
//
// En essai (acces.ts), l'annonce est la vraie — celle de la page du compte —
// mais elle n'est pas diffusable telle quelle : trois mentions en travers la
// barrent. Le filigrane est fait d'éléments de scène ordinaires, posés APRÈS
// la composition et ses contrôles : l'aperçu de l'éditeur et le fichier
// passent par la même fonction, l'un ne peut pas mentir sur l'autre.
// Blanc sur ombre noire : lisible sur un fond clair comme sur un fond sombre.
//
// Un fichier d'essai se reconnaît à son dossier de stockage (`…/essai/…`) :
// le jour où le compte prend la formule, il est refait sans filigrane au lieu
// d'être servi tel quel. Aucune colonne en base n'est ajoutée pour cela.
// Module PUR.

import type { ElementPose, Scene } from "./scene"

export const TEXTE_DU_FILIGRANE = "ESSAI · QROWG"
export const PREFIXE_DU_FILIGRANE = "filigrane-"
const HAUTEURS = [0.2, 0.5, 0.8] as const

export const estUnFiligrane = (e: Pick<ElementPose, "id">): boolean => e.id.startsWith(PREFIXE_DU_FILIGRANE)

const PENTE = Math.tan((24 * Math.PI) / 180)

/**
 * Le centre (en y) d'une mention, écarté du QR : une mention en travers d'un QR
 * le rendrait illisible, et l'essai doit montrer une affiche dont le QR marche.
 * La mention monte vers la droite ; sa bande est comparée à la boîte du QR,
 * marge comprise, et glissée juste au-dessus ou juste au-dessous.
 */
function horsDuQr(yc: number, scene: Scene, demi: number): number {
  let y = yc
  for (const q of scene.elements) {
    if (q.genre !== "qr") continue
    const marge = q.w * 0.08
    // Sur la largeur du QR, la bande de la mention couvre [haut, bas].
    const aGauche = y - PENTE * (q.x - marge - scene.w / 2), aDroite = y - PENTE * (q.x + q.w + marge - scene.w / 2)
    const haut = Math.min(aGauche, aDroite) - demi, bas = Math.max(aGauche, aDroite) + demi
    if (bas < q.y - marge || haut > q.y + q.h + marge) continue
    const monter = bas - (q.y - marge) + 1, descendre = q.y + q.h + marge - haut + 1
    y = monter <= descendre ? y - monter : y + descendre
  }
  return y
}

/** La scène barrée de ses mentions d'essai (une scène déjà marquée ne l'est pas deux fois). */
export function avecFiligrane(scene: Scene): Scene {
  if (scene.elements.some(estUnFiligrane)) return scene
  const taille = Math.round(scene.w * 0.085)
  const h = Math.round(taille * 1.4)
  // Demi-épaisseur de la bande, mesurée à la verticale (la mention est penchée).
  const demi = (taille * 0.6) / Math.cos((24 * Math.PI) / 180)
  const marques: ElementPose[] = HAUTEURS.map((y, i) => ({
    id: `${PREFIXE_DU_FILIGRANE}${i + 1}`, libelle: "Filigrane d'essai", genre: "texte",
    x: 0, y: Math.round(horsDuQr(scene.h * y, scene, demi) - h / 2), w: scene.w, h,
    lignes: [TEXTE_DU_FILIGRANE], taille, interligne: 1.14,
    couleur: "#FFFFFF", fond: null, bordure: null, epaisseur: 0, rayon: 0,
    align: "center", police: "corps", policeId: "dmsans", poids: 600, espacement: Math.round(taille * 0.08),
    verrouille: true, deborde: false, opacite: 0.34, rotation: -24, ombre: "#000000",
  }))
  return { ...scene, elements: [...scene.elements, ...marques] }
}

/** Le dossier des fichiers d'essai, dans le chemin de stockage d'une version. */
export const DOSSIER_D_ESSAI = "essai"
export const cheminDuFichier = (userId: string, projetId: string, version: number, fichier: string, essai: boolean): string =>
  `${userId}/${projetId}/v${version}/${essai ? `${DOSSIER_D_ESSAI}/` : ""}${fichier}`
/** Ce fichier a-t-il été rendu en essai (donc avec filigrane) ? */
export const fichierDEssai = (chemin: string | null | undefined): boolean => !!chemin && chemin.split("/").slice(-2, -1)[0] === DOSSIER_D_ESSAI
