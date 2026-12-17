// recap.ts — le récapitulatif envoyé après une publication.
//
// UN mail par révision et par destinataire, quel que soit le nombre de
// créations préparées — et UN mail automatique par jour au plus (v538) : les
// publications suivantes du même jour partent groupées le lendemain matin
// (`groupe`). Chaque message porte son lien « Ne plus recevoir ces e-mails »
// (`desabonnement`, règle dans desabonnement.ts). Il dit ce qui a été préparé, la version, les formats
// obtenus, la légende prête à copier, et ce qui reste à faire. Les fichiers
// sont joints quand la taille le permet ; sinon, et toujours, un lien mène au
// projet dans le Studio — authentifié, il ne périme pas.
// Le contenu des annonces vient des faits du commerçant : il est ÉCHAPPÉ.
// Module PUR.

import { emailShell, emailH1, emailP, emailButton } from "@/lib/emailLayout"
import { escapeHtml } from "@/lib/escapeHtml"
import { LIBELLE_USAGE } from "./preferences"
import { jourEcrit, type FaitsProjet } from "./modeles"
import { legendeFinale } from "./legendePerso"
import { titreDuProjet } from "./titres"
import { ceQuIlFautConfirmer } from "./projets"
import { FORMATS, type FormatId } from "./scene"
import type { Usage } from "./changements"

export type ProjetDuRecap = {
  id: string; usage: Usage; version: number; faits: FaitsProjet; etat: string
  formats: { format: FormatId; statut: string; fichier: string | null }[]
  /** Annonce liée à l'alcool pas encore relue : fichiers NON joints, relecture demandée. */
  enAttenteDeRelecture?: boolean
  aConfirmer?: string[]
  /** Le rappel du jour J, s'il est dans la file active. */
  rappelLe?: string | null
}

/** Au-delà, les fichiers ne sont pas joints : le lien suffit (limite prudente sous celle du fournisseur). */
export const PIECES_JOINTES_MAX_OCTETS = 8 * 1024 * 1024

export function sujetDuRecap(nom: string, projets: readonly ProjetDuRecap[]): string {
  const n = projets.length
  const quoi = n === 1 ? LIBELLE_USAGE[projets[0].usage].toLowerCase() : `${n} créations`
  return `${nom ? nom + " — " : ""}Vos visuels sont prêts : ${quoi}`
}

export { titreDuProjet }

export function recapHtml(args: { nom: string; projets: readonly ProjetDuRecap[]; appUrl: string; joints: boolean; groupe?: boolean; desabonnement?: string | null }): { sujet: string; html: string } {
  const sujet = sujetDuRecap(args.nom, args.projets)
  const blocs = args.projets.map(p => {
    const prets = p.formats.filter(f => f.statut === "pret").map(f => FORMATS[f.format].libelle)
    const ko = p.formats.filter(f => f.statut !== "pret").map(f => FORMATS[f.format].libelle)
    const lien = `${args.appUrl}/dashboard/studio/${encodeURIComponent(p.id)}`
    const l = legendeFinale(p.usage, p.faits, p.aConfirmer ?? []).texte
    return [
      `<h2 style="margin:24px 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:17px;color:#F5F0E6;">${escapeHtml(titreDuProjet(p))} <span style="color:#8A8478;font-weight:400;">· version ${p.version}</span></h2>`,
      prets.length ? emailP(`Prêts : ${escapeHtml(prets.join(", "))}${args.joints && !p.enAttenteDeRelecture ? " (en pièces jointes)" : ""}.`) : "",
      p.enAttenteDeRelecture ? emailP("Cette annonce parle d'alcool : relisez-la dans le Studio avant de la diffuser. QRowg la signale, il ne vérifie pas sa conformité à la loi.") : "",
      (p.aConfirmer ?? []).length ? emailP(`À confirmer dans le Studio avant de publier : ${ceQuIlFautConfirmer(p.aConfirmer).objet}, ${ceQuIlFautConfirmer(p.aConfirmer).lue} dans le texte de votre page.`) : "",
      p.rappelLe ? emailP(`Rappel à publier le jour J : ${escapeHtml(jourEcrit(p.rappelLe))}. Il reste dans votre Studio tant qu'il n'est pas publié.`) : "",
      ko.length ? emailP(`Pas encore prêts : ${escapeHtml(ko.join(", "))}. Vous pouvez les relancer depuis le Studio.`) : "",
      p.etat === "conflit" ? emailP("Une information diffère entre votre page et votre retouche : choisissez la bonne avant de publier.") : "",
      l ? `<pre style="white-space:pre-wrap;margin:12px 0;padding:14px 16px;border-radius:10px;background:#15130F;color:#E8E2D4;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;">${escapeHtml(l)}</pre>` : "",
      emailButton("Ouvrir dans le Studio", lien),
    ].join("")
  })
  const html = emailShell({
    preheader: sujet,
    content: [
      emailH1(args.groupe ? "Vos autres visuels d'hier, en un seul message" : "Votre page a changé, vos visuels suivent"),
      args.groupe ? emailP("Vous avez publié plusieurs fois : pour ne pas vous écrire à chaque changement, QRowg regroupe ici ce qui a été préparé depuis son dernier message. Chaque création est dans sa dernière version.") : "",
      emailP("QRowg a préparé ce qu'il faut publier et imprimer. Vérifiez, retouchez si besoin, puis publiez vous-même sur Instagram : rien n'est publié à votre place."),
      ...blocs,
      emailP("Une fois publié, cochez chaque support dans le Studio : le rappel reste visible tant qu'il est à faire."),
    ].join(""),
    ...(args.desabonnement ? { footer: `QRowg · envoyé à la demande ${args.nom ? "de " + escapeHtml(args.nom) : "d'un commerce utilisateur de QRowg"} · <a href="${escapeHtml(args.desabonnement)}" style="color:#8A8478;text-decoration:underline;">Ne plus recevoir ces e-mails</a>` } : {}),
  })
  return { sujet, html }
}
