// parcours.ts — ce que le gérant voit et doit faire, décidé à UN endroit.
//
// Le gérant vient au Studio pour trois choses, dans cet ordre : lever ce qui
// bloque (une date lue à confirmer, une annonce liée à l'alcool à relire, une
// soirée retirée de sa page), récupérer ses fichiers, publier puis le dire.
// Ce module tire de l'état d'une création sa prochaine étape — un verbe, pas
// un statut — et l'ordre dans lequel les montrer. L'accueil et l'éditeur
// lisent les mêmes mots : ils ne peuvent plus se contredire.
// Module PUR.

import { ceQuIlFautConfirmer, LIBELLE_SUPPORT, SUPPORTS_PAR_FORMAT } from "./projets"
import type { FormatId } from "./scene"

export type Ton = "success" | "warning" | "danger" | "neutral"

/** L'étiquette d'état d'une création, la même partout. Une création mise de
 *  côté le reste ; sinon, une création passée n'a plus d'autre état à dire. */
export function etiquetteDEtat(etat: string, aConfirmer: readonly string[] = [], o: { passee?: boolean } = {}): { ton: Ton; texte: string } {
  if (o.passee && etat !== "ecarte") return { ton: "neutral", texte: "Passée" }
  switch (etat) {
    case "a_confirmer": {
      const d = aConfirmer.includes("date"), h = aConfirmer.includes("heure")
      return { ton: "warning", texte: d && h ? "Date et heure à confirmer" : h ? "Heure à confirmer" : "Date à confirmer" }
    }
    case "a_relire": return { ton: "warning", texte: "À relire" }
    case "conflit": return { ton: "warning", texte: "À trancher" }
    case "source_annulee": return { ton: "danger", texte: "Retirée de la page" }
    case "ecarte": return { ton: "neutral", texte: "Mise de côté" }
    default: return { ton: "success", texte: "Prête" }
  }
}

const ISO = /^\d{4}-\d{2}-\d{2}$/
const jourIso = (v: unknown) => (typeof v === "string" && ISO.test(v) ? v : null)

/**
 * Le dernier jour où une annonce sert encore : la soirée, le dernier jour de
 * fermeture (le premier, si la fin manque), la fin de la période du programme.
 * null pour ce qui n'a pas de date (horaires, plat, cocktail, recrutement) :
 * cela ne passe jamais. Une date illisible ne fait rien passer.
 */
export function dernierJour(usage: string, faits: Record<string, string | undefined>): string | null {
  if (usage === "soiree") return jourIso(faits.date)
  if (usage === "fermeture") return jourIso(faits.fin) ?? jourIso(faits.debut)
  if (usage === "programme") return jourIso(faits.periode_fin)
  return null
}

/** Passée : son dernier jour est derrière nous (le jour même, elle sert encore — c'est le jour du rappel). */
export function estPassee(usage: string, faits: Record<string, string | undefined>, aujourdhui: string | null | undefined): boolean {
  const d = dernierJour(usage, faits)
  return !!d && !!aujourdhui && ISO.test(aujourdhui) && d < aujourdhui
}

/**
 * La frise « À venir » : les annonces datées qui ne sont pas passées, dans
 * l'ordre de leur premier jour (la soirée ; le début d'une fermeture, ou
 * aujourd'hui si elle a commencé). Ni programme (une période, pas un jour),
 * ni création mise de côté, ni date illisible. Sans « aujourd'hui » valide,
 * rien : on ne devine jamais le jour du commerce.
 */
export function aVenir<T extends { usage: string; faits: Record<string, string | undefined>; etat: string }>(creations: readonly T[], aujourdhui: string | null | undefined, max = 8): { c: T; jour: string; dans: number }[] {
  if (!aujourdhui || !ISO.test(aujourdhui)) return []
  const t0 = Date.parse(aujourdhui + "T00:00:00Z")
  return creations
    .filter(c => c.etat !== "ecarte" && (c.usage === "soiree" || c.usage === "fermeture") && !estPassee(c.usage, c.faits, aujourdhui))
    .map(c => {
      const debut = c.usage === "soiree" ? jourIso(c.faits.date) : jourIso(c.faits.debut) ?? jourIso(c.faits.fin)
      const jour = debut && debut < aujourdhui ? aujourdhui : debut
      return jour ? { c, jour, dans: Math.round((Date.parse(jour + "T00:00:00Z") - t0) / 86400000) } : null
    })
    .filter((x): x is { c: T; jour: string; dans: number } => !!x)
    .sort((a, b) => a.jour.localeCompare(b.jour))
    .slice(0, max)
}

