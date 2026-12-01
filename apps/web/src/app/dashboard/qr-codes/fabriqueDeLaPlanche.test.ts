import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { sansCommentaires } from "@/lib/codeSeul"
import { fabriquerLaPlanche, fabriquerLeLot, nomDeLaPlanche, nomDuLot, phraseDeLaPlanche, phraseDuLot, pxPourImpression, type Archive, type Feuille } from "./fabriqueDeLaPlanche"
import { batchFilenames } from "./batchQr"
import { parseBatchInput } from "./batchQr"
import { verrouDe } from "./droitsDuStudio"
import { minPlanFor } from "@/lib/plans"
import { supportById, pageMmOf } from "./printSupports"

// « Plusieurs QR d'un coup » — la planche à massicoter, jouée sans navigateur.
//
// Un restaurant qui veut un QR par table en veut vingt. L'ancien Studio savait
// le faire ; v276 l'a supprimé avec lui, et le Studio compact ne l'a jamais
// repris — alors que la grille publique vend « Création en masse par import
// CSV » au palier le plus haut. La promesse était donc VIDE depuis le
// 18 novembre, et les trois moteurs (batchQr, impositionLayout, printSupports)
// restaient verts, testés, appelés par personne (relevé du 1er décembre, v424).

const A4 = pageMmOf(supportById("a4")!)

/** Un faux PDF : il note les gestes qu'on lui demande, et rien d'autre. */
function feuilleDEssai() {
  const gestes: string[] = []
  const images: { x: number; y: number; w: number; h: number; donnees: string }[] = []
  let pages = 1
  const feuille: Feuille = {
    addPage() { pages++; gestes.push("page") },
    addImage(donnees, format, x, y, w, h) { gestes.push(`image:${format}`); images.push({ x, y, w, h, donnees }) },
    setDrawColor() { gestes.push("couleur") },
    setLineWidth() { gestes.push("trait") },
    rect(x, y, w, h) { gestes.push(`cadre:${x},${y}`); void w; void h },
  }
  return { feuille, gestes, images, pages: () => pages }
}

const lignes = (n: number) =>
  parseBatchInput(Array.from({ length: n }, (_, i) => `https://qrowg.com/t${i + 1}, Table ${i + 1}`).join("\n")).rows

const dessineTout = async (_v: string, px: number) => `data:image/png;base64,PX${px}`

