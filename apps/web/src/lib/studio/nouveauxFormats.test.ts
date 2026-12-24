import { describe, it, expect } from "vitest"

// v530 — étape 3, lot 2 : le carré et l'écran 16:9. Le carré passe par les mêmes
// contrôles que les autres formats (banque.test.ts les parcourt tous) ; ici, ce
// qui leur est propre : l'écran 16:9 est le carré, posé dans l'écran.

import { MODELES, sceneDuProjet, ecransDu } from "./modeles"
import { FORMATS, FORMAT_IDS, PAPIERS, PAPIER_IDS, estUnPapier, controlesDeScene } from "./scene"
import { identiteDeLaPage } from "./identite"
import { THEMES } from "./banque"
import { placesDePhoto, PART_DE_LA_TETE_INVERSE } from "./banque/composition"
import { FORMATS_PAR_DEFAUT, USAGES_STUDIO, preferencesLues } from "./preferences"
import { SUPPORTS_PAR_FORMAT, LIBELLE_SUPPORT, nomDeFichier, supportsAttendus } from "./projets"
import { formatsDansLOrdre, nomDuFormat } from "./parcours"
import { FAITS_DEMO } from "@/app/dashboard/studio/demo"

const RF = identiteDeLaPage({ title: "The Red Fish", theme: { bg: "#0B0B0B", text: "#F2E8D5", primary: "#C8102E", accent: "#C8102E", muted: "#BDB4A4", fontDisplay: "Playfair Display" } }, [])
const STOCK = "https://exemple.supabase.co/storage/v1/object/public/page-assets/u/photo.jpg"
const faits = (u: string, o: Record<string, string> = {}) => ({ ...(FAITS_DEMO as Record<string, Record<string, string>>)[u], nom: "The Red Fish", signature: "The Red Fish", ...o })

