import { describe, it, expect } from "vitest"

// LE MENU À L'ÉCRAN (v579). Sur le 16:9 sans photo, l'annonce tenait dans le carré du milieu : un menu de six
// plats s'y écrivait à 23 px sur un écran de 1080 de haut, illisible depuis la salle, alors que l'écran avait
// de la largeur libre des deux côtés. À partir de quatre plats, la liste passe sur deux colonnes qui débordent
// du carré. Ce banc garde le comportement : deux colonnes alignées, rien hors de l'écran, tous les plats au
// même corps, plus gros qu'avant, et rien de changé ailleurs.

import { THEMES } from "./index"
import { modele, sceneDuProjet } from "../modeles"
import { identiteDeLaPage } from "../identite"
import type { FormatId } from "../scene"
import { DENSE_V529 } from "../annoncesDEssai.test-aide"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const PLATS = ["Velouté de potimarron", "Œuf parfait", "Blanquette de veau", "Dos de cabillaud", "Tarte aux pommes", "Assiette de fromages"]
const PRIX = ["6 €", "7 €", "14,50 €", "16 €", "6 €", "8 €"]
const menu = (n: number): Record<string, string> => ({ surtitre: "Menu du jour", quand: "Ce midi", formule: "Entrée + plat : 18 €", ...Object.fromEntries(PLATS.slice(0, n).flatMap((p, i) => [[`p${i + 1}_nom`, p], [`p${i + 1}_prix`, PRIX[i]]])) })
const scene = (id: string, f: FormatId, faits: Record<string, string>) => sceneDuProjet(modele(`${id}-menu`, "menu")!, f, { ...faits, nom: "Le Comptoir d'essai", adresse: "12 rue de Vesle, 51100 Reims", instagram: "@lecomptoirdessai", qr: "" }, RF)
const plats = (s: ReturnType<typeof scene>) => s.elements.filter(e => /^p\d_nom$/.test(e.id)).sort((a, b) => a.id.localeCompare(b.id))
// Trois styles gardent leur menu dans la colonne : leur décor l'entoure ou tient la droite de l'écran.
const EN_COLONNE = ["grand-cru", "salon", "vinyle"]
const LARGES = THEMES.filter(t => !EN_COLONNE.includes(t.id))
// LA MEILLEURE DES DEUX (v584) : un style où les deux colonnes écriraient un plat ou un prix plus petit que le carré,
// ou coûteraient plus d'un dixième au titre, garde le carré. `enDeux` dit ce que la scène a retenu.
const enDeux = (p: { x: number }[]) => new Set(p.map(e => Math.round(e.x))).size > 1
const corps = (s: ReturnType<typeof scene>, re: RegExp) => Math.min(...s.elements.filter(e => re.test(e.id)).map(e => e.taille!))
const chevauche = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5

