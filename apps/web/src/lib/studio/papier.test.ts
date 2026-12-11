import { describe, it, expect } from "vitest"
import { assombrirJusqua, couleurQuiTient, couleursPapier, PAPIER } from "./papier"
import { rapportContraste } from "@/lib/contrasteQr"
import { MODELES, sceneDuProjet, couleursDuModele } from "./modeles"
import type { Identite } from "./identite"

const NOIR_OR = { fond: "#0B0B0B", surface: "#151515", texte: "#F2E8D5", primaire: "#C9A84C", accent: "#C9A84C", discret: "#BDB4A4" }
const ROUGE = { fond: "#0B0B0B", surface: "#0B0B0B", texte: "#F2E8D5", primaire: "#C8102E", accent: "#C8102E", discret: "#BDB4A4" }
const CLAIR = { fond: "#FAF7F0", surface: "#FFFFFF", texte: "#2B2118", primaire: "#E8B04A", accent: "#7FB3D5", discret: "#9A8F80" }

const c = (a: string, b: string) => rapportContraste(a, b) ?? 0

describe("palette papier (A4 fond blanc)", () => {
  it.each([["noir et or", NOIR_OR], ["rouge", ROUGE], ["thème clair", CLAIR]])("%s : tout se lit sur blanc", (_, base) => {
    const p = couleursPapier(base)
    expect(p.fond).toBe(PAPIER)
    expect(c(p.texte, PAPIER)).toBeGreaterThanOrEqual(7)
    expect(c(p.primaire, PAPIER)).toBeGreaterThanOrEqual(4.5) // porte le texte blanc des étiquettes
    expect(c(p.accent, PAPIER)).toBeGreaterThanOrEqual(3)
    expect(c(p.discret, PAPIER)).toBeGreaterThanOrEqual(4.5)
    expect(c(p.texte, p.surface)).toBeGreaterThanOrEqual(4.5)
  })

  it("le texte prend la couleur sombre du commerce, pas un noir générique", () => {
    expect(couleursPapier(NOIR_OR).texte).toBe("#0B0B0B")
    expect(couleursPapier(CLAIR).texte).toBe("#2B2118")
  })

  it("l'or reste une teinte chaude (bronze), pas un gris ni le noir de repli", () => {
    const or = assombrirJusqua("#C9A84C", PAPIER, 4.5)
    const [r, g, b] = [1, 3, 5].map(i => parseInt(or.slice(i, i + 2), 16))
    expect(or).not.toBe("#111111")
    expect(r).toBeGreaterThan(g)
    expect(g).toBeGreaterThan(b)
  })

  it("une couleur déjà lisible n'est pas touchée", () => {
    expect(assombrirJusqua("#1A3A6B", PAPIER, 4.5)).toBe("#1a3a6b")
  })
})

describe("l'A4 « papier » dans la scène", () => {
  const identite: Identite = { nom: "The Red Fish", adresse: "", instagram: "", couleurs: NOIR_OR, police: "serif", logo: "", photo: "" }
  const faits = { surtitre: "Fermeture exceptionnelle", periode: "Du 24 au 26 décembre", message: "", signature: "The Red Fish", qr: "https://qrowg.test/q/abc" }

  it.each(MODELES.filter(m => m.formats.includes("a4")).map(m => [m.id, m] as const))("%s : fond blanc en A4 seulement, QR foncé sur clair", (_, m) => {
    const a4 = sceneDuProjet(m, "a4", { ...faits, papier: "clair" }, identite)
    expect(a4.fond).toBe(PAPIER)
    const qr = a4.elements.find(e => e.genre === "qr")
    if (qr) expect(c(qr.qr!.sombre, qr.qr!.clair)).toBeGreaterThanOrEqual(7)
    // Aucun texte dans la couleur de texte d'écran (l'ivoire du noir et or, ou celle d'un style) quand elle est claire.
    const base = couleursDuModele(m, faits, identite).couleurs
    const claire = c(base.texte, PAPIER) < 3
    // (un texte posé sur une forme pleine — la pastille d'une étiquette — n'est pas sur le papier)
    const surUneForme = (e: (typeof a4.elements)[number]) => a4.elements.some(f => f !== e && f.genre !== "texte" && !!f.fond && !f.degrade && f.x <= e.x + e.w / 2 && e.x + e.w / 2 <= f.x + f.w && f.y <= e.y + e.h / 2 && e.y + e.h / 2 <= f.y + f.h && f.w < a4.w * 0.9)
    for (const e of a4.elements) if (e.genre === "texte" && !e.fond && claire && !surUneForme(e)) expect(e.couleur, e.id).not.toBe(base.texte)
    const fond = base.fond // la page, ou la palette du style
    for (const f of m.formats.filter(f => f !== "a4")) expect(sceneDuProjet(m, f, { ...faits, papier: "clair" }, identite).fond).toBe(fond)
    expect(sceneDuProjet(m, "a4", faits, identite).fond).toBe(fond)
  })
})

describe("couleurQuiTient", () => {
  it("garde une couleur qui tient ; sinon la rapproche du noir ou du blanc, teinte gardée", () => {
    expect(couleurQuiTient("#FFFFFF", ["#0B0B0B"], 4.5)).toBe("#FFFFFF")
    const rouge = couleurQuiTient("#C8102E", ["#0B0B0B"], 4.5)
    expect(c(rouge, "#0B0B0B")).toBeGreaterThanOrEqual(4.5)
    const [r, g, b] = [1, 3, 5].map(i => parseInt(rouge.slice(i, i + 2), 16))
    expect(r).toBeGreaterThan(g); expect(r).toBeGreaterThan(b) // encore rouge, pas gris
  })
  it("tient sur CHAQUE fond d'un texte à cheval ; à défaut, blanc ou presque noir", () => {
    const x = couleurQuiTient("#E2361C", ["#E2361C", "#F1ECE2"], 4.5)
    expect(Math.min(c(x, "#E2361C"), c(x, "#F1ECE2"))).toBeGreaterThanOrEqual(4.5)
    expect(["#FFFFFF", "#111111"]).toContain(couleurQuiTient("#777777", ["#000000", "#FFFFFF"], 7))
  })
})