describe("la planche d'un commerce", () => {
  it("douze tables tiennent sur une feuille A4, sans en ouvrir une seconde", async () => {
    const f = feuilleDEssai()
    const r = await fabriquerLaPlanche(f.feuille, { lignes: lignes(12), pageMm: A4, tailleMm: 40, traitsDeCoupe: false }, dessineTout)
    expect(r).toEqual({ ok: true, posees: 12, pages: 1 })
    expect(f.images).toHaveLength(12)
    expect(f.gestes.filter(g => g === "page"), "aucune page de plus que nécessaire").toEqual([])
  })

  it("trente tables en demandent deux, et la seconde s'ouvre une seule fois", async () => {
    const f = feuilleDEssai()
    const r = await fabriquerLaPlanche(f.feuille, { lignes: lignes(30), pageMm: A4, tailleMm: 40, traitsDeCoupe: false }, dessineTout)
    expect(r.ok).toBe(true)
    expect((r as { pages: number }).pages).toBe(2)
    expect(f.gestes.filter(g => g === "page")).toHaveLength(1)
    expect(f.images).toHaveLength(30)
  })

  it("chaque QR est posé à sa place, carré, en millimètres", async () => {
    const f = feuilleDEssai()
    await fabriquerLaPlanche(f.feuille, { lignes: lignes(4), pageMm: A4, tailleMm: 40, traitsDeCoupe: false }, dessineTout)
    for (const im of f.images) {
      expect(im.w, "un QR n'est pas étiré").toBe(im.h)
      expect(im.w).toBeCloseTo(40, 5)
      expect(im.x, "dans la feuille, marge comprise").toBeGreaterThanOrEqual(10)
      expect(im.x + im.w).toBeLessThanOrEqual(A4.w - 10 + 0.001)
      expect(im.y + im.h).toBeLessThanOrEqual(A4.h - 10 + 0.001)
    }
    // Quatre QR de 40 mm : une rangée de quatre, donc des `y` identiques.
    expect(new Set(f.images.map(i => i.y)).size).toBe(1)
    expect(new Set(f.images.map(i => i.x)).size).toBe(4)
  })

  it("le QR est dessiné pour l'imprimeur, pas pour l'écran", async () => {
    const f = feuilleDEssai()
    await fabriquerLaPlanche(f.feuille, { lignes: lignes(1), pageMm: A4, tailleMm: 40, traitsDeCoupe: false }, dessineTout)
    // 40 mm à 300 points par pouce = 472 px. À 512 px (la taille de l'écran),
    // un QR de 50 mm sort flou.
    expect(f.images[0].donnees).toBe("data:image/png;base64,PX472")
  })

  it("les traits de coupe encadrent chaque QR, et seulement si on les demande", async () => {
    const avec = feuilleDEssai()
    await fabriquerLaPlanche(avec.feuille, { lignes: lignes(3), pageMm: A4, tailleMm: 40, traitsDeCoupe: true }, dessineTout)
    expect(avec.gestes.filter(g => g.startsWith("cadre:"))).toHaveLength(3)

    const sans = feuilleDEssai()
    await fabriquerLaPlanche(sans.feuille, { lignes: lignes(3), pageMm: A4, tailleMm: 40, traitsDeCoupe: false }, dessineTout)
    expect(sans.gestes.filter(g => g.startsWith("cadre:"))).toEqual([])
  })

  it("une feuille plus grande en tient plus, et un QR plus grand moins", async () => {
    const a3 = pageMmOf(supportById("a3")!)
    const f = feuilleDEssai()
    const surA3 = await fabriquerLaPlanche(f.feuille, { lignes: lignes(24), pageMm: a3, tailleMm: 40, traitsDeCoupe: false }, dessineTout)
    expect((surA3 as { pages: number }).pages, "24 QR de 40 mm tiennent sur une A3").toBe(1)

    const g = feuilleDEssai()
    const grosSurA4 = await fabriquerLaPlanche(g.feuille, { lignes: lignes(24), pageMm: A4, tailleMm: 50, traitsDeCoupe: false }, dessineTout)
    expect((grosSurA4 as { pages: number }).pages, "en 50 mm sur A4, il en faut deux").toBeGreaterThan(1)
  })
})

describe("la planche refuse plutôt que de gâcher du papier", () => {
  it("un seul QR manquant : rien ne part, et on dit combien", async () => {
    const f = feuilleDEssai()
    const r = await fabriquerLaPlanche(
      f.feuille, { lignes: lignes(6), pageMm: A4, tailleMm: 40, traitsDeCoupe: true },
      async (v, px) => (v.endsWith("t3") ? null : `data:image/png;base64,PX${px}`),
    )
    expect(r.ok, "le commerçant ne verrait le trou qu'après l'impression").toBe(false)
    expect((r as { refus: string }).refus).toContain("1 QR sur 6")
    expect((r as { posees: number }).posees).toBe(5)
  })

  it("aucun QR dessiné : on le dit autrement", async () => {
    const f = feuilleDEssai()
    const r = await fabriquerLaPlanche(f.feuille, { lignes: lignes(3), pageMm: A4, tailleMm: 40, traitsDeCoupe: false }, async () => null)
    expect(r.ok).toBe(false)
    expect((r as { refus: string }).refus).toContain("Aucun QR")
  })

  it("une liste vide ne fabrique pas une feuille blanche", async () => {
    const f = feuilleDEssai()
    const r = await fabriquerLaPlanche(f.feuille, { lignes: [], pageMm: A4, tailleMm: 40, traitsDeCoupe: true }, dessineTout)
    expect(r.ok).toBe(false)
    expect(f.gestes, "et on ne dessine rien du tout").toEqual([])
  })
})

