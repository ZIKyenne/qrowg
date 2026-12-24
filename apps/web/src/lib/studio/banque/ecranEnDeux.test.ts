// H2 — L'ÉCRAN DE LA SALLE EN DEUX (v724, par défaut depuis v725) : la tête de l'annonce à gauche sur toute la
// hauteur, le reste à droite.

import { describe, it, expect } from "vitest"
import { THEMES } from "./index"
import { PART_DE_LA_TETE, PART_DE_LA_TETE_INVERSE, GAIN_DU_TITRE_EN_DEUX, GAIN_FRANC_EN_DEUX, TOLERANCE_EN_DEUX } from "./composition"
import { modele, sceneDuProjet } from "../modeles"
import { identiteDeLaPage } from "../identite"
import { corpsLu, type Scene } from "../scene"
import { MENTION_ALCOOL } from "../projets"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const PROGRAMME: Record<string, string> = { titre: "Programme de décembre", nombre: "6", periode_type: "mois", periode_debut: "2026-12-01", periode_fin: "2026-12-31", message: "", mention: MENTION_ALCOOL }
for (let i = 1; i <= 6; i++) Object.assign(PROGRAMME, { [`e${i}_date`]: `2026-12-${String(i * 4).padStart(2, "0")}`, [`e${i}_titre`]: ["Beaujolais nouveau", "Quiz musical", "Karaoké", "Années 80-90", "Réveillon", "Concert acoustique"][i - 1], [`e${i}_heure`]: "21h", [`e${i}_statut`]: "prevue" })
const FAITS: Record<string, Record<string, string>> = {
  soiree: { surtitre: "Soirée", titre: "Années 80-90", date: "2026-12-19", heure: "21h", description: "Le DJ de la maison aux platines, déguisement conseillé.", prix: "Entrée libre", lieu: "", statut: "prevue", date_initiale: "", message: "", mention: MENTION_ALCOOL },
  programme: PROGRAMME,
  horaires: { surtitre: "Nos horaires", nombre: "4", date_effet: "2027-01-05", note: "Cuisine jusqu'à 22h.", message: "", h1_jours: "Lundi", h1_heures: "Fermé", h2_jours: "Du mardi au jeudi", h2_heures: "11h - 00h00", h3_jours: "Vendredi et samedi", h3_heures: "11h - 2h00", h4_jours: "Dimanche", h4_heures: "11h - 22h00" },
  cocktail: { surtitre: "Nouveauté", titre: "Spritz rouge", description: "Bitter, prosecco, orange sanguine.", prix: "9 €", mention: MENTION_ALCOOL },
  concours: { surtitre: "Jeu concours", titre: "Gagnez un dîner pour deux", description: "Aimez cette publication et invitez un ami en commentaire.", fin: "Jusqu'au 31 décembre", reglement: "Tirage au sort le 2 janvier.", mention: "" },
  avis: { surtitre: "Ils en parlent", titre: "Un accueil comme on n'en fait plus et une cuisine généreuse.", auteur: "Camille", source: "Avis Google", mention: "" },
  privatisation: { surtitre: "Privatisation", titre: "La salle voûtée pour vos soirées", description: "Anniversaires, séminaires, repas de fin d'année.", capacite: "Jusqu'à 60 personnes", contact: "Devis au comptoir", mention: "" },
  plat: { surtitre: "Plat du jour", titre: "Blanquette de veau", description: "Riz pilaf, salade de saison.", prix: "14 €", quand: "Ce midi", message: "", mention: "" },
}
const REFUSE = THEMES.filter(t => t.ecranEnDeux === false).map(t => t.id)
const EN_DEUX = THEMES.filter(t => t.ecranEnDeux !== false).map(t => t.id)

function scene(id: string, usage: string, deux: boolean): Scene | null {
  const t = THEMES.find(x => x.id === id)! as { ecranEnDeux?: boolean }
  const garde = t.ecranEnDeux
  t.ecranEnDeux = deux ? garde : false
  try {
    const m = modele(`${id}-${usage}`, usage as never)
    return m ? sceneDuProjet(m, "paysage", { ...FAITS[usage], nom: RF.nom, adresse: "Reims", instagram: "@theredfish", signer: "oui", photo: "", qr: "" }, RF, {}, { ecran: 1 }) : null
  } finally { t.ecranEnDeux = garde }
}
const textes = (s: Scene) => s.elements.filter(e => e.genre === "texte" && e.lignes.length)
const titreDe = (s: Scene) => textes(s).find(e => /^(titre|periode|citation)$/.test(e.id)) ?? textes(s).find(e => e.id === "surtitre")
/** En deux : la tête tient dans la part gauche de l'écran. */
const estEnDeux = (s: Scene) => { const h = titreDe(s); return !!h && h.x + h.w <= s.w * PART_DE_LA_TETE + 1 }

