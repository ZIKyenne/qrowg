// Ce qu'un client voit en scannant ce QR aujourd'hui — dit au commerçant.
//
// Le tableau de bord sait afficher l'état d'une page : « Brouillon », « En
// ligne », « En pause ». C'est vrai, et ça ne répond pas à la seule question
// qui compte quand un code est déjà imprimé et collé sur une table :
//
//     si un client le scanne maintenant, qu'est-ce qu'il voit ?
//
// Ce module traduit le verdict de [[ouMeneLeScan]] — le juge du scan, le même
// que celui de la route — en une phrase pour le commerçant, et lui donne son
// degré d'urgence. L'urgence ne s'invente pas : elle se lit sur le compteur de
// scans. Une page en brouillon dont le QR n'a jamais été scanné, c'est du
// travail en cours. La même page dont le QR a été scanné douze fois, c'est
// douze personnes qui se sont heurtées à un écran d'erreur.
//
// Règle tenue ici : aucune règle de destination n'est réécrite. Ce fichier ne
// sait pas ce qu'est une page publiée ; il sait seulement lire un verdict.
//
// Pur -> testable (destinationDuQr.test.ts).

import { ouMeneLeScan, type ContexteDuScan, type QrScanne, type VerdictDuScan } from "./ouMeneLeScan"
import { ADRESSE_DE_CONTACT } from "@/lib/adresseDeContact"

/** Rien à dire, bon à savoir, ou à régler tout de suite. */
export type Urgence = "aucune" | "a_savoir" | "urgent"

/** Le geste qui répare — l'écran décide comment le présenter. */
export type GesteReparateur = "publier" | "reactiver" | "choisir_destination" | "regler_le_qr"

export type AvisDeDestination = {
  urgence: Urgence
  /** Une phrase courte, à montrer telle quelle. */
  titre: string
  /** Ce qui se passe, et pourquoi. */
  detail: string
  /** Ce qu'il y a à faire, quand il y a quelque chose à faire. */
  geste: GesteReparateur | null
  /** Le verdict d'origine, pour les écrans qui veulent décider eux-mêmes. */
  verdict: VerdictDuScan
}

/** Un QR tel que le tableau de bord le connaît, plus son compteur de scans. */
export type QrDuTableauDeBord = QrScanne & {
  /** `qr_codes.total_scans`. Un code déjà scanné est un code qui circule. */
  scans?: number | null
}

const fois = (n: number) => (n === 1 ? "une fois" : `${n} fois`)

/**
 * Ce qu'il faut dire au commerçant de ce QR, ou null quand tout va bien.
 *
 * `null` est un vrai résultat : un QR qui mène à sa page n'a pas besoin d'un
 * badge rassurant. Le produit ne décore pas ce qui fonctionne.
 */
