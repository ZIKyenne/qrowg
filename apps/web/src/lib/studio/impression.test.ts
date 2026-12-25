import { describe, it, expect } from "vitest"

// v531 — le fichier pour l'imprimeur : la géométrie de la page (fonds perdus,
// traits de coupe) et la scène étendue. Le rendu réel est dans rendreFichier.test.tsx.

import { FOND_PERDU_MM, MARGE_TECHNIQUE_MM, TRAIT_MM, avecFondsPerdus, idsDesTextesTraces, modulesDuQr, planImprimeur, rvb, sceneDesTextes, segmentsDuTrace, tracesDuSvg } from "./impression"
import { THEMES } from "./banque"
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

const scene = (id: string, plus: Record<string, string> = {}) => {
  const m = MODELES.find(x => x.id === id)!
  return sceneDuProjet(m, "a4", { ...(FAITS_DEMO as Record<string, Record<string, string>>)[m.usage], nom: "The Red Fish", qr: "https://qrowg.com/q/t", ...plus }, RF)
}

describe("la scène avec ses fonds perdus", () => {
  it("elle grandit de b sur chaque bord ; chaque texte et le QR gardent leur place et leur taille", () => {
    for (const m of MODELES.filter(x => x.formats.includes("a4"))) {
      const s = sceneDuProjet(m, "a4", { ...(FAITS_DEMO as Record<string, Record<string, string>>)[m.usage], nom: "The Red Fish", signer: "oui", qr: "https://qrowg.com/q/t" }, RF)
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
  }, 600_000)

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
    // v533 : chacun dit que ses couleurs sont en CMJN, et ce que cela change à l'œil.
    for (const p of imp) expect(PAPIERS[p].aide, p).toMatch(/CMJN.*plus sourdes qu'à l'écran/)
    expect(nomDeFichier("Menu du jour", "imp_a4", 3, "pdf")).toBe("menu-du-jour-imprimeur-a4-v3.pdf")
  })
})

// ── v532 : les textes en tracés ──────────────────────────────────────────────
describe("les textes en tracés", () => {
  it("sur l'affiche de chacun des styles, TOUS les textes se redessinent en tracés", () => {
    for (const t of THEMES) {
      const s = scene(`${t.id}-fermeture`)
      const textes = s.elements.filter(e => e.genre === "texte")
      expect(textes.length, t.id).toBeGreaterThan(3)
      expect([...idsDesTextesTraces(s)].sort(), t.id).toEqual(textes.map(e => e.id).sort())
    }
  })

  it("reste à l'image : un texte tourné, translucide, d'une couleur non pleine, ou recouvert par ce qui reste à l'image", () => {
    const s = scene("directe-fermeture")
    const [a, b, c, d] = s.elements.filter(e => e.genre === "texte").map(e => e.id)
    const modifiee = { ...s, elements: s.elements.map(e => e.id === a ? { ...e, rotation: -6 } : e.id === b ? { ...e, opacite: 0.5 } : e.id === c ? { ...e, couleur: "rgba(255,255,255,0.8)" } : e) }
    const ids = idsDesTextesTraces(modifiee)
    for (const id of [a, b, c]) expect(ids.has(id), id).toBe(false)
    expect(ids.has(d)).toBe(true)
    // Un aplat posé APRÈS le texte et qui le croise : le tracé passerait devant lui.
    const cible = s.elements.find(e => e.id === d)!
    const recouvert = { ...s, elements: [...s.elements, { ...s.elements.find(e => e.genre !== "texte")!, id: "cache", genre: "pastille" as const, x: cible.x + 10, y: cible.y + 5, w: 40, h: 40 }] }
    expect(idsDesTextesTraces(recouvert).has(d)).toBe(false)
    // Posé avant le texte (dessous), il ne gêne pas.
    expect(idsDesTextesTraces({ ...s, elements: [recouvert.elements[recouvert.elements.length - 1], ...s.elements] }).has(d)).toBe(true)
    // Un texte tourné reste à l'image : il compte lui-même parmi ce qui peut recouvrir un texte posé avant lui.
    const i = s.elements.findIndex(e => e.id === d)
    const tourneDevant = { ...s, elements: [...s.elements.slice(0, i + 1), { ...cible, id: "tourne", rotation: 8 }, ...s.elements.slice(i + 1)] }
    expect(idsDesTextesTraces(tourneDevant).has(d)).toBe(false)
  })

  it("la scène des textes : rien que les textes à tracer, sans fond, sans halo ni ombre, à la même place", () => {
    const s = scene("neon-fermeture")
    expect(s.elements.some(e => e.genre === "texte" && e.lueur)).toBe(true)
    const t = sceneDesTextes(s)
    expect(t.fond).toBe("transparent")
    expect([t.w, t.h]).toEqual([s.w, s.h])
    expect(t.elements.every(e => e.genre === "texte" && !("lueur" in e) && !("ombre" in e))).toBe(true)
    for (const e of t.elements) { const o = s.elements.find(x => x.id === e.id)!; expect([e.x, e.y, e.w, e.h, e.lignes]).toEqual([o.x, o.y, o.w, o.h, o.lignes]) }
  })

  it("un tracé se lit pas à pas ; une courbe quadratique devient la même courbe en cubique", () => {
    expect(segmentsDuTrace("M10 20L30 20Q40 20 40 30Z")).toEqual([
      { op: "m", c: [10, 20] }, { op: "l", c: [30, 20] },
      { op: "c", c: [30 + (2 / 3) * 10, 20, 40, 30 + (2 / 3) * -10, 40, 30] }, { op: "h" },
    ])
    // Nombres collés par leur signe, cubique déjà là.
    expect(segmentsDuTrace("M1.5-2C0 0 1 1 2-3z")).toEqual([{ op: "m", c: [1.5, -2] }, { op: "c", c: [0, 0, 1, 1, 2, -3] }, { op: "h" }])
    // Tout ce qu'on ne sait pas dessiner à l'identique est refusé en bloc.
    for (const d of ["", "M1 2A5 5 0 0 1 3 4", "M1 2H5", "M1 2L3", "m1 2l3 4"]) expect(segmentsDuTrace(d), d).toBeNull()
  })

  it("d'un SVG du moteur, seuls les tracés nus (une couleur pleine, un contour) sont repris", () => {
    const svg = '<svg><mask id="m"><rect x="0" y="0" width="5" height="5" fill="#fff"/></mask><g mask="url(#m)">'
      + '<path fill="#C8102E" d="M0 0L1 0L1 1Z"/>'
      + '<path fill="#fff" d="M0 0L1 0L1 1Z" transform="matrix(1,0,0,1,2,2)"/>'
      + '<path fill="rgba(0,0,0,0.5)" d="M0 0L1 0L1 1Z"/>'
      + '<path fill="#000" d="M0 0A1 1 0 0 1 1 1Z"/>'
      + '<path fill="none" stroke="#000" d="M0 0L1 0"/></g></svg>'
    expect(tracesDuSvg(svg)).toEqual([{ couleur: [200, 16, 46], segments: [{ op: "m", c: [0, 0] }, { op: "l", c: [1, 0] }, { op: "l", c: [1, 1] }, { op: "h" }] }])
    expect(tracesDuSvg("<svg></svg>")).toEqual([])
  })
})
