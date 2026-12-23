// photoImportee.ts — la photo qu'un gérant importe depuis son téléphone.
//
// Jusqu'ici une création ne portait qu'une photo PUBLIÉE sur la page. Une
// photo importée n'est sur aucune page : ce qui la rend acceptable, c'est
// l'endroit où elle est rangée. Le stockage n'autorise l'écriture que dans le
// dossier de son propre compte (policy « Upload dans son espace ») ; une
// adresse `<compte>/studio-…​.jpg` prouve donc QUI l'a déposée. Le serveur
// n'accepte que le dossier du propriétaire de l'espace ou celui du membre
// connecté — jamais celui d'un autre compte, jamais un autre nom de fichier.
// Module PUR.

import { photoAutorisee } from "./photo"

/** Côté le plus long du fichier envoyé : assez pour une affiche A4, léger pour un téléphone. */
export const IMPORT_COTE_MAX = 2000
export const IMPORT_QUALITE = 0.86
/** Au-delà, le fichier choisi n'est même pas décodé (une photo de téléphone fait 3 à 12 Mo). */
export const IMPORT_SOURCE_MAX_OCTETS = 30 * 1024 * 1024

// Un identifiant de compte (UUID en base) : jamais de « / » ni de « . », donc jamais un autre dossier.
const COMPTE = /^[0-9a-z-]{3,64}$/i
const NOM = /^studio-\d{10,16}-[a-z0-9]{6,12}\.jpg$/

/** Le chemin d'une photo importée, dans le dossier de celui qui l'envoie. */
export function cheminDImport(compte: string, instant: number, alea: string): string | null {
  const nom = `studio-${Math.trunc(instant)}-${alea}.jpg`
  return COMPTE.test(compte) && NOM.test(nom) ? `${compte}/${nom}` : null
}

/** Cette adresse est-elle une photo importée par l'un de ces comptes ? */
export function photoImportee(url: unknown, prefixe: string | null, comptes: readonly (string | null | undefined)[]): url is string {
  if (!photoAutorisee(url, prefixe) || !prefixe) return false
  const [compte, nom, ...reste] = url.slice(prefixe.length).split("/")
  if (reste.length || !nom || !COMPTE.test(compte) || !NOM.test(nom)) return false
  return comptes.some(c => typeof c === "string" && c.toLowerCase() === compte.toLowerCase())
}

/** Le nom de fichier d'une photo importée, pour retrouver les précédentes dans son dossier. */
export const estUnNomDImport = (nom: unknown): nom is string => typeof nom === "string" && NOM.test(nom)

/** Les dimensions du fichier envoyé : jamais agrandi, le grand côté ramené au plafond. */
export function tailleDImport(largeur: number, hauteur: number, max = IMPORT_COTE_MAX): { w: number; h: number } | null {
  if (!(largeur >= 1 && hauteur >= 1) || !Number.isFinite(largeur + hauteur)) return null
  const k = Math.min(1, max / Math.max(largeur, hauteur))
  return { w: Math.max(1, Math.round(largeur * k)), h: Math.max(1, Math.round(hauteur * k)) }
}

/** Un fichier qu'on peut tenter de décoder : une image, pas un SVG (qui porte du script), pas trop lourd. */
export function raisonDeRefus(f: { type: string; size: number }): string | null {
  if (!/^image\//i.test(f.type) || /svg/i.test(f.type)) return "Choisissez une photo (JPEG, PNG, HEIC…)."
  if (f.size > IMPORT_SOURCE_MAX_OCTETS) return "Cette photo est trop lourde (30 Mo au plus)."
  if (f.size <= 0) return "Ce fichier est vide."
  return null
}

/** G2 : ce que le stockage dit d'un fichier importé, réduit à ce dont le serveur a besoin. */
export type FichierListe = { name?: unknown; metadata?: { size?: unknown } | null }

/**
 * G2 (côté serveur) : la phrase qui refuse une photo importée d'après ce que le stockage en dit, ou null.
 * Le navigateur réduit la photo avant l'envoi, mais rien n'oblige un client à passer par lui :
 * le serveur relit le poids réel. `liste` null = stockage injoignable : on laisse passer, le
 * fichier échouera alors à la fabrication avec sa raison (G2, v623) plutôt que de bloquer la saisie.
 */
export function refusDuPoidsImporte(liste: readonly FichierListe[] | null, nom: string, max: number): string | null {
  if (!liste) return null
  const f = liste.find(x => x?.name === nom)
  if (!f) return "Cette photo n'est plus dans vos photos : importez-la de nouveau."
  const taille = f.metadata?.size
  if (typeof taille !== "number" || !Number.isFinite(taille)) return null
  if (taille <= 0) return "Cette photo est vide : importez-la de nouveau."
  if (taille > max) return `Cette photo est trop lourde pour les visuels (${Math.round(max / 1024 / 1024)} Mo au plus) : importez-la de nouveau depuis le Studio, elle sera réduite.`
  return null
}
