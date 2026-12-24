// L7 — Sa marque en un réglage.
//
// Les libertés existent annonce par annonce (`libertes.ts`) : une couleur
// principale, les couleurs de la page plutôt que celles du style. Le gérant qui
// a SA couleur la reprenait à chaque annonce. Ici, une fois pour toutes : chaque
// annonce NEUVE (créée à la main, préparée depuis la page, ou par le suivi de la
// page) part avec. Une annonce déjà faite garde ses réglages ; une annonce peut
// toujours revenir à « celle du style » dans son onglet Style.
//
// Rien n'est forcé au rendu : la couleur passe par `couleursAvecAccent`, qui
// l'ignore sur un style dont le fond l'avalerait. Le logo et la police viennent
// déjà de la page (identité). Module PUR.

import { couleurPropre } from "./libertes"

export type Marque = {
  /** « #RRGGBB », ou vide : la couleur du style. */
  accent: string
  /** « page » : les styles qui ont leurs couleurs prennent celles de la page. */
  couleurs: "" | "page"
  /** « oui » : l'enseigne et le compte Instagram écrits sur chaque visuel neuf (revue du 24 déc. : absents par défaut). */
  signer?: "" | "oui"
}

export const MARQUE_VIDE: Marque = { accent: "", couleurs: "" }

/** Ce qui a été lu en base, rendu sûr. Colonne absente (migration pas encore passée) : la marque vide. */
export function marqueLue(v: unknown): Marque {
  const r = v && typeof v === "object" ? (v as Record<string, unknown>) : {}
  return { accent: couleurPropre(r.accent) ?? "", couleurs: r.couleurs === "page" ? "page" : "", ...(r.signer === "oui" ? { signer: "oui" as const } : {}) }
}

/** La demande du gérant, validée : la marque, ou la phrase du refus. */
export function marqueDemandee(v: unknown): Marque | { refus: string } {
  if (!v || typeof v !== "object") return { refus: "Réglage de marque illisible." }
  const r = v as Record<string, unknown>
  const accent = r.accent === "" || r.accent === undefined ? "" : couleurPropre(r.accent)
  if (accent === null) return { refus: "Cette couleur n'est pas valide." }
  if (r.couleurs !== undefined && r.couleurs !== "" && r.couleurs !== "page") return { refus: "Réglage de couleurs inconnu." }
  if (r.signer !== undefined && r.signer !== "" && r.signer !== "oui") return { refus: "Réglage du nom inconnu." }
  return { accent, couleurs: r.couleurs === "page" ? "page" : "", ...(r.signer === "oui" ? { signer: "oui" as const } : {}) }
}

export const marqueVide = (m: Marque | undefined): boolean => !m || (!m.accent && !m.couleurs && m.signer !== "oui")

/**
 * Les faits d'une annonce NEUVE avec la marque : seulement ce que l'annonce ne règle pas déjà
 * (une copie garde les siens). `aUnePalette` : le style a ses propres couleurs — sinon il prend
 * déjà celles de la page, et « couleurs: page » n'aurait pas de sens.
 */
export function faitsAvecLaMarque<F extends Record<string, string>>(faits: F, marque: Marque | undefined, aUnePalette: boolean): F {
  if (marqueVide(marque)) return faits
  const suite: Record<string, string> = { ...faits }
  if (marque!.accent && !suite.accent) suite.accent = marque!.accent
  if (marque!.couleurs === "page" && aUnePalette && !suite.couleurs) suite.couleurs = "page"
  if (marque!.signer === "oui" && !suite.signer) suite.signer = "oui"
  return suite as F
}
