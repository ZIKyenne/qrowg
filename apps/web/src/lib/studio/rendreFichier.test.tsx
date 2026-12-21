import { describe, it, expect, vi } from "vitest"

// Le VRAI moteur de rendu (next/og + jsPDF), pas un double : un PNG aux
// dimensions exactes du format, un PDF A4 qui s'ouvre et reste léger (il part
// en pièce jointe). Tous les modèles, tous leurs formats, avec des faits de
// LEUR usage, sur DEUX identités (bar sombre à empattements, boulangerie
// claire sans empattements). Le QR de l'affiche est relu par un décodeur
// (jsQR) dans le fichier produit, à sa taille d'impression : il doit rendre
// exactement l'adresse posée par le serveur.

vi.mock("server-only", () => ({}))

import { inflateSync, deflateSync } from "node:zlib"
import { PHOTO_ILLISIBLE } from "./causeDEchec"
import { rendrePng, rendrePdfA4, rendrePapier, rendreFichier, avecPhotosInline, tracesDesTextes } from "./rendreFichier"
import { pngRetourne } from "./pngTourne"
import { avecFiligrane, estUnFiligrane } from "./filigrane"
import { avecFondsPerdus, modulesDuQr, sceneDesTextes } from "./impression"
import { versCmjn } from "./cmjn"
import { FORMATS } from "./scene"
import { MODELES, sceneDuProjet, ecransDu } from "./modeles"
import { identiteDeLaPage, type Identite } from "./identite"
import { MENTION_ALCOOL } from "./projets"
import { THEMES } from "./banque"
import { largeurDe, MARGE_DE_MESURE } from "./chasse"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const BOUL = identiteDeLaPage({ title: "Fournil des Halles", theme: { bg: "#F7F1E6", text: "#3B2A1E", primary: "#9C4A1A", accent: "#7A5A1E", muted: "#6E5B4A", fontDisplay: "DM Sans" } }, [])
const QR = "https://qrowg.com/q/tableRF"
const STOCK = "https://base.supabase.test/storage/v1/object/public/page-assets/"

const PROGRAMME: Record<string, string> = { titre: "Programme de décembre", nombre: "6", periode_type: "mois", periode_debut: "2026-12-01", periode_fin: "2026-12-31", message: "", mention: MENTION_ALCOOL }
for (let i = 1; i <= 6; i++) Object.assign(PROGRAMME, { [`e${i}_date`]: `2026-12-${String(i * 4).padStart(2, "0")}`, [`e${i}_titre`]: ["Beaujolais nouveau", "Quiz musical", "Karaoké", "Années 80-90", "Réveillon", "Concert acoustique"][i - 1], [`e${i}_heure`]: "21h", [`e${i}_statut`]: i === 3 ? "annulee" : "prevue" })
const FAITS: Record<string, Record<string, string>> = {
  fermeture: { surtitre: "Fermeture exceptionnelle", debut: "2026-12-24", fin: "2026-12-26", reouverture: "2026-12-27", message: "Belles fêtes à tous !" },
  soiree: { surtitre: "Soirée", titre: "Années 80-90", date: "2026-12-19", heure: "21h", description: "Le DJ de la maison aux platines, déguisement conseillé.", prix: "Entrée libre", lieu: "", statut: "prevue", date_initiale: "", message: "", mention: MENTION_ALCOOL },
  programme: PROGRAMME,
  horaires: { surtitre: "Nos horaires", nombre: "4", date_effet: "2027-01-05", note: "Cuisine jusqu'à 22h.", message: "", h1_jours: "Lundi", h1_heures: "Fermé", h2_jours: "Du mardi au jeudi", h2_heures: "11h - 00h00", h3_jours: "Vendredi et samedi", h3_heures: "11h - 2h00", h4_jours: "Dimanche", h4_heures: "11h - 22h00" },
  plat: { surtitre: "Plat du jour", titre: "Blanquette de veau", description: "Riz pilaf, salade de saison.", prix: "", quand: "Ce midi", message: "", mention: "" },
  cocktail: { surtitre: "Nouveauté", titre: "Spritz rouge", description: "Bitter, prosecco, orange sanguine.", prix: "9 €", message: "", mention: MENTION_ALCOOL },
  recrutement: { surtitre: "On recrute", titre: "Serveur ou serveuse", contrat: "CDI · 35 h", debut: "", description: "Service du soir du mercredi au samedi.", contact: "CV au comptoir" },
}
const faitsDe = (usage: string, id: Identite, f: string) => ({ ...FAITS[usage], nom: id.nom, adresse: "Reims", instagram: "@theredfish", photo: `${STOCK}a/photo.png`, qr: f === "a4" ? QR : "" })

// ── Un PNG de test (photo du commerce) et un lecteur PNG minimal ───────────
const crc = (b: Buffer) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)) } return ~c >>> 0 }
const morceau = (t: string, d: Buffer) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]) }
function pngDegrade(w: number, h: number): Buffer {
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2
  const brut = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) brut.set([120 + (x * 100) / w, 70 + (y * 80) / h, 40], y * (w * 3 + 1) + 1 + x * 3)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), morceau("IHDR", ih), morceau("IDAT", deflateSync(brut)), morceau("IEND", Buffer.alloc(0))])
}
const PHOTO = `data:image/png;base64,${pngDegrade(160, 120).toString("base64")}`
const chargeur = async (url: string) => (url.startsWith(STOCK) ? PHOTO : null)

