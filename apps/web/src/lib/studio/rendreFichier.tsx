import "server-only"

// rendreFichier — la scène devient un fichier, côté serveur.
//
// PNG : next/og (`ImageResponse`), déjà employé par le produit pour les images
// de partage — aucune dépendance ajoutée, et le même composant `RenduScene`
// que l'aperçu. PDF A4 : la même scène rendue à 200 ppp puis posée pleine page
// par jsPDF (déjà au projet), compressée.
//
// Le moteur ne charge AUCUNE ressource distante : polices embarquées, pas
// d'image d'URL. Une scène ne peut donc pas lui faire appeler un serveur tiers.

import { ImageResponse } from "next/og"
import { readFileSync } from "node:fs"
import { RenduScene, POLICES_SERVEUR } from "./RenduScene"
import { FORMATS, type Scene } from "./scene"

type Police = { name: string; data: Buffer; style: "normal"; weight: 400 | 600 }
let polices: Police[] | null = null
function chargerPolices(): Police[] {
  if (!polices) {
    const lire = (f: string) => readFileSync(new URL(`./polices/${f}`, import.meta.url))
    polices = [
      { name: "DMSans", data: lire("DMSans-400.woff"), style: "normal", weight: 400 },
      { name: "DMSans", data: lire("DMSans-600.woff"), style: "normal", weight: 600 },
      { name: "Cormorant", data: lire("Cormorant-600.woff"), style: "normal", weight: 600 },
    ]
  }
  return polices
}

export async function rendrePng(scene: Scene, largeur = FORMATS[scene.format].rendu.w): Promise<Buffer> {
  const hauteur = Math.round((scene.h * largeur) / scene.w)
  const r = new ImageResponse(<RenduScene scene={scene} largeur={largeur} polices={POLICES_SERVEUR} />, { width: largeur, height: hauteur, fonts: chargerPolices() })
  return Buffer.from(await r.arrayBuffer())
}

export async function rendrePdfA4(scene: Scene): Promise<Buffer> {
  const png = await rendrePng(scene, FORMATS.a4.rendu.w)
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true })
  pdf.addImage(new Uint8Array(png), "PNG", 0, 0, 210, 297, undefined, "FAST")
  return Buffer.from(pdf.output("arraybuffer"))
}

export async function rendreFichier(scene: Scene): Promise<{ octets: Buffer; type: string; extension: "png" | "pdf" }> {
  if (FORMATS[scene.format].sortie === "pdf") return { octets: await rendrePdfA4(scene), type: "application/pdf", extension: "pdf" }
  return { octets: await rendrePng(scene), type: "image/png", extension: "png" }
}
