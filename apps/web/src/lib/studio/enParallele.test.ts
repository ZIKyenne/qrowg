import { describe, it, expect } from "vitest"
import { enParallele } from "./enParallele"

const attendre = (ms: number) => new Promise(r => setTimeout(r, ms))

describe("J2 : les rendus deux par deux", () => {
  it("jamais plus de `largeur` travaux en même temps ; les résultats gardent l'ordre de la liste", async () => {
    let enCours = 0, maxi = 0
    const r = await enParallele([30, 5, 20, 5, 10, 1], 2, async (ms, i) => {
      enCours++; maxi = Math.max(maxi, enCours)
      await attendre(ms)
      enCours--
      return i
    })
    expect(maxi).toBe(2)
    expect(r).toEqual([0, 1, 2, 3, 4, 5])
  })

  it("`arreter` empêche de COMMENCER ; ce qui est parti finit ; le non commencé n'a pas de résultat", async () => {
    const commences: number[] = []
    let stop = false
    const r = await enParallele([1, 2, 3, 4, 5], 2, async x => { commences.push(x); await attendre(5); if (x === 1) stop = true; return x }, () => stop)
    // 1 et 2 partent ensemble ; 1 finit et demande l'arrêt : 2 va au bout, 3 ne commence pas.
    expect(commences).toEqual([1, 2])
    expect(r).toEqual([1, 2])
  })

  it("liste vide, largeur folle : rien ne casse", async () => {
    expect(await enParallele([], 3, async x => x)).toEqual([])
    expect(await enParallele([1, 2], 0, async x => x * 2)).toEqual([2, 4])
  })
})