/** PNG 8 bits RVB/RVBA non entrelacé → pixels RVBA (ce que produit le moteur). */
function lirePng(png: Buffer): { w: number; h: number; rgba: Uint8ClampedArray } {
  let o = 8, w = 0, h = 0, type = 0
  const idat: Buffer[] = []
  while (o < png.length) {
    const n = png.readUInt32BE(o), t = png.toString("latin1", o + 4, o + 8), d = png.subarray(o + 8, o + 8 + n)
    if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); type = d[9]; expect(d[8]).toBe(8); expect(d[12]).toBe(0) }
    if (t === "IDAT") idat.push(d)
    o += 12 + n
  }
  const bpp = type === 6 ? 4 : type === 2 ? 3 : 0
  expect(bpp).toBeGreaterThan(0)
  const brut = inflateSync(Buffer.concat(idat)), ligne = w * bpp
  const pix = Buffer.alloc(ligne * h)
  for (let y = 0; y < h; y++) {
    const f = brut[y * (ligne + 1)]
    for (let x = 0; x < ligne; x++) {
      const v = brut[y * (ligne + 1) + 1 + x]
      const a = x >= bpp ? pix[y * ligne + x - bpp] : 0, b = y ? pix[(y - 1) * ligne + x] : 0, c = x >= bpp && y ? pix[(y - 1) * ligne + x - bpp] : 0
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c)
      const pred = f === 0 ? 0 : f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      pix[y * ligne + x] = (v + pred) & 255
    }
  }
  const rgba = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < w * h; i++) { rgba[i * 4] = pix[i * bpp]; rgba[i * 4 + 1] = pix[i * bpp + 1]; rgba[i * 4 + 2] = pix[i * bpp + 2]; rgba[i * 4 + 3] = bpp === 4 ? pix[i * bpp + 3] : 255 }
  return { w, h, rgba }
}

const dims = (png: Buffer) => ({ w: png.readUInt32BE(16), h: png.readUInt32BE(20) })

describe("rendu serveur", () => {
  // Les deux styles aux couleurs de la page, sur deux identités (bar sombre à empattements,
  // boulangerie claire sans) ; les styles à palette ont leur fichier plus bas, un par style.
  for (const id of [RF, BOUL]) for (const m of MODELES.filter(x => !x.palette)) {
    it(`${id.nom} · ${m.id} : chaque format PNG aux dimensions exactes, chaque écran`, async () => {
      for (const f of m.formats.filter(x => x !== "a4")) {
        const faits = faitsDe(m.usage, id, f)
        for (let e = 1; e <= ecransDu(m, f, faits); e++) {
          const png = await rendrePng(sceneDuProjet(m, f, faits, id, {}, { ecran: e }), undefined, chargeur)
          expect(png.subarray(1, 4).toString()).toBe("PNG")
          expect(dims(png), `${f}/${e}`).toEqual(FORMATS[f].rendu)
        }
      }
    }, 60_000)

    if (m.formats.includes("a4")) it(`${id.nom} · ${m.id} : affiche A4 en PDF sous 4 Mo, QR relu à l'adresse exacte`, async () => {
      const scene = sceneDuProjet(m, "a4", faitsDe(m.usage, id, "a4"), id)
      const pdf = await rendrePdfA4(scene, chargeur)
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")
      expect(pdf.toString("latin1")).toMatch(/\/MediaBox \[0 0 595\.2\d* 841\.8\d*\]/)
      expect(pdf.length).toBeLessThan(4 * 1024 * 1024)
      // Le QR dans le fichier, tel qu'il sera imprimé (zone du QR à 200 ppp).
      const qr = scene.elements.find(e => e.genre === "qr")!
      const k = 1654 / scene.w
      const { w, rgba } = lirePng(await rendrePng(scene, 1654, chargeur))
      const x0 = Math.floor(qr.x * k) - 4, y0 = Math.floor(qr.y * k) - 4, c = Math.ceil(qr.w * k) + 8
      const zone = new Uint8ClampedArray(c * c * 4)
      for (let y = 0; y < c; y++) zone.set(rgba.subarray(((y0 + y) * w + x0) * 4, ((y0 + y) * w + x0 + c) * 4), y * c * 4)
      const { default: jsQR } = await import("jsqr")
      expect(jsQR(zone, c, c)?.data).toBe(QR)
    }, 90_000) // deux rendus pleine définition : 11-13 s seul, plus de 30 s quand toute la suite tourne
  }

  it("A4 sur fond blanc : le papier reste blanc et le QR imprimé se relit", async () => {
    const m = MODELES.find(x => x.id === "encadree-fermeture")!
    const scene = sceneDuProjet(m, "a4", { ...faitsDe(m.usage, RF, "a4"), papier: "clair" }, RF)
    const qr = scene.elements.find(e => e.genre === "qr")!
    const k = 1654 / scene.w
    const { w, rgba } = lirePng(await rendrePng(scene, 1654, chargeur))
    expect([...rgba.subarray((10 * w + 10) * 4, (10 * w + 10) * 4 + 3)]).toEqual([255, 255, 255]) // coin : aucune encre
    const x0 = Math.floor(qr.x * k) - 4, y0 = Math.floor(qr.y * k) - 4, c = Math.ceil(qr.w * k) + 8
    const zone = new Uint8ClampedArray(c * c * 4)
    for (let y = 0; y < c; y++) zone.set(rgba.subarray(((y0 + y) * w + x0) * 4, ((y0 + y) * w + x0 + c) * 4), y * c * 4)
    const { default: jsQR } = await import("jsqr")
    expect(jsQR(zone, c, c)?.data).toBe(QR)
  }, 90_000)

  it("photo : chargée en données inline si autorisée, retirée sinon — jamais d'adresse distante au moteur", async () => {
    const m = MODELES.find(x => x.id === "directe-plat")!
    const s = sceneDuProjet(m, "post", faitsDe("plat", RF, "post"), RF)
    expect((await avecPhotosInline(s, chargeur)).elements.find(e => e.genre === "photo")?.photo?.src).toMatch(/^data:image\/png;base64,/)
    expect((await avecPhotosInline(s, async () => null)).elements.some(e => e.genre === "photo")).toBe(false)
    expect((await avecPhotosInline(s, async () => "https://ailleurs.test/x.png")).elements.some(e => e.genre === "photo")).toBe(false)
    // Le chargeur par défaut refuse toute adresse hors du stockage QRowg, sans appel réseau.
    const appels = vi.spyOn(globalThis, "fetch")
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://base.supabase.test")
    const sAilleurs = { ...s, elements: s.elements.map(e => (e.photo ? { ...e, photo: { ...e.photo, src: "https://ailleurs.test/x.png" } } : e)) }
    expect((await avecPhotosInline(sAilleurs)).elements.some(e => e.genre === "photo")).toBe(false)
    expect(appels).not.toHaveBeenCalled()
    appels.mockRestore()
    vi.unstubAllEnvs()
  })
  it("G2 : une photo QRowg que le serveur ne lit pas fait échouer le fichier — il ne sort plus sans elle", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://base.supabase.test")
    const m = MODELES.find(x => x.id === "directe-plat")!
    const s = sceneDuProjet(m, "post", faitsDe("plat", RF, "post"), RF)
    const qrowg = { ...s, elements: s.elements.map(e => (e.photo ? { ...e, photo: { ...e.photo, src: "https://base.supabase.test/storage/v1/object/public/page-assets/u/plat.jpg" } } : e)) }
    await expect(avecPhotosInline(qrowg, async () => null)).rejects.toThrow(PHOTO_ILLISIBLE)
    await expect(rendrePng(qrowg, 540, async () => null)).rejects.toThrow(PHOTO_ILLISIBLE)
    // Lue : elle passe en données inline, comme avant.
    expect((await avecPhotosInline(qrowg, chargeur)).elements.find(e => e.genre === "photo")?.photo?.src).toMatch(/^data:image\/png;base64,/)
    vi.unstubAllEnvs()
  })
})

