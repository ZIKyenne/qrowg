import { describe, it, expect, vi, beforeEach, afterAll } from "vitest"
import { NextRequest } from "next/server"

// La recherche de photos de l'atelier (`/api/unsplash`) — la VRAIE route, contre
// un faux Unsplash qui note ce qu'on lui demande (v453).
//
// En la jouant : choisir une photo n'était jamais signalé à Unsplash (point
// d'accès `download`, exigé par ses conditions), et le crédit n'était pas un lien.

const banc = vi.hoisted(() => {
  vi.stubEnv("UNSPLASH_ACCESS_KEY", "cle-banc")
  return { user: "moi" as string | null, limite: false, appels: [] as { url: string; auth: string | null }[], statut: 200 }
})
afterAll(() => { vi.unstubAllEnvs() })

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({ auth: { getUser: async () => ({ data: { user: banc.user ? { id: banc.user } : null } }) } }),
}))
vi.mock("@/lib/rateLimit", () => ({ rateLimit: async () => !banc.limite }))
vi.mock("@/lib/appelQuiNAttendPas", () => ({
  fetchBorne: async (url: string, init?: RequestInit) => {
    banc.appels.push({ url: String(url), auth: new Headers(init?.headers).get("authorization") })
    const corps = String(url).includes("/search/photos")
      ? { results: [{ id: "abc", urls: { thumb: "t", small: "s", regular: "r" }, user: { name: "Ana", links: { html: "https://unsplash.com/@ana" } } }] }
      : { url: "https://images.unsplash.com/x" }
    return new Response(JSON.stringify(corps), { status: banc.statut })
  },
}))

import { GET, POST } from "./route"
import { idPhotoValide, lienDeCredit } from "@/lib/unsplash"

const choisir = (corps: unknown) => POST(new NextRequest("https://qrowg.com/api/unsplash", { method: "POST", body: typeof corps === "string" ? corps : JSON.stringify(corps) }))

beforeEach(() => { banc.user = "moi"; banc.limite = false; banc.appels = []; banc.statut = 200 })

describe("choisir une photo le signale à Unsplash", () => {
  it("POST { id } : appelle le point d'accès download de CETTE photo, avec la clé", async () => {
    const r = await choisir({ id: "abc_D-12" })
    expect(r.status).toBe(204)
    expect(banc.appels).toEqual([{ url: "https://api.unsplash.com/photos/abc_D-12/download", auth: "Client-ID cle-banc" }])
  })

  it("rien d'autre qu'un identifiant : ni adresse, ni chemin, ni requête", async () => {
    for (const id of ["../users/me", "https://evil.example/x", "abc?x=1", "abc/download", "", 42, null]) {
      expect((await choisir({ id })).status, String(id)).toBe(400)
    }
    expect((await choisir("pas du json")).status).toBe(400)
    expect(banc.appels).toEqual([])
  })

  it("sans session : 401, rien n'est appelé", async () => {
    banc.user = null
    expect((await choisir({ id: "abc" })).status).toBe(401)
    expect(banc.appels).toEqual([])
  })

  it("trop de demandes : 429, rien n'est appelé", async () => {
    banc.limite = true
    expect((await choisir({ id: "abc" })).status).toBe(429)
    expect(banc.appels).toEqual([])
  })

  it("Unsplash refuse : 502, pas 204", async () => {
    banc.statut = 403
    expect((await choisir({ id: "abc" })).status).toBe(502)
  })
})

describe("la recherche rend de quoi créditer", () => {
  it("chaque photo porte son auteur et le lien de son profil", async () => {
    const r = await (await GET(new NextRequest("https://qrowg.com/api/unsplash?q=caf%C3%A9&orientation=portrait"))).json()
    expect(r.photos[0]).toMatchObject({ id: "abc", author: "Ana", authorUrl: "https://unsplash.com/@ana" })
    const u = new URL(banc.appels[0].url)
    expect(u.searchParams.get("query")).toBe("café")
    expect(u.searchParams.get("orientation")).toBe("portrait")
  })
})

describe("liens de crédit", () => {
  it("portent le marquage demandé par Unsplash", () => {
    const u = new URL(lienDeCredit("https://unsplash.com/@ana"))
    expect(u.pathname).toBe("/@ana")
    expect(u.searchParams.get("utm_source")).toBe("qrowg")
    expect(u.searchParams.get("utm_medium")).toBe("referral")
    expect(new URL(lienDeCredit()).hostname).toBe("unsplash.com")
  })

  it("une adresse hors d'Unsplash (ou en javascript:) retombe sur Unsplash", () => {
    for (const x of ["javascript:alert(1)", "https://evil.example/@ana", "http://unsplash.com/@ana", "https://unsplash.com.evil.example/", "n'importe quoi"]) {
      expect(new URL(lienDeCredit(x)).origin, x).toBe("https://unsplash.com")
    }
  })

  it("identifiants de photo", () => {
    expect(idPhotoValide("Xy_9-a")).toBe(true)
    expect(idPhotoValide("a".repeat(41))).toBe(false)
  })
})
