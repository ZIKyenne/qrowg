// projets.ts — la vie d'un projet Studio, sans base ni réseau.
//
// Un projet naît d'un changement publié (ou d'une création manuelle) et vit
// ensuite au rythme de deux sources qui ne se marchent pas dessus :
//
//   · le SITE : chaque nouvelle révision publiée actualise les faits repris
//     de la page (dates, nom, adresse…) ;
//   · le GÉRANT : il corrige un fait dans le Studio, retouche une composition.
//
// Règles tenues ici :
//   1. une révision plus ancienne que celle qui a produit l'état courant ne
//      touche à rien (deux publications rapprochées, traitements dans le
//      désordre) ;
//   2. un fait corrigé au Studio que le site change AUSSI devient un CONFLIT :
//      les deux valeurs sont montrées, le projet n'est pas « prêt » tant que le
//      gérant n'a pas tranché. Une retouche du Studio ne réécrit jamais la page ;
//   3. les retouches de composition (position, taille) survivent à un
//      changement de faits ;
//   4. une source retirée de la page ne produit aucune annonce d'annulation
//      d'elle-même : le projet est marqué, le gérant décide ;
//   5. un support déjà publié n'est jamais modifié : il est marqué « à
//      relire » quand une version plus récente existe.
// Module PUR.

import type { Changement, Usage } from "./changements"
import type { FaitsFermeture } from "./faits"
import type { Identite } from "./identite"
import type { FaitsProjet } from "./modeles"
import type { FormatId, Retouches } from "./scene"

export type Conflit = { champ: string; studio: string; site: string }
export type EtatProjet = "pret" | "a_relire" | "conflit" | "source_annulee"

export type Projet = {
  usage: Usage
  source_type: "page" | "manuel"
  source_cle: string
  revision_source: number
  modele_id: string
  modele_version: number
  identite: Identite
  faits_origine: FaitsProjet
  faits: FaitsProjet
  conflits: Conflit[]
  alertes: string[]
  retouches: Retouches
  version: number
  etat: EtatProjet
}

/** Les faits que le SITE fournit, par usage. Les autres (titre, message) appartiennent au Studio. */
export const CHAMPS_DU_SITE: Partial<Record<Usage, string[]>> = {
  fermeture: ["debut", "fin", "reouverture", "nom", "adresse", "instagram"],
}

export const SUPPORTS_PAR_FORMAT: Record<FormatId, string> = { story: "story", rappel: "rappel", post: "post", a4: "affiche" }
export const LIBELLE_SUPPORT: Record<string, string> = { story: "Story Instagram", rappel: "Story rappel", post: "Post Instagram", affiche: "Affiche imprimée", legende: "Légende" }

export function faitsDeFermeture(f: FaitsFermeture, identite: Identite): FaitsProjet {
  return {
    surtitre: "Fermeture exceptionnelle",
    debut: f.debut,
    fin: f.fin,
    reouverture: f.reouverture ?? "",
    message: "",
    nom: identite.nom,
    adresse: identite.adresse,
    instagram: identite.instagram,
  }
}

/** Les faits repris du site pour un changement (ce que la page dit maintenant). */
export function faitsDuChangement(ch: Changement, identite: Identite): FaitsProjet | null {
  if (ch.usage === "fermeture" && ch.apres) return faitsDeFermeture(ch.apres, identite)
  return null
}

export type Decision =
  | { action: "creer"; projet: Projet }
  | { action: "maj"; projet: Projet; faitsChanges: string[]; nouveauxConflits: Conflit[] }
  | { action: "ignorer"; raison: "obsolete" | "sans_effet" | "usage_non_gere" | "suppression_sans_projet" }

export function projetNeuf(args: { ch: Changement; revision: number; identite: Identite; modeleId: string; modeleVersion: number; faits: FaitsProjet }): Projet {
  return {
    usage: args.ch.usage,
    source_type: "page",
    source_cle: args.ch.cle,
    revision_source: args.revision,
    modele_id: args.modeleId,
    modele_version: args.modeleVersion,
    identite: args.identite,
    faits_origine: { ...args.faits },
    faits: { ...args.faits },
    conflits: [],
    alertes: [],
    retouches: {},
    version: 1,
    etat: "pret",
  }
}

/**
 * Ce que fait un changement publié à un projet (existant ou non).
 * `modeleId`/`modeleVersion` ne servent qu'à la création : un projet existant
 * garde la version de modèle qui l'a produit.
 */
