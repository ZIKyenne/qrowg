// photoDeProfil.ts — poser ou retirer la photo du compte, depuis le navigateur.
//
// L'écran Profil annonçait « Avatar mis à jour » et « Avatar supprimé » sans lire la
// réponse de la base ; et « supprimé » laissait le fichier en ligne, lisible par son
// adresse. Ici, chaque fonction LÈVE si la ligne n'a pas été écrite.

import { MessageUtilisateur } from "@/lib/erreurLisible"

type Client = { from: (t: "profiles") => any; storage: { from: (b: string) => any } }
const BUCKET = "page-assets"
const chemin = (id: string) => `avatars/${id}.jpg`

async function ecrireAdresse(sb: Client, id: string, avatar_url: string | null, refus: string) {
  // `.select` : une écriture que la base ignore (0 ligne) n'est pas une erreur pour elle.
  const { data, error } = await sb.from("profiles").update({ avatar_url }).eq("id", id).select("id")
  if (error || !data?.length) throw new MessageUtilisateur(refus)
}

/** Dépose l'image et l'attache au compte. Rend son adresse. */
export async function poserLaPhoto(sb: Client, id: string, image: Blob): Promise<string> {
  const { error } = await sb.storage.from(BUCKET).upload(chemin(id), image, { upsert: true, contentType: "image/jpeg" })
  if (error) throw new MessageUtilisateur("La photo n'a pas pu être envoyée. Réessayez.")
  const { data: { publicUrl } } = sb.storage.from(BUCKET).getPublicUrl(chemin(id))
  const adresse = `${publicUrl}?v=${Date.now()}`   // même chemin : le navigateur garderait l'ancienne
  await ecrireAdresse(sb, id, adresse, "La photo n'a pas pu être enregistrée. Réessayez.")
  return adresse
}

/** Détache la photo du compte, puis efface le fichier (absent : le stockage l'ignore). */
export async function retirerLaPhoto(sb: Client, id: string): Promise<void> {
  await ecrireAdresse(sb, id, null, "La photo n'a pas pu être retirée. Réessayez.")
  const { error } = await sb.storage.from(BUCKET).remove([chemin(id)])
  if (error) throw new MessageUtilisateur("La photo ne s'affiche plus, mais son fichier n'a pas pu être effacé. Réessayez.")
}
