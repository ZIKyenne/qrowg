import { describe, it, expect } from "vitest"

// LE PROGRAMME À L'ÉCRAN (v588). Sur le 16:9, le programme tenait dans le carré du milieu : trois soirées l'une sous
// l'autre, le nom à 45 px et l'heure à 23 px sur un écran de 1080 de haut (médianes des 80 styles), illisibles depuis
// la salle, alors que l'écran restait vide de part et d'autre. Les soirées se posent maintenant côte à côte, une
// colonne chacune : la date, le nom dessous, l'heure. Le carré reste quand une ligne y perdrait (la meilleure des
// deux, comme le menu et les horaires). Ce banc garde le comportement.

import { THEMES } from "./index"
import { modele, sceneDuProjet } from "../modeles"
import { identiteDeLaPage } from "../identite"
import type { FormatId } from "../scene"
import { PLANCHER_INFO } from "./composition"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const ev = (l: [string, string, string][]): Record<string, string> => ({ titre: "Programme de décembre", nombre: String(l.length), ...Object.fromEntries(l.flatMap(([d, t, h], i) => [[`e${i + 1}_date`, d], [`e${i + 1}_titre`, t], [`e${i + 1}_heure`, h]])) })
const COURT = ev([["2026-12-04", "Soirée quiz", "20h"], ["2026-12-11", "Karaoké", "21h"], ["2026-12-19", "Blind test", "20h30"]])
const LONG = ev([["2026-12-04", "Soirée années 80-90 avec DJ Marco", "21h – 2h"], ["2026-12-11", "Concert acoustique : Les Voisins du dessus", "20h30"], ["2026-12-31", "Réveillon de la Saint-Sylvestre", "Dès 19h"]])
const DEUX = ev([["2026-12-04", "Soirée quiz", "20h"], ["2026-12-11", "Beaujolais nouveau", "18h"]])
const UNE = ev([["2026-12-04", "Soirée quiz", "20h"]])
const scene = (id: string, f: FormatId, faits: Record<string, string>) => sceneDuProjet(modele(`${id}-programme`, "programme")!, f, { ...faits, nom: "Le Comptoir d'essai", adresse: "12 rue de Vesle, 51100 Reims", instagram: "@lecomptoirdessai", qr: "" }, RF)
type S = ReturnType<typeof scene>
const de = (s: S, re: RegExp) => s.elements.filter(e => e.genre === "texte" && re.test(e.id)).sort((a, b) => a.id.localeCompare(b.id))
const corps = (s: S, re: RegExp) => Math.min(Infinity, ...de(s, re).map(e => e.taille!))
const coteACote = (s: S) => new Set(de(s, /^l\d_titre$/).map(e => Math.round(e.x))).size > 1
const chevauche = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5
const LARGES = THEMES.filter(t => !t.menuEnColonne)