export function appliquerChangement(
  existant: Projet | null,
  ch: Changement,
  revision: number,
  identite: Identite,
  modele: { id: string; version: number },
): Decision {
  if (existant && existant.revision_source >= revision) return { action: "ignorer", raison: "obsolete" }

  if (ch.genre === "suppression") {
    if (!existant) return { action: "ignorer", raison: "suppression_sans_projet" }
    return {
      action: "maj", faitsChanges: [], nouveauxConflits: [],
      projet: { ...existant, revision_source: revision, etat: "source_annulee", alertes: [...new Set([...existant.alertes, "Cette annonce a été retirée de votre page. Rien n'a été envoyé : choisissez s'il faut prévenir vos clients."])] },
    }
  }

  const nouveaux = faitsDuChangement(ch, identite)
  if (!nouveaux) return { action: "ignorer", raison: "usage_non_gere" }

  if (!existant) return { action: "creer", projet: projetNeuf({ ch, revision, identite, modeleId: modele.id, modeleVersion: modele.version, faits: nouveaux }) }

  const champs = CHAMPS_DU_SITE[ch.usage] ?? []
  const faits = { ...existant.faits }
  const conflits = existant.conflits.filter(c => !champs.includes(c.champ) || nouveaux[c.champ] === existant.faits_origine[c.champ])
  const nouveauxConflits: Conflit[] = []
  const faitsChanges: string[] = []
  for (const c of champs) {
    const ancien = existant.faits_origine[c] ?? ""
    const neuf = nouveaux[c] ?? ""
    if (neuf === ancien) continue
    const actuel = existant.faits[c] ?? ""
    const corrigeAuStudio = actuel !== ancien
    if (corrigeAuStudio && actuel !== neuf) {
      const conflit = { champ: c, studio: actuel, site: neuf }
      const i = conflits.findIndex(x => x.champ === c)
      if (i >= 0) conflits[i] = conflit; else conflits.push(conflit)
      nouveauxConflits.push(conflit)
    } else if (actuel !== neuf) {
      faits[c] = neuf
      faitsChanges.push(c)
    }
  }
  if (!faitsChanges.length && !nouveauxConflits.length && existant.etat !== "source_annulee") {
    return { action: "ignorer", raison: "sans_effet" }
  }
  return {
    action: "maj", faitsChanges, nouveauxConflits,
    projet: {
      ...existant,
      revision_source: revision,
      identite,
      faits_origine: { ...existant.faits_origine, ...Object.fromEntries(champs.map(c => [c, nouveaux[c] ?? ""])) },
      faits,
      conflits,
      alertes: existant.alertes.filter(a => !a.startsWith("Cette annonce a été retirée")),
      version: existant.version + 1,
      etat: conflits.length ? "conflit" : "pret",
    },
  }
}

/** Trancher un conflit : garder la valeur du Studio ou reprendre celle du site. */
export function resoudreConflit(p: Projet, champ: string, choix: "studio" | "site"): Projet {
  const c = p.conflits.find(x => x.champ === champ)
  if (!c) return p
  const faits = { ...p.faits, [champ]: choix === "site" ? c.site : c.studio }
  const conflits = p.conflits.filter(x => x.champ !== champ)
  return { ...p, faits, conflits, version: p.version + 1, etat: conflits.length ? "conflit" : "pret" }
}

export type Support = { support: string; statut: "a_faire" | "publie" | "ecarte"; version_publiee: number | null; a_relire: boolean }

/** Les supports suivis d'un projet, d'après ses formats activés (+ la légende). */
export function supportsAttendus(formats: readonly FormatId[]): string[] {
  return [...new Set(formats.map(f => SUPPORTS_PAR_FORMAT[f]))]
}

/** Après une nouvelle version : ce qui est déjà publié devient « à relire », rien n'est modifié. */
export function supportsApresVersion(supports: readonly Support[], version: number): Support[] {
  return supports.map(s => (s.statut === "publie" && (s.version_publiee ?? 0) < version ? { ...s, a_relire: true } : s))
}

/** Un projet est terminé quand chaque support retenu est publié ou écarté. */
export function projetTermine(supports: readonly Support[]): boolean {
  return supports.length > 0 && supports.every(s => s.statut !== "a_faire")
}

/** Nom de fichier lisible : `fermeture-24-decembre-story-v2.png`. */
export function nomDeFichier(base: string, format: FormatId, version: number, extension: "png" | "pdf"): string {
  const propre = base.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "creation"
  const suffixe = { story: "story", rappel: "story-rappel", post: "post", a4: "affiche-a4" }[format]
  return `${propre}-${suffixe}-v${version}.${extension}`
}

/** La base du nom de fichier d'un projet (titre court tiré des faits). */
export function baseDuNom(p: Pick<Projet, "usage" | "faits">): string {
  if (p.usage === "fermeture") {
    const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.faits.debut ?? "")
    const mois = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"]
    return d ? `fermeture-${+d[3]}-${mois[+d[2] - 1]}` : "fermeture"
  }
  return p.faits.titre || p.usage
}