describe("ce que l'écran annonce avant de lancer", () => {
  it("la phrase dit le nombre de feuilles, au singulier comme au pluriel", () => {
    expect(phraseDeLaPlanche(0, 24, 0, "A4")).toContain("Collez votre liste")
    expect(phraseDeLaPlanche(12, 24, 1, "A4")).toBe("12 QR · 24 par feuille A4 · 1 feuille à imprimer.")
    expect(phraseDeLaPlanche(30, 24, 2, "A4")).toContain("2 feuilles à imprimer")
  })

  it("le nom du fichier porte la feuille et le nombre", () => {
    expect(nomDeLaPlanche("a4", 12)).toBe("qrowg-planche-a4-12.pdf")
  })

  it("la résolution d'impression est bornée des deux côtés", () => {
    expect(pxPourImpression(40)).toBe(472)
    expect(pxPourImpression(50)).toBe(591)
    expect(pxPourImpression(1), "jamais sous 256 px, même minuscule").toBe(256)
    expect(pxPourImpression(1000), "ni au-dessus de 2400 : une feuille de 50 QR y passerait la minute").toBe(2400)
    expect(pxPourImpression(0)).toBe(256)
    expect(pxPourImpression(Number.NaN)).toBe(256)
  })
})

describe("l'autre sortie : des fichiers séparés", () => {
  /** Une fausse archive : elle note ce qu'on y met. */
  function archiveDEssai() {
    const dedans: { nom: string; taille: number }[] = []
    const archive: Archive = { file: (nom, contenu) => dedans.push({ nom, taille: (contenu as Blob).size ?? 0 }) }
    return { archive, dedans }
  }
  const unFichier = async () => new Blob(["<svg/>"], { type: "image/svg+xml" })

  it("un fichier par ligne, nommé d'après l'étiquette du support", async () => {
    const l = lignes(3)
    const a = archiveDEssai()
    const r = await fabriquerLeLot(a.archive, l, batchFilenames(l, "png"), unFichier)
    expect(r).toEqual({ ok: true, posees: 3, pages: 0 })
    expect(a.dedans.map(f => f.nom)).toEqual(["table-1.png", "table-2.png", "table-3.png"])
  })

  it("un seul fichier manquant : l'archive ne part pas", async () => {
    // Une archive à trous se découvre à l'ouverture, souvent chez l'imprimeur.
    const l = lignes(4)
    const a = archiveDEssai()
    const r = await fabriquerLeLot(a.archive, l, batchFilenames(l, "svg"), async v => (v.endsWith("t2") ? null : await unFichier()))
    expect(r.ok).toBe(false)
    expect((r as { refus: string }).refus).toContain("1 QR sur 4")
    expect((r as { refus: string }).refus).toContain("archive")
  })

  it("aucun fichier, ou une liste vide : on le dit sans fabriquer", async () => {
    const l = lignes(2)
    const vide = archiveDEssai()
    expect((await fabriquerLeLot(vide.archive, l, batchFilenames(l, "png"), async () => null)).ok).toBe(false)
    expect((await fabriquerLeLot(vide.archive, [], [], unFichier)).ok).toBe(false)
    expect(vide.dedans).toEqual([])
  })

  it("autant de noms que de lignes, sinon rien", async () => {
    // Un décalage entre les noms et les lignes mettrait le QR de la table 3 dans
    // le fichier de la table 2 : le commerçant collerait le mauvais QR.
    const a = archiveDEssai()
    const r = await fabriquerLeLot(a.archive, lignes(3), ["un.png"], unFichier)
    expect(r.ok).toBe(false)
    expect(a.dedans).toEqual([])
  })

  it("le nom de l'archive et sa phrase disent le compte", () => {
    expect(nomDuLot(12)).toBe("qrowg-lot-12.zip")
    expect(phraseDuLot(0, "png")).toContain("Collez votre liste")
    expect(phraseDuLot(1, "png")).toContain("1 fichier PNG")
    expect(phraseDuLot(12, "svg")).toContain("12 fichiers SVG (vectoriel)")
  })
})

