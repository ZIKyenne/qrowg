// lignesDuContenu.ts — ce que dit chaque annonce, ligne par ligne (sorti de composition.ts, v653).
// Données pures : le moteur (composition.ts) les mesure et les empile.

import type { Usage } from "../changements"
import type { RoleTexte } from "./theme"

export type Ligne = { id: string; champ?: string; texte?: string; role: RoleTexte; lignes: number; echelle?: number; etiquette?: boolean }

export const L = (id: string, role: RoleTexte, lignes: number, o: Partial<Ligne> = {}): Ligne => ({ id, champ: id, role, lignes, ...o })

/** Le texte libre du gérant (v526) : une ligne de plus, dans la voix du titre, en fin d'annonce. Vide, elle n'existe pas. */
export const LIBRE = L("libre", "titre", 2, { echelle: 0.7 })

/** Ce que dit chaque annonce, dans l'ordre de lecture. Les identifiants sont ceux des faits (retouches portables). */
export const CONTENU: Record<Usage, Ligne[]> = {
  fermeture: [L("surtitre", "etiquette", 1, { etiquette: true }), L("fermes", "sous", 1, { champ: undefined, texte: "Nous serons fermés" }), L("periode", "hero", 3, { echelle: 0.82 }), L("reouverture", "cle", 2, { champ: "reouverture_phrase" }), L("message", "texte", 3), LIBRE],
  soiree: [L("etiquette", "etiquette", 1, { etiquette: true }), L("titre", "hero", 3), L("date_phrase", "cle", 2), L("initialement", "discret", 1), L("description", "texte", 3), L("infos", "discret", 2), L("message", "texte", 2), LIBRE],
  plat: [L("surtitre", "etiquette", 1, { etiquette: true }), L("titre", "hero", 3, { echelle: 0.9 }), L("description", "texte", 3), L("prix", "cle", 1, { echelle: 1.35 }), L("quand", "discret", 1), L("message", "texte", 2), LIBRE],
  cocktail: [L("surtitre", "etiquette", 1, { etiquette: true }), L("titre", "hero", 3), L("description", "texte", 3), L("prix", "cle", 1, { echelle: 1.35 }), L("message", "texte", 2), LIBRE],
  recrutement: [L("surtitre", "etiquette", 1, { etiquette: true }), L("titre", "hero", 3, { echelle: 0.85 }), L("details", "cle", 2), L("description", "texte", 5, { echelle: 0.95 }), L("contact", "titre", 2, { echelle: 0.75 }), LIBRE],
  programme: [L("titre", "hero", 2, { echelle: 0.72 }), L("pagination", "discret", 1)],
  horaires: [L("surtitre", "hero", 1, { echelle: 0.72 }), L("effet", "cle", 1, { echelle: 0.8 })],
  // v529 — sept annonces de plus, écrites à la main.
  promo: [L("surtitre", "etiquette", 1, { etiquette: true }), L("titre", "hero", 3), L("description", "texte", 3), L("quand", "cle", 2), L("conditions", "discret", 2), L("message", "texte", 2), LIBRE],
  menu: [L("surtitre", "hero", 2, { echelle: 0.72 }), L("quand", "cle", 1, { echelle: 0.8 })],
  match: [L("surtitre", "etiquette", 1, { etiquette: true }), L("titre", "hero", 3), L("description", "sous", 2), L("date_phrase", "cle", 2), L("pratique", "discret", 2), L("message", "texte", 2), LIBRE],
  avis: [L("surtitre", "etiquette", 1, { etiquette: true }), L("citation", "hero", 6, { echelle: 0.6 }), L("auteur", "cle", 1, { echelle: 0.85 }), L("source", "discret", 1), L("message", "texte", 2), LIBRE],
  concours: [L("surtitre", "etiquette", 1, { etiquette: true }), L("titre", "hero", 3, { echelle: 0.9 }), L("description", "texte", 4), L("fin", "cle", 1), L("reglement", "discret", 3), L("message", "texte", 2), LIBRE],
  privatisation: [L("surtitre", "etiquette", 1, { etiquette: true }), L("titre", "hero", 3, { echelle: 0.85 }), L("description", "texte", 3), L("capacite", "cle", 1), L("contact", "titre", 2, { echelle: 0.75 }), L("message", "texte", 2), LIBRE],
  annonce: [L("surtitre", "etiquette", 1, { etiquette: true }), L("titre", "hero", 3), L("description", "texte", 4), L("important", "cle", 2), L("precision", "discret", 2), L("message", "texte", 2), LIBRE],
}
export const APRES_LISTE: Partial<Record<Usage, Ligne[]>> = {
  programme: [L("message", "texte", 2), LIBRE],
  horaires: [L("note", "discret", 2), L("message", "texte", 1), LIBRE],
  // La formule parle dans la voix du titre : « Quand » tient déjà le bloc de la ligne clé, et il n'y en a qu'un par image.
  menu: [L("formule", "titre", 2, { echelle: 0.75 }), L("message", "texte", 2), LIBRE],
}
/** Les annonces qui portent une liste : elles ne se rangent ni en colonnes ni autour d'une photo. */
export const EN_LISTE: readonly Usage[] = ["programme", "horaires", "menu"]
export const RAPPEL: Ligne[] = [L("rappel_titre", "hero", 1, { echelle: 1.6 }), L("titre", "titre", 3, { echelle: 1.25 }), L("rappel_heure", "cle", 1, { echelle: 1.2 }), L("infos", "discret", 2)]
export const AVEC_PHOTO: readonly Usage[] = ["fermeture", "soiree", "plat", "cocktail", "recrutement", "promo", "match", "avis", "concours", "privatisation", "annonce"]
