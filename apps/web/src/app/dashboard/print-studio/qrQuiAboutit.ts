// qrQuiAboutit.ts — avant d'imprimer, ce QR mène-t-il quelque part ? (U6, revue du 23 nov.)
//
// Le Print Studio mettait en scène n'importe quel QR de la liste, sans lire son
// statut ni celui de sa page. Un QR en brouillon ou en pause s'imprimait sans un
// mot ; le client qui le scanne tombe sur l'écran d'attente de /q/<code>.
//
// On n'EMPÊCHE pas l'impression : préparer ses supports avant d'ouvrir est
// légitime, et le QR imprimé reste valable une fois réactivé. On le DIT, avec le
// geste qui répare.
//
// ── Ce qui a changé le 2 décembre (v431) ─────────────────────────────────
//
// Ce fichier annonçait « mêmes règles que la redirection » et les recopiait à
// la main. Elles avaient déjà divergé, et ça se mesure — deux fois :
//
//   · un QR dont le commerçant a renvoyé la destination vers un LIEN, et dont
//     la page est en brouillon, recevait « sa page n'est pas encore publiée,
//     publiez-la ». Faux : le scan part vers le lien et fonctionne. Le
//     commerçant était envoyé publier une page qui n'a aucun rapport ;
//   · un QR renvoyé vers une AUTRE page, non publiée celle-là, ne recevait
//     rien du tout — c'est pourtant un mur garanti. Le contrôle ne regardait
//     que la page d'origine ;
//   · et un QR archivé passait en silence : le statut n'était pas dans la liste.
//
// Les règles vivent donc une seule fois, dans `lib/ouMeneLeScan`, qui est le
// juge que la redirection consulte. Ce module n'est plus qu'un traducteur :
// un verdict -> une phrase et un geste. Module PUR.

import { ouMeneLeScan, type QrScanne } from "@/lib/ouMeneLeScan"
import type { OverrideDest } from "@/app/q/[code]/qrResolve"

export type EtatDuQr = {
  /** qr_codes.status ou instant_qrs.status ; absent = actif (comme la redirection). */
  statut?: string | null
  expireLe?: string | null
  /** pages.status pour un QR de page ; absent pour un QR de lien. */
  statutPage?: string | null
  /** La destination renvoyée par le commerçant (`qr_codes.dest_override`). */
  override?: OverrideDest
  /**
   * Le statut de la page visée par un override de type « page », si on l'a lu.
   *
   * Laissé absent, le juge réclame cette lecture et cet écran n'affiche rien :
   * un QR renvoyé vers une autre page ne reçoit donc aucune alerte tant que
   * personne n'a lu l'état de cette page. C'est une limite, pas un oubli — et
   * mieux vaut se taire qu'envoyer publier la mauvaise page, ce que faisait la
   * version précédente.
   */
  statutPageVisee?: string | null
}

export type AlerteImpression = { texte: string; lien: string; action: string }

export function alerteAvantImpression(e: EtatDuQr, deLaPage: boolean, now: number = Date.now()): AlerteImpression | null {
  const lien = deLaPage ? "/dashboard/pages" : "/dashboard/qr-link"

  // Le juge a besoin de savoir qu'une page existe pour la juger. Un slug
  // factice suffit : seul son statut nous intéresse ici, pas son adresse.
  const etat: QrScanne = {
    statut: e.statut,
    expireLe: e.expireLe,
    override: e.override,
    pageId: deLaPage ? "la-page" : undefined,
    page: deLaPage ? { slug: "la-page", status: e.statutPage ?? "published" } : undefined,
    pageRelue: true,
    // Absent = non lu : le juge rendra « relire », et on se taira.
    pageDeLOverride: e.statutPageVisee != null ? { slug: "la-page-visee", status: e.statutPageVisee } : undefined,
  }
  const verdict = ouMeneLeScan(etat, { maintenant: new Date(now) })

  switch (verdict.porte) {
    case "page":
    case "lien":
      return null
    case "relire":
      // Le juge réclame une lecture que cet écran ne fera pas : ne rien
      // affirmer vaut mieux qu'alarmer à tort avant une impression.
      return null
    case "expirer":
      return { texte: "Ce QR a expiré : imprimé tel quel, il mène à un écran d'attente.", lien, action: "Voir ce QR" }
    case "mur":
      switch (verdict.raison) {
        case "en_pause":
          return { texte: "Ce QR est en pause : imprimé tel quel, il mène à un écran d'attente. Réactivez-le avant de poser le support.", lien, action: "Réactiver ce QR" }
        case "expire":
          return { texte: "Ce QR a expiré ou a été archivé : imprimé tel quel, il mène à un écran d'attente.", lien, action: "Voir ce QR" }
        case "brouillon":
          // Deux brouillons possibles : le QR lui-même, ou la page au bout.
          if ((e.statut ?? "active") === "draft")
            return { texte: "Ce QR est en brouillon : il ne mène encore nulle part. Activez-le avant de poser le support.", lien, action: "Activer ce QR" }
          return { texte: "Sa page n'est pas encore publiée : le client tomberait sur un écran d'attente. Publiez-la avant de poser le support.", lien, action: "Publier la page" }
        default:
          // « erreur » = aucune page ni destination lisible dans `qr_codes`. Pour
          // un QR de lien, c'est le cas NORMAL : sa destination est dans son
          // propre contenu (`instant_qrs.payload`), que ce juge ne lit pas.
          if (!deLaPage) return null
          return { texte: "Ce QR n'a pas de destination : un scan ne mènerait nulle part. Choisissez sa destination avant d'imprimer.", lien, action: "Choisir la destination" }
      }
  }
}
