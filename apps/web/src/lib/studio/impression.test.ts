import { describe, it, expect } from "vitest"

// v531 — le fichier pour l'imprimeur : la géométrie de la page (fonds perdus,
// traits de coupe) et la scène étendue. Le rendu réel est dans rendreFichier.test.tsx.

import { FOND_PERDU_MM, MARGE_TECHNIQUE_MM, TRAIT_MM, avecFondsPerdus, modulesDuQr, planImprimeur, rvb } from "./impression"
import { MODELES, sceneDuProjet } from "./modeles"
import { PAPIERS, PAPIER_IDS } from "./scene"
import { qrVectoriel } from "./qr"
import { identiteDeLaPage } from "./identite"
import { nomDeFichier } from "./projets"
import { FAITS_DEMO } from "@/app/dashboard/studio/demo"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const STOCK = "https://exemple.supabase.co/storage/v1/object/public/page-assets/u/photo.jpg"

describe("la page de l'imprimeur", () => {
  it("A4 : une page de 230 × 317 mm, le format fini au milieu, l'image qui le déborde de 3 mm", () => {
    const p = planImprimeur({ w: 210, h: 297 })
    expect(p.page).toEqual({ w: 230, h: 317 })
    expect(p.fini).toEqual({ x: 10, y: 10, w: 210, h: 297 })
    expect(p.image).toEqual({ x: 7, y: 7, w: 216, h: 303 })
    expect([FOND_PERDU_MM, MARGE_TECHNIQUE_MM, TRAIT_MM]).toEqual([3, 10, 5])
  })

  it("huit traits de coupe : deux par coin, dans l'axe des bords du format fini, jamais sur l'image ni hors de la page", () => {
    for (const mm of [PAPIERS.imp_a5.mm, PAPIERS.imp_a4.mm, PAPIERS.imp_a3.mm]) {
      const p = planImprimeur(mm)
      expect(p.traits.length).toBe(8)
      const bords = { x: [p.fini.x, p.fini.x + p.fini.w], y: [p.fini.y, p.fini.y + p.fini.h] }
      let horizontaux = 0
      for (const [x1, y1, x2, y2] of p.traits) {
        const horizontal = y1 === y2
        if (horizontal) horizontaux++
        expect(horizontal || x1 === x2).toBe(true)
        // Dans l'axe d'un bord du format fini.
        expect(horizontal ? bords.y.includes(y1) : bords.x.includes(x1)).toBe(true)
        expect(Math.abs((x2 - x1) + (y2 - y1))).toBe(TRAIT_MM)
        // Dans la page…
        for (const [x, y] of [[x1, y1], [x2, y2]]) expect(x >= 0 && x <= p.page.w && y >= 0 && y <= p.page.h).toBe(true)
        // … et hors de l'image (fonds perdus compris) : un trait ne s'imprime jamais sur l'affiche.
        const dansLImage = (x: number, y: number) => x > p.image.x && x < p.image.x + p.image.w && y > p.image.y && y < p.image.y + p.image.h
        expect(dansLImage((x1 + x2) / 2, (y1 + y2) / 2)).toBe(false)
      }
      expect(horizontaux).toBe(4)
    }
  })
})

