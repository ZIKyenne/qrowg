import { describe, it, expect, vi, beforeEach } from "vitest"

// /api/erreurs JOUÉE sur la vraie route : porte ouverte à tous par nature (un visiteur
// sans compte voit aussi des erreurs). Ce qui compte : un corps borné et bien formé,
// un débit borné, et une réponse qui ne dit jamais rien (204).

const banc = vi.hoisted(() => ({ recus: [] as Record<string, unknown>[], limiteur: new Map<string, number>() }))
vi.mock("@/lib/erreursProd", () => ({ signalerErreur: async (e: Record<string, unknown>) => { banc.recus.push(e); return "comptee" } }))
vi.mock("@/lib/rateLimit", () => ({
  ipOf: (r: Request) => r.headers.get("x-forwarded-for") ?? "unknown",
  rateLimit: async (cle: string, max: number) => { const n = (banc.limiteur.get(cle) ?? 0) + 1; banc.limiteur.set(cle, n); return n <= max },
}))

async function poster(corps: unknown, ip = "1.2.3.4") {
  const { POST } = await import("./route")
  const { NextRequest } = await import("next/server")
  const body = typeof corps === "string" ? corps : JSON.stringify(corps)
  const res = await POST(new NextRequest("http://x/api/erreurs", { method: "POST", body, headers: { "x-forwarded-for": ip } }))
  return { statut: res.status, texte: await res.text() }
}
const BON = { message: "TypeError: x is undefined", lieu: "/le-comptoir", genre: "page" }

beforeEach(() => { banc.recus.length = 0; banc.limiteur.clear() })

describe("/api/erreurs", () => {
  it("un signalement bien formé part, origine « navigateur » imposée par la route", async () => {
    expect(await poster({ ...BON, origine: "serveur" })).toEqual({ statut: 204, texte: "" })
    expect(banc.recus).toEqual([{ origine: "navigateur", message: BON.message, lieu: BON.lieu, genre: "page" }])
  })

  it("corps vide, trop gros, illisible ou mal typé : 204 et rien ne part", async () => {
    for (const c of ["", "pas du json", "null", "[]", { message: 1, lieu: "/" }, { message: "x" }, { message: "x", lieu: "/", genre: 3 }, { ...BON, message: "x".repeat(3000) }]) {
      expect((await poster(c)).statut).toBe(204)
    }
    expect(banc.recus).toHaveLength(0)
  })

  it("débit : 10 par minute et par adresse, les autres adresses passent encore", async () => {
    for (let i = 0; i < 15; i++) await poster(BON, "9.9.9.9")
    expect(banc.recus).toHaveLength(10)
    await poster(BON, "8.8.8.8")
    expect(banc.recus).toHaveLength(11)
  })

  it("débit total : 300 par heure, toutes adresses confondues", async () => {
    for (let i = 0; i < 320; i++) await poster(BON, `10.0.${Math.floor(i / 9)}.${i % 9}`)
    expect(banc.recus).toHaveLength(300)
  })
})
