import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

// Recharger n'est pas revenir (parcours du 14 déc., v508) : un scan, un rechargement,
// et le commerçant lisait deux visites. Chaque `charger()` est un nouveau chargement
// de la page, dans le même onglet : le module repart de zéro, l'onglet se souvient.
let memoire: Map<string, string>
const envois = () => (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.length
async function charger(page = "page-1") {
  vi.resetModules()
  const { trackPageView } = await import("./trackPageView")
  await trackPageView(page)
}

beforeEach(() => {
  memoire = new Map()
  const stockage = { getItem: (k: string) => memoire.get(k) ?? null, setItem: (k: string, v: string) => { memoire.set(k, v) }, removeItem: (k: string) => { memoire.delete(k) } }
  vi.useFakeTimers({ now: new Date("2026-12-14T12:00:00Z") })
  vi.stubGlobal("window", { sessionStorage: stockage, localStorage: stockage, location: { search: "?s=abc", href: "https://qrowg.com/x?s=abc" } })
  vi.stubGlobal("sessionStorage", stockage); vi.stubGlobal("localStorage", stockage)
  vi.stubGlobal("document", { referrer: "" })
  vi.stubGlobal("navigator", { userAgent: "iPhone Mobile" })
  vi.stubGlobal("fetch", vi.fn(async () => new Response("{}")))
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

describe("une visite se compte une fois", () => {
  it("recharger la page dans la demi-heure n'en ajoute pas", async () => {
    await charger(); await charger()
    expect(envois()).toBe(1)
  })
  it("revenir après la demi-heure en est une autre", async () => {
    await charger(); vi.advanceTimersByTime(31 * 60_000); await charger()
    expect(envois()).toBe(2)
  })
  it("une autre page du même commerce en est une autre ; un autre client aussi", async () => {
    await charger("page-1"); await charger("page-2")
    memoire.clear(); await charger("page-1")
    expect(envois()).toBe(3)
  })
  it("un navigateur qui refuse la mémoire compte quand même la visite", async () => {
    const refus = { getItem: () => { throw new Error("refus") }, setItem: () => { throw new Error("refus") }, removeItem: () => {} }
    vi.stubGlobal("window", { sessionStorage: refus, localStorage: refus, location: { search: "", href: "https://qrowg.com/x" } })
    await charger()
    expect(envois()).toBe(1)
  })
})
