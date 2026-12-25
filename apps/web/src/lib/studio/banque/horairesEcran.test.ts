import { describe, it, expect } from "vitest"

// LES HORAIRES À L'ÉCRAN (v581). Comme le menu (v579) : sur le 16:9 sans photo, sept jours tenaient dans le carré
// du milieu et s'écrivaient très petit. À partir de quatre lignes, les horaires passent sur deux colonnes qui
// débordent du carré : les quatre premiers jours à gauche, la suite à droite.

import { THEMES } from "./index"
import { PART_DE_LA_TETE } from "./composition"
import { modele, sceneDuProjet } from "../modeles"
import { identiteDeLaPage } from "../identite"
import type { FormatId } from "../scene"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
const horaires = (n: number, heures: (i: number) => string): Record<string, string> => ({ surtitre: "Nos horaires", nombre: String(n), ...Object.fromEntries(JOURS.slice(0, n).flatMap((j, i) => [[`h${i + 1}_jours`, j], [`h${i + 1}_heures`, heures(i)]])) })
const SIMPLES = horaires(7, i => (i === 6 ? "Fermé" : "9h – 19h"))
const DOUBLES = horaires(7, i => (i === 6 ? "Fermé" : "11h30 – 14h30, 18h30 – 23h30"))
const scene = (id: string, f: FormatId, faits: Record<string, string>) => sceneDuProjet(modele(`${id}-horaires`, "horaires")!, f, { ...faits, nom: "Le Comptoir d'essai", adresse: "12 rue de Vesle, 51100 Reims", instagram: "@lecomptoirdessai", signer: "oui", qr: "" }, RF)
const jours = (s: ReturnType<typeof scene>) => s.elements.filter(e => /^h\d_jours$/.test(e.id)).sort((a, b) => a.id.localeCompare(b.id))
const heures = (s: ReturnType<typeof scene>) => s.elements.filter(e => /^h\d_heures$/.test(e.id)).sort((a, b) => a.id.localeCompare(b.id))
/** H2 : la tête de l'annonce tient dans la part gauche de l'écran : il est en deux. */
const enDeux = (s: { w: number; elements: { id: string; x: number; w: number }[] }) => { const h = s.elements.find(e => e.id === "surtitre"); return !!h && h.x + h.w <= s.w * PART_DE_LA_TETE + 1 }
const EN_COLONNE = ["grand-cru", "salon", "vinyle"]
const LARGES = THEMES.filter(t => !EN_COLONNE.includes(t.id))
const chevauche = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5