describe("le carré et l'écran 16:9", () => {
  it("les deux existent pour chaque annonce de chaque style, aux bonnes dimensions", () => {
    expect(FORMATS.carre).toMatchObject({ w: 1080, h: 1080, sortie: "png", zoneHaut: 0 })
    expect(FORMATS.paysage).toMatchObject({ w: 1920, h: 1080, sortie: "png", zoneHaut: 0 })
    expect(MODELES.length).toBe(THEMES.length * USAGES_STUDIO.length)
    for (const m of MODELES) {
      expect(m.formats, m.id).toContain("carre")
      expect(m.formats, m.id).toContain("paysage")
      // Un programme se découpe pareil sur les deux : l'écran 16:9 EST le carré.
      const f = faits(m.usage)
      expect(ecransDu(m, "paysage", f), m.id).toBe(ecransDu(m, "carre", f))
    }
  })

  it("l'écran 16:9 est le carré posé au centre : mêmes lignes, mêmes corps, entre deux marges, rien hors de l'écran", () => {
    const x0 = (1920 - 1080) / 2
    for (const m of MODELES) {
      const f = faits(m.usage, { photo: "" })
      for (let e = 1; e <= ecransDu(m, "carre", f); e++) {
        const c = sceneDuProjet(m, "carre", f, RF, {}, { ecran: e }), p = sceneDuProjet(m, "paysage", f, RF, {}, { ecran: e })
        const ctx = `${m.id}/écran ${e}`
        expect({ w: p.w, h: p.h }, ctx).toEqual({ w: 1920, h: 1080 })
        const tc = c.elements.filter(x => x.genre === "texte"), tp = p.elements.filter(x => x.genre === "texte")
        // H2 (v725, inversé v731) : l'écran en deux recompose la tête à gauche et le reste à droite ; son détail est gardé par ecranEnDeux.test.
        if (tp.some(x => /^(titre|periode|citation|surtitre)$/.test(x.id) && x.lignes.length && x.x < 192 && x.x + x.w <= 1920 * PART_DE_LA_TETE_INVERSE + 1)) continue
        // Une liste longue (menu v579, horaires v581) passe sur deux colonnes qui débordent du carré : l'écran n'est
        // plus le carré posé tel quel. Mêmes textes, tous dans l'écran ; le détail est gardé par menuEcran et horairesEcran.
        // Un programme (v588) pose ses soirées côte à côte : même règle, détail gardé par programmeEcran.
        const enDeux = new Set(tp.filter(x => /^(h\d_jours|p\d_nom|l\d_titre)$/.test(x.id)).map(x => Math.round(x.x))).size > 1
        if (enDeux) {
          expect(tp.map(x => x.id).sort(), ctx).toEqual(tc.map(x => x.id).sort())
          for (const b of tp) expect(b.x >= 0 && b.x + b.w <= 1920, `${ctx}/${b.id} dans l'écran`).toBe(true)
        } else {
          expect(tp.map(x => x.id), ctx).toEqual(tc.map(x => x.id))
        }
        for (const [i, a] of enDeux ? [] : tc.entries()) {
          const b = tp[i]
          expect(b.lignes, `${ctx}/${a.id}`).toEqual(a.lignes)
          expect(Math.abs(b.taille - a.taille), `${ctx}/${a.id} corps`).toBeLessThanOrEqual(0.2)
          expect(Math.abs(b.x - (x0 + a.x)), `${ctx}/${a.id} x`).toBeLessThan(1)
          expect(Math.abs(b.y - a.y), `${ctx}/${a.id} y`).toBeLessThan(1)
          expect(b.x >= x0 - 1 && b.x + b.w <= x0 + 1081, `${ctx}/${a.id} dans le carré`).toBe(true)
        }
        // Les deux marges ferment l'écran, de part et d'autre, par-dessus le décor qui dépasse.
        const marges = p.elements.filter(x => x.id.startsWith("d_marge_"))
        // Un style au vrai décor d'écran (v573) n'a pas de marges : son décor se dessine de bord à bord, le texte reste celui du carré.
        const natif = !!THEMES.find(t => m.id === `${t.id}-${m.usage}`)?.decorEcran
        expect(marges.map(x => [Math.round(x.x), Math.round(x.w), Math.round(x.h)]), ctx).toEqual(natif ? [] : [[0, 420, 1080], [1500, 420, 1080]])
        if (!natif) expect(p.elements.slice(-2).map(x => x.id), ctx).toEqual(["d_marge_g", "d_marge_d"])
        expect(controlesDeScene(p).filter(a => a.niveau === "bloquant"), ctx).toEqual([])
      }
    }
  }, 180_000)

  it("avec une photo : elle prend la gauche de bord à bord, l'annonce se range à droite — sauf en médaillon", () => {
    for (const t of THEMES) for (const place of placesDePhoto(t)) {
      const m = MODELES.find(x => x.id === `${t.id}-plat`)!
      const s = sceneDuProjet(m, "paysage", faits("plat", { photo: STOCK, photo_place: place }), RF)
      const ctx = `${t.id}/${place}`
      const ph = s.elements.filter(x => x.id === "photo")
      expect(ph.length, ctx).toBe(1)
      if (place === "medaillon") {
        // Le médaillon reste dans l'annonce, au centre de l'écran.
        expect(ph[0].x >= 420 && ph[0].x + ph[0].w <= 1500, ctx).toBe(true)
        expect(s.elements.some(x => x.id === "d_marge_g"), ctx).toBe(!t.decorEcran)
        continue
      }
      expect([Math.round(ph[0].x), Math.round(ph[0].y), Math.round(ph[0].w), Math.round(ph[0].h)], ctx).toEqual([0, 0, 840, 1080])
      // Posée en dernier : aucun décor ne la recouvre ; aucun texte ne passe dessus.
      expect(s.elements.at(-1)!.id, ctx).toBe("photo")
      expect(s.elements.some(x => x.id.startsWith("d_marge_")), ctx).toBe(false)
      for (const x of s.elements.filter(x => x.genre === "texte" && x.lignes.length)) expect(x.x, `${ctx}/${x.id}`).toBeGreaterThanOrEqual(839)
      expect(controlesDeScene(s).filter(a => a.niveau === "bloquant"), ctx).toEqual([])
    }
  })

  it("le rendu choisi pour la photo (noir et blanc, teinte) la suit sur l'écran", () => {
    const m = MODELES.find(x => x.id === "encadree-plat")!
    const nb = sceneDuProjet(m, "paysage", faits("plat", { photo: STOCK, photo_effet: "nb" }), RF).elements.find(x => x.id === "photo")!
    expect(nb.photo?.nb).toBe(true)
    const couleur = sceneDuProjet(m, "paysage", faits("plat", { photo: STOCK, photo_effet: "couleur" }), RF).elements.find(x => x.id === "photo")!
    expect(couleur.photo?.nb).toBeUndefined()
  })

  it("une retouche de l'écran ne touche que l'écran", () => {
    const m = MODELES.find(x => x.id === "encadree-soiree")!
    const f = faits("soiree")
    const sans = sceneDuProjet(m, "paysage", f, RF), avec = sceneDuProjet(m, "paysage", f, RF, { paysage: { titre: { dx: 0.05 } } })
    const t = (s: typeof sans) => s.elements.find(x => x.id === "titre")!
    expect(Math.round(t(avec).x - t(sans).x)).toBe(96)
    expect(sceneDuProjet(m, "carre", f, RF, { paysage: { titre: { dx: 0.05 } } })).toEqual(sceneDuProjet(m, "carre", f, RF))
  })
})