// La banque de styles (v457) : pour CHAQUE style, un vrai fichier — la story
// de soirée sur photo, chaque écran, et l'affiche A4 du programme, QR relu.
describe("banque de styles : un vrai fichier par style", () => {
  for (const t of THEMES) {
    it(`${t.nom} : story de soirée en PNG exact, affiche A4 du programme en PDF, QR relu`, async () => {
      const soiree = MODELES.find(x => x.id === `${t.id}-soiree`)!
      const png = await rendrePng(sceneDuProjet(soiree, "story", faitsDe("soiree", RF, "story"), RF), undefined, chargeur)
      expect(dims(png)).toEqual({ w: 1080, h: 1920 })

      const prog = MODELES.find(x => x.id === `${t.id}-programme`)!
      const scene = sceneDuProjet(prog, "a4", faitsDe("programme", RF, "a4"), RF)
      const pdf = await rendrePdfA4(scene, chargeur)
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")
      expect(pdf.length).toBeLessThan(4 * 1024 * 1024)
      const qr = scene.elements.find(e => e.genre === "qr")!
      const k = 1654 / scene.w
      const { w, rgba } = lirePng(await rendrePng(scene, 1654, chargeur))
      const x0 = Math.floor(qr.x * k) - 4, y0 = Math.floor(qr.y * k) - 4, c = Math.ceil(qr.w * k) + 8
      const zone = new Uint8ClampedArray(c * c * 4)
      for (let y = 0; y < c; y++) zone.set(rgba.subarray(((y0 + y) * w + x0) * 4, ((y0 + y) * w + x0 + c) * 4), y * c * 4)
      const { default: jsQR } = await import("jsqr")
      expect(jsQR(zone, c, c)?.data, t.id).toBe(QR)
    }, 120_000)
  }
})

// ── Le filigrane d'essai (v541) : dessiné par le moteur du fichier ───────────
describe("filigrane d'essai : peint dans le fichier, QR intact", () => {
  it("l'affiche A4 d'essai est barrée — sur fond sombre comme sur fond blanc — et son QR se relit", async () => {
    const prog = MODELES.find(x => x.usage === "programme" && x.formats.includes("a4"))!
    for (const [id, papier] of [[RF, ""], [BOUL, "clair"]] as const) {
      const nue = sceneDuProjet(prog, "a4", { ...faitsDe("programme", id, "a4"), papier }, id)
      const marquee = avecFiligrane(nue)
      const a = lirePng(await rendrePng(nue, 827, chargeur)), b = lirePng(await rendrePng(marquee, 827, chargeur))
      const k = 827 / nue.w
      // Autour du centre de chaque mention, des pixels ont changé : le moteur l'a peinte.
      for (const e of marquee.elements.filter(estUnFiligrane)) {
        const cx = Math.round((e.x + e.w / 2) * k), cy = Math.round((e.y + e.h / 2) * k)
        let changes = 0
        for (let y = Math.max(0, cy - 30); y < Math.min(a.h, cy + 30); y++) for (let x = cx - 120; x < cx + 120; x++) {
          const i = (y * a.w + x) * 4
          if (Math.abs(a.rgba[i] - b.rgba[i]) + Math.abs(a.rgba[i + 1] - b.rgba[i + 1]) + Math.abs(a.rgba[i + 2] - b.rgba[i + 2]) > 24) changes++
        }
        expect(changes, `${papier || "sombre"}/${e.id}`).toBeGreaterThan(300)
      }
      const qr = marquee.elements.find(e => e.genre === "qr")!
      const K = 1654 / marquee.w
      const { w, rgba } = lirePng(await rendrePng(marquee, 1654, chargeur))
      const x0 = Math.floor(qr.x * K) - 4, y0 = Math.floor(qr.y * K) - 4, c = Math.ceil(qr.w * K) + 8
      const zone = new Uint8ClampedArray(c * c * 4)
      for (let y = 0; y < c; y++) zone.set(rgba.subarray(((y0 + y) * w + x0) * 4, ((y0 + y) * w + x0 + c) * 4), y * c * 4)
      const { default: jsQR } = await import("jsqr")
      expect(jsQR(zone, c, c)?.data, papier || "sombre").toBe(QR)
    }
  }, 120_000)
})

