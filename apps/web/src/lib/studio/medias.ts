// medias.ts — les règles d'entrée de la photo, du QR et du logo d'une création,
// écrites UNE fois (J12 : elles l'étaient trois — créer, choisir, revenir à une
// version — avec un message du QR qui différait). Chaque action garde sa façon
// d'écrire les faits ; seules les règles sont ici :
//
//   · une photo vient de la page publiée, ou de l'import de l'espace ;
//   · elle n'entre qu'attestée par le gérant (P0.1) ;
//   · un QR imprimé suppose une page publiée ;
//   · un logo suppose une image de profil utilisable.
//
// Module PUR : la page est lue par l'appelant.

export type SourcesDeLaPage = { photos: readonly string[]; destination: { qr: string } | null; identite: { logo?: string } }
export type DemandeDeMedias = { photo?: string; qr?: boolean; logo?: boolean }

export const REFUS_PHOTO_ABSENTE = "Cette photo n'est pas publiée sur votre page."
export const REFUS_PHOTO_PARTIE = "Cette photo n'est plus disponible : elle n'est plus publiée sur votre page."
export const REFUS_DROITS = "Confirmez vos droits sur cette photo, ou utilisez l'annonce sans photo."
export const REFUS_QR = "Publiez d'abord votre page : un QR imprimé vers une page non publiée ne mènerait nulle part."
export const REFUS_LOGO = "Votre page n'a pas d'image de profil utilisable (JPEG ou PNG) : ajoutez-la dans votre page, puis revenez."
export const REFUS_LOGO_PARTI = "Votre page n'a plus d'image de profil utilisable."

/**
 * null si la demande peut entrer ; sinon la phrase à dire. Seuls les médias
 * DEMANDÉS (une clé présente et non vide) sont contrôlés : retirer passe toujours.
 * `importee` : la photo demandée est rangée dans le dossier de l'espace ;
 * `attestee` : le gérant vient d'attester ses droits, ou les avait déjà attestés pour CETTE photo ;
 * `retour` : on revient à une version — ce qui manque est « parti » depuis.
 */
export function refusDesMedias(d: DemandeDeMedias, page: SourcesDeLaPage | null, o: { importee?: boolean; attestee: boolean; retour?: boolean }): string | null {
  if (d.photo) {
    if (!o.importee && !page?.photos.includes(d.photo)) return o.retour ? REFUS_PHOTO_PARTIE : REFUS_PHOTO_ABSENTE
    if (!o.attestee) return REFUS_DROITS
  }
  if (d.qr && !page?.destination) return REFUS_QR
  if (d.logo && !page?.identite.logo) return o.retour ? REFUS_LOGO_PARTI : REFUS_LOGO
  return null
}