describe("ce que le gérant en voit", () => {
  it("ils ont leur nom, leur support, leur nom de fichier, et leur place dans l'ordre", () => {
    expect(nomDuFormat("carre")).toBe("Post carré")
    expect(nomDuFormat("paysage")).toBe("Écran de la salle")
    for (const f of FORMAT_IDS) expect(LIBELLE_SUPPORT[SUPPORTS_PAR_FORMAT[f]], f).toBeTruthy()
    expect(supportsAttendus(["post", "carre", "paysage"])).toEqual(["post", "carre", "ecran"])
    expect(nomDeFichier("Soirée années 80", "carre", 2, "png")).toBe("soiree-annees-80-carre-v2.png")
    expect(nomDeFichier("Soirée années 80", "paysage", 2, "png")).toBe("soiree-annees-80-ecran-16x9-v2.png")
    expect(formatsDansLOrdre(["a4", "paysage", "carre", "post", "story", "rappel"])).toEqual(["story", "post", "carre", "rappel", "paysage", "a4"])
    expect(formatsDansLOrdre(FORMAT_IDS).length).toBe(FORMAT_IDS.length)
  })

  it("ils ne sont suivis (« c'est publié ») que si le gérant les retient : les réglages de départ ne changent pas", () => {
    for (const u of USAGES_STUDIO) {
      expect(FORMATS_PAR_DEFAUT[u], u).not.toContain("carre")
      expect(FORMATS_PAR_DEFAUT[u], u).not.toContain("paysage")
    }
    // … et un réglage enregistré qui les retient est bien relu.
    expect(preferencesLues({ formats: { plat: ["carre", "paysage"] } }).formats.plat).toEqual(["carre", "paysage"])
  })
})

describe("les papiers de l'affiche", () => {
  it("A5, A3 et chevalet : des tirages de l'A4, pas des formats de l'éditeur", () => {
    expect(PAPIER_IDS).toEqual(["a5", "a3", "chevalet", "imp_a5", "imp_a4", "imp_a3"])
    for (const p of PAPIER_IDS) {
      expect(estUnPapier(p)).toBe(true)
      expect((FORMAT_IDS as string[]).includes(p), p).toBe(false)
      expect(PAPIERS[p].aide.length, p).toBeGreaterThan(10)
      // Même rapport que l'A4 : la scène de l'affiche s'y pose sans être déformée.
      expect(Math.abs(PAPIERS[p].mm.h / PAPIERS[p].mm.w - 297 / 210), p).toBeLessThan(0.01)
    }
    for (const v of ["a4", "story", "a2", "", null, 3, "constructor", "toString"]) expect(estUnPapier(v), String(v)).toBe(false)
    expect(nomDeFichier("Menu du jour", "a5", 1, "pdf")).toBe("menu-du-jour-affiche-a5-v1.pdf")
    expect(nomDeFichier("Menu du jour", "a3", 1, "pdf")).toBe("menu-du-jour-affiche-a3-v1.pdf")
    expect(nomDeFichier("Menu du jour", "chevalet", 1, "pdf")).toBe("menu-du-jour-chevalet-de-table-v1.pdf")
  })
})