// ── Les dessins (v516) : tracés vectoriels dans le fichier produit ───────────
// L'aperçu les montre dans un navigateur ; ici c'est le moteur du fichier
// téléchargé qui doit les peindre, au trait (pictogramme) comme en aplat (trame).
describe("dessins : peints par le moteur du fichier", () => {
  const proche = (rgba: Uint8ClampedArray, i: number, hex: string) => {
    const c = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16))
    return Math.abs(rgba[i] - c[0]) + Math.abs(rgba[i + 1] - c[1]) + Math.abs(rgba[i + 2] - c[2]) < 60
  }
  const pixelsDe = (png: { w: number; rgba: Uint8ClampedArray }, e: { x: number; y: number; w: number; h: number; couleur: string }) => {
    let n = 0
    for (let y = Math.ceil(e.y); y < Math.floor(e.y + e.h); y++) for (let x = Math.ceil(e.x); x < Math.floor(e.x + e.w); x++) if (proche(png.rgba, (y * png.w + x) * 4, e.couleur)) n++
    return n / (e.w * e.h)
  }

  it("un pictogramme au trait et une trame pleine sortent dans le PNG, à leur place et dans leur couleur", async () => {
    const sans = (usage: string, id: Identite, f: string) => ({ ...faitsDe(usage, id, f), photo: "" })
    // Ardoise : le pictogramme du plat du jour, jaune craie sur l'ardoise.
    const ardoise = sceneDuProjet(MODELES.find(m => m.id === "ardoise-plat")!, "post", sans("plat", RF, "post"), RF)
    const picto = ardoise.elements.find(e => e.id === "picto")!
    expect(picto.dessin?.plein).toBe(false)
    const a = lirePng(await rendrePng(ardoise, undefined, chargeur))
    const part = pixelsDe(a, picto)
    // Un trait : il couvre une petite part de son carré, jamais rien, jamais tout.
    expect(part).toBeGreaterThan(0.03)
    expect(part).toBeLessThan(0.5)
    // Suisse : la trame de points, pleine.
    const suisse = sceneDuProjet(MODELES.find(m => m.id === "suisse-soiree")!, "post", sans("soiree", RF, "post"), RF)
    const trame = suisse.elements.find(e => e.id === "d_trame")!
    expect(trame.dessin?.plein).toBe(true)
    const s = lirePng(await rendrePng(suisse, undefined, chargeur))
    // Translucide sur blanc : on compte ce qui n'est plus le fond.
    let sombres = 0
    for (let y = Math.ceil(trame.y); y < Math.floor(trame.y + trame.h); y++) for (let x = Math.ceil(trame.x); x < Math.floor(trame.x + trame.w); x++) if (s.rgba[(y * s.w + x) * 4] < 200) sombres++
    const partTrame = sombres / (trame.w * trame.h)
    expect(partTrame).toBeGreaterThan(0.04)
    expect(partTrame).toBeLessThan(0.3)
  }, 120_000)
})

// ── La photo dans le fichier (v518) : noir et blanc, teinte, zoom ────────────
// L'aperçu les fait dans un navigateur ; ici, c'est le moteur du fichier téléchargé.
describe("photo : rendu et zoom peints par le moteur du fichier", () => {
  const m = MODELES.find(x => x.id === "palace-soiree")!
  const rendre = async (plus: Record<string, string>, retouches = {}) => {
    const scene = sceneDuProjet(m, "post", { ...faitsDe("soiree", RF, "post"), ...plus }, RF, retouches)
    const p = scene.elements.find(e => e.id === "photo")!
    const png = lirePng(await rendrePng(scene, undefined, chargeur))
    const pixel = (a: number, b: number) => { const i = (Math.round(p.y + p.h * b) * png.w + Math.round(p.x + p.w * a)) * 4; return [png.rgba[i], png.rgba[i + 1], png.rgba[i + 2]] }
    return { pixel, p }
  }
  const ecart = ([r, v, b]: number[]) => Math.max(r, v, b) - Math.min(r, v, b)

  it("en couleurs, la photo garde ses couleurs ; en noir et blanc, elle n'en a plus ; teintée, elle prend la couleur du style", async () => {
    const couleur = await rendre({})
    expect(ecart(couleur.pixel(0.5, 0.5))).toBeGreaterThan(40)
    const nb = await rendre({ photo_effet: "nb" })
    for (const [a, b] of [[0.2, 0.3], [0.5, 0.5], [0.8, 0.7]]) expect(ecart(nb.pixel(a, b)), `${a},${b}`).toBeLessThan(6)
    // Teinte : du gris sous un voile à 40 % de la couleur principale — plus gris, pas encore la couleur pleine.
    const teinte = await rendre({ photo_effet: "teinte" })
    const [r, v, b] = teinte.pixel(0.5, 0.5), gris = nb.pixel(0.5, 0.5)[0]
    const or = [0xcd, 0xaa, 0x63]
    for (const [k, c] of [r, v, b].entries()) expect(Math.abs(c - (gris * 0.6 + or[k] * 0.4)), `canal ${k}`).toBeLessThan(12)
  }, 120_000)

  it("zoomée, la photo montre moins large : le point gardé visible reste au bord qu'on a choisi", async () => {
    // La photo d'essai rougit de gauche à droite. Sans zoom, le bord droit du cadre montre son bord droit.
    const entier = await rendre({})
    const zoome = await rendre({}, { post: { photo: { cadrage: { x: 0, y: 0.5, zoom: 2 } } } })
    expect(zoome.p.photo?.zoom).toBe(2)
    // Cadrée à gauche et zoomée deux fois : le bord droit du cadre ne montre plus que le milieu de la photo.
    expect(entier.pixel(0.95, 0.5)[0] - zoome.pixel(0.95, 0.5)[0]).toBeGreaterThan(25)
    // Le bord gauche, lui, n'a pas bougé.
    expect(Math.abs(entier.pixel(0.03, 0.5)[0] - zoome.pixel(0.03, 0.5)[0])).toBeLessThan(12)
  }, 120_000)
})

