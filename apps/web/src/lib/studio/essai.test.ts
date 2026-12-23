import { describe, expect, it } from "vitest"
import { bilanDeLEssai, lireLEssai, phraseDuDecompte, refusDeCreationEnEssai, ESSAI_ANNONCES, ESSAI_JOURS, REFUS_ESSAI_PLEIN, REFUS_ESSAI_TERMINE } from "./essai"

// K3 (décision 18) : 14 jours et 3 annonces — l'essai fini, rien n'est effacé, rien de neuf n'est préparé.

const JOUR = 86_400_000
const T = new Date("2026-12-23T12:00:00Z")
const il_y_a = (j: number) => new Date(T.getTime() - j * JOUR).toISOString()

describe("le bilan de l'essai", () => {
  it("tient la décision : 14 jours, 3 annonces", () => {
    expect([ESSAI_JOURS, ESSAI_ANNONCES]).toEqual([14, 3])
  })

  it("pas commencé : tout est offert", () => {
    expect(bilanDeLEssai({ debut: null, annonces: 0 }, T)).toEqual({ joursRestants: 14, annoncesRestantes: 3, termine: false, plein: false })
  })

  it("compte les jours entamés et finit au 14e jour plein", () => {
    expect(bilanDeLEssai({ debut: il_y_a(0.5), annonces: 1 }, T).joursRestants).toBe(14)
    expect(bilanDeLEssai({ debut: il_y_a(13.2), annonces: 1 }, T).joursRestants).toBe(1)
    expect(bilanDeLEssai({ debut: il_y_a(14), annonces: 1 }, T)).toMatchObject({ joursRestants: 0, termine: true })
    expect(bilanDeLEssai({ debut: "pas une date", annonces: 0 }, T).termine).toBe(false)
  })

  it("refuse une nouvelle annonce l'essai fini ou plein — fini d'abord", () => {
    expect(refusDeCreationEnEssai(bilanDeLEssai({ debut: il_y_a(2), annonces: 2 }, T))).toBeNull()
    expect(refusDeCreationEnEssai(bilanDeLEssai({ debut: il_y_a(2), annonces: 3 }, T))).toBe(REFUS_ESSAI_PLEIN)
    expect(refusDeCreationEnEssai(bilanDeLEssai({ debut: il_y_a(20), annonces: 5 }, T))).toBe(REFUS_ESSAI_TERMINE)
  })

  it("dit le décompte en français, au singulier comme au pluriel", () => {
    expect(phraseDuDecompte(bilanDeLEssai({ debut: il_y_a(2), annonces: 2 }, T))).toBe("Il reste 12 jours d'essai, 1 annonce à créer.")
    expect(phraseDuDecompte(bilanDeLEssai({ debut: il_y_a(13.5), annonces: 3 }, T))).toBe("Il reste 1 jour d'essai, plus d'annonce à créer.")
    expect(phraseDuDecompte(bilanDeLEssai({ debut: il_y_a(30), annonces: 0 }, T))).toBe("Essai terminé.")
  })
})

describe("la lecture de l'essai", () => {
  const base = (t: { count?: number; premier?: string | null; evenement?: string | null; panne?: boolean }) => ({
    from: (table: string) => {
      const q: Record<string, unknown> = {}
      for (const m of ["select", "eq", "order", "limit"]) q[m] = (..._a: unknown[]) => { if (m === "select" && (_a[1] as { head?: boolean })?.head) q.tete = true; return q }
      q.maybeSingle = async () => ({ data: table === "studio_projets" ? (t.premier ? { cree_le: t.premier } : null) : (t.evenement ? { cree_le: t.evenement } : null), error: null })
      q.then = (ok: (r: unknown) => void) => ok(t.panne ? { error: { message: "réseau" } } : { count: t.count ?? 0, error: null })
      return q
    },
  })

  it("part du plus ancien signe : annonce ou événement (qui survit à la suppression)", async () => {
    expect(await lireLEssai(base({ count: 2, premier: il_y_a(3), evenement: il_y_a(9) }), "u")).toEqual({ debut: il_y_a(9), annonces: 2 })
    expect(await lireLEssai(base({ count: 0, premier: null, evenement: il_y_a(20) }), "u")).toEqual({ debut: il_y_a(20), annonces: 0 })
    expect(await lireLEssai(base({ count: 0 }), "u")).toEqual({ debut: null, annonces: 0 })
  })

  it("en panne : null (l'appelant décide, sans rien bloquer à tort)", async () => {
    expect(await lireLEssai(base({ panne: true }), "u")).toBeNull()
  })
})