describe("le menu sur l'écran 16:9 (v579)", () => {
  it("six plats : deux colonnes de trois, rangées alignées, tout dans l'écran, rien qui se chevauche", () => {
    expect(THEMES.filter(t => t.menuEnColonne).map(t => t.id).sort()).toEqual(EN_COLONNE)
    let surDeux = 0
    for (const t of LARGES) for (const jeu of [menu(6), DENSE_V529.menu]) {
      const s = scene(t.id, "paysage", jeu), p = plats(s)
      expect(p, t.id).toHaveLength(6)
      if (!enDeux(p)) continue
      surDeux++
      // La première moitié à gauche, la suite à droite, face à face.
      const [g, d] = [p.slice(0, 3), p.slice(3)]
      expect(new Set(g.map(e => Math.round(e.x))).size, t.id).toBe(1)
      expect(new Set(d.map(e => Math.round(e.x))).size, t.id).toBe(1)
      expect(d[0].x, t.id).toBeGreaterThan(g[0].x + g[0].w)
      g.forEach((e, i) => expect(d[i].y, `${t.id} rangée ${i + 1}`).toBeCloseTo(e.y, 3))
      // Les deux colonnes ont la même largeur, et la liste est plus large que le carré du milieu.
      expect(d[0].w, t.id).toBeCloseTo(g[0].w, 3)
      const lignes = s.elements.filter(e => /^p\d_(nom|prix)$/.test(e.id))
      const gauche = Math.min(...lignes.map(e => e.x)), droite = Math.max(...lignes.map(e => e.x + e.w))
      expect(droite - gauche, t.id).toBeGreaterThan(s.h * 0.9)
      // Rien ne sort de l'écran, avec de l'air au bord ; aucune ligne n'en touche une autre.
      expect(gauche, t.id).toBeGreaterThan(s.w * 0.04)
      expect(droite, t.id).toBeLessThan(s.w * 0.96)
      for (const a of lignes) for (const b of lignes) if (a.id < b.id) expect(chevauche(a, b), `${t.id} ${a.id} × ${b.id}`).toBe(false)
      // La liste ne monte pas sur le titre et ne descend pas sur ce qui la suit.
      const autres = s.elements.filter(e => e.genre === "texte" && !/^p\d_/.test(e.id))
      for (const a of lignes) for (const b of autres) expect(chevauche(a, b), `${t.id} ${a.id} × ${b.id}`).toBe(false)
    }
    // La grande majorité des styles y gagne : les deux colonnes restent la règle, le carré l'exception.
    expect(surDeux).toBeGreaterThan(LARGES.length * 2 * 0.7)
  }, 600_000)

  it("ni un plat, ni un prix n'y perd sur le carré, et le titre n'y laisse jamais plus d'un dixième (v584)", () => {
    for (const t of THEMES) for (const jeu of [menu(4), menu(5), menu(6), DENSE_V529.menu]) {
      const e = scene(t.id, "paysage", jeu), c = scene(t.id, "carre", jeu)
      expect(corps(e, /^p\d_nom$/), `${t.id} plats`).toBeGreaterThanOrEqual(corps(c, /^p\d_nom$/) * 0.999)
      expect(corps(e, /^p\d_prix$/), `${t.id} prix`).toBeGreaterThanOrEqual(corps(c, /^p\d_prix$/) * 0.999)
      expect(corps(e, /^surtitre$/), `${t.id} titre`).toBeGreaterThanOrEqual(corps(c, /^surtitre$/) * 0.9)
    }
  }, 600_000) // H2 (v724) : l'écran en deux compose deux fois de plus ; 28 s seul sur machine chargée

  it("tous les plats au même corps, et plus gros que dans le carré", () => {
    let gain = 0
    for (const t of LARGES) {
      const ecran = plats(scene(t.id, "paysage", menu(6))), carre = plats(scene(t.id, "carre", menu(6)))
      if (enDeux(ecran)) expect(new Set(ecran.map(e => Math.round(e.taille! * 100))).size, t.id).toBe(1)
      // L'écran et le carré ont la même hauteur : les tailles se comparent telles quelles.
      expect(ecran[0].taille!, t.id).toBeGreaterThanOrEqual(Math.min(...carre.map(e => e.taille!)) * 0.999)
      gain += ecran[0].taille! / Math.min(...carre.map(e => e.taille!))
    }
    // En moyenne sur la banque, un plat gagne au moins 10 % (mesuré : 17 %, depuis que le prix garde sa place).
    expect(gain / LARGES.length).toBeGreaterThan(1.1)
  }, 600_000)

  it("le menu le plus chargé n'y perd dans aucun style", () => {
    for (const t of LARGES) {
      const ecran = plats(scene(t.id, "paysage", DENSE_V529.menu)), carre = plats(scene(t.id, "carre", DENSE_V529.menu))
      expect(ecran[0].taille!, t.id).toBeGreaterThanOrEqual(Math.min(...carre.map(e => e.taille!)) * 0.999)
    }
  })

  it("Grand cru, Salon et Vinyle gardent une colonne, même à six plats", () => {
    for (const id of EN_COLONNE) expect(new Set(plats(scene(id, "paysage", menu(6))).map(e => Math.round(e.x))).size, id).toBe(1)
  })

  it("quatre ou cinq plats : la colonne de gauche prend le plat de plus, rien ne se chevauche", () => {
    for (const t of LARGES) for (const n of [4, 5]) {
      const s = scene(t.id, "paysage", menu(n)), p = plats(s), m = Math.ceil(n / 2)
      expect(p, t.id).toHaveLength(n)
      if (!enDeux(p)) continue
      expect(new Set(p.slice(0, m).map(e => Math.round(e.x))).size, `${t.id} ${n}`).toBe(1)
      expect(new Set(p.slice(m).map(e => Math.round(e.x))).size, `${t.id} ${n}`).toBe(1)
      expect(p[m].x, `${t.id} ${n}`).toBeGreaterThan(p[0].x + p[0].w)
      const lignes = s.elements.filter(e => /^p\d_(nom|prix)$/.test(e.id)), autres = s.elements.filter(e => e.genre === "texte" && !/^p\d_/.test(e.id))
      for (const x of lignes) for (const y of [...lignes, ...autres]) if (x.id < y.id || !/^p\d_/.test(y.id)) expect(chevauche(x, y), `${t.id} ${n} ${x.id} × ${y.id}`).toBe(false)
    }
  }, 600_000)

  it("trois plats : une seule colonne, comme avant", () => {
    for (const t of THEMES) {
      const p = plats(scene(t.id, "paysage", menu(3)))
      expect(p, t.id).toHaveLength(3)
      expect(new Set(p.map(e => Math.round(e.x))).size, t.id).toBe(1)
    }
  })

  it("ailleurs que sur l'écran, le menu reste sur une colonne", () => {
    for (const t of THEMES) for (const f of ["post", "story", "a4", "carre"] as const) {
      const p = plats(scene(t.id, f, menu(6)))
      expect(new Set(p.map(e => Math.round(e.x))).size, `${t.id} ${f}`).toBe(1)
    }
  })
})