// ── La typographie dans le fichier (v519) : graisses neuves et titre mêlé ────
// Une police mal déclarée ne plante pas : le moteur en dessine une autre, sans rien dire.
// On regarde donc l'ENCRE du titre dans le PNG — sa largeur, ligne par ligne, et sa quantité.
describe("typographie : graisses et titre mêlé peints par le moteur du fichier", () => {
  type Pose = ReturnType<typeof sceneDuProjet>["elements"][number]
  const TITRE = "Grand quiz musical des fêtes"
  const sceneDe = (style: string) => sceneDuProjet(MODELES.find(x => x.id === `${style}-soiree`)!, "post", { ...faitsDe("soiree", RF, "post"), titre: TITRE, photo: "" }, RF)
  const proche = (rgba: Uint8ClampedArray, i: number, hex: string) => {
    const c = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16))
    return Math.abs(rgba[i] - c[0]) + Math.abs(rgba[i + 1] - c[1]) + Math.abs(rgba[i + 2] - c[2]) < 60
  }
  /** L'encre de chaque ligne du titre : sa largeur (du premier au dernier pixel) et son nombre de pixels. */
  const encre = async (scene: ReturnType<typeof sceneDuProjet>, e: Pose) => {
    const png = lirePng(await rendrePng(scene))
    const corps = e.lignes.map((_, i) => e.tailles?.[i] ?? e.taille)
    let y = e.y + (e.h - corps.reduce((a, b) => a + b, 0) * e.interligne) / 2
    return corps.map(c => {
      // Le cœur de la ligne (60 %) : ni les accents de la suivante, ni les jambages de la précédente.
      const y0 = Math.round(y + c * e.interligne * 0.2), y1 = Math.round(y + c * e.interligne * 0.8)
      y += c * e.interligne
      let min = Infinity, max = -Infinity, n = 0
      for (let py = y0; py < y1; py++) for (let px = Math.max(0, Math.floor(e.x - 20)); px < Math.min(png.w, Math.ceil(e.x + e.w + 20)); px++) {
        if (!proche(png.rgba, (py * png.w + px) * 4, e.couleur)) continue
        n++; if (px < min) min = px; if (px > max) max = px
      }
      return { largeur: max - min, pixels: n }
    })
  }
  const titreDe = (scene: ReturnType<typeof sceneDuProjet>) => scene.elements.find(e => e.id === "titre")!
  const avecPolice = (scene: ReturnType<typeof sceneDuProjet>, policeId: Pose["policeId"], poids: 400 | 600) =>
    ({ ...scene, elements: scene.elements.map(e => (e.id === "titre" ? { ...e, policeId, poids, accent: undefined } : e)) })
  const attendue = (e: Pose, i: number, police: Pose["policeId"], poids = e.poids) => {
    const c = e.tailles?.[i] ?? e.taille
    return largeurDe(e.lignes[i], police, poids, c, e.espacement * (c / e.taille)) / MARGE_DE_MESURE
  }

  it("titre en bloc (Affiche brute) : des corps différents, et dans le fichier des lignes de même largeur", async () => {
    const scene = sceneDe("affiche"), e = titreDe(scene)
    expect(e.lignes.length).toBeGreaterThan(1)
    expect(e.tailles).toBeDefined()
    expect(Math.max(...e.tailles!) / Math.min(...e.tailles!)).toBeGreaterThan(1.08)
    const l = await encre(scene, e)
    const large = Math.max(...l.map(x => x.largeur))
    // Seules les lignes que le rapport maximal n'a pas arrêtées vont jusqu'au bord commun.
    const pleines = l.filter((_, i) => e.tailles![i] / e.taille < 1.99)
    expect(pleines.length).toBeGreaterThan(1)
    for (const x of pleines) expect(x.largeur / large).toBeGreaterThan(0.95)
    expect(large).toBeLessThanOrEqual(e.w + 2)
  }, 120_000)

  it("ligne en italique (Grand cru, Salon) : dessinée dans l'italique de Cormorant, pas dans une police de repli", async () => {
    for (const style of ["grand-cru", "salon"]) {
      const scene = sceneDe(style), e = titreDe(scene)
      expect(e.accent, style).toEqual({ ligne: e.lignes.length - 1, policeId: "cormorant-i" })
      const l = await encre(scene, e)
      const i = e.accent!.ligne, vue = l[i].largeur
      expect(Math.abs(vue - attendue(e, i, "cormorant-i")) / vue, style).toBeLessThan(0.06)
      // Le repli du moteur (DM Sans) serait bien plus large.
      expect(attendue(e, i, "dmsans", 400) / vue, style).toBeGreaterThan(1.12)
    }
  }, 120_000)

  it("Suisse en noir : plus d'encre que le même titre en demi-gras ; Salon en léger : moins que Cormorant 600", async () => {
    const somme = (l: { pixels: number }[]) => l.reduce((a, x) => a + x.pixels, 0)
    const suisse = sceneDe("suisse"), eS = titreDe(suisse)
    expect(eS.policeId).toBe("dmsans-noir")
    const noir = somme(await encre(suisse, eS)), demi = somme(await encre(avecPolice(suisse, "dmsans", 600), eS))
    expect(noir / demi).toBeGreaterThan(1.1)

    const salon = sceneDe("salon"), eL = titreDe(salon)
    expect(eL.policeId).toBe("cormorant-leger")
    const leger = somme((await encre(salon, eL)).slice(0, -1)), plein = somme((await encre(avecPolice(salon, "cormorant", 600), eL)).slice(0, -1))
    expect(leger / plein).toBeLessThan(0.85)
    // Et c'est bien du Cormorant léger : sa première ligne a la largeur que ses chasses annoncent.
    const vue = (await encre(salon, eL))[0].largeur
    expect(Math.abs(vue - attendue(eL, 0, "cormorant-leger")) / vue).toBeLessThan(0.06)
  }, 180_000)
})

