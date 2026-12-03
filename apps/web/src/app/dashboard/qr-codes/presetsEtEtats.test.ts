// Le catalogue de styles de QR : qui existe, et qui y a droit.
//
// Ce banc couvrait aussi les libellés d'état et la date relative de
// `etatsQr.ts`. Ce module est retiré en v433 : plus aucun écran ne le lisait
// (le studio qu'il servait a été supprimé en v276), et ce banc gardait
// consciencieusement les libellés d'un fichier mort — la leçon de
// `lib/styleQuiVise`, appliquée aux modules par `lib/moduleQuiSert`.
import { describe, it, expect } from "vitest"
import { PRESETS, PRESET_CATS, CORNER_STYLES, EC_LEVELS, canUsePreset, presetMinRank, presetUpsellPlan } from "./presetsQr"

// Le catalogue de styles et les libellés d'état vivaient en tête d'un composant de
// 4 268 lignes. La règle de plan y était même écrite DEUX fois — une copie dans
// « QR de pages », une autre dans « QR à partir de zéro », avec le commentaire
// « répliqué de QRStudio ». Deux copies d'une règle payante finissent toujours par
// diverger : c'est le genre de chose qu'un fichier de 4 000 lignes cache.

describe("le catalogue de styles se tient", () => {
  it("aucun identifiant en double", () => {
    const ids = PRESETS.map(p => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("chaque style annonce une catégorie qui existe", () => {
    const cats = new Set(PRESET_CATS.map(c => c.id))
    const orphelins = PRESETS.filter(p => !cats.has(p.cat)).map(p => p.id)
    expect(orphelins).toEqual([])
  })

  it("chaque catégorie a au moins un style à montrer", () => {
    const vides = PRESET_CATS.filter(c => !PRESETS.some(p => p.cat === c.id)).map(c => c.id)
    expect(vides).toEqual([])
  })

  it("chaque style annonce un plan vendu", () => {
    const inconnus = PRESETS.filter(p => !["free", "starter", "pro", "business"].includes(p.plan)).map(p => p.id)
    expect(inconnus).toEqual([])
  })

  it("les couleurs sont de vrais hexadécimaux", () => {
    const faux = PRESETS.filter(p => !/^#[0-9A-Fa-f]{6}$/.test(p.fg) || !/^#[0-9A-Fa-f]{6}$/.test(p.bg)).map(p => p.id)
    expect(faux).toEqual([])
  })

  it("les niveaux de correction et les styles de coins couvrent les quatre valeurs attendues", () => {
    expect(EC_LEVELS.map(e => e.id)).toEqual(["L", "M", "Q", "H"])
    expect(CORNER_STYLES.length).toBeGreaterThan(0)
  })
})

describe("qui a droit à quel style", () => {
  const style = (plan: string) => ({ id: "x", label: "X", cat: "classic", fg: "#000000", bg: "#FFFFFF", plan })

  it("un style gratuit est ouvert à tout le monde", () => {
    for (const p of ["free", "starter", "pro", "business"]) {
      expect(canUsePreset(p, style("free")), p).toBe(true)
    }
  })

  it("un style « pro » demande au moins le plan Établissement", () => {
    expect(canUsePreset("free", style("pro"))).toBe(false)
    expect(canUsePreset("starter", style("pro"))).toBe(true)
  })

  it("un style « business » est réservé au plan Multi-sites", () => {
    // PLAN_RANK réel : free 0, starter 1, pro 1, business 2. Un commentaire du code
    // annonçait « free 0, starter 1, pro 2, business 3 » — faux, et c'est exactement
    // ce que trois copies de la même règle dans deux écrans finissent par produire.
    expect(canUsePreset("starter", style("business"))).toBe(false)
    expect(canUsePreset("pro", style("business"))).toBe(false)
    expect(canUsePreset("business", style("business"))).toBe(true)
  })

  it("le plan proposé à l'achat correspond au style refusé", () => {
    expect(presetUpsellPlan("business")).toBe("business")   // le plan qui ouvre le style, pas Établissement
    expect(presetUpsellPlan("pro")).toBe("starter")
    expect(presetMinRank("free")).toBe(0)
  })

  it("un plan inconnu ne donne accès à rien de payant", () => {
    expect(canUsePreset("plan-inexistant", style("pro"))).toBe(false)
  })
})
