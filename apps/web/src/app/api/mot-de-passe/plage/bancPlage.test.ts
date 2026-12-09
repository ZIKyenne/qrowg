import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

// Le relais HaveIBeenPwned (`/api/mot-de-passe/plage`) — la VRAIE route.
// Ce qu'elle promet : ne laisser sortir que 5 caractères hexadécimaux, et ne
// jamais répondre « liste vide » (= « mot de passe sain ») quand HIBP se tait.

const banc = vi.hoisted(() => ({ limite: false, demandes: [] as string[], reponse: "ABC:1\nDEF:2" as string | null }))

vi.mock("@/lib/rateLimit", () => ({ rateLimit: async () => !banc.limite, ipOf: () => "1.2.3.4" }))
vi.mock("@/lib/motDePasseCompromis", () => ({
  plageHibp: async (p: string) => { banc.demandes.push(p); return banc.reponse },
}))

import { GET } from "./route"

const appel = (p: string) => GET(new NextRequest(`https://qrowg.com/api/mot-de-passe/plage?p=${encodeURIComponent(p)}`))

beforeEach(() => { banc.limite = false; banc.demandes = []; banc.reponse = "ABC:1\nDEF:2" })

describe("relais HIBP", () => {
  it("un préfixe de 5 hexadécimaux : la plage revient telle quelle, jamais mise en cache", async () => {
    const r = await appel("a1B2c")
    expect(r.status).toBe(200)
    expect(await r.text()).toBe("ABC:1\nDEF:2")
    expect(r.headers.get("cache-control")).toBe("no-store")
    expect(banc.demandes).toEqual(["a1B2c"])
  })

  it("rien d'autre ne sort : empreinte complète, adresse, chemin, vide", async () => {
    for (const p of ["", "a1b2", "a1b2c3", "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8", "zzzzz", "../x", "https://evil.example"]) {
      expect((await appel(p)).status, p).toBe(400)
    }
    expect(banc.demandes).toEqual([])
  })

  it("trop de vérifications : 429, HIBP n'est pas appelé", async () => {
    banc.limite = true
    expect((await appel("abcde")).status).toBe(429)
    expect(banc.demandes).toEqual([])
  })

  it("HIBP injoignable : 503, pas une liste vide qui dirait « sain »", async () => {
    banc.reponse = null
    const r = await appel("abcde")
    expect(r.status).toBe(503)
  })
})