/** « Aujourd'hui », « Demain », « Dans 3 j » : l'échéance en un coup d'œil. */
export const echeanceCourte = (dans: number) => (dans <= 0 ? "Aujourd'hui" : dans === 1 ? "Demain" : `Dans ${dans} j`)

/** L'ordre de lecture des formats : ce qu'on publie d'abord, l'imprimé en dernier. */
const ORDRE: FormatId[] = ["story", "post", "rappel", "a4"]
export const formatsDansLOrdre = (formats: readonly FormatId[]): FormatId[] => ORDRE.filter(f => formats.includes(f))

/** Le nom d'un format pour le gérant : celui du support qu'il publie. */
export const nomDuFormat = (f: FormatId): string => LIBELLE_SUPPORT[SUPPORTS_PAR_FORMAT[f]] ?? f

export type Etape = {
  /** Le verbe du bouton. */
  action: string
  /** Ce qu'il y a derrière, en une phrase courte. */
  detail: string
  ton: Ton
  /** Plus petit = plus urgent. */
  rang: number
}

export type CreationPourEtape = {
  etat: string
  aConfirmer?: readonly string[]
  /** Supports encore à publier (ou à relire après une nouvelle version). */
  aFaire: readonly string[]
  /** Fichiers de la version courante en échec. */
  echecs?: number
  /** Le rappel du jour J est à publier aujourd'hui. */
  rappelAujourdhui?: boolean
  /** Son dernier jour est passé (voir `estPassee`). */
  passee?: boolean
}

const liste = (s: readonly string[]) => s.map(x => LIBELLE_SUPPORT[x] ?? x).join(", ")

/**
 * La prochaine chose à faire sur une création, ou null s'il n'y a rien.
 * Ce qui BLOQUE passe avant ce qui reste à publier : on ne propose jamais de
 * publier une annonce dont la date n'est pas confirmée.
 */
export function prochaineEtape(c: CreationPourEtape): Etape | null {
  if (c.etat === "ecarte") return null
  // Passée : plus rien à confirmer, relire ou publier. La laisser dans « À faire »
  // y empilerait chaque soirée finie, en tête — elle n'est plus une tâche.
  if (c.passee) return null
  if (c.etat === "source_annulee") return { action: "Décider", detail: "Retirée de votre page : annoncer l'annulation, un report, ou rien.", ton: "danger", rang: 0 }
  if (c.etat === "conflit") return { action: "Trancher", detail: "Votre page et votre retouche ne disent pas la même chose.", ton: "warning", rang: 1 }
  if (c.etat === "a_confirmer") {
    const q = ceQuIlFautConfirmer(c.aConfirmer)
    return { action: `Confirmer ${q.objet}`, detail: `Devinée${q.lue === "lues" ? "s" : ""} dans votre page : à vérifier.`, ton: "warning", rang: 2 }
  }
  if (c.etat === "a_relire") return { action: "Relire", detail: "Parle d'alcool : à relire.", ton: "warning", rang: 3 }
  if (c.echecs) return { action: c.echecs > 1 ? `Relancer ${c.echecs} fichiers` : "Relancer le fichier", detail: "Le rendu a échoué : les autres fichiers restent disponibles.", ton: "warning", rang: 4 }
  if (c.rappelAujourdhui && c.aFaire.includes("rappel")) return { action: "Publier le rappel", detail: "C'est aujourd'hui.", ton: "success", rang: 5 }
  if (c.aFaire.length) return { action: "Publier", detail: liste(c.aFaire), ton: "neutral", rang: 6 }
  return null
}