describe("H2 — l'écran de la salle en deux", () => {
  it("par défaut : deux styles seulement le refusent (Régence l'accepte depuis v732), et la soirée passe en deux presque partout", () => {
    expect(REFUSE).toEqual(["grand-cru", "bento"])
    const enDeux = EN_DEUX.filter(id => { const s = scene(id, "soiree", true); return !!s && estEnDeux(s) })
    expect(enDeux.length).toBeGreaterThanOrEqual(125)
  })

  it("quand il est en deux : tout dans l'écran, chaque panneau tient sa part, identifiants uniques, titre plus gros, rien de plus petit", () => {
    let vus = 0
    for (const id of EN_DEUX) for (const u of Object.keys(FAITS)) {
      const s = scene(id, u, true), avant = scene(id, u, false)
      if (!s || !avant || !estEnDeux(s)) continue
      vus++
      const ctx = `${id}/${u}`
      expect(new Set(s.elements.map(e => e.id)).size, ctx).toBe(s.elements.length)
      const limite = s.w * PART_DE_LA_TETE
      for (const e of textes(s)) {
        expect(e.x, `${ctx} ${e.id}`).toBeGreaterThanOrEqual(-1)
        expect(e.x + e.w, `${ctx} ${e.id}`).toBeLessThanOrEqual(s.w + 1)
        expect(e.y + e.h, `${ctx} ${e.id}`).toBeLessThanOrEqual(s.h + 1)
        // Aucun texte ne chevauche la jonction des deux panneaux.
        expect(e.x + e.w <= limite + 1 || e.x >= limite - 1, `${ctx} ${e.id} à cheval`).toBe(true)
      }
      const lu = (sc: Scene) => new Map(textes(sc).map(e => [e.id.replace(/_d$/, ""), corpsLu(e, Math.min(sc.w, sc.h))]))
      const a = lu(avant), n = lu(s)
      for (const [k, c] of a) expect(n.get(k) ?? Infinity, `${ctx} ${k}`).toBeGreaterThanOrEqual(c * TOLERANCE_EN_DEUX - 0.01)
      const t = titreDe(avant)!.id
      expect(n.get(t)!, `${ctx} titre`).toBeGreaterThanOrEqual(a.get(t)! * GAIN_DU_TITRE_EN_DEUX - 0.01)
    }
    expect(vus).toBeGreaterThanOrEqual(190)
  }, 300_000)

  it("un style qui le refuse garde l'écran d'avant", () => {
    for (const id of REFUSE) {
      const s = scene(id, "soiree", true)
      if (s) expect(estEnDeux(s), id).toBe(false)
    }
  })

  it("la couture (v725) : un motif à cheval s'efface, une frise se raccorde, un fond en dégradé s'étend", () => {
    const vinyle = scene("vinyle", "soiree", true)!, limite = vinyle.w * PART_DE_LA_TETE
    expect(vinyle.elements.filter(e => e.id.startsWith("d_disque") && e.x < limite - 1 && e.x + e.w > limite + 1)).toEqual([])
    const diner = scene("diner", "soiree", true)!
    const g = diner.elements.find(e => e.id === "d_d1_0_g")!, d = diner.elements.find(e => e.id === "d_d1_0")!
    expect(g.w).toBeCloseTo(d.w, 3)
    expect(g.y).toBeCloseTo(d.y, 3)
    const aurore = scene("aurore", "soiree", true)!
    expect(aurore.elements.filter(e => e.genre === "cadre" && e.degrade && e.x <= 1 && e.w >= aurore.w - 1).length).toBeGreaterThanOrEqual(1)
    expect(aurore.elements.some(e => e.id === "d_fond_d")).toBe(false)
    // v727 : les rayures en long du vichy, accolées aux bandes en travers, sont recopiées avec elles (une seule échelle).
    const vichy = scene("vichy", "soiree", true)!
    const rv = vichy.elements.find(e => e.id === "d_hv0_g")!, rd = vichy.elements.find(e => e.id === "d_hv0")!
    expect(rv.x + rv.w).toBeLessThanOrEqual(vichy.w * PART_DE_LA_TETE + 1)
    expect(rd.x).toBeGreaterThanOrEqual(vichy.w * PART_DE_LA_TETE - 1)
    expect(rv.h).toBeCloseTo(rd.h, 3)
  })

  it("aucun texte sur un motif (v726) : la description remontée d'Affiche et de Pop passait sur leur disque, l'écran garde celui d'avant", () => {
    for (const id of ["affiche", "pop"]) expect(estEnDeux(scene(id, "cocktail", true)!), id).toBe(false)
    // … sans priver les autres : le prix posé sur son macaron est voulu, il est déjà dans le carré.
    for (const id of ["neon", "palace", "suisse"]) expect(estEnDeux(scene(id, "cocktail", true)!), id).toBe(true)
  })

  it("pas de panneau creux (v729) : Gazette, Kraft, Directe sans leur titre laissaient le milieu du panneau vide, l'écran garde celui d'avant", () => {
    for (const id of ["gazette", "kraft", "directe"]) expect(estEnDeux(scene(id, "cocktail", true)!), id).toBe(false)
  })

  it("v731 : un titre long que le post étroit rapetissait prend le carré, à gauche, sur 55 % de l'écran", () => {
    for (const id of ["noel", "ardoise", "breizh"]) {
      const deux = scene(id, "concours", true)!, avant = scene(id, "concours", false)!
      const h = titreDe(deux)!
      expect(h.x + h.w, id).toBeGreaterThan(deux.w * PART_DE_LA_TETE + 1)
      expect(h.x + h.w, id).toBeLessThanOrEqual(deux.w * PART_DE_LA_TETE_INVERSE + 1)
      expect(corpsLu(h, deux.h), id).toBeGreaterThanOrEqual(corpsLu(titreDe(avant)!, avant.h) * GAIN_DU_TITRE_EN_DEUX - 0.01)
      // Aucun texte du panneau de droite ne déborde sur la tête.
      for (const e of textes(deux).filter(e => e.id.endsWith("_d") || !/^(titre|surtitre)$/.test(e.id))) if (e.x > deux.w * 0.3) expect(e.x, `${id} ${e.id}`).toBeGreaterThanOrEqual(deux.w * PART_DE_LA_TETE_INVERSE - 1)
    }
  })
  it("v731 : le damier de Snack (un carreau, un vide) se raccorde à la couture : mêmes carreaux, même pas, d'un bord à l'autre", () => {
    const s = scene("snack", "soiree", true)!
    expect(estEnDeux(s)).toBe(true)
    const haut = s.elements.filter(e => /^d_dh\d+/.test(e.id)).sort((a, b) => a.x - b.x)
    expect(haut.length).toBeGreaterThanOrEqual(12)
    for (const e of haut) expect(e.w).toBeCloseTo(haut[0].w, 0)
    const pas = haut.slice(1).map((e, i) => e.x - haut[i].x).filter(p => p > 1)
    for (const p of pas) expect(p).toBeCloseTo(pas[0], 0)
  })
  it("v732 : les rayures de Régence courent sous les deux panneaux, au même pas et à la même largeur, sans texte posé dessus", () => {
    for (const usage of ["soiree", "cocktail"]) {
      const s = scene("regence", usage, true)!
      expect(estEnDeux(s), usage).toBe(true)
      const r = s.elements.filter(e => /^d_r\d+/.test(e.id)).sort((a, b) => a.x - b.x)
      expect(r.length, usage).toBeGreaterThanOrEqual(17)
      for (const e of r) { expect(e.w).toBeCloseTo(r[0].w, 0); expect(e.h).toBeCloseTo(s.h, 0) }
      const pas = r.slice(1).map((e, i) => e.x - r[i].x)
      for (const p of pas) expect(p).toBeCloseTo(pas[0], 0)
      expect(r[0].x).toBeLessThanOrEqual(pas[0] + 1)
      // Deux cartouches, un par panneau : le texte est posé sur eux, pas sur les rayures.
      expect(s.elements.filter(e => /^d_cartouche/.test(e.id)).length, usage).toBe(2)
    }
  })
  it("v733 : revue des 730 écrans — filets de Bistrot sous le damier, étoiles de Zellige à une échelle, montagnes de Chalet entières, pas d'étoile en double chez Varsity", () => {
    const P = PART_DE_LA_TETE
    // Bistrot : le filet de gauche à la hauteur de celui de droite, sous le damier recopié.
    const b = scene("bistrot", "cocktail", true)!
    const fh = b.elements.filter(e => e.id.startsWith("d_filet_h"))
    expect(fh.length).toBe(2)
    expect(fh[0].y).toBeCloseTo(fh[1].y, 0)
    // Zellige : une seule taille d'étoile d'un bord à l'autre.
    const z = scene("zellige", "cocktail", true)!
    const etoiles = z.elements.filter(e => /^d_ha\d/.test(e.id))
    expect(etoiles.some(e => e.x + e.w < P * z.w)).toBe(true)
    for (const e of etoiles) expect(e.w).toBeCloseTo(etoiles[0].w, 0)
    // Chalet : les pics recopiés passent la couture sans fond qui les tranche par-dessus.
    const c = scene("chalet", "cocktail", true)!
    const iCouture = c.elements.findIndex(e => e.id === "d_fond_d")
    const pics = c.elements.map((e, i) => [e, i] as const).filter(([e]) => /^d_pic\d+_g/.test(e.id))
    expect(pics.length).toBeGreaterThan(0)
    for (const [, i] of pics) expect(i).toBeGreaterThan(iCouture)
    const id = (n: string) => c.elements.find(e => e.id === n)!
    expect(id("d_pic10_g").w).toBeCloseTo(id("d_pic10").w, 0)
    expect(id("d_pic10_g").h).toBeCloseTo(id("d_pic10").h, 0)
    // Varsity : une étoile de chaque côté du titre, aucune collée à la couture dans le panneau de droite.
    const v = scene("varsity", "cocktail", true)!
    expect(v.elements.filter(e => /^d_et/.test(e.id) && e.x > P * v.w && e.x < (P + 0.07) * v.w)).toEqual([])
  })
  it("v734 : le titre ne perd rien — l'écran en deux remplace le carré entre deux marges ; sans gain franc, le panneau de droite est plein", () => {
    // La privatisation (trois informations à droite) passe en deux dans la majorité des styles…
    const priv = EN_DEUX.filter(id => { const s = scene(id, "privatisation", true); return !!s && estEnDeux(s) })
    expect(priv.length).toBeGreaterThanOrEqual(70)
    // … l'avis (« Camille », « Avis Google ») seulement quand la citation y gagne franchement.
    for (const id of EN_DEUX) {
      const s = scene(id, "avis", true), avant = scene(id, "avis", false)
      if (!s || !avant || !estEnDeux(s)) continue
      expect(corpsLu(titreDe(s)!, s.h), id).toBeGreaterThanOrEqual(corpsLu(titreDe(avant)!, avant.h) * GAIN_FRANC_EN_DEUX - 0.01)
    }
    // Un texte qui mordait sur un grand disque du coin (« Fermé » sur le magenta de Pop) garde l'écran d'avant.
    expect(estEnDeux(scene("pop", "horaires", true)!)).toBe(false)
  })
  it("v735 : les vagues de Marée restent dans le panneau de droite, la cassette de gauche reste au-dessus des bandes recopiées", () => {
    const m = scene("maree", "cocktail", true)!
    expect(estEnDeux(m)).toBe(true)
    expect(m.elements.filter(e => /^d_v\d/.test(e.id)).length).toBeGreaterThanOrEqual(6)
    const c = scene("cassette", "concours", true)!
    expect(estEnDeux(c)).toBe(true)
    const i = (re: RegExp) => c.elements.findIndex(e => re.test(e.id))
    expect(i(/^d_fenetre$/)).toBeGreaterThan(i(/^d_bande\d_g/))
  })
  it("v736 : un anneau fin de Tropique qui passerait sous un texte s'efface du panneau de droite, l'écran reste en deux", () => {
    for (const u of ["plat", "cocktail", "concours"]) expect(estEnDeux(scene("tropique", u, true)!), u).toBe(true)
  })
})
