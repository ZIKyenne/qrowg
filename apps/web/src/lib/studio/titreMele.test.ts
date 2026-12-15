import { describe, it, expect } from "vitest"

// LE TITRE MÊLÉ (v519). Deux façons de donner une voix à un titre de plusieurs
// lignes : en BLOC (les lignes courtes grossissent jusqu'à la largeur de la plus
// longue) et ACCENTUÉ (une ligne dans une autre police). Les deux se décident
// dans `ajuster`, sur les vraies chasses : la composition et le rendu lisent le
// même résultat.

import { ajuster, corpsCumules } from "./scene"
import { largeurDe } from "./chasse"
import { POLICES, POLICE_IDS } from "./typo"
import { METRIQUES } from "./metriques"

const largeurs = (r: ReturnType<typeof ajuster>, police: Parameters<typeof largeurDe>[1], autre?: Parameters<typeof largeurDe>[1]) =>
  r.lignes.map((l, i) => largeurDe(l, i === r.accent && autre ? autre : police, 400, r.tailles?.[i] ?? r.taille))

describe("titre en bloc", () => {
  it("les lignes sortent à la même largeur, les courtes plus grosses, jamais au-delà de la boîte", () => {
    const r = ajuster("Soirée\nkaraoké géant", 700, Infinity, 100, 3, "anton", true, 0, 1, 400, { bloc: 3 })
    expect(r.lignes).toEqual(["SOIRÉE", "KARAOKÉ GÉANT"])
    expect(r.tailles).toBeDefined()
    const [a, b] = largeurs(r, "anton")
    expect(Math.abs(a - b) / b).toBeLessThan(0.01)
    expect(Math.max(a, b)).toBeLessThanOrEqual(700.5)
    expect(r.tailles![0]).toBeGreaterThan(r.tailles![1] * 1.5)
    // La ligne la plus longue garde le corps de base.
    expect(r.tailles![1]).toBeCloseTo(r.taille, 5)
  })

  it("un mot très court ne dépasse pas le rapport permis", () => {
    const r = ajuster("DJ\nkaraoké géant de la place", 900, Infinity, 80, 3, "anton", true, 0, 1, 400, { bloc: 1.5 })
    expect(r.tailles![0] / r.taille).toBeCloseTo(1.5, 5)
    const [a, b] = largeurs(r, "anton")
    expect(a).toBeLessThan(b)
  })

  it("sur une ligne, ou quand les lignes ont déjà la même largeur, rien ne change", () => {
    expect(ajuster("Quiz", 700, Infinity, 100, 3, "anton", true, 0, 1, 400, { bloc: 2 }).tailles).toBeUndefined()
    expect(ajuster("ABCD\nABCD", 700, Infinity, 100, 3, "anton", true, 0, 1, 400, { bloc: 2 }).tailles).toBeUndefined()
    // Sans l'option, le résultat est celui d'avant.
    expect(ajuster("Soirée\nkaraoké géant", 700, Infinity, 100, 3, "anton", true).tailles).toBeUndefined()
  })

  it("la hauteur comptée est celle des lignes grossies : dans une boîte basse, tout le titre se réduit", () => {
    const libre = ajuster("Soirée\nkaraoké géant", 700, Infinity, 100, 3, "anton", true, 0, 1, 400, { bloc: 2 })
    const haut = corpsCumules(libre)
    const serre = ajuster("Soirée\nkaraoké géant", 700, haut * 0.7, 100, 3, "anton", true, 0, 1, 400, { bloc: 2 })
    expect(serre.deborde).toBe(false)
    expect(corpsCumules(serre)).toBeLessThanOrEqual(haut * 0.7 + 0.5)
    expect(serre.taille).toBeLessThan(libre.taille)
  })

  it("l'interlettrage suit le corps de chaque ligne : les largeurs restent égales", () => {
    const esp = 8
    const r = ajuster("Soirée\nkaraoké géant", 800, Infinity, 100, 3, "anton", true, esp, 1, 400, { bloc: 3 })
    const l = r.lignes.map((t, i) => largeurDe(t, "anton", 400, r.tailles![i], esp * (r.tailles![i] / r.taille)))
    expect(Math.abs(l[0] - l[1]) / l[1]).toBeLessThan(0.01)
  })

  it("le résultat gardé en mémoire n'est pas celui qu'on rend : le modifier ne change pas l'appel suivant", () => {
    const a = ajuster("Soirée\nkaraoké géant", 700, Infinity, 100, 3, "anton", true, 0, 1, 400, { bloc: 2 })
    const avant = [...a.tailles!]
    a.tailles![0] = 1
    expect(ajuster("Soirée\nkaraoké géant", 700, Infinity, 100, 3, "anton", true, 0, 1, 400, { bloc: 2 }).tailles).toEqual(avant)
  })
})

