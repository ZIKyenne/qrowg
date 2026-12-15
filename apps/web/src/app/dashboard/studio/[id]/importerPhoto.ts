// importerPhoto.ts — une photo du téléphone devient une photo du Studio.
//
// Le fichier choisi (galerie ou appareil photo) est décodé DANS le navigateur,
// ramené à 2000 px et réencodé en JPEG : le moteur des visuels n'accepte que
// JPEG et PNG, et une photo brute pèse 3 à 12 Mo. Il part ensuite dans le
// dossier de stockage du compte connecté, avec SA session — c'est ce rangement
// que le serveur vérifie avant d'accepter la photo (lib/studio/photoImportee).
// Navigateur uniquement.

import { createClient } from "@/lib/supabase/client"
import { PHOTO_MAX_OCTETS } from "@/lib/studio/photo"
import { cheminDImport, estUnNomDImport, IMPORT_QUALITE, raisonDeRefus, tailleDImport } from "@/lib/studio/photoImportee"

export type ResultatImport = { ok: true; url: string } | { ok: false; phrase: string }
/** Ce dont le choix de photo a besoin — remplaçable par un double au banc d'essai. */
export type ImportDePhoto = { importer: (f: File) => Promise<ResultatImport>; precedentes: () => Promise<string[]> }

const ILLISIBLE = "Cette photo n'a pas pu être lue. Essayez-en une autre, ou enregistrez-la en JPEG."
const ECHEC = "L'envoi n'a pas abouti. Vérifiez votre connexion, puis réessayez."

type Decodee = { source: CanvasImageSource; w: number; h: number; fermer: () => void }

/** Décode le fichier en respectant l'orientation de la prise de vue. */
async function decoder(file: File): Promise<Decodee | null> {
  if (typeof createImageBitmap === "function") {
    try {
      const b = await createImageBitmap(file, { imageOrientation: "from-image" })
      return { source: b, w: b.width, h: b.height, fermer: () => b.close?.() }
    } catch { /* format que createImageBitmap ne lit pas (HEIC sur Safari) : on tente l'élément image */ }
  }
  const adresse = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = "async"
    await new Promise<void>((oui, non) => { img.onload = () => oui(); img.onerror = () => non(new Error("illisible")); img.src = adresse })
    return { source: img, w: img.naturalWidth, h: img.naturalHeight, fermer: () => URL.revokeObjectURL(adresse) }
  } catch {
    URL.revokeObjectURL(adresse)
    return null
  }
}

/** Le JPEG à envoyer : réduit, sur fond blanc (un PNG transparent ne devient pas noir). */
export async function reduireEnJpeg(file: File): Promise<Blob | null> {
  const d = await decoder(file)
  if (!d) return null
  try {
    const t = tailleDImport(d.w, d.h)
    if (!t) return null
    const canvas = document.createElement("canvas")
    canvas.width = t.w; canvas.height = t.h
    const ctx = canvas.getContext("2d")
    if (!ctx) return null
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, t.w, t.h)
    ctx.drawImage(d.source, 0, 0, t.w, t.h)
    for (const q of [IMPORT_QUALITE, 0.7, 0.5]) {
      const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, "image/jpeg", q))
      if (blob && blob.type === "image/jpeg" && blob.size <= PHOTO_MAX_OCTETS) return blob
    }
    return null
  } catch {
    return null
  } finally {
    d.fermer()
  }
}

const alea = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), o => o.toString(16).padStart(2, "0")).join("")

async function importer(file: File): Promise<ResultatImport> {
  const refus = raisonDeRefus(file)
  if (refus) return { ok: false, phrase: refus }
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { ok: false, phrase: "Votre session a expiré : reconnectez-vous, puis réessayez." }
    const jpeg = await reduireEnJpeg(file)
    if (!jpeg) return { ok: false, phrase: ILLISIBLE }
    const chemin = cheminDImport(user.id, Date.now(), alea())
    if (!chemin) return { ok: false, phrase: ECHEC }
    const { error } = await supabase.storage.from("page-assets").upload(chemin, jpeg, { contentType: "image/jpeg", upsert: false, cacheControl: "31536000" })
    if (error) return { ok: false, phrase: ECHEC }
    return { ok: true, url: supabase.storage.from("page-assets").getPublicUrl(chemin).data.publicUrl }
  } catch {
    return { ok: false, phrase: ECHEC }
  }
}

/** Les dernières photos importées par ce compte, la plus récente d'abord. Rien au moindre doute. */
async function precedentes(): Promise<string[]> {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []
    const { data } = await supabase.storage.from("page-assets").list(user.id, { limit: 12, search: "studio-", sortBy: { column: "created_at", order: "desc" } })
    return (data ?? []).filter(f => estUnNomDImport(f.name)).map(f => supabase.storage.from("page-assets").getPublicUrl(`${user.id}/${f.name}`).data.publicUrl)
  } catch {
    return []
  }
}

export const IMPORT_REEL: ImportDePhoto = { importer, precedentes }
