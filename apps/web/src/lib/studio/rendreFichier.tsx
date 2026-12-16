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
import { FORMATS, PAPIERS, type PapierId, type Scene } from "./scene"
import { PHOTO_MAX_OCTETS, photoAutorisee, prefixeDesImages, typeDePhotoAccepte } from "./photo"
import { fetchBorne } from "@/lib/appelQuiNAttendPas"
import { pngRetourne } from "./pngTourne"
import { FOND_PERDU_MM, avecFondsPerdus, modulesDuQr, planImprimeur, rvb, sceneDesTextes, tracesDuSvg, type Trace } from "./impression"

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

/**
 * LES TEXTES EN TRACÉS (v532) : la scène réduite à ses textes, rendue par le MÊME
 * moteur que l'image (`satori`, à la version que Next embarque — voir la note de
 * package.json dans la feuille de route) mais en contours au lieu de pixels.
 * Les coordonnées sont celles de l'image rendue à `largeur` pixels.
 */
export async function tracesDesTextes(scene: Scene, largeur: number): Promise<Trace[]> {
  const textes = sceneDesTextes(scene)
  if (!textes.elements.length) return []
  const { default: satori } = await import("satori")
  const svg = await satori(<RenduScene scene={textes} largeur={largeur} polices={POLICES_SERVEUR} />, { width: largeur, height: Math.round((textes.h * largeur) / textes.w), fonts: chargerPolices(), embedFont: true })
  return tracesDuSvg(svg)
}

/**
 * LE CHEVALET DE TABLE (v530) : une feuille A4, deux bandes à couper, chacune pliée
 * en deux faces A6. La face du haut est posée tête en bas : une fois la bande pliée
 * et posée sur sa tranche, les deux faces se lisent à l'endroit. La face est rendue
 * une fois (200 ppp en A6), puis ses pixels sont retournés (`pngRetourne`) : le
 * moteur ne sait pas tourner une scène entière, le QR en disparaissait. Un trait
 * vertical dit où couper, un trait horizontal où plier.
 */
export async function rendrePdfChevalet(scene: Scene, charger?: ChargeurDePhoto): Promise<Buffer> {
  const endroit = await rendrePng(scene, Math.floor(PAPIERS.chevalet.rendu / 2), charger)
  const envers = pngRetourne(endroit)
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true })
  const w = 105, h = 148.5
  for (const x of [0, w]) {
    pdf.addImage(new Uint8Array(envers), "PNG", x, 0, w, h, "envers", "FAST")
    pdf.addImage(new Uint8Array(endroit), "PNG", x, h, w, h, "endroit", "FAST")
  }
  pdf.setDrawColor(128, 128, 128)
  pdf.setLineWidth(0.2)
  pdf.line(w, 0, w, 297) // couper
  pdf.setLineDashPattern([2, 2], 0)
  pdf.line(0, h, 210, h) // plier
  return Buffer.from(pdf.output("arraybuffer"))
}

/**
 * LE FICHIER POUR L'IMPRIMEUR (v531) : une page plus grande que le format fini, qui
 * porte l'affiche avec 3 mm de fonds perdus et ses huit traits de coupe.
 *   · L'image est rendue par le même moteur que l'aperçu, à 300 points par pouce.
 *   · Le QR est redessiné PAR-DESSUS en tracés : il reste net à n'importe quelle
 *     échelle, là où le PDF courant le sortait en pixels.
 *   · Les TEXTES aussi (v532), lettre par lettre, avec le crénage et les
 *     ligatures de leur police. Restent à l'image : un halo, une ombre (le texte
 *     net est posé dessus), un texte tourné, translucide ou recouvert.
 *   · La page déclare son format fini et son fond perdu (TrimBox, BleedBox) : le
 *     logiciel d'imposition de l'imprimeur les lit.
 */