describe("ligne accentuée", () => {
  it("la dernière ligne (ou la première) est désignée ; une seule ligne n'est jamais accentuée", () => {
    const der = ajuster("Dîner\naux chandelles", 900, Infinity, 100, 3, "cormorant", false, 0, 1, 400, { accent: { police: "cormorant-i", ligne: "derniere" } })
    expect(der.accent).toBe(1)
    const pre = ajuster("Dîner\naux chandelles", 900, Infinity, 100, 3, "cormorant", false, 0, 1, 400, { accent: { police: "cormorant-i", ligne: "premiere" } })
    expect(pre.accent).toBe(0)
    expect(ajuster("Dîner", 900, Infinity, 100, 3, "cormorant", false, 0, 1, 400, { accent: { police: "cormorant-i", ligne: "derniere" } }).accent).toBeUndefined()
  })

  it("mesurée dans SA police : plus large que la boîte, elle seule se réduit pour y tenir", () => {
    // Archivo Black est bien plus large que Cormorant : la coupe faite en Cormorant ne lui suffit pas.
    const w = largeurDe("aux chandelles", "cormorant", 400, 100) + 4
    const r = ajuster("Dîner\naux chandelles", w, Infinity, 100, 3, "cormorant", false, 0, 1, 400, { accent: { police: "archivo", ligne: "derniere" } })
    expect(r.taille).toBe(100)
    expect(r.tailles![0]).toBe(100)
    expect(r.tailles![1]).toBeLessThan(80)
    expect(largeurs(r, "cormorant", "archivo")[1]).toBeLessThanOrEqual(w + 0.5)
  })
})

describe("les graisses du Studio", () => {
  it("chaque police déclarée a son fichier mesuré, à sa graisse et dans son style", () => {
    for (const id of POLICE_IDS) expect(Object.hasOwn(METRIQUES, POLICES[id].fichier), id).toBe(true)
    expect(POLICES["dmsans-noir"]).toMatchObject({ poids: 900, style: "normal" })
    expect(POLICES["cormorant-leger"]).toMatchObject({ poids: 300, style: "normal" })
    expect(POLICES["cormorant-i"]).toMatchObject({ poids: 600, style: "italic" })
    // Une famille par fichier : le moteur du fichier choisit par le nom, jamais par approximation de graisse.
    const parFamille = new Map<string, Set<string>>()
    for (const id of POLICE_IDS) { const p = POLICES[id]; parFamille.set(p.famille, (parFamille.get(p.famille) ?? new Set()).add(p.fichier)) }
    for (const [famille, fichiers] of parFamille) expect(fichiers.size, famille).toBe(1)
  })

  it("le noir est plus large que le demi-gras, le léger plus étroit : ce sont bien d'autres dessins", () => {
    const t = "Soirée années 80-90"
    expect(largeurDe(t, "dmsans-noir", 400, 100)).toBeGreaterThan(largeurDe(t, "dmsans", 600, 100) * 1.015)
    expect(largeurDe(t, "cormorant-leger", 400, 100)).toBeLessThan(largeurDe(t, "cormorant", 400, 100))
  })
})