// ── v530 : l'affiche sur un autre papier ────────────────────────────────────
describe("les papiers de l'affiche : A5, A3, chevalet de table", () => {
  const m = MODELES.find(x => x.id === "encadree-fermeture")!
  const scene = sceneDuProjet(m, "a4", faitsDe("fermeture", RF, "a4"), RF)

  it("A5 et A3 : la même affiche, sur une feuille à leurs dimensions", async () => {
    const a5 = await rendrePapier(scene, "a5", chargeur)
    expect(a5.subarray(0, 5).toString()).toBe("%PDF-")
    expect(a5.toString("latin1")).toMatch(/\/MediaBox \[0 0 419\.5\d* 595\.2\d*\]/)
    const a3 = await rendrePapier(scene, "a3", chargeur)
    expect(a3.toString("latin1")).toMatch(/\/MediaBox \[0 0 841\.8\d* 1190\.5\d*\]/)
    // L'A3 est rendu plus fin que l'A4 (il est deux fois plus grand) et reste un fichier raisonnable.
    expect(a3.length).toBeGreaterThan(a5.length)
    expect(a3.length).toBeLessThan(8 * 1024 * 1024)
  }, 120_000)

  it("chevalet : une feuille A4, deux bandes, la face du haut retournée pixel pour pixel — QR compris", async () => {
    const endroit = await rendrePng(scene, 827, chargeur)
    const a = lirePng(endroit), b = lirePng(pngRetourne(endroit))
    expect({ w: b.w, h: b.h }).toEqual({ w: a.w, h: a.h })
    const n = a.w * a.h
    let ecarts = 0
    for (let i = 0; i < n; i += 7) for (let k = 0; k < 3; k++) if (a.rgba[i * 4 + k] !== b.rgba[(n - 1 - i) * 4 + k]) ecarts++
    expect(ecarts).toBe(0)
    // Deux demi-tours rendent l'image de départ.
    expect(Buffer.from(lirePng(pngRetourne(pngRetourne(endroit))).rgba).equals(Buffer.from(a.rgba))).toBe(true)
    // Le QR est toujours là, à l'envers : la zone où il tombe n'est pas un aplat.
    const qr = scene.elements.find(e => e.genre === "qr")!
    const k = 827 / scene.w, cx = b.w - 1 - Math.round((qr.x + qr.w / 2) * k), cy = b.h - 1 - Math.round((qr.y + qr.h / 2) * k), r = Math.floor((qr.w * k) / 3)
    const tons = new Set<number>()
    for (let y = cy - r; y <= cy + r; y += 2) for (let x = cx - r; x <= cx + r; x += 2) tons.add(b.rgba[(y * b.w + x) * 4] >> 6)
    expect(tons.size).toBeGreaterThan(1)
    const pdf = await rendrePapier(scene, "chevalet", chargeur)
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")
    expect(pdf.toString("latin1")).toMatch(/\/MediaBox \[0 0 595\.2\d* 841\.8\d*\]/)
    // Deux images seulement dans le fichier (endroit, envers), posées deux fois chacune.
    expect((pdf.toString("latin1").match(/\/Subtype \/Image/g) ?? []).length).toBe(2)
    expect(pdf.length).toBeLessThan(4 * 1024 * 1024)
  }, 120_000)

  it("un fichier qui n'est pas un PNG du moteur est refusé, jamais retourné de travers", () => {
    expect(() => pngRetourne(Buffer.from("pas un png"))).toThrow()
  })

  it("rendreFichier : un papier donne toujours un PDF, quel que soit le format de la scène", async () => {
    const r = await rendreFichier(sceneDuProjet(m, "a4", { ...faitsDe("fermeture", RF, "a4"), photo: "" }, RF), "a5")
    expect(r.extension).toBe("pdf")
    expect(r.type).toBe("application/pdf")
  }, 60_000)
})