describe("le programme sur l'écran 16:9 (v588)", () => {
  // H1 (v687) : un nom sur trois lignes à côté de noms courts ne fait plus descendre son heure plus bas que les autres.
  it("côte à côte, toutes les heures à la même hauteur, quel que soit le nombre de lignes des noms", () => {
    const MIXTE = ev([["2026-12-04", "Quiz", "20h"], ["2026-12-11", "Concert acoustique des Voisins du dessus et leurs invités surprise", "20h30"], ["2026-12-19", "Karaoké", "21h"]])
    let vus = 0
    for (const t of LARGES) for (const jeu of [MIXTE, LONG]) {
      const s = scene(t.id, "paysage", jeu)
      if (!coteACote(s)) continue
      vus++
      const heures = de(s, /^l\d_info$/), noms = de(s, /^l\d_titre$/)
      for (const h of heures) expect(Math.abs(h.y - heures[0].y), t.id).toBeLessThan(0.5)
      // L'heure reste sous son nom, jamais dessus.
      for (const [i, h] of heures.entries()) expect(h.y, t.id).toBeGreaterThanOrEqual(noms[i].y + noms[i].h - 0.5)
    }
    expect(vus).toBeGreaterThan(10)
  }, 600_000)

  it("les soirées côte à côte : alignées, de même largeur, dans l'écran, rien qui se chevauche", () => {
    let enColonnes = 0
    for (const t of LARGES) for (const jeu of [COURT, LONG, DEUX]) {
      const s = scene(t.id, "paysage", jeu)
      const noms = de(s, /^l\d_titre$/), dates = de(s, /^l\d_date$/), heures = de(s, /^l\d_info$/)
      expect(noms, t.id).toHaveLength(+jeu.nombre)
      if (!coteACote(s)) continue
      enColonnes++
      // Une colonne par soirée, de gauche à droite, toutes de la même largeur ; les dates et les noms partent de la même hauteur.
      for (let i = 1; i < noms.length; i++) {
        expect(noms[i].x, t.id).toBeGreaterThan(noms[i - 1].x + noms[i - 1].w - 0.5)
        expect(noms[i].w, t.id).toBeCloseTo(noms[0].w, 3)
        expect(dates[i].y, t.id).toBeCloseTo(dates[0].y, 3)
        expect(noms[i].y, t.id).toBeCloseTo(noms[0].y, 3)
      }
      // Chaque soirée garde sa date, son nom et son heure dans SA colonne, dans cet ordre.
      noms.forEach((n, i) => {
        expect(Math.round(dates[i].x), t.id).toBe(Math.round(n.x))
        expect(Math.round(heures[i].x), t.id).toBe(Math.round(n.x))
        expect(dates[i].y, t.id).toBeLessThan(n.y)
        expect(heures[i].y, t.id).toBeGreaterThan(n.y)
      })
      // Tous les noms au même corps : les colonnes se répondent.
      expect(new Set(noms.map(e => Math.round(e.taille! * 10))).size, t.id).toBe(1)
      // Rien ne sort de l'écran, avec de l'air au bord ; aucun texte de la liste n'en touche un autre, ni le reste de l'annonce.
      const liste = [...noms, ...dates, ...heures]
      expect(Math.min(...liste.map(e => e.x)), t.id).toBeGreaterThan(s.w * 0.04)
      expect(Math.max(...liste.map(e => e.x + e.w)), t.id).toBeLessThan(s.w * 0.96)
      for (const a of liste) for (const b of liste) if (a.id < b.id) expect(chevauche(a, b), `${t.id} ${a.id} × ${b.id}`).toBe(false)
      const autres = s.elements.filter(e => e.genre === "texte" && !/^l\d_/.test(e.id))
      for (const a of liste) for (const b of autres) expect(chevauche(a, b), `${t.id} ${a.id} × ${b.id}`).toBe(false)
    }
    // Les colonnes sont la règle, le carré l'exception.
    expect(enColonnes).toBeGreaterThan(LARGES.length * 3 * 0.8)
  }, 600_000)

  it("la meilleure des deux : à l'écran, aucun nom, aucune date, aucune heure plus petit que dans le carré, et le titre garde neuf dixièmes", () => {
    let gagne = 0, total = 0
    const gains: number[] = []
    for (const t of THEMES) for (const jeu of [COURT, LONG, DEUX]) {
      const e = scene(t.id, "paysage", jeu), c = scene(t.id, "carre", jeu)
      for (const re of [/^l\d_titre$/, /^l\d_date$/, /^l\d_info$/]) expect(corps(e, re), `${t.id} ${re}`).toBeGreaterThanOrEqual(corps(c, re) * 0.999)
      expect(corps(e, /^titre$/), t.id).toBeGreaterThanOrEqual(corps(c, /^titre$/) * 0.9)
      total++
      if (coteACote(e)) { gagne++; gains.push(corps(e, /^l\d_titre$/) / corps(c, /^l\d_titre$/)) }
    }
    gains.sort((a, b) => a - b)
    // Le nom d'une soirée gagne un cinquième de son corps au milieu de la série (mesuré : +23 %).
    expect(gagne).toBeGreaterThan(total * 0.8)
    expect(gains[gains.length >> 1]).toBeGreaterThan(1.15)
  }, 600_000)

  it("l'heure a sa ligne : côte à côte, elle s'écrit au moins un tiers plus gros que dans la liste", () => {
    for (const t of LARGES) {
      const e = scene(t.id, "paysage", COURT)
      // H5 : quand la liste est montée au plancher de lisibilité (24 px), l'écran reste au moins un cinquième plus gros.
      const enListe = corps(scene(t.id, "carre", COURT), /^l\d_info$/)
      if (coteACote(e)) expect(corps(e, /^l\d_info$/), t.id).toBeGreaterThan(enListe * (enListe <= PLANCHER_INFO + 0.5 ? 1.2 : 1.3))
    }
  })

  it("rien ne change ailleurs : une seule soirée, un style dont le décor tient la colonne, et les autres formats", () => {
    for (const t of THEMES) {
      // Une soirée seule n'a personne à côté d'elle.
      expect(coteACote(scene(t.id, "paysage", UNE)), t.id).toBe(false)
      // Le carré, le post, la story et l'affiche gardent leur liste : les soirées l'une sous l'autre.
      for (const f of ["carre", "post", "story", "a4"] as FormatId[]) expect(coteACote(scene(t.id, f, COURT)), `${t.id} ${f}`).toBe(false)
    }
    for (const t of THEMES.filter(t => t.menuEnColonne)) expect(coteACote(scene(t.id, "paysage", COURT)), t.id).toBe(false)
  })

  it("la boucle de l'écran garde son découpage : trois soirées par écran, comme le carré", () => {
    const six = ev([["2026-12-04", "Soirée quiz", "20h"], ["2026-12-11", "Karaoké", "21h"], ["2026-12-12", "Match France – Irlande", "21h"], ["2026-12-18", "Concert jazz", "20h30"], ["2026-12-19", "Blind test", "20h30"], ["2026-12-31", "Réveillon", "19h"]])
    for (const t of THEMES.slice(0, 12)) {
      const s = scene(t.id, "paysage", six)
      expect(de(s, /^l\d_titre$/), t.id).toHaveLength(3)
      expect(s.elements.some(e => e.id === "pagination"), t.id).toBe(true)
    }
  })
})