describe("les horaires sur l'écran 16:9 (v581)", () => {
  it("sept jours : quatre à gauche, trois à droite, rangées alignées, tout dans l'écran, rien qui se chevauche", () => {
    for (const t of LARGES) for (const jeu of [SIMPLES, DOUBLES]) {
      // Des plages doubles dans un style calé à gauche : une colonne (voir plus bas).
      if (jeu === DOUBLES && t.align === "left") continue
      const s = scene(t.id, "paysage", jeu), j = jours(s)
      // H2 : un écran en deux range les jours dans son panneau de droite (ecranEnDeux.test.ts).
      if (enDeux(s)) continue
      expect(j, t.id).toHaveLength(7)
      const [g, d] = [j.slice(0, 4), j.slice(4)]
      expect(new Set(g.map(e => Math.round(e.x))).size, t.id).toBe(1)
      expect(new Set(d.map(e => Math.round(e.x))).size, t.id).toBe(1)
      expect(d[0].x, t.id).toBeGreaterThan(g[0].x + g[0].w)
      d.forEach((e, i) => expect(e.y, `${t.id} rangée ${i + 1}`).toBeCloseTo(g[i].y, 3))
      const lignes = s.elements.filter(e => /^h\d_(jours|heures)$/.test(e.id)), autres = s.elements.filter(e => e.genre === "texte" && !/^h\d_/.test(e.id))
      expect(Math.min(...lignes.map(e => e.x)), t.id).toBeGreaterThan(s.w * 0.04)
      expect(Math.max(...lignes.map(e => e.x + e.w)), t.id).toBeLessThan(s.w * 0.96)
      for (const a of lignes) for (const b of [...lignes, ...autres]) if (a.id < b.id || !/^h\d_/.test(b.id)) expect(chevauche(a, b), `${t.id} ${a.id} × ${b.id}`).toBe(false)
      // Tous les jours au même corps, toutes les heures au même corps.
      expect(new Set(j.map(e => Math.round(e.taille! * 100))).size, t.id).toBe(1)
      expect(new Set(heures(s).map(e => Math.round(e.taille! * 100))).size, t.id).toBe(1)
    }
  }, 600_000)

  it("les jours et les heures s'écrivent plus gros que dans le carré, dans chaque style", () => {
    for (const jeu of [SIMPLES, DOUBLES]) {
      let gJ = 0, gH = 0
      for (const t of LARGES) {
        const e = scene(t.id, "paysage", jeu), c = scene(t.id, "carre", jeu)
        const rJ = jours(e)[0].taille! / Math.min(...jours(c).map(x => x.taille!)), rH = heures(e)[0].taille! / Math.min(...heures(c).map(x => x.taille!))
        expect(rJ, `${t.id} jours`).toBeGreaterThanOrEqual(0.999)
        expect(rH, `${t.id} heures`).toBeGreaterThanOrEqual(0.999)
        gJ += rJ; gH += rH
      }
      // Mesuré : +35 % sur des horaires simples ; avec des plages doubles, les styles calés à gauche ne bougent pas.
      expect(gH / LARGES.length).toBeGreaterThan(jeu === SIMPLES ? 1.25 : 1.1)
      expect(gJ / LARGES.length).toBeGreaterThan(jeu === SIMPLES ? 1.25 : 1.1)
    }
  }, 600_000)

  // UNE PLAGE SIMPLE NE SE COUPE PAS (v582) : « 9h30 – 19h » passait sur deux lignes chez Barbier et Tonus,
  // dès que les jours (« Du mardi au vendredi ») prenaient la place. Elle tient sur une ligne, à son corps exact.
  it("une plage simple et un jour d'un seul mot tiennent sur une ligne, sans rien perdre sur le carré", () => {
    const BOUTIQUE = { surtitre: "Nos horaires", nombre: "4", h1_jours: "Lundi", h1_heures: "Fermé", h2_jours: "Du mardi au vendredi", h2_heures: "9h30 - 19h", h3_jours: "Samedi", h3_heures: "9h30 - 18h", h4_jours: "Dimanche", h4_heures: "Fermé" }
    const SALLE = { surtitre: "Nos horaires", nombre: "4", h1_jours: "Du lundi au jeudi", h1_heures: "7h - 22h", h2_jours: "Vendredi", h2_heures: "7h - 20h", h3_jours: "Samedi", h3_heures: "9h - 18h", h4_jours: "Dimanche", h4_heures: "9h - 13h" }
    for (const t of LARGES) for (const jeu of [BOUTIQUE, SALLE, SIMPLES]) {
      const e = scene(t.id, "paysage", jeu), c = scene(t.id, "carre", jeu)
      for (const h of heures(e)) expect(h.h, `${t.id} ${h.id} sur une ligne`).toBeLessThan(h.taille! * 1.9)
      for (const j of jours(e)) if (!/\s/.test(jeu[j.id as keyof typeof jeu] ?? "")) expect(j.h, `${t.id} ${j.id} sur une ligne`).toBeLessThan(j.taille! * 1.9)
      expect(heures(e)[0].taille! / Math.min(...heures(c).map(x => x.taille!)), `${t.id} heures`).toBeGreaterThanOrEqual(0.999)
      expect(jours(e)[0].taille! / Math.min(...jours(c).map(x => x.taille!)), `${t.id} jours`).toBeGreaterThanOrEqual(0.999)
    }
  }, 600_000)

  // … ET SUR TOUS LES FORMATS (v585) : en story, sur une seule colonne, « 9h30 – 19h » se coupait aussi chez Barbier.
  it("une plage simple tient sur une ligne dans chaque format, et toutes les heures ont alors le même corps", () => {
    const BOUTIQUE = { surtitre: "Nos horaires", nombre: "4", h1_jours: "Lundi", h1_heures: "Fermé", h2_jours: "Du mardi au vendredi", h2_heures: "9h30 - 19h", h3_jours: "Samedi", h3_heures: "9h30 - 18h", h4_jours: "Dimanche", h4_heures: "Fermé" }
    for (const t of THEMES) for (const f of ["story", "post", "a4", "carre", "paysage"] as const) {
      const h = heures(scene(t.id, f, BOUTIQUE))
      for (const e of h) expect(e.h, `${t.id} ${f} ${e.id}`).toBeLessThan(e.taille! * 1.9)
      expect(new Set(h.map(e => Math.round(e.taille! * 10))).size, `${t.id} ${f}`).toBe(1)
    }
  }, 600_000)

  it("trois lignes, les autres formats et les trois styles à colonne : une seule colonne", () => {
    const trois = horaires(3, () => "9h – 19h")
    for (const t of THEMES) {
      expect(new Set(jours(scene(t.id, "paysage", trois)).map(e => Math.round(e.x))).size, t.id).toBe(1)
      for (const f of ["post", "story", "a4", "carre"] as const) expect(new Set(jours(scene(t.id, f, SIMPLES)).map(e => Math.round(e.x))).size, `${t.id} ${f}`).toBe(1)
    }
    // Plages doubles dans un style calé à gauche : la liste ne déborderait que d'un côté, les jours y perdraient.
    for (const t of THEMES.filter(x => x.align === "left")) expect(new Set(jours(scene(t.id, "paysage", DOUBLES)).map(e => Math.round(e.x))).size, t.id).toBe(1)
    for (const id of EN_COLONNE) expect(new Set(jours(scene(id, "paysage", SIMPLES)).map(e => Math.round(e.x))).size, id).toBe(1)
  }, 600_000)
})