describe("qui a droit à la planche", () => {
  it("la capacité vendue décide, pas un rang écrit à la main", () => {
    // La grille publique promet « Création en masse par import CSV » au palier le
    // plus haut. La garde des capacités (lib/capaciteQuiDecide) vérifiait que
    // la capacité `dynEnMasse` est LUE quelque part — elle l’était, par
    // /api/qr-instant/bulk, l'autre moitié de l'import en masse.
    // Elle ne pouvait pas voir qu’aucun écran du Studio ne l’offrait plus.
    const ferme = verrouDe("free", { type: "lot" })
    expect(ferme, "le plan gratuit ne l’a pas").not.toBeNull()
    expect(ferme!.plan).toBe(minPlanFor("dynEnMasse"))
    expect(ferme!.phrase).toContain("inclus dès la formule")
    expect(verrouDe("pro", { type: "lot" }), "Établissement non plus").not.toBeNull()
    expect(verrouDe("business", { type: "lot" }), "Multi-sites, oui").toBeNull()
  })

  it("et l’écran renvoie vers la formule au lieu de fabriquer", () => {
    const ecran = sansCommentaires(fs.readFileSync(path.join(__dirname, "PlancheDeQr.tsx"), "utf8"))
    expect(ecran).toContain("if (verrou) { surVerrou(verrou); return }")
  })
})

describe("garde : la planche reste branchée", () => {
  const ici = (f: string) => sansCommentaires(fs.readFileSync(path.join(__dirname, f), "utf8"))

  it("le Studio monte l'écran, et l'écran appelle les trois moteurs", () => {
    // C'est tout le sujet de ce lot : les moteurs étaient testés et verts, sans
    // personne pour les appeler. Un test qui passe ne prouve pas qu'un écran
    // tourne — cette garde, si.
    const studio = ici("QRStudioZero.tsx")
    expect(studio, "l'écran n'est plus monté").toContain("<PlancheDeQr")
    expect(studio).toContain('verrouDe(userPlan, { type: "lot" })')

    const ecran = ici("PlancheDeQr.tsx")
    for (const moteur of ["./batchQr", "./impositionLayout", "./printSupports", "./fabriqueDeLaPlanche"]) {
      expect(ecran, `${moteur} n'est plus appelé`).toContain(moteur)
    }
  })

  it("les deux sorties sont offertes, et leurs bibliothèques chargées au clic", () => {
    const ecran = ici("PlancheDeQr.tsx")
    expect(ecran, "la feuille à découper").toContain("fabriquerLaPlanche(")
    expect(ecran, "les fichiers séparés").toContain("fabriquerLeLot(")
    // jspdf et jszip pèsent lourd : ils n'entrent dans aucun paquet avant le
    // clic. Un import statique les mettrait dans le bundle du Studio, chargé à
    // chaque ouverture de l'écran.
    expect(ecran).toContain('await import("jspdf")')
    expect(ecran).toContain('await import("jszip")')
    expect(ecran).not.toMatch(/^import .*from "js(pdf|zip)"/m)
  })

  it("et la fabrication reste hors du composant, donc jouable", () => {
    const ecran = ici("PlancheDeQr.tsx")
    expect(ecran).toContain("fabriquerLaPlanche(")
    expect(ecran, "un seul endroit décide de la résolution").not.toContain("25.4")
    expect(ecran, "et un seul décide quoi faire d'un QR manquant").not.toContain("n'ont pas pu être dessinés")
  })
})