describe("la scène avec ses fonds perdus", () => {
  const scene = (id: string, plus: Record<string, string> = {}) => {
    const m = MODELES.find(x => x.id === id)!
    return sceneDuProjet(m, "a4", { ...(FAITS_DEMO as Record<string, Record<string, string>>)[m.usage], nom: "The Red Fish", qr: "https://qrowg.com/q/t", ...plus }, RF)
  }

  it("elle grandit de b sur chaque bord ; chaque texte et le QR gardent leur place et leur taille", () => {
    for (const m of MODELES.filter(x => x.formats.includes("a4"))) {
      const s = sceneDuProjet(m, "a4", { ...(FAITS_DEMO as Record<string, Record<string, string>>)[m.usage], nom: "The Red Fish", qr: "https://qrowg.com/q/t" }, RF)
      const b = 18, e = avecFondsPerdus(s, b)
      expect({ w: e.w, h: e.h }, m.id).toEqual({ w: s.w + 2 * b, h: s.h + 2 * b })
      expect(e.fond).toBe(s.fond)
      expect(e.elements.length).toBe(s.elements.length)
      for (const [i, a] of s.elements.entries()) {
        const z = e.elements[i]
        if (a.genre === "texte" || a.genre === "qr" || a.genre === "dessin") {
          expect([z.x, z.y, z.w, z.h], `${m.id}/${a.id}`).toEqual([a.x + b, a.y + b, a.w, a.h])
          expect(z.lignes).toEqual(a.lignes)
          expect(z.taille).toBe(a.taille)
        }
        // Rien ne rétrécit, rien ne sort de la page étendue par le côté où il a été prolongé.
        expect(z.w >= a.w && z.h >= a.h, `${m.id}/${a.id}`).toBe(true)
      }
    }
  })

  it("ce qui touchait le bord va jusqu'au fond perdu : la barre de « Directe », une photo de bord à bord", () => {
    const b = 18
    const d = scene("directe-fermeture"), barre = avecFondsPerdus(d, b).elements.find(x => x.id === "d_barre")!
    expect([barre.x, barre.y]).toEqual([0, 0])
    expect(barre.h).toBe(d.h + 2 * b)
    expect(barre.w).toBeCloseTo(d.elements.find(x => x.id === "d_barre")!.w + b, 5)
    const m = MODELES.find(x => x.id === "plein-cadre-plat")!
    const s = sceneDuProjet(m, "a4", { ...(FAITS_DEMO as Record<string, Record<string, string>>).plat, nom: "The Red Fish", photo: STOCK }, RF)
    const ph = avecFondsPerdus(s, b).elements.find(x => x.id === "photo")!
    expect([ph.x, ph.y, ph.w, ph.h]).toEqual([0, 0, s.w + 2 * b, s.h + 2 * b])
  })

  it("ce qui était loin du bord, ou arrondi, n'est pas étiré : le cadre d'« Encadrée » reste à sa place", () => {
    const s = scene("encadree-fermeture"), b = 18
    const avant = s.elements.find(x => x.id === "d_cadre")!, apres = avecFondsPerdus(s, b).elements.find(x => x.id === "d_cadre")!
    expect([apres.x, apres.y, apres.w, apres.h]).toEqual([avant.x + b, avant.y + b, avant.w, avant.h])
  })
})

describe("le QR en tracés", () => {
  it("chaque module sombre du tracé est retrouvé, ligne par ligne, dans la matrice", () => {
    const q = qrVectoriel("https://qrowg.com/q/tableRF")!
    const ms = modulesDuQr(q.chemin)
    expect(ms.length).toBe((q.chemin.match(/M/g) ?? []).length)
    expect(ms.length).toBeGreaterThan(100)
    for (const m of ms) expect(m.x >= 4 && m.y >= 4 && m.l >= 1 && m.x + m.l <= q.modules - 4 && m.y < q.modules - 4).toBe(true)
    expect(modulesDuQr("n'importe quoi")).toEqual([])
  })

  it("une couleur n'est lue que si elle est pleine et en hexadécimal", () => {
    expect(rvb("#C8102E")).toEqual([200, 16, 46])
    expect(rvb("#fff")).toEqual([255, 255, 255])
    for (const v of ["rgba(0,0,0,0.5)", "red", "", "#12345", "#GGGGGG"]) expect(rvb(v), v).toBeNull()
  })
})

describe("les fichiers d'imprimeur parmi les papiers", () => {
  it("A5, A4 et A3 : au format fini, 300 points par pouce en A5 et A4, un nom de fichier qui le dit", () => {
    const imp = PAPIER_IDS.filter(p => PAPIERS[p].imprimeur)
    expect(imp).toEqual(["imp_a5", "imp_a4", "imp_a3"])
    for (const p of ["imp_a5", "imp_a4"] as const) expect(Math.round(PAPIERS[p].rendu / (PAPIERS[p].mm.w / 25.4)), p).toBe(300)
    // L'A3 reprend les pixels de l'A4 : sa propre aide dit sa définition réelle, pas 300.
    expect(Math.round(PAPIERS.imp_a3.rendu / (297 / 25.4))).toBe(212)
    expect(PAPIERS.imp_a3.aide).toMatch(/210 points par pouce/)
    expect(PAPIERS.imp_a3.aide).not.toMatch(/300/)
    expect(nomDeFichier("Menu du jour", "imp_a4", 3, "pdf")).toBe("menu-du-jour-imprimeur-a4-v3.pdf")
  })
})