// ── v531 : le fichier pour l'imprimeur ──────────────────────────────────────
describe("le fichier pour l'imprimeur : fonds perdus, traits de coupe, QR et textes en tracés", () => {
  const m = MODELES.find(x => x.id === "directe-fermeture")!
  const scene = sceneDuProjet(m, "a4", { ...faitsDe("fermeture", RF, "a4"), photo: "" }, RF)
  /** Les flux du PDF, décompressés (jsPDF les compresse un par un). */
  const flux = (pdf: Buffer) => {
    const sortie: string[] = []
    let i = 0
    for (;;) {
      const a = pdf.indexOf("stream\n", i); if (a < 0) break
      const b = pdf.indexOf("endstream", a); if (b < 0) break
      try { sortie.push(inflateSync(pdf.subarray(a + 7, b)).toString("latin1")) } catch { /* une image, ou un flux non compressé */ }
      i = b + 9
    }
    return sortie
  }

  /** L'image CMJN du PDF, relue comme le ferait un lecteur : décompressée, rangées rétablies, valeurs désinversées. */
  const imageCmjn = (pdf: Buffer) => {
    const t = pdf.toString("latin1")
    const tete = /\/Width (\d+)\n\/Height (\d+)\n\/ColorSpace \/DeviceCMYK\n\/Decode \[1 0 1 0 1 0 1 0\]\n\/BitsPerComponent 8\n\/DecodeParms <<\/Predictor 15 \/Colors 4 \/BitsPerComponent 8 \/Columns (\d+)>>/.exec(t)
    expect(tete, "en-tête de l'image CMJN").not.toBeNull()
    const w = +tete![1], h = +tete![2]
    expect(+tete![3]).toBe(w)
    const a = pdf.indexOf("stream\n", tete!.index) + 7, b = pdf.indexOf("endstream", a)
    const brut = inflateSync(pdf.subarray(a, b)), ligne = w * 4
    expect(brut.length).toBe((ligne + 1) * h)
    const encres = new Uint8Array(ligne * h)
    for (let y = 0; y < h; y++) {
      expect(brut[y * (ligne + 1)]).toBe(2)
      for (let x = 0; x < ligne; x++) encres[y * ligne + x] = (brut[y * (ligne + 1) + 1 + x] + (y ? encres[(y - 1) * ligne + x] : 0)) & 255
    }
    for (let i = 0; i < encres.length; i++) encres[i] = 255 - encres[i]
    return { w, h, encres }
  }

  it("le fond perdu est peint : la barre rouge de « Directe » dépasse le format fini, en haut, à gauche et en bas", async () => {
    const b = 18, k = 0.5
    const { w, h, rgba } = lirePng(await rendrePng(avecFondsPerdus(scene, b), Math.round((scene.w + 2 * b) * k), chargeur))
    expect({ w, h }).toEqual({ w: Math.round((scene.w + 2 * b) * k), h: Math.round((scene.h + 2 * b) * k) })
    const px = (x: number, y: number) => [rgba[(y * w + x) * 4], rgba[(y * w + x) * 4 + 1], rgba[(y * w + x) * 4 + 2]]
    // Dans le fond perdu (à 2 px du bord de l'image) : le rouge de la barre, pas le fond de la page.
    for (const [x, y] of [[2, 2], [2, Math.floor(h / 2)], [2, h - 3]]) {
      const [r, g, bl] = px(x, y)
      expect(r > 150 && g < 60 && bl < 90, `${x},${y} : ${r},${g},${bl}`).toBe(true)
    }
    // Du côté où rien ne touchait le bord : le fond de l'affiche, prolongé.
    const [r, g, bl] = px(w - 3, Math.floor(h / 2))
    expect(r < 40 && g < 40 && bl < 40).toBe(true)
  }, 60_000)

  it("A4 : une page de 230 × 317 mm qui déclare son format fini et son fond perdu, 300 points par pouce, le QR et les textes en tracés", async () => {
    const pdf = await rendrePapier(scene, "imp_a4", chargeur)
    const texte = pdf.toString("latin1")
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-")
    expect(texte).toMatch(/\/MediaBox \[0 0 651\.9\d* 898\.5\d*\]/)
    // Format fini : 10 mm de chaque bord ; fond perdu : 7 mm.
    expect(texte).toMatch(/\/TrimBox \[28\.3\d* 28\.3\d* 623\.6\d* 870\.2\d*\]/)
    expect(texte).toMatch(/\/BleedBox \[19\.8\d* 19\.8\d* 632\.1\d* 878\.7\d*\]/)
    // L'image : 216 mm de large (fonds perdus compris) à 300 points par pouce.
    expect(texte).toMatch(/\/Width 2551/)
    // Le QR : un rectangle par suite de modules sombres (son fond, arrondi, est un tracé courbe) ; huit traits de coupe.
    const contenu = flux(pdf).join("\n")
    const qr = scene.elements.find(e => e.genre === "qr")!
    const modules = modulesDuQr(qr.qr!.chemin).length
    expect(modules).toBeGreaterThan(100)
    expect((contenu.match(/ re\n/g) ?? []).length).toBe(modules)
    // Les textes (v532) : chaque ligne de chaque texte est un contour rempli, pas à pas celui que rend le moteur.
    const traces = await tracesDesTextes(avecFondsPerdus(scene, (3 * scene.w) / 210), 2551)
    const lignes = scene.elements.filter(e => e.genre === "texte").reduce((n, e) => n + e.lignes.filter(l => l.trim()).length, 0)
    expect(lignes).toBeGreaterThan(6)
    expect(traces.length).toBe(lignes)
    const pas = (op: string) => traces.reduce((n, t) => n + t.segments.filter(x => x.op === op).length, 0)
    expect(pas("c")).toBeGreaterThan(500)
    expect((contenu.match(/\nf\n/g) ?? []).length + (contenu.endsWith("\nf") ? 1 : 0)).toBeGreaterThanOrEqual(traces.length)
    expect((contenu.match(/ m\n/g) ?? []).length).toBeGreaterThanOrEqual(pas("m"))
    // Huit traits de coupe, les quatre côtés droits du fond arrondi du QR, et les segments droits des lettres.
    expect((contenu.match(/ l\n/g) ?? []).length).toBe(8 + 4 + pas("l"))
    // Les courbes : celles des lettres, plus les quatre coins du fond du QR.
    expect((contenu.match(/ c\n/g) ?? []).length).toBe(4 + pas("c"))
    // CMJN (v533) : plus aucune couleur d'écran dans le fichier — ni dans les tracés, ni dans l'image.
    expect(contenu).not.toMatch(/ (rg|RG)\n/)
    expect(texte).not.toMatch(/DeviceRGB/)
    expect(texte).toMatch(/\/ColorSpace \/DeviceCMYK/)
    // Le crème des textes de l'identité (#F2E8D5), converti par la table.
    const [cc, cm, cj, cn] = versCmjn(242, 232, 213).map(v => (v / 255).toFixed(2).replace(/0+$/, ""))
    expect(contenu).toContain(`${cc} ${cm} ${cj} ${cn} k\n`)
    // Le sombre du QR au noir seul ; les traits de coupe dans les quatre encres.
    expect(contenu).toContain("0. 0. 0. 1. k\n")
    expect(contenu).toContain("1. 1. 1. 1. K\n")
    // L'image elle-même : ses pixels sont les encres de la scène. Dans le fond perdu, le rouge de la barre ;
    // à l'opposé, le fond sombre de l'affiche.
    const img = imageCmjn(pdf)
    expect([img.w, img.h]).toEqual([2551, 3579])
    const px = (x: number, y: number) => [...img.encres.subarray((y * img.w + x) * 4, (y * img.w + x) * 4 + 4)]
    const proche = (a: number[], b: number[]) => a.every((v, i) => Math.abs(v - b[i]) <= 2)
    expect(proche(px(4, 1800), versCmjn(200, 16, 46)), String(px(4, 1800))).toBe(true)
    expect(proche(px(img.w - 5, 1800), versCmjn(11, 11, 11)), String(px(img.w - 5, 1800))).toBe(true)
    let encreMax = 0
    for (let i = 0; i < img.encres.length; i += 4 * 997) encreMax = Math.max(encreMax, img.encres[i] + img.encres[i + 1] + img.encres[i + 2] + img.encres[i + 3])
    expect(encreMax / 2.55).toBeLessThanOrEqual(301)
    expect(pdf.length).toBeLessThan(12 * 1024 * 1024)
  }, 180_000)

  it("A5 : la même affiche sur une page de 168 × 230 mm", async () => {
    const pdf = await rendrePapier(scene, "imp_a5", chargeur)
    expect(pdf.toString("latin1")).toMatch(/\/MediaBox \[0 0 476\.2\d* 651\.9\d*\]/)
    expect(pdf.toString("latin1")).toMatch(/\/Width 1819/)
  }, 120_000)

  it("sans QR sur l'affiche : aucun tracé de QR — les traits de coupe et les lettres seulement", async () => {
    const sans = sceneDuProjet(m, "a4", { ...faitsDe("fermeture", RF, "a4"), photo: "", qr: "" }, RF)
    const contenu = flux(await rendrePapier(sans, "imp_a5", chargeur)).join("\n")
    const traces = await tracesDesTextes(avecFondsPerdus(sans, (3 * sans.w) / 210), 1819)
    expect((contenu.match(/ re\n/g) ?? []).length).toBe(0)
    expect((contenu.match(/ l\n/g) ?? []).length).toBe(8 + traces.reduce((n, t) => n + t.segments.filter(x => x.op === "l").length, 0))
  }, 120_000)

  // Le tracé est posé PAR-DESSUS l'image : il doit tomber exactement sur le texte qu'elle porte.
  // Les deux viennent du même moteur, mais de deux exemplaires (celui de Next, celui du projet) :
  // si leurs versions divergent un jour, c'est ici que cela se voit.
  it("les contours tombent sur les pixels : chaque ligne tracée couvre la même zone que le texte de l'image, au pixel près", async () => {
    for (const id of ["directe-fermeture", "neon-fermeture", "retro-fermeture"]) {
      const s = sceneDuProjet(MODELES.find(x => x.id === id)!, "a4", { ...faitsDe("fermeture", RF, "a4"), photo: "" }, RF)
      const L = 1240
      const traces = await tracesDesTextes(s, L)
      expect(traces.length, id).toBeGreaterThan(6)
      const { w, h, rgba } = lirePng(await rendrePng(sceneDesTextes(s), L, chargeur))
      for (const [i, t] of traces.entries()) {
        const xs: number[] = [], ys: number[] = []
        for (const p of t.segments) if (p.op !== "h") { xs.push(p.c[p.c.length - 2]); ys.push(p.c[p.c.length - 1]) }
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
        // L'encre de l'image sur les rangées du contour, 6 px plus large de chaque côté (pas plus haut ni plus bas :
        // la ligne voisine y serait) : elle doit commencer et finir là où le contour commence et finit.
        let ex0 = w, ex1 = -1, ey0 = h, ey1 = -1
        for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(h - 1, Math.ceil(y1) - 1); y++) {
          for (let x = Math.max(0, Math.floor(x0) - 6); x <= Math.min(w - 1, Math.ceil(x1) + 6); x++) {
            if (rgba[(y * w + x) * 4 + 3] > 96) { if (x < ex0) ex0 = x; if (x > ex1) ex1 = x; if (y < ey0) ey0 = y; if (y > ey1) ey1 = y }
          }
        }
        const ecart = Math.max(Math.abs(ex0 - x0), Math.abs(ex1 + 1 - x1), Math.abs(ey0 - y0), Math.abs(ey1 + 1 - y1))
        expect(ecart, `${id} ligne ${i} : contour ${[x0, y0, x1, y1].map(v => v.toFixed(1))} · image ${[ex0, ey0, ex1 + 1, ey1 + 1]}`).toBeLessThanOrEqual(1.5)
      }
    }
  }, 120_000)

  it("sans aucun texte à tracer, le moteur de contours n'est pas appelé", async () => {
    expect(await tracesDesTextes({ ...scene, elements: scene.elements.filter(e => e.genre !== "texte") }, 800)).toEqual([])
  })
})