export function avisDeDestination(qr: QrDuTableauDeBord, ctx: ContexteDuScan = {}): AvisDeDestination | null {
  // Le tableau de bord n'est pas un aperçu : il doit voir ce que voit un client.
  const verdict = ouMeneLeScan(qr, { ...ctx, apercu: false })
  const scans = Math.max(0, Math.round(qr.scans ?? 0))
  const circule = scans > 0

  switch (verdict.porte) {
    case "page":
      return null

    case "lien":
      // Ça marche, et ce n'est pas la page : à savoir, jamais urgent.
      return {
        urgence: "a_savoir",
        titre: "Ce QR mène à une autre adresse",
        detail: `Les scans partent vers ${verdict.url} au lieu de votre page. C'est la destination que vous avez choisie.`,
        geste: "choisir_destination",
        verdict,
      }

    case "relire":
      // L'écran n'a pas tout lu : il ne conclut rien. Se taire vaut mieux
      // qu'affirmer une panne qui n'existe pas.
      return null

    case "expirer":
      return {
        urgence: circule ? "urgent" : "a_savoir",
        titre: "La date de fin de ce QR est passée",
        detail: circule
          ? `Ce code a été scanné ${fois(scans)}. Depuis sa date de fin, un client qui le scanne voit un écran « code expiré ».`
          : "Depuis sa date de fin, un client qui le scanne voit un écran « code expiré ».",
        geste: "regler_le_qr",
        verdict,
      }

    case "mur":
      switch (verdict.raison) {
        case "brouillon":
          return {
            urgence: circule ? "urgent" : "a_savoir",
            titre: circule ? "Ce QR a déjà été scanné et ne mène à rien" : "Ce QR ne mène à rien pour l'instant",
            detail: circule
              ? `La page n'est pas publiée : les scans — ${fois(scans)} — sont tombés sur un écran d'erreur. Publiez la page pour que le code imprimé fonctionne.`
              : "La page n'est pas publiée. Un client qui scannerait ce code verrait un écran d'erreur : publiez-la avant d'imprimer.",
            geste: "publier",
            verdict,
          }
        case "en_pause":
          return {
            urgence: "a_savoir",
            titre: "Ce QR affiche votre écran de pause",
            detail: "C'est voulu : le code imprimé reste valable, et les clients voient votre message au lieu de la page.",
            geste: "reactiver",
            verdict,
          }
        case "expire":
          return {
            urgence: circule ? "urgent" : "a_savoir",
            titre: "Ce QR est archivé ou expiré",
            detail: circule
              ? `Ce code a été scanné ${fois(scans)}. Il affiche aujourd'hui un écran « code expiré ».`
              : "Il affiche un écran « code expiré » à qui le scanne.",
            geste: "regler_le_qr",
            verdict,
          }
        case "erreur":
          return {
            urgence: circule ? "urgent" : "a_savoir",
            titre: "Ce QR n'a pas de destination",
            detail: circule
              ? `Ce code a été scanné ${fois(scans)} et n'a aucune page ni adresse à ouvrir : choisissez sa destination.`
              : "Aucune page ni adresse ne lui est rattachée : choisissez sa destination avant de l'imprimer.",
            geste: "choisir_destination",
            verdict,
          }
        case "suspendu":
          // Aucun geste : seule la modération rétablit (vague 2, pt 6).
          return {
            urgence: "urgent",
            titre: "Ce QR a été suspendu par QRowg",
            detail: `Après un signalement, ce code affiche un écran « contenu suspendu » au lieu de sa destination. Si c'est une erreur, écrivez à ${ADRESSE_DE_CONTACT}.`,
            geste: null,
            verdict,
          }
        case "introuvable":
          // Le tableau de bord ne liste que des QR qui existent : ce verdict ne
          // peut venir que d'un appel sans code. Rien d'utile à dire.
          return null
      }
  }
}

/**
 * Cet avis apprend-il quelque chose à un écran qui montre déjà l'état ?
 *
 * « Mes pages » affiche « Brouillon » et « En pause » sur chaque ligne. Y
 * ajouter « la page n'est pas publiée » sous chaque brouillon, c'est une
 * deuxième phrase pour la même information, sur l'état le plus courant du
 * produit — du bruit, et le bruit fait qu'on ne lit plus les avertissements
 * qui comptent.
 *
 * Une urgence, elle, se montre toujours : l'étiquette « Brouillon » ne dit pas
 * que douze personnes ont déjà scanné le code.
 */
export function avisUtileAvecEtat(avis: AvisDeDestination | null, opts: { etatMontre: boolean }): boolean {
  if (!avis) return false
  if (avis.urgence === "urgent") return true
  if (!opts.etatMontre) return true
  const v = avis.verdict
  const dejaDit = v.porte === "mur" && (v.raison === "brouillon" || v.raison === "en_pause")
  return !dejaDit
}

/**
 * Peut-on imprimer ce QR en confiance ?
 *
 * L'atelier d'impression pose la question autrement : non pas « qu'est-ce qui
 * cloche » mais « est-ce que ce code mènera quelque part sur le papier ».
 * Un QR en pause répond oui — le code reste valable, il est juste éteint ce
 * jour-là ; une page non publiée répond non.
 */
export function pretAImprimer(qr: QrDuTableauDeBord, ctx: ContexteDuScan = {}): { pret: boolean; raison: string | null } {
  const verdict = ouMeneLeScan(qr, { ...ctx, apercu: false })
  if (verdict.porte === "page" || verdict.porte === "lien" || verdict.porte === "relire") return { pret: true, raison: null }
  if (verdict.porte === "mur" && verdict.raison === "en_pause") return { pret: true, raison: null }
  const avis = avisDeDestination(qr, ctx)
  return { pret: false, raison: avis?.titre ?? "Ce QR ne mène à rien" }
}