export async function rendrePdfImprimeur(scene: Scene, papier: PapierId, charger?: ChargeurDePhoto): Promise<Buffer> {
  const p = PAPIERS[papier]
  const parMm = scene.w / p.mm.w // px de scène par mm de papier
  const etendue = avecFondsPerdus(scene, FOND_PERDU_MM * parMm)
  const largeur = Math.round((p.rendu * etendue.w) / scene.w)
  const png = await rendrePng(etendue, largeur, charger)
  // Sans tracés, le fichier reste juste : les textes sont dans l'image, à 300 points par pouce.
  const traces = await tracesDesTextes(etendue, largeur).catch(e => { console.error("[studio] textes en tracés indisponibles :", e instanceof Error ? e.message : e); return [] as Trace[] })
  const plan = planImprimeur(p.mm)
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ unit: "mm", format: [plan.page.w, plan.page.h], orientation: "portrait", compress: true })
  pdf.addImage(new Uint8Array(png), "PNG", plan.image.x, plan.image.y, plan.image.w, plan.image.h, undefined, "FAST")
  for (const e of scene.elements) {
    if (e.genre !== "qr" || !e.qr) continue
    const clair = rvb(e.qr.clair), sombre = rvb(e.qr.sombre)
    if (!clair || !sombre) continue // couleur inattendue : le QR de l'image reste seul
    const x = plan.fini.x + e.x / parMm, y = plan.fini.y + e.y / parMm, cote = e.w / parMm, u = cote / e.qr.modules, r = e.rayon / parMm
    pdf.setFillColor(...clair)
    if (r > 0) pdf.roundedRect(x, y, cote, cote, r, r, "F"); else pdf.rect(x, y, cote, cote, "F")
    pdf.setFillColor(...sombre)
    for (const m of modulesDuQr(e.qr.chemin)) pdf.rect(x + m.x * u, y + m.y * u, m.l * u, u, "F")
  }
  // Les textes : un pixel de l'image → des millimètres de la page.
  const mm = plan.image.w / largeur
  const X = (v: number) => plan.image.x + v * mm, Y = (v: number) => plan.image.y + v * mm
  for (const t of traces) {
    pdf.setFillColor(...t.couleur)
    for (const s of t.segments) {
      if (s.op === "m") pdf.moveTo(X(s.c[0]), Y(s.c[1]))
      else if (s.op === "l") pdf.lineTo(X(s.c[0]), Y(s.c[1]))
      else if (s.op === "c") pdf.curveTo(X(s.c[0]), Y(s.c[1]), X(s.c[2]), Y(s.c[3]), X(s.c[4]), Y(s.c[5]))
      else pdf.close()
    }
    pdf.fill()
  }
  pdf.setDrawColor(0, 0, 0)
  pdf.setLineWidth(0.1)
  for (const [x1, y1, x2, y2] of plan.traits) pdf.line(x1, y1, x2, y2)
  // Les boîtes de la page, en points depuis le coin bas-gauche.
  const pt = (mm: number) => (mm * 72) / 25.4
  const boite = (b: { x: number; y: number; w: number; h: number }) => ({ bottomLeftX: pt(b.x), bottomLeftY: pt(plan.page.h - b.y - b.h), topRightX: pt(b.x + b.w), topRightY: pt(plan.page.h - b.y) })
  const page = pdf.getCurrentPageInfo().pageContext as { trimBox: unknown; bleedBox: unknown }
  page.trimBox = boite(plan.fini)
  page.bleedBox = boite(plan.image)
  return Buffer.from(pdf.output("arraybuffer"))
}

/** L'affiche sur un autre papier (v530) : la même scène, une autre feuille. */
export async function rendrePapier(scene: Scene, papier: PapierId, charger?: ChargeurDePhoto): Promise<Buffer> {
  if (papier === "chevalet") return rendrePdfChevalet(scene, charger)
  if (PAPIERS[papier].imprimeur) return rendrePdfImprimeur(scene, papier, charger)
  const p = PAPIERS[papier]
  const png = await rendrePng(scene, p.rendu, charger)
  const { jsPDF } = await import("jspdf")
  const pdf = new jsPDF({ unit: "mm", format: p.feuille, orientation: "portrait", compress: true })
  pdf.addImage(new Uint8Array(png), "PNG", 0, 0, p.mm.w, p.mm.h, undefined, "FAST")
  return Buffer.from(pdf.output("arraybuffer"))
}

export async function rendreFichier(scene: Scene, papier?: PapierId): Promise<{ octets: Buffer; type: string; extension: "png" | "pdf" }> {
  if (papier) return { octets: await rendrePapier(scene, papier), type: "application/pdf", extension: "pdf" }
  if (FORMATS[scene.format].sortie === "pdf") return { octets: await rendrePdfA4(scene), type: "application/pdf", extension: "pdf" }
  return { octets: await rendrePng(scene), type: "image/png", extension: "png" }
}
