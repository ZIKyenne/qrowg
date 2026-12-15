import "server-only"

// rendreFichier — la scène devient un fichier, côté serveur.
//
// PNG : next/og (`ImageResponse`), déjà employé par le produit pour les images
// de partage — aucune dépendance ajoutée, et le même composant `RenduScene`
// que l'aperçu. PDF A4 : la même scène rendue à 200 ppp puis posée pleine page
// par jsPDF (déjà au projet), compressée.
//
// Ressources : polices embarquées. Une PHOTO n'est chargée que si elle est
// hébergée dans le stockage public des images de page de QRowg
// (`photoAutorisee`) — téléchargée ici, sans redirection, bornée en taille et
// en type, puis passée au moteur en données inline. Toute autre adresse fait
// disparaître la photo : une scène ne peut pas faire appeler un serveur tiers.

import { ImageResponse } from "next/og"
import { POLICES_EMBARQUEES } from "./policesEmbarquees"
import { POLICES } from "./typo"
import { RenduScene, POLICES_SERVEUR } from "./RenduScene"
import { FORMATS, type Scene } from "./scene"
import { PHOTO_MAX_OCTETS, photoAutorisee, prefixeDesImages, typeDePhotoAccepte } from "./photo"
import { fetchBorne } from "@/lib/appelQuiNAttendPas"

type Police = { name: string; data: Buffer; style: "normal" | "italic"; weight: 300 | 400 | 600 | 700 | 900 }
let polices: Police[] | null = null
function chargerPolices(): Police[] {
  if (!polices) {
    // Embarquées dans le code, jamais lues sur disque (voir policesEmbarquees.ts).
    const lire = (f: keyof typeof POLICES_EMBARQUEES) => Buffer.from(POLICES_EMBARQUEES[f], "base64")
    // DM Sans en 400 (corps courant) ; chaque police du registre à SA graisse (typo.ts).
    polices = [
      { name: "DMSans", data: lire("DMSans-400.woff"), style: "normal", weight: 400 },
      ...Object.values(POLICES).filter((p, i, t) => t.findIndex(q => q.fichier === p.fichier) === i)
        .map(p => ({ name: p.famille, data: lire(p.fichier as keyof typeof POLICES_EMBARQUEES), style: p.style, weight: p.poids })),
    ]
  }
  return polices
}

export type ChargeurDePhoto = (url: string) => Promise<string | null>

/** Télécharge une photo autorisée et la rend en `data:` — null au moindre doute. */
export const chargerPhoto: ChargeurDePhoto = async url => {
  if (!photoAutorisee(url, prefixeDesImages(process.env.NEXT_PUBLIC_SUPABASE_URL))) return null
  try {
    const r = await fetchBorne(url, { redirect: "error" }, 8000)
    const type = typeDePhotoAccepte(r.headers.get("content-type"))
    if (!r.ok || !type) return null
    const annonce = Number(r.headers.get("content-length") ?? 0)
    if (annonce > PHOTO_MAX_OCTETS) return null
    const octets = Buffer.from(await r.arrayBuffer())
    if (octets.length > PHOTO_MAX_OCTETS) return null
    return `data:${type};base64,${octets.toString("base64")}`
  } catch {
    return null
  }
}

/** La scène prête pour le moteur : chaque photo en données inline, ou retirée. */
export async function avecPhotosInline(scene: Scene, charger: ChargeurDePhoto = chargerPhoto): Promise<Scene> {
  if (!scene.elements.some(e => e.photo)) return scene
  const elements = []
  for (const e of scene.elements) {
    if (!e.photo) { elements.push(e); continue }
    const donnees = await charger(e.photo.src)
    if (donnees && /^data:image\/(png|jpeg);base64,/.test(donnees)) elements.push({ ...e, photo: { ...e.photo, src: donnees } })
  }
  return { ...scene, elements }
}

export async function rendrePng(scene: Scene, largeur = FORMATS[scene.format].rendu.w, charger?: ChargeurDePhoto): Promise<Buffer> {
  const pret = await avecPhotosInline(scene, charger)
  const hauteur = Math.round((pret.h * largeur) / pret.w)
  const r = new ImageResponse(<RenduScene scene={pret} largeur={largeur} polices={POLICES_SERVEUR} />, { width: largeur, height: hauteur, fonts: chargerPolices() })
  return Buffer.from(await r.arrayBuffer())
}

export async function rendrePdfA4(scene: Scene, charger?: ChargeurDePhoto): Promise<Buffer> {
  const png = await rendrePng(scene, FORMATS.a4.rendu.w, charger)
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true })
  pdf.addImage(new Uint8Array(png), "PNG", 0, 0, 210, 297, undefined, "FAST")
  return Buffer.from(pdf.output("arraybuffer"))
}

export async function rendreFichier(scene: Scene): Promise<{ octets: Buffer; type: string; extension: "png" | "pdf" }> {
  if (FORMATS[scene.format].sortie === "pdf") return { octets: await rendrePdfA4(scene), type: "application/pdf", extension: "pdf" }
  return { octets: await rendrePng(scene), type: "image/png", extension: "png" }
}
